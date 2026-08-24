package com.xerox.app.controller;

import com.xerox.app.dto.OrderDtos.AssignDeliveryRequest;
import com.xerox.app.dto.OrderDtos.AssignShopRequest;
import com.xerox.app.dto.OrderDtos.OrderResponse;
import com.xerox.app.entity.User;
import com.xerox.app.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.xerox.app.enums.Role;
import com.xerox.app.repository.UserRepository;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    @GetMapping("/stats")
    public ResponseEntity<Long> getRegisteredStudents() {
        return ResponseEntity.ok(userRepository.countByRole(Role.CUSTOMER));
    }

    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<OrderResponse> getOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getOrderById(orderId));
    }

    @GetMapping("/shops")
    public ResponseEntity<List<User>> getShops() {
        return ResponseEntity.ok(orderService.getAvailableShops());
    }

    @GetMapping("/delivery-persons")
    public ResponseEntity<List<User>> getDeliveryPersons() {
        return ResponseEntity.ok(orderService.getAvailableDeliveryPersons());
    }

    @PatchMapping("/orders/{orderId}/assign-shop")
    public ResponseEntity<OrderResponse> assignShop(
            @PathVariable Long orderId, @Valid @RequestBody AssignShopRequest request) {
        return ResponseEntity.ok(orderService.assignShop(orderId, request.getShopId()));
    }

    @PatchMapping("/orders/{orderId}/assign-delivery")
    public ResponseEntity<OrderResponse> assignDelivery(
            @PathVariable Long orderId, @Valid @RequestBody AssignDeliveryRequest request) {
        return ResponseEntity.ok(orderService.assignDeliveryPerson(orderId, request.getDeliveryPersonId()));
    }
}
