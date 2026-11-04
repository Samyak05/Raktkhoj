package com.raktkhoj.repository;

import com.raktkhoj.domain.BloodGroup;
import com.raktkhoj.domain.Donor;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DonorRepository extends JpaRepository<Donor, Long> {
    Optional<Donor> findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    @Query("""
           select d from Donor d
           where d.bloodGroup in :groups
             and d.available = true and d.consent = true
             and d.lat between :minLat and :maxLat
             and d.lng between :minLng and :maxLng
             and d.userId <> :excludeUserId
           """)
    List<Donor> findCandidates(@Param("groups") Collection<BloodGroup> groups,
                               @Param("minLat") double minLat, @Param("maxLat") double maxLat,
                               @Param("minLng") double minLng, @Param("maxLng") double maxLng,
                               @Param("excludeUserId") Long excludeUserId);
}
