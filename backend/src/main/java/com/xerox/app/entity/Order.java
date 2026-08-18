package com.xerox.app.entity;

import com.xerox.app.enums.*;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ---------------- Relationships ----------------

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private User customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shop_id")
    private User shop; // role == SHOP

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "delivery_person_id")
    private User deliveryPerson; // role == DELIVERY

    // ---------------- Document ----------------

    @Column(nullable = false)
    private String originalFileName;

    @Column(nullable = false)
    private String storedFileName; // name on disk

    @Column(nullable = false)
    private String fileUrl; // relative path served by backend

    private Long fileSizeBytes;

    // ---------------- Print requirements ----------------

    @Column(nullable = false)
    private Integer copies;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PrintColor printColor;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaperSize paperSize;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PrintSide printSide;

    @Column(nullable = false)
    private boolean bindingRequired;

    @Enumerated(EnumType.STRING)
    private BindingType bindingType;

    @Column(length = 1000)
    private String additionalInstructions;

    // ---------------- Delivery ----------------

    @Column(nullable = false, length = 500)
    private String deliveryLocation;

    // ---------------- Pricing ----------------

    private Double estimatedPrice;

    // ---------------- Workflow ----------------

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private OrderStatus status = OrderStatus.PLACED;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt;

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
