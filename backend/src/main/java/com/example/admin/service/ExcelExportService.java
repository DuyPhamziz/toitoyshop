package com.example.admin.service;

import com.example.order.entity.Order;
import com.example.order.repository.OrderRepository;
import com.example.product.entity.Product;
import com.example.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExcelExportService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public ByteArrayInputStream exportOrdersCsv() {
        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc(org.springframework.data.domain.Pageable.unpaged()).getContent();

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            // Write UTF-8 BOM so Excel opens Vietnamese characters correctly
            out.write(0xEF);
            out.write(0xBB);
            out.write(0xBF);

            writer.println("Mã đơn hàng,Khách hàng,Email,SĐT,Tổng tiền (VNĐ),Trạng thái,Ngày tạo");

            for (Order order : orders) {
                String customerName = order.getUser() != null ? (order.getUser().getFirstName() + " " + order.getUser().getLastName()).trim() : "N/A";
                String email = order.getUser() != null ? order.getUser().getEmail() : "";
                String phone = order.getShippingPhone() != null ? order.getShippingPhone() : "";
                String total = order.getTotal() != null ? order.getTotal().toString() : "0";
                String status = order.getStatus() != null ? order.getStatus() : "PENDING";
                String createdAt = order.getCreatedAt() != null ? order.getCreatedAt().toString() : "";

                writer.printf("\"%s\",\"%s\",\"%s\",\"%s\",%s,\"%s\",\"%s\"\n",
                        order.getId(),
                        customerName.replace("\"", "\"\""),
                        email,
                        phone,
                        total,
                        status,
                        createdAt);
            }
            writer.flush();
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xuất file báo cáo đơn hàng CSV", e);
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    @Transactional(readOnly = true)
    public ByteArrayInputStream exportProductsCsv() {
        List<Product> products = productRepository.findAll();

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            out.write(0xEF);
            out.write(0xBB);
            out.write(0xBF);

            writer.println("Mã sản phẩm,Tên sản phẩm,Danh mục,Giá bán (VNĐ),Tồn kho,Trạng thái");

            for (Product p : products) {
                String categoryName = p.getCategory() != null ? p.getCategory().getName() : "Khác";
                String price = p.getCurrentPrice() != null ? p.getCurrentPrice().toString() : "0";
                int stock = p.getStockQuantity() != null ? p.getStockQuantity() : 0;
                String status = Boolean.TRUE.equals(p.getIsActive()) ? "Đang bán" : "Ngừng bán";

                writer.printf("\"%s\",\"%s\",\"%s\",%s,%d,\"%s\"\n",
                        p.getId(),
                        p.getName().replace("\"", "\"\""),
                        categoryName.replace("\"", "\"\""),
                        price,
                        stock,
                        status);
            }
            writer.flush();
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xuất file báo cáo sản phẩm CSV", e);
        }

        return new ByteArrayInputStream(out.toByteArray());
    }
}
