package com.raktkhoj;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.raktkhoj.common.Eligibility;
import com.raktkhoj.domain.BloodBank;
import com.raktkhoj.domain.BloodGroup;
import com.raktkhoj.domain.Gender;
import com.raktkhoj.repository.BloodBankRepository;
import com.raktkhoj.repository.BloodRequestRepository;
import com.raktkhoj.repository.DonorRepository;
import com.raktkhoj.repository.DonorResponseRepository;
import com.raktkhoj.repository.UserRepository;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:raktkhoj;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "raktkhoj.seed=false",
        "raktkhoj.dev-mode=true"})
class FlowTest {
    static final double LAT = 12.9716, LNG = 77.5946;

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper om;
    @Autowired DonorResponseRepository responseRepo;
    @Autowired BloodRequestRepository requestRepo;
    @Autowired DonorRepository donorRepo;
    @Autowired BloodBankRepository bankRepo;
    @Autowired UserRepository userRepo;

    @BeforeEach
    void clean() {
        responseRepo.deleteAll();
        requestRepo.deleteAll();
        donorRepo.deleteAll();
        bankRepo.deleteAll();
        userRepo.deleteAll();
    }

    // ---------- helpers ----------
    private JsonNode send(MockHttpServletRequestBuilder rb, String token, Object body, int expected) throws Exception {
        if (token != null) rb.header("Authorization", "Bearer " + token);
        if (body != null) rb.contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsString(body));
        String res = mvc.perform(rb).andExpect(status().is(expected)).andReturn().getResponse().getContentAsString();
        return res.isEmpty() ? null : om.readTree(res);
    }

    private String login(String phone) throws Exception {
        JsonNode sent = send(post("/auth/request-otp"), null, Map.of("phone", phone), 200);
        JsonNode tok = send(post("/auth/verify-otp"), null,
                Map.of("phone", phone, "otp", sent.get("dev_otp").asText()), 200);
        return tok.get("access_token").asText();
    }

    private String registerDonor(String phone, String name, String group, String gender, String last) throws Exception {
        String token = login(phone);
        Map<String, Object> body = new HashMap<>();
        body.put("name", name);
        body.put("blood_group", group);
        body.put("gender", gender);
        body.put("lat", LAT + 0.01);
        body.put("lng", LNG + 0.01);
        body.put("last_donation_date", last);
        body.put("consent", true);
        send(post("/donors"), token, body, 201);
        return token;
    }

    private Map<String, Object> requestBody(String group) {
        Map<String, Object> b = new HashMap<>();
        b.put("patient_name", "Ravi Kumar");
        b.put("patient_age", 45);
        b.put("patient_gender", "male");
        b.put("blood_group", group);
        b.put("units", 2);
        b.put("lat", LAT);
        b.put("lng", LNG);
        b.put("hospital_name", "City Hospital");
        return b;
    }

    // ---------- unit-level checks ----------
    @Test
    void compatibilityTable() {
        assertThat(BloodGroup.O_NEG.compatibleDonors()).containsExactly(BloodGroup.O_NEG);
        assertThat(BloodGroup.AB_POS.compatibleDonors()).hasSize(8);           // universal recipient
        for (BloodGroup g : BloodGroup.values()) {
            assertThat(g.compatibleDonors()).contains(BloodGroup.O_NEG);       // universal donor
        }
        assertThat(BloodGroup.B_POS.compatibleDonors()).doesNotContain(BloodGroup.A_POS);
        assertThat(BloodGroup.fromLabel("B+")).isEqualTo(BloodGroup.B_POS);    // "+" decoded as a space
    }

    @Test
    void eligibilityRules() {
        LocalDate today = LocalDate.of(2026, 10, 10);
        assertThat(Eligibility.isEligible(Gender.MALE, null, today)).isTrue();
        assertThat(Eligibility.isEligible(Gender.MALE, today.minusDays(89), today)).isFalse();
        assertThat(Eligibility.isEligible(Gender.MALE, today.minusDays(90), today)).isTrue();
        assertThat(Eligibility.isEligible(Gender.FEMALE, today.minusDays(100), today)).isFalse();
        assertThat(Eligibility.isEligible(Gender.FEMALE, today.minusDays(120), today)).isTrue();
    }

    // ---------- end-to-end ----------
    @Test
    void fullEmergencyFlow() throws Exception {
        registerDonor("9111111101", "Too Recent", "O-", "male", LocalDate.now().minusDays(10).toString());
        String okDonor = registerDonor("9111111102", "Eligible Donor", "O+", "male", null);
        registerDonor("9111111103", "Wrong Group", "A+", "male", null);
        String requester = login("9111111100");

        Map<String, Object> body = requestBody("B+");
        JsonNode prev = send(post("/requests/preview"), requester, body, 200);
        assertThat(prev.get("matching_donors").asInt()).isEqualTo(1);
        String msg = prev.get("message").asText();
        assertThat(msg).contains("B+").contains("City Hospital").doesNotContain("9111111100");

        JsonNode req = send(post("/requests"), requester, body, 201);
        assertThat(req.get("notified_count").asInt()).isEqualTo(1);
        long id = req.get("id").asLong();

        JsonNode cards = send(get("/requests/" + id + "/donors"), requester, null, 200);
        assertThat(cards).hasSize(1);
        assertThat(cards.get(0).get("status").asText()).isEqualTo("notified");
        assertThat(cards.get(0).has("phone")).isFalse();                        // hidden until accept

        JsonNode inbox = send(get("/donors/me/requests"), okDonor, null, 200);
        assertThat(inbox).hasSize(1);
        assertThat(inbox.get(0).has("phone")).isFalse();

        // donor says they donated recently -> ineligible, no contact shared
        JsonNode r = send(post("/requests/" + id + "/respond"), okDonor,
                Map.of("accept", true, "donated_recently", true), 200);
        assertThat(r.get("status").asText()).isEqualTo("ineligible");
        assertThat(r.has("requester_phone")).isFalse();
    }

    @Test
    void acceptRevealsContactAndGuards() throws Exception {
        String donor = registerDonor("9222222201", "Good Donor", "B+", "male", null);
        String requester = login("9222222200");
        Map<String, Object> body = requestBody("B+");
        long id = send(post("/requests"), requester, body, 201).get("id").asLong();

        JsonNode r = send(post("/requests/" + id + "/respond"), donor,
                Map.of("accept", true, "donated_recently", false), 200);
        assertThat(r.get("status").asText()).isEqualTo("accepted");
        assertThat(r.get("requester_phone").asText()).isEqualTo("+919222222200");

        JsonNode card = send(get("/requests/" + id + "/donors"), requester, null, 200).get(0);
        assertThat(card.get("status").asText()).isEqualTo("accepted");
        assertThat(card.get("phone").asText()).isEqualTo("+919222222201");
        assertThat(card.get("whatsapp_link").asText()).startsWith("https://wa.me/919222222201");

        // cannot respond twice; a stranger cannot read someone else's request
        send(post("/requests/" + id + "/respond"), donor, Map.of("accept", false), 409);
        send(get("/requests/" + id + "/donors"), donor, null, 404);
    }

    @Test
    void requesterIsExcludedFromOwnRequest() throws Exception {
        String me = registerDonor("9333333300", "Self Donor", "O+", "male", null);
        Map<String, Object> body = requestBody("O+");
        assertThat(send(post("/requests"), me, body, 201).get("notified_count").asInt()).isZero();
    }

    @Test
    void bloodBanksAndFarFallback() throws Exception {
        BloodBank bank = new BloodBank();
        bank.setName("Near Bank");
        bank.setAddress("x");
        bank.setCity("Blr");
        bank.setPhone("+918000000000");
        bank.setLat(LAT + 0.02);
        bank.setLng(LNG);
        bank.setStock(Map.of(BloodGroup.B_POS, 5, BloodGroup.A_POS, 0));
        bankRepo.save(bank);

        JsonNode near = send(get("/blood-banks/nearby").param("blood_group", "B+")
                .param("lat", "12.9716").param("lng", "77.5946"), null, null, 200);
        assertThat(near.get("banks")).hasSize(1);
        assertThat(near.get("suggest_donor_search").asBoolean()).isFalse();

        JsonNode none = send(get("/blood-banks/nearby").param("blood_group", "A+")
                .param("lat", "12.9716").param("lng", "77.5946"), null, null, 200);
        assertThat(none.get("banks")).isEmpty();
        assertThat(none.get("suggest_donor_search").asBoolean()).isTrue();

        JsonNode remote = send(get("/blood-banks/nearby").param("blood_group", "B+")
                .param("lat", "14.2").param("lng", "76.4"), null, null, 200);
        assertThat(remote.get("suggest_donor_search").asBoolean()).isTrue();
    }

    @Test
    void authGuards() throws Exception {
        send(get("/donors/me"), null, null, 401);
        send(post("/auth/request-otp"), null, Map.of("phone", "12345"), 422);
        send(post("/auth/request-otp"), null, Map.of("phone", "9444444444"), 200);
        send(post("/auth/verify-otp"), null, Map.of("phone", "9444444444", "otp", "000000"), 400);
    }
}
