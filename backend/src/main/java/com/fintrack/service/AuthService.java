package com.fintrack.service;

import com.fintrack.dto.AuthDtos.*;
import com.fintrack.entity.Role;
import com.fintrack.entity.User;
import com.fintrack.exception.ApiException;
import com.fintrack.repository.UserRepository;
import com.fintrack.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final DefaultCategorySeeder categorySeeder;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       DefaultCategorySeeder categorySeeder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.categorySeeder = categorySeeder;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.USER);
        user.setCurrency(req.currency() != null && !req.currency().isBlank() ? req.currency().toUpperCase(Locale.ROOT) : "INR");
        user.setMonthlyIncomeTarget(BigDecimal.ZERO);
        user.setThemePreference("dark");

        User saved = userRepository.save(user);
        categorySeeder.seedForUser(saved);

        String token = jwtService.generateToken(saved.getId(), saved.getEmail(), saved.getRole().name());
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), toResponse(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> ApiException.unauthorized("Invalid email or password."));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw ApiException.unauthorized("Invalid email or password.");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), toResponse(user));
    }

    @Transactional
    public UserResponse updateProfile(User user, UpdateProfileRequest req) {
        user.setFullName(req.fullName().trim());
        user.setCurrency(req.currency().toUpperCase(Locale.ROOT));
        user.setMonthlyIncomeTarget(req.monthlyIncomeTarget());
        if (req.themePreference() != null && !req.themePreference().isBlank()) {
            user.setThemePreference(req.themePreference());
        }
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(User user, ChangePasswordRequest req) {
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw ApiException.badRequest("Current password is incorrect.");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
    }

    public UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.getCurrency(),
                user.getMonthlyIncomeTarget(),
                user.getThemePreference(),
                user.getCreatedAt()
        );
    }
}
