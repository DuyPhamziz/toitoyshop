package com.example.inventory.repository;

import com.example.inventory.entity.EntryDetail;
import com.example.inventory.entity.EntryDetailId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface EntryDetailRepository extends JpaRepository<EntryDetail, EntryDetailId> {

    List<EntryDetail> findByEntryId(UUID entryId);

    List<EntryDetail> findByVariantId(UUID variantId);

    List<EntryDetail> findByVariantProductId(UUID productId);
}
