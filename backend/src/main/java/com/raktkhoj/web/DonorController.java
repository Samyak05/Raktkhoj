package com.raktkhoj.web;

import com.raktkhoj.dto.Dtos.DonorCreate;
import com.raktkhoj.dto.Dtos.DonorOut;
import com.raktkhoj.dto.Dtos.DonorUpdate;
import com.raktkhoj.dto.Dtos.IncomingRequest;
import com.raktkhoj.security.CurrentUser;
import com.raktkhoj.service.DonorService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/donors")
@RequiredArgsConstructor
public class DonorController {
    private final DonorService donors;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DonorOut register(@Valid @RequestBody DonorCreate body) {
        return donors.register(CurrentUser.id(), body);
    }

    @GetMapping("/me")
    public DonorOut me() {
        return donors.me(CurrentUser.id());
    }

    @PatchMapping("/me")
    public DonorOut update(@Valid @RequestBody DonorUpdate body) {
        return donors.update(CurrentUser.id(), body);
    }

    @GetMapping("/me/requests")
    public List<IncomingRequest> incoming() {
        return donors.incoming(CurrentUser.id());
    }
}
