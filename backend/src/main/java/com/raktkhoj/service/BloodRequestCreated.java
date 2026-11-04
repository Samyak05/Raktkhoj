package com.raktkhoj.service;

import com.raktkhoj.domain.BloodRequest;
import com.raktkhoj.domain.Donor;
import java.util.List;

/** Published inside the create-request transaction; handled only AFTER it commits. */
public record BloodRequestCreated(BloodRequest request, List<Donor> donors) {}
