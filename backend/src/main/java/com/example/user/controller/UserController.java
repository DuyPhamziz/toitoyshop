package com.example.user.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * User Controller - Auth operations are handled by AuthController
 * Profile operations are handled by UserProfileController
 * This class is kept for backward compatibility
 */
@Slf4j
@RestController
@RequestMapping("/users")
@Deprecated(forRemoval = true)
public class UserController {
    // Empty controller - functionality moved to UserProfileController and AuthController
}

