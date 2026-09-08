package com.example.auth.service;

import com.example.auth.dto.AuthResponse;

public interface EmailOtpService {

    void sendOtp(String email);

    AuthResponse verifyOtp(String email, String otp);
}
