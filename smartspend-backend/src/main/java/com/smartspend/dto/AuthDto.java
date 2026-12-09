package com.smartspend.dto;

import com.smartspend.entity.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthDto {
    private AuthDto() {}

    public record RegisterRequest(
            @NotBlank(message = "Name is required") @Size(max = 100) String name,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") @Size(max = 150) String email,
            @NotBlank(message = "Password is required") @Size(min = 6, max = 72, message = "Password must be 6-72 characters") String password) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required") @Email String email,
            @NotBlank(message = "Password is required") String password) {}

    public record ProfileRequest(
            @NotBlank(message = "Name is required") @Size(max = 100) String name,
            @Pattern(regexp = "light|dark", message = "Theme must be light or dark") String theme) {}

    /** Never includes the password hash. */
    public record UserResponse(Long id, String name, String email, String theme) {
        public static UserResponse from(User u) {
            return new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getTheme());
        }
    }

    public record AuthResponse(String token, UserResponse user) {}
}
