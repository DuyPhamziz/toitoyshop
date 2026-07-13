package com.example.inventory.service;

import com.example.exception.ResourceNotFoundException;
import com.example.inventory.dto.*;
import com.example.inventory.entity.*;
import com.example.inventory.repository.*;
import com.example.product.entity.Product;
import com.example.product.entity.ProductVariant;
import com.example.product.repository.ProductVariantRepository;
import com.example.product.entity.Category;
import com.example.product.repository.CategoryRepository;
import com.example.product.repository.ProductRepository;
import com.example.user.entity.UserAddress;
import com.example.user.repository.UserAddressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class InventoryManagementServiceImpl implements InventoryManagementService {

    private final SupplierRepository supplierRepository;
    private final UserAddressRepository userAddressRepository;
    private final StockEntryRepository stockEntryRepository;
    private final EntryDetailRepository entryDetailRepository;
    private final InventoryRepository inventoryRepository;
    private final WarehouseRepository warehouseRepository;
    private final ProductVariantRepository productVariantRepository;
    private final InventoryStockService inventoryStockService;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Override
                @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public SupplierResponse createSupplier(CreateSupplierRequest request) {
        UserAddress address = null;
        if (request.getAddressId() != null && !request.getAddressId().isBlank()) {
            address = userAddressRepository.findById(UUID.fromString(request.getAddressId()))
                    .orElseThrow(() -> new ResourceNotFoundException("Address", "id", request.getAddressId()));
        }

        Supplier supplier = Supplier.builder()
                .name(request.getName())
                .phone(request.getPhone())
                .address(address)
                .build();

        Supplier saved = supplierRepository.save(supplier);
        return SupplierResponse.builder()
                .id(saved.getId().toString())
                .name(saved.getName())
                .phone(saved.getPhone())
                .email(saved.getEmail())
                .addressId(saved.getAddress() != null ? saved.getAddress().getId().toString() : null)
                .createdAt(saved.getCreatedAt() != null ? saved.getCreatedAt().toString() : null)
                .build();
    }

    @Override
                @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public SupplierResponse updateSupplier(String id, UpdateSupplierRequest request) {
        Supplier supplier = supplierRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", "id", id));

        supplier.setName(request.getName());
        if (request.getPhone() != null) supplier.setPhone(request.getPhone());
        if (request.getEmail() != null) supplier.setEmail(request.getEmail());

        if (request.getAddressId() != null && !request.getAddressId().isBlank()) {
            UserAddress address = userAddressRepository.findById(UUID.fromString(request.getAddressId()))
                    .orElseThrow(() -> new ResourceNotFoundException("Address", "id", request.getAddressId()));
            supplier.setAddress(address);
        }

        Supplier saved = supplierRepository.save(supplier);
        return SupplierResponse.builder()
                .id(saved.getId().toString())
                .name(saved.getName())
                .phone(saved.getPhone())
                .email(saved.getEmail())
                .addressId(saved.getAddress() != null ? saved.getAddress().getId().toString() : null)
                .createdAt(saved.getCreatedAt() != null ? saved.getCreatedAt().toString() : null)
                .build();
    }

    @Override
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public void deleteSupplier(String id) {
        Supplier supplier = supplierRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", "id", id));
        supplierRepository.delete(supplier);
    }

    @Override
                @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    @Transactional(readOnly = true)
    public List<SupplierResponse> getSuppliers() {
        return supplierRepository.findAll().stream()
                .map(supplier -> SupplierResponse.builder()
                        .id(supplier.getId().toString())
                        .name(supplier.getName())
                        .phone(supplier.getPhone())
                        .email(supplier.getEmail())
                        .addressId(supplier.getAddress() != null ? supplier.getAddress().getId().toString() : null)
                        .createdAt(supplier.getCreatedAt() != null ? supplier.getCreatedAt().toString() : null)
                        .build())
                .toList();
    }

        @Override
                                @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
        public ReceiptResponse createReceipt(CreateReceiptRequest request) {
                Supplier supplier = supplierRepository.findById(UUID.fromString(request.getSupplierId()))
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", "id", request.getSupplierId()));

                UUID requestWarehouseId = null;
                if (request.getWarehouseId() != null && !request.getWarehouseId().isBlank()) {
                        requestWarehouseId = UUID.fromString(request.getWarehouseId());
                        warehouseRepository.findById(requestWarehouseId)
                                        .orElseThrow(() -> new ResourceNotFoundException("Warehouse", "id", request.getWarehouseId()));
                }

        StockEntry receipt = StockEntry.builder()
                .supplier(supplier)
                .receiptDate(request.getDate() != null ? OffsetDateTime.parse(request.getDate()) : OffsetDateTime.now())
                .totalAmount(BigDecimal.ZERO)
                                .note(request.getNote())
                .build();

        receipt = stockEntryRepository.save(receipt);

        BigDecimal total = BigDecimal.ZERO;
        List<ReceiptItemResponse> items = new ArrayList<>();

        for (CreateReceiptItemRequest itemRequest : request.getItems()) {
                        ProductVariant variant;
                        if (itemRequest.getVariantId() != null && !itemRequest.getVariantId().isBlank()) {
                                variant = productVariantRepository.findById(UUID.fromString(itemRequest.getVariantId()))
                                                .orElseThrow(() -> new ResourceNotFoundException("Variant", "id", itemRequest.getVariantId()));
                        } else if (itemRequest.getNewProduct() != null) {
                                variant = createProductAndVariant(itemRequest.getNewProduct(), itemRequest.getUnitPrice());
                        } else {
                                throw new com.example.exception.ValidationException("Each receipt item must have either variantId or newProduct");
                        }

                        UUID warehouseId = requestWarehouseId;
                        if (itemRequest.getWarehouseId() != null && !itemRequest.getWarehouseId().isBlank()) {
                                warehouseId = UUID.fromString(itemRequest.getWarehouseId());
                        }
                        inventoryStockService.increaseStock(variant.getId(), itemRequest.getQuantity(), warehouseId);

            EntryDetail entryDetail = EntryDetail.builder()
                    .id(new EntryDetailId(receipt.getId(), variant.getId()))
                    .entry(receipt)
                    .variant(variant)
                    .quantity(itemRequest.getQuantity())
                    .unitCost(itemRequest.getUnitPrice())
                    .build();
            entryDetailRepository.save(entryDetail);

            BigDecimal lineTotal = itemRequest.getUnitPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity()));
            total = total.add(lineTotal);
            items.add(ReceiptItemResponse.builder()
                    .variantId(itemRequest.getVariantId())
                    .quantity(itemRequest.getQuantity())
                    .unitPrice(itemRequest.getUnitPrice())
                    .build());
        }

        receipt.setTotalAmount(total);
        stockEntryRepository.save(receipt);

        return ReceiptResponse.builder()
                .id(receipt.getId().toString())
                .supplierId(supplier.getId().toString())
                .date(receipt.getReceiptDate() != null ? receipt.getReceiptDate().toString() : null)
                .totalAmount(total)
                .items(items)
                .build();
    }

    @Override
        @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    @Transactional(readOnly = true)
    public List<ReceiptListResponse> getReceipts(String date, String productId, String variantId) {
        List<StockEntry> entries = stockEntryRepository.findAllByOrderByReceiptDateDesc();
        LocalDate targetDate = (date != null && !date.isBlank()) ? LocalDate.parse(date) : null;
        UUID targetProductId = (productId != null && !productId.isBlank()) ? UUID.fromString(productId) : null;
        UUID targetVariantId = (variantId != null && !variantId.isBlank()) ? UUID.fromString(variantId) : null;

        List<ReceiptListResponse> result = new ArrayList<>();
        for (StockEntry entry : entries) {
            if (targetDate != null) {
                if (entry.getReceiptDate() == null || !entry.getReceiptDate().toLocalDate().equals(targetDate)) {
                    continue;
                }
            }

            List<EntryDetail> details = entryDetailRepository.findByEntryId(entry.getId());
            if (targetVariantId != null && details.stream().noneMatch(d -> d.getVariant().getId().equals(targetVariantId))) {
                continue;
            }
            if (targetProductId != null && details.stream().noneMatch(d -> d.getVariant().getProduct().getId().equals(targetProductId))) {
                continue;
            }

            result.add(ReceiptListResponse.builder()
                    .id(entry.getId().toString())
                    .supplierId(entry.getSupplier() != null ? entry.getSupplier().getId().toString() : null)
                    .supplierName(entry.getSupplier() != null ? entry.getSupplier().getName() : null)
                    .date(entry.getReceiptDate() != null ? entry.getReceiptDate().toString() : null)
                    .totalAmount(entry.getTotalAmount() != null ? entry.getTotalAmount() : BigDecimal.ZERO)
                    .build());
        }
        return result;
    }

    @Override
        @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    @Transactional(readOnly = true)
    public ReceiptDetailResponse getReceiptDetail(String receiptId) {
        StockEntry entry = stockEntryRepository.findById(UUID.fromString(receiptId))
                .orElseThrow(() -> new ResourceNotFoundException("Receipt", "id", receiptId));

        List<ReceiptDetailItemResponse> items = entryDetailRepository.findByEntryId(entry.getId())
                .stream()
                .map(detail -> {
                    ProductVariant variant = detail.getVariant();
                    Product product = variant.getProduct();
                    BigDecimal unitPrice = detail.getUnitCost() != null ? detail.getUnitCost() : BigDecimal.ZERO;
                    int quantity = detail.getQuantity() != null ? detail.getQuantity() : 0;
                    return ReceiptDetailItemResponse.builder()
                            .variantId(variant.getId().toString())
                            .sku(variant.getSku())
                            .productName(product != null ? product.getName() : null)
                            .quantity(quantity)
                            .unitPrice(unitPrice)
                            .lineTotal(unitPrice.multiply(BigDecimal.valueOf(quantity)))
                            .build();
                })
                .toList();

        return ReceiptDetailResponse.builder()
                .id(entry.getId().toString())
                .supplierId(entry.getSupplier() != null ? entry.getSupplier().getId().toString() : null)
                .supplierName(entry.getSupplier() != null ? entry.getSupplier().getName() : null)
                .date(entry.getReceiptDate() != null ? entry.getReceiptDate().toString() : null)
                .totalAmount(entry.getTotalAmount() != null ? entry.getTotalAmount() : BigDecimal.ZERO)
                .note(entry.getNote())
                .items(items)
                .build();
    }

    @Override
        @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    @Transactional(readOnly = true)
    public ReceiptOptionsResponse getReceiptOptions() {
        List<SimpleOptionResponse> suppliers = supplierRepository.findAll().stream()
                .sorted(Comparator.comparing(Supplier::getName, Comparator.nullsLast(String::compareToIgnoreCase)))
                .map(supplier -> SimpleOptionResponse.builder()
                        .id(supplier.getId().toString())
                        .label(supplier.getName())
                        .build())
                .toList();

        List<SimpleOptionResponse> warehouses = warehouseRepository.findAll().stream()
                .sorted(Comparator.comparing(Warehouse::getName, Comparator.nullsLast(String::compareToIgnoreCase)))
                .map(warehouse -> SimpleOptionResponse.builder()
                        .id(warehouse.getId().toString())
                        .label(warehouse.getName())
                        .build())
                .toList();

        Set<UUID> seenVariantIds = new HashSet<>();
        List<VariantOptionResponse> variants = productVariantRepository.findAll().stream()
                .filter(variant -> variant.getDeletedAt() == null)
                .filter(variant -> seenVariantIds.add(variant.getId()))
                .sorted(Comparator.comparing(ProductVariant::getSku, Comparator.nullsLast(String::compareToIgnoreCase)))
                .map(variant -> VariantOptionResponse.builder()
                        .id(variant.getId().toString())
                        .productId(variant.getProduct() != null && variant.getProduct().getId() != null
                                ? variant.getProduct().getId().toString()
                                : null)
                        .sku(variant.getSku())
                        .productName(variant.getProduct() != null ? variant.getProduct().getName() : null)
                        .color(variant.getColor())
                        .size(variant.getSize())
                        .version(variant.getVersion())
                        .build())
                .toList();

        List<SimpleOptionResponse> categories = categoryRepository.findAll().stream()
                .filter(c -> Boolean.TRUE.equals(c.getIsActive()))
                .sorted(Comparator.comparing(com.example.product.entity.Category::getName, Comparator.nullsLast(String::compareToIgnoreCase)))
                .map(c -> SimpleOptionResponse.builder()
                        .id(c.getId().toString())
                        .label(c.getName())
                        .build())
                .toList();

        return ReceiptOptionsResponse.builder()
                .suppliers(suppliers)
                .warehouses(warehouses)
                .variants(variants)
                .categories(categories)
                .build();
    }

    @Override
        @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    @Transactional(readOnly = true)
    public List<InventoryItemResponse> getWarehouseInventory(String warehouseId) {
        return inventoryRepository.findByWarehouseId(UUID.fromString(warehouseId)).stream()
                .map(inventory -> InventoryItemResponse.builder()
                        .warehouseId(inventory.getWarehouse().getId().toString())
                        .variantId(inventory.getVariant().getId().toString())
                        .quantity(inventory.getQuantity())
                        .build())
                .toList();
    }

        private ProductVariant createProductAndVariant(NewProductReceiptItemRequest req, java.math.BigDecimal unitCost) {
                com.example.product.entity.Category category = null;
        if (req.getCategoryId() != null && !req.getCategoryId().isBlank()) {
            category = categoryRepository.findById(UUID.fromString(req.getCategoryId())).orElse(null);
        }

        String slug = req.getProductName().toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                + "-" + System.currentTimeMillis();

        Product product = Product.builder()
                .name(req.getProductName())
                .slug(slug)
                .isActive(true)
                .category(category)
                .build();
        product = productRepository.save(product);

        String sku = (req.getSku() != null && !req.getSku().isBlank())
                ? req.getSku()
                : "SKU-" + product.getId().toString().substring(0, 8).toUpperCase();

        ProductVariant variant = ProductVariant.builder()
                .product(product)
                .sku(sku)
                .price(req.getPrice() != null ? req.getPrice() : unitCost)
                .isActive(true)
                .build();
        return productVariantRepository.save(variant);
    }
}
