package com.yeshwanth.cloudstorage.service;

import com.yeshwanth.cloudstorage.dto.*;
import com.yeshwanth.cloudstorage.entity.User;
import com.yeshwanth.cloudstorage.repository.UserRepository;
import com.yeshwanth.cloudstorage.security.JwtService;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public void register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.username()))
            throw new IllegalArgumentException("Username already exists");
        if (userRepository.existsByEmail(request.email()))
            throw new IllegalArgumentException("Email already exists");

        userRepository.save(new User(
                request.username(),
                request.email(),
                passwordEncoder.encode(request.password())
        ));
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password()));

        var details = userRepository.findByUsername(request.username()).orElseThrow();
        var springUser = org.springframework.security.core.userdetails.User
                .withUsername(details.getUsername())
                .password(details.getPassword())
                .roles("USER")
                .build();

        return new AuthResponse(jwtService.generateToken(springUser));
    }
}
