package com.smartspend.controller;

import com.smartspend.dto.AuthDto.*;
import com.smartspend.entity.User;
import com.smartspend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final AuthService authService;

    public ProfileController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping
    public UserResponse me(@AuthenticationPrincipal User user) {
        return UserResponse.from(user);
    }

    @PutMapping
    public UserResponse update(@AuthenticationPrincipal User user, @Valid @RequestBody ProfileRequest request) {
        return authService.updateProfile(user.getId(), request);
    }
}
