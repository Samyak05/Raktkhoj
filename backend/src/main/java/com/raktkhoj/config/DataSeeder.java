package com.raktkhoj.config;

import com.raktkhoj.domain.BloodBank;
import com.raktkhoj.domain.BloodGroup;
import com.raktkhoj.domain.Donor;
import com.raktkhoj.domain.Gender;
import com.raktkhoj.domain.User;
import com.raktkhoj.repository.BloodBankRepository;
import com.raktkhoj.repository.DonorRepository;
import com.raktkhoj.repository.UserRepository;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** Fills an EMPTY database with dummy donors + blood banks (raktkhoj.seed=true). */
@Component
@ConditionalOnProperty(name = "raktkhoj.seed", havingValue = "true")
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {
    private final UserRepository users;
    private final DonorRepository donors;
    private final BloodBankRepository banks;

    private record Cluster(String city, double lat, double lng, int count) {}
    private record Bank(String name, String address, double lat, double lng) {}

    private static final BloodGroup[] GROUPS = {BloodGroup.O_POS, BloodGroup.B_POS, BloodGroup.A_POS,
            BloodGroup.AB_POS, BloodGroup.O_NEG, BloodGroup.B_NEG, BloodGroup.A_NEG, BloodGroup.AB_NEG};
    private static final double[] WEIGHTS = {36, 31, 21, 7, 1.5, 1.5, 1.2, 0.8}; // roughly India's distribution
    private static final String[] FIRST = {"Aarav", "Vivaan", "Aditya", "Rohan", "Karthik", "Arjun", "Sai", "Manoj",
            "Rahul", "Nikhil", "Ananya", "Diya", "Priya", "Sneha", "Kavya", "Meera", "Isha", "Pooja", "Divya", "Neha"};
    private static final String[] LAST = {"Sharma", "Reddy", "Gowda", "Nair", "Iyer", "Patel", "Singh", "Rao",
            "Kumar", "Shetty"};

    // The second cluster has NO blood banks: it demonstrates the "banks are too far" fallback.
    private static final Cluster[] CLUSTERS = {
            new Cluster("Bengaluru", 12.9716, 77.5946, 80),
            new Cluster("Chitradurga", 14.2251, 76.3980, 15)};
    private static final Bank[] BANKS = {
            new Bank("City Central Blood Bank", "MG Road", 12.9757, 77.6070),
            new Bank("Lifeline Blood Centre", "Jayanagar 4th Block", 12.9250, 77.5938),
            new Bank("Red Cross Blood Bank", "Cunningham Road", 12.9872, 77.5946),
            new Bank("Hope Hospital Blood Bank", "Whitefield", 12.9698, 77.7500),
            new Bank("Sanjeevini Blood Bank", "Malleshwaram", 13.0035, 77.5710),
            new Bank("Metro Blood Centre", "Electronic City", 12.8452, 77.6602)};

    @Override
    public void run(String... args) {
        if (donors.count() > 0) {
            return;
        }
        Random rnd = new Random(42);
        int n = 0;
        for (Cluster c : CLUSTERS) {
            for (int i = 0; i < c.count(); i++) {
                n++;
                User u = users.save(new User("+91" + (9000000000L + n)));
                Donor d = new Donor();
                d.setUserId(u.getId());
                d.setName(FIRST[rnd.nextInt(FIRST.length)] + " " + LAST[rnd.nextInt(LAST.length)]);
                d.setBloodGroup(pickGroup(rnd));
                d.setGender(rnd.nextDouble() < 0.7 ? Gender.MALE : Gender.FEMALE);
                d.setLat(c.lat() + (rnd.nextDouble() - 0.5) * 0.4);
                d.setLng(c.lng() + (rnd.nextDouble() - 0.5) * 0.4);
                d.setCity(c.city());
                d.setLastDonationDate(rnd.nextDouble() < 0.4 ? null : LocalDate.now().minusDays(10 + rnd.nextInt(391)));
                d.setAvailable(rnd.nextDouble() > 0.1);
                d.setConsent(true);
                donors.save(d);
            }
        }
        int[] stockChoices = {0, 0, 2, 4, 6, 9, 12};
        for (Bank b : BANKS) {
            BloodBank bank = new BloodBank();
            bank.setName(b.name());
            bank.setAddress(b.address());
            bank.setCity("Bengaluru");
            bank.setPhone("+9180" + (10000000 + rnd.nextInt(89999999)));
            bank.setLat(b.lat());
            bank.setLng(b.lng());
            Map<BloodGroup, Integer> stock = new HashMap<>();
            for (BloodGroup g : GROUPS) {
                stock.put(g, stockChoices[rnd.nextInt(stockChoices.length)]);
            }
            bank.setStock(stock);
            banks.save(bank);
        }
        log.info("Seeded {} donors and {} blood banks. Dummy logins: +919000000001 ... +91{}",
                n, BANKS.length, 9000000000L + n);
    }

    private static BloodGroup pickGroup(Random rnd) {
        double total = 0;
        for (double w : WEIGHTS) total += w;
        double r = rnd.nextDouble() * total;
        for (int i = 0; i < GROUPS.length; i++) {
            r -= WEIGHTS[i];
            if (r <= 0) return GROUPS[i];
        }
        return GROUPS[0];
    }
}
