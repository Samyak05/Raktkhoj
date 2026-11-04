package com.raktkhoj.domain;

import jakarta.persistence.*;
import java.util.HashMap;
import java.util.Map;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "blood_banks")
@Getter @Setter @NoArgsConstructor
public class BloodBank {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;
    private String address;
    private String city;
    private String phone;

    @Column(nullable = false)
    private double lat;
    @Column(nullable = false)
    private double lng;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "blood_bank_stock", joinColumns = @JoinColumn(name = "blood_bank_id"))
    @MapKeyColumn(name = "blood_group")
    @MapKeyEnumerated(EnumType.STRING)
    @Column(name = "units")
    private Map<BloodGroup, Integer> stock = new HashMap<>();
}
