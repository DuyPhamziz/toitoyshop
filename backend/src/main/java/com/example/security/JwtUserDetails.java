package com.example.security;

import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;

/**
 * Custom UserDetails implementation used by JwtFilter.
 * Wraps the authenticated user's email and provides authorities from JWT.
 *
 * Used as the @AuthenticationPrincipal in controllers.
 */
@Getter
public class JwtUserDetails implements UserDetails {

    private final String email;
    private final String userId;
    private final Collection<? extends GrantedAuthority> authorities;

    public JwtUserDetails(String email, String userId, Collection<? extends GrantedAuthority> authorities) {
        this.email = email;
        this.userId = userId;
        this.authorities = authorities != null ? authorities : Collections.emptyList();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return null; // Not needed for JWT authentication
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}