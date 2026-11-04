package com.raktkhoj.repository;

import com.raktkhoj.domain.BloodRequest;
import java.time.LocalDateTime;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BloodRequestRepository extends JpaRepository<BloodRequest, Long> {
    long countByRequesterIdAndCreatedAtAfter(Long requesterId, LocalDateTime since);
}
