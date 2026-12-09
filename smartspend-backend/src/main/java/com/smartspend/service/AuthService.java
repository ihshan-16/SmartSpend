package com.smartspend.service;

import com.smartspend.dto.AuthDto.*;
import com.smartspend.entity.User;
import com.smartspend.exception.BadRequestException;
import com.smartspend.exception.ResourceNotFoundException;
import com.smartspend.exception.UnauthorizedException;
import com.smartspend.repository.UserRepository;
import com.smartspend.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtUtil jwtUtil) {
        this.users = users;
        this.encoder = encoder;
        this.jwtUtil = jwtUtil;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new BadRequestException("This email is already registered");
        }
        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(email);
        user.setPassword(encoder.encode(req.password()));
        users.save(user);
        return new AuthResponse(jwtUtil.generateToken(email), UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        // Same message for "unknown email" and "wrong password" so attackers can't tell which one failed.
        User user = users.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
        if (!encoder.matches(req.password(), user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password");
        }
        return new AuthResponse(jwtUtil.generateToken(email), UserResponse.from(user));
    }

    @Transactional
    public UserResponse updateProfile(Long userId, ProfileRequest req) {
        User user = users.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setName(req.name().trim());
        if (req.theme() != null) user.setTheme(req.theme());
        return UserResponse.from(user);
    }
}
