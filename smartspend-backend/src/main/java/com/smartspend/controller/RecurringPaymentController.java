package com.smartspend.controller;

import com.smartspend.dto.RecurringDto.*;
import com.smartspend.entity.User;
import com.smartspend.service.RecurringPaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recurring")
public class RecurringPaymentController {

    private final RecurringPaymentService service;

    public RecurringPaymentController(RecurringPaymentService service) {
        this.service = service;
    }

    @GetMapping
    public List<RecurringResponse> list(@AuthenticationPrincipal User user) {
        return service.list(user.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RecurringResponse create(@AuthenticationPrincipal User user, @Valid @RequestBody RecurringRequest request) {
        return service.create(user.getId(), request);
    }

    @PutMapping("/{id}")
    public RecurringResponse update(@AuthenticationPrincipal User user, @PathVariable Long id,
                                    @Valid @RequestBody RecurringRequest request) {
        return service.update(user.getId(), id, request);
    }

    @PostMapping("/{id}/pay")
    public RecurringResponse markPaid(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return service.markPaid(user.getId(), id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        service.delete(user.getId(), id);
    }
}
