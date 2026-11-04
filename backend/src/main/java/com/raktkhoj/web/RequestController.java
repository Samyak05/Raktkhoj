package com.raktkhoj.web;

import com.raktkhoj.dto.Dtos.DonorCard;
import com.raktkhoj.dto.Dtos.MessagePreview;
import com.raktkhoj.dto.Dtos.RequestCreate;
import com.raktkhoj.dto.Dtos.RequestOut;
import com.raktkhoj.dto.Dtos.RespondIn;
import com.raktkhoj.dto.Dtos.RespondOut;
import com.raktkhoj.security.CurrentUser;
import com.raktkhoj.service.RequestService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/requests")
@RequiredArgsConstructor
public class RequestController {
    private final RequestService requests;

    @PostMapping("/preview")
    public MessagePreview preview(@Valid @RequestBody RequestCreate body) {
        return requests.preview(CurrentUser.id(), body);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RequestOut create(@Valid @RequestBody RequestCreate body) {
        return requests.create(CurrentUser.id(), body);
    }

    @GetMapping("/{id}/donors")
    public List<DonorCard> donors(@PathVariable Long id) {
        return requests.donorCards(CurrentUser.id(), id);
    }

    @PostMapping("/{id}/respond")
    public RespondOut respond(@PathVariable Long id, @Valid @RequestBody RespondIn body) {
        return requests.respond(CurrentUser.id(), id, body);
    }

    @PatchMapping("/{id}/fulfilled")
    public RequestOut fulfilled(@PathVariable Long id) {
        return requests.markFulfilled(CurrentUser.id(), id);
    }
}
