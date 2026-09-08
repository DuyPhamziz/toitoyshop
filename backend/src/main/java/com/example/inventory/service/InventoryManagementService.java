package com.example.inventory.service;

import com.example.inventory.dto.*;

import java.util.List;

public interface InventoryManagementService {

    SupplierResponse createSupplier(CreateSupplierRequest request);

    SupplierResponse updateSupplier(String id, UpdateSupplierRequest request);

    void deleteSupplier(String id);

    List<SupplierResponse> getSuppliers();

    ReceiptResponse createReceipt(CreateReceiptRequest request);

    List<ReceiptListResponse> getReceipts(String date, String productId, String variantId);

    ReceiptDetailResponse getReceiptDetail(String receiptId);

    ReceiptOptionsResponse getReceiptOptions();

    List<InventoryItemResponse> getWarehouseInventory(String warehouseId);
}
