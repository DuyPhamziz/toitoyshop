package com.example.inventory.controller;

import com.example.common.dto.ApiResponse;
import com.example.inventory.dto.*;
import com.example.inventory.service.InventoryManagementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/inventory")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('STAFF','ADMIN')")
public class InventoryManagementController {

    private final InventoryManagementService inventoryManagementService;

    @PostMapping("/suppliers")
    public ResponseEntity<ApiResponse<SupplierResponse>> createSupplier(@Valid @RequestBody CreateSupplierRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Supplier created", inventoryManagementService.createSupplier(request)));
    }

    @GetMapping("/suppliers")
    public ResponseEntity<ApiResponse<List<SupplierResponse>>> getSuppliers() {
        return ResponseEntity.ok(ApiResponse.success(inventoryManagementService.getSuppliers()));
    }

    @PutMapping("/suppliers/{id}")
    public ResponseEntity<ApiResponse<SupplierResponse>> updateSupplier(
            @PathVariable String id,
            @Valid @RequestBody UpdateSupplierRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Supplier updated", inventoryManagementService.updateSupplier(id, request)));
    }

    @DeleteMapping("/suppliers/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteSupplier(@PathVariable String id) {
        inventoryManagementService.deleteSupplier(id);
        return ResponseEntity.ok(ApiResponse.success("Supplier deleted", null));
    }

    @PostMapping("/receipts")
    public ResponseEntity<ApiResponse<ReceiptResponse>> createReceipt(@Valid @RequestBody CreateReceiptRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Receipt created", inventoryManagementService.createReceipt(request)));
    }

    @GetMapping("/receipts")
    public ResponseEntity<ApiResponse<List<ReceiptListResponse>>> getReceipts(
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String productId,
            @RequestParam(required = false) String variantId
    ) {
        return ResponseEntity.ok(ApiResponse.success(inventoryManagementService.getReceipts(date, productId, variantId)));
    }

    @GetMapping("/receipts/{receiptId}")
    public ResponseEntity<ApiResponse<ReceiptDetailResponse>> getReceiptDetail(@PathVariable String receiptId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryManagementService.getReceiptDetail(receiptId)));
    }

    @GetMapping("/receipt-options")
    public ResponseEntity<ApiResponse<ReceiptOptionsResponse>> getReceiptOptions() {
        return ResponseEntity.ok(ApiResponse.success(inventoryManagementService.getReceiptOptions()));
    }

    @GetMapping("/warehouse/{warehouseId}")
    public ResponseEntity<ApiResponse<List<InventoryItemResponse>>> getWarehouseInventory(@PathVariable String warehouseId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryManagementService.getWarehouseInventory(warehouseId)));
    }
}
