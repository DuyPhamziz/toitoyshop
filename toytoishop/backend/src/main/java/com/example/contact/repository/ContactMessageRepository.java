package com.example.contact.repository;

import com.example.contact.entity.ContactMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface ContactMessageRepository extends JpaRepository<ContactMessage, UUID> {

    Page<ContactMessage> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<ContactMessage> findByStatusOrderByCreatedAtDesc(ContactMessage.Status status, Pageable pageable);

    Page<ContactMessage> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrSubjectContainingIgnoreCaseOrderByCreatedAtDesc(
            String name, String email, String subject, Pageable pageable);

    long countByStatus(ContactMessage.Status status);

    @Modifying
    @Query("UPDATE ContactMessage c SET c.status = :status WHERE c.id = :id")
    void updateStatus(@Param("id") UUID id, @Param("status") ContactMessage.Status status);

    @Modifying
    @Query("UPDATE ContactMessage c SET c.reply = :reply, c.status = 'REPLIED', c.repliedBy = :repliedBy, c.repliedAt = :repliedAt WHERE c.id = :id")
    void reply(@Param("id") UUID id,
               @Param("reply") String reply,
               @Param("repliedBy") UUID repliedBy,
               @Param("repliedAt") OffsetDateTime repliedAt);

    List<ContactMessage> findByStatusInOrderByCreatedAtDesc(List<ContactMessage.Status> statuses);
}
