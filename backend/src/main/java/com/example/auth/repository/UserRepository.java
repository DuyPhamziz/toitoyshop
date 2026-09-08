package com.example.auth.repository;

import com.example.auth.entity.User;
import com.example.auth.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    @Query("SELECT u FROM User u WHERE lower(u.email) = lower(:email)")
    Optional<User> findByEmailAndDeletedFalse(String email);

    @Query("SELECT u FROM User u WHERE lower(u.username) = lower(:username)")
    Optional<User> findByUsernameAndDeletedFalse(String username);

    @Query("SELECT COUNT(u) > 0 FROM User u WHERE lower(u.email) = lower(:email)")
    Boolean existsByEmailAndDeletedFalse(String email);

    @Query("SELECT COUNT(u) > 0 FROM User u WHERE lower(u.username) = lower(:username)")
    Boolean existsByUsernameAndDeletedFalse(String username);

    @Query("SELECT u FROM User u")
    List<User> findAllActive();

    @Query("SELECT u FROM User u WHERE u.role = :role")
    List<User> findByRoleAndDeletedFalse(Role role);
}
