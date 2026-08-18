package com.xerox.app.controller;

import com.xerox.app.dto.OrderDtos.OrderResponse;
import com.xerox.app.security.UserPrincipal;
import com.xerox.app.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/delivery")
@RequiredArgsConstructor
public class DeliveryController {

    private final OrderService orderService;

    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> getAssignedOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.getOrdersForDeliveryPerson(principal.getUser().getId()));
    }

    @PatchMapping("/orders/{orderId}/picked-up")
    public ResponseEntity<OrderResponse> markPickedUp(
            @PathVariable Long orderId, @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.markPickedUp(orderId, principal.getUser().getId()));
    }

    @PatchMapping("/orders/{orderId}/out-for-delivery")
    public ResponseEntity<OrderResponse> markOutForDelivery(
            @PathVariable Long orderId, @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.markOutForDelivery(orderId, principal.getUser().getId()));
    }

    @PatchMapping("/orders/{orderId}/delivered")
    public ResponseEntity<OrderResponse> markDelivered(
            @PathVariable Long orderId, @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.markDelivered(orderId, principal.getUser().getId()));
    }
}
