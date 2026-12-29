package com.fintrack.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 120, message = "Full name must be 2 to 120 characters")
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email address")
            @Size(max = 180)
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 8, max = 72, message = "Password must be at least 8 characters")
            String password,

            @Pattern(regexp = "^[A-Z]{3}$", message = "Currency must be a 3-letter ISO code")
            String currency
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email address")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record UserResponse(
            UUID id,
            String fullName,
            String email,
            String role,
            String currency,
            BigDecimal monthlyIncomeTarget,
            String themePreference,
            Instant createdAt
    ) {}

    public record AuthResponse(
            String token,
            String tokenType,
            long expiresInMs,
            UserResponse user
    ) {}

    public record UpdateProfileRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 120)
            String fullName,

            @NotBlank(message = "Currency is required")
            @Pattern(regexp = "^[A-Z]{3}$", message = "Currency must be a 3-letter ISO code")
            String currency,

            @NotNull(message = "Monthly income target is required")
            @DecimalMin(value = "0.00", message = "Target cannot be negative")
            @Digits(integer = 12, fraction = 2)
            BigDecimal monthlyIncomeTarget,

            @Pattern(regexp = "^(system|light|dark)$", message = "Theme must be system, light, or dark")
            String themePreference
    ) {}

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required")
            String currentPassword,

            @NotBlank(message = "New password is required")
            @Size(min = 8, max = 72, message = "New password must be at least 8 characters")
            String newPassword
    ) {}
}
