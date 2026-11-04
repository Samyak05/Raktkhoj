package com.raktkhoj.repository;

import com.raktkhoj.domain.BloodBank;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BloodBankRepository extends JpaRepository<BloodBank, Long> {
    List<BloodBank> findByLatBetweenAndLngBetween(double minLat, double maxLat, double minLng, double maxLng);
}
