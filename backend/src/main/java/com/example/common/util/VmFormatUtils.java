package com.example.common.util;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Formatting utilities cho tiền tệ VND và ngày giờ Việt Nam.
 * Dùng chung cho tất cả Response DTO.
 */
public final class VmFormatUtils {

    /** ZoneId của Việt Nam (UTC+7, không có daylight saving). */
    public static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    /** Format thời gian: dd/MM/yyyy HH:mm:ss (VD: 30/03/2026 14:30:00) */
    public static final DateTimeFormatter DATETIME_FMT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss").withZone(VIETNAM_ZONE);

    /** Format ngày: dd/MM/yyyy (VD: 30/03/2026) */
    public static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy").withZone(VIETNAM_ZONE);

    /** Format giờ: HH:mm:ss (VD: 14:30:00) */
    public static final DateTimeFormatter TIME_FMT =
            DateTimeFormatter.ofPattern("HH:mm:ss").withZone(VIETNAM_ZONE);

    private VmFormatUtils() {}

    // ─── Tiền tệ VND ───────────────────────────────────────────────────────────

    /**
     * Format số thành chuỗi VND có dấu chấm phân ngăn.
     * VD: 150000  → "150.000"
     *     1234567 → "1.234.567"
     */
    public static String formatVnd(BigDecimal amount) {
        if (amount == null) return null;
        return NumberFormat.getNumberInstance(Locale.forLanguageTag("vi")).format(amount);
    }

    /**
     * Format số thành chuỗi VND với ký hiệu ₫.
     * VD: 150000  → "150.000 ₫"
     *     1234567 → "1.234.567 ₫"
     */
    public static String formatVndSymbol(BigDecimal amount) {
        if (amount == null) return null;
        return formatVnd(amount) + " ₫";
    }

    // ─── Ngày giờ ─────────────────────────────────────────────────────────────

    /**
     * Format OffsetDateTime sang chuỗi ngày-giờ Việt Nam.
     * VD: 2026-03-30T07:30:00+07:00 → "30/03/2026 07:30:00"
     */
    public static String formatDatetime(OffsetDateTime dt) {
        if (dt == null) return null;
        return ZonedDateTime.ofInstant(dt.toInstant(), VIETNAM_ZONE).format(DATETIME_FMT);
    }

    /**
     * Format OffsetDateTime sang chuỗi ngày Việt Nam (không giờ).
     * VD: 2026-03-30T07:30:00+07:00 → "30/03/2026"
     */
    public static String formatDate(OffsetDateTime dt) {
        if (dt == null) return null;
        return ZonedDateTime.ofInstant(dt.toInstant(), VIETNAM_ZONE).format(DATE_FMT);
    }

    // ─── Batch helpers ─────────────────────────────────────────────────────────

    /**
     * Map nhiều variantId → stock quantity trong 1 câu truy vấn.
     * Dùng cho N+1 elimination khi map nhiều VariantResponse.
     */
    public static Map<UUID, Integer> toStockMap(java.util.function.Function<java.util.List<UUID>, java.util.List<com.example.inventory.entity.Inventory>> inventoryFetcher,
                                                java.util.List<UUID> variantIds) {
        if (variantIds == null || variantIds.isEmpty()) return Map.of();
        return inventoryFetcher.apply(variantIds).stream()
                .collect(Collectors.groupingBy(
                        inv -> inv.getId().getVariantId(),
                        Collectors.reducing(
                                0,
                                inv -> Math.max(0, inv.getQuantity() - inv.getReservedQuantity()),
                                Integer::sum
                        )
                ));
    }
}
