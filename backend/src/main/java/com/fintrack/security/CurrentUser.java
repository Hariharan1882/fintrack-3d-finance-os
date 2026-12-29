package com.fintrack.security;

import com.fintrack.entity.User;
import com.fintrack.exception.ApiException;
import com.fintrack.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class CurrentUser {

    private final UserRepository userRepository;

    public CurrentUser(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UUID id() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
            throw ApiException.unauthorized("Authentication required.");
        }
        return principal.id();
    }

    public User entity() {
        UUID userId = id();
        return userRepository.findById(userId)
                .orElseThrow(() -> ApiException.unauthorized("User account not found."));
    }
}
