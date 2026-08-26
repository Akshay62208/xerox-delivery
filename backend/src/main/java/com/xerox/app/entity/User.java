package com.xerox.app.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.xerox.app.enums.Role;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Single User table used for all 4 roles: CUSTOMER, ADMIN, SHOP, DELIVERY.
 * For SHOP role, `shopName` and `address` describe the xerox shop itself.
 * For DELIVERY role, `address` can represent their base location.
 */
@Entity
@Table(name = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    @JsonIgnore
    private String password;

    @Column(nullable = false)
    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    // Used only when role == SHOP (business name of the xerox shop)
    private String shopName;

    // Address / base location for SHOP or DELIVERY, and default address for
    // CUSTOMER
    @Column(length = 500)
    private String address;

    @Builder.Default
    @Column(nullable = false)
    private boolean emailVerified = false;

    @Builder.Default
    @Column(nullable = false)
    private boolean phoneVerified = false;

    @Builder.Default
    private boolean active = true;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
