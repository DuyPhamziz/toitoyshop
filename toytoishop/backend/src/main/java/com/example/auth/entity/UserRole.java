package com.example.auth.entity;

public enum UserRole {
    ADMIN,
    STAFF,
    CUSTOMER;

    public static UserRole customer() {
        return CUSTOMER;
    }
}
