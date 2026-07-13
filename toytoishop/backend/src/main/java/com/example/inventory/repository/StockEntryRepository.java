package com.example.inventory.repository;

import com.example.inventory.entity.StockEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface StockEntryRepository extends JpaRepository<StockEntry, UUID> {

    List<StockEntry> findBySupplierIdOrderByReceiptDateDesc(UUID supplierId);

    List<StockEntry> findAllByOrderByReceiptDateDesc();
}
