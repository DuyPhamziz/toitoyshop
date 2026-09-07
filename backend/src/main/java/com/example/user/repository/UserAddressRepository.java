package com.example.user.repository;

import com.example.user.entity.UserAddress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserAddressRepository extends JpaRepository<UserAddress, UUID> {
	List<UserAddress> findByUserIdOrderByCreatedAtDesc(UUID userId);

	Optional<UserAddress> findByUserIdAndIsDefaultTrue(UUID userId);

	@Modifying
	@Query("UPDATE UserAddress a SET a.isDefault = false WHERE a.user.id = :userId AND a.isDefault = true")
	void clearDefaultForUser(@Param("userId") UUID userId);
}
