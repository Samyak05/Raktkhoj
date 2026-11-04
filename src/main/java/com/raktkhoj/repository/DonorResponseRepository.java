package com.raktkhoj.repository;

import com.raktkhoj.domain.DonorResponse;
import com.raktkhoj.domain.ResponseStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DonorResponseRepository extends JpaRepository<DonorResponse, Long> {
    List<DonorResponse> findByRequestId(Long requestId);

    Optional<DonorResponse> findByRequestIdAndDonorId(Long requestId, Long donorId);

    List<DonorResponse> findByDonorIdAndStatus(Long donorId, ResponseStatus status);
}
