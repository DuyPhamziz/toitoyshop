package com.example.inventory.entity;

import com.example.product.entity.ProductVariant;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "entry_detail")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EntryDetail {

    @EmbeddedId
    private EntryDetailId id;

    @MapsId("entryId")
    @ManyToOne
    @JoinColumn(name = "receipt_id", nullable = false)
    private StockEntry entry;

    @MapsId("variantId")
    @ManyToOne
    @JoinColumn(name = "variant_id", nullable = false)
    private ProductVariant variant;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "unit_price", precision = 12, scale = 2)
    private BigDecimal unitCost;
}