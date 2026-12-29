package com.fintrack.controller;

import com.fintrack.dto.AuthDtos.*;
import com.fintrack.security.CurrentUser;
import com.fintrack.service.AuthService;
import com.fintrack.service.SampleDataService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@Tag(name = "Authentication & Profile")
public class AuthController {

    private final AuthService authService;
    private final SampleDataService sampleDataService;
    private final CurrentUser currentUser;

    public AuthController(AuthService authService, SampleDataService sampleDataService, CurrentUser currentUser) {
        this.authService = authService;
        this.sampleDataService = sampleDataService;
        this.currentUser = currentUser;
    }

    @PostMapping("/auth/register")
    @Operation(summary = "Register a new user account")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/auth/login")
    @Operation(summary = "Authenticate and obtain a JWT token")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/auth/me")
    @Operation(summary = "Get the currently authenticated user")
    public UserResponse me() {
        return authService.toResponse(currentUser.entity());
    }

    @PutMapping("/profile")
    @Operation(summary = "Update user profile settings")
    public UserResponse updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return authService.updateProfile(currentUser.entity(), request);
    }

    @PutMapping("/profile/password")
    @Operation(summary = "Change user password")
    public Map<String, String> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(currentUser.entity(), request);
        return Map.of("message", "Password updated successfully.");
    }

    @PostMapping("/profile/seed-sample")
    @Operation(summary = "Seed sample financial records for an empty account")
    public Map<String, Object> seedSample() {
        return sampleDataService.seedSampleData(currentUser.entity());
    }
}
