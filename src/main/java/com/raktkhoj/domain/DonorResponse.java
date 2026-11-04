package com.raktkhoj.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "donor_responses",
        uniqueConstraints = @UniqueConstraint(columnNames = {"request_id", "donor_id"}))
@Getter @Setter @NoArgsConstructor
public class DonorResponse {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "request_id", nullable = false)
    private Long requestId;

    @Column(name = "donor_id", nullable = false)
    private Long donorId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private ResponseStatus status = ResponseStatus.NOTIFIED;

    private LocalDateTime respondedAt;

    public DonorResponse(Long requestId, Long donorId) {
        this.requestId = requestId;
        this.donorId = donorId;
    }
}
