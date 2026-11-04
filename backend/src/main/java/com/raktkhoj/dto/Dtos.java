package com.raktkhoj.dto;

import com.raktkhoj.domain.BloodGroup;
import com.raktkhoj.domain.Gender;
import com.raktkhoj.domain.RequestStatus;
import com.raktkhoj.domain.ResponseStatus;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/** All request/response shapes. JSON keys are snake_case (see application.yml). */
public final class Dtos {
    private Dtos() {}

    // ---------- auth ----------
    public record OtpRequest(@NotBlank String phone) {}

    public record OtpSent(String message, String devOtp) {}

    public record OtpVerify(@NotBlank String phone, @NotBlank @Size(min = 6, max = 6) String otp) {}

    public record TokenOut(String accessToken, String tokenType, boolean hasDonorProfile) {}

    // ---------- donors ----------
    public record DonorCreate(
            @NotBlank @Size(min = 2, max = 80) String name,
            @NotNull BloodGroup bloodGroup,
            @NotNull Gender gender,
            @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double lat,
            @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double lng,
            String city,
            LocalDate lastDonationDate,
            @NotNull Boolean consent) {}

    /** Any field left out (null) stays unchanged. */
    public record DonorUpdate(
            @Size(min = 2, max = 80) String name,
            @DecimalMin("-90.0") @DecimalMax("90.0") Double lat,
            @DecimalMin("-180.0") @DecimalMax("180.0") Double lng,
            String city,
            LocalDate lastDonationDate,
            Boolean available) {}

    public record DonorOut(Long id, String name, BloodGroup bloodGroup, Gender gender, String city,
                           double lat, double lng, LocalDate lastDonationDate, boolean available,
                           boolean eligible, LocalDate nextEligibleDate) {}

    public record IncomingRequest(Long requestId, BloodGroup bloodGroup, int units, String hospitalName,
                                  String message, double distanceKm, ResponseStatus status,
                                  LocalDateTime createdAt) {}

    // ---------- blood banks ----------
    public record BloodBankOut(Long id, String name, String address, String city, String phone,
                               double distanceKm, int unitsAvailable) {}

    public record BloodBankSearchOut(BloodGroup bloodGroup, List<BloodBankOut> banks,
                                     boolean suggestDonorSearch, String hint) {}

    // ---------- requests ----------
    public record RequestCreate(
            @NotBlank @Size(min = 2, max = 80) String patientName,
            @NotNull @Min(0) @Max(120) Integer patientAge,
            @NotNull Gender patientGender,
            @NotNull BloodGroup bloodGroup,
            @NotNull @Min(1) @Max(10) Integer units,
            @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double lat,
            @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double lng,
            @Size(max = 120) String hospitalName,
            String contactPhone,                 // defaults to the requester's login phone
            @Size(max = 300) String extraMessage,
            @Min(1) @Max(200) Integer radiusKm) {} // defaults to 25

    public record MessagePreview(String message, List<BloodGroup> compatibleGroups, int matchingDonors) {}

    public record RequestOut(Long id, String patientName, BloodGroup bloodGroup, int units,
                             RequestStatus status, String message, LocalDateTime createdAt,
                             int notifiedCount) {}

    /** phone / links are filled ONLY after the donor accepts. */
    public record DonorCard(Long donorId, String name, BloodGroup bloodGroup, String city,
                            double distanceKm, ResponseStatus status, String phone,
                            String whatsappLink, String callLink) {}

    public record RespondIn(@NotNull Boolean accept, Boolean donatedRecently) {}

    public record RespondOut(ResponseStatus status, String message, String requesterPhone,
                             String whatsappLink) {}
}
