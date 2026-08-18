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
@RequestMapping("/api/shop")
@RequiredArgsConstructor
public class ShopController {

    private final OrderService orderService;

    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> getAssignedOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.getOrdersForShop(principal.getUser().getId()));
    }

    @PatchMapping("/orders/{orderId}/start-printing")
    public ResponseEntity<OrderResponse> startPrinting(
            @PathVariable Long orderId, @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.markPrinting(orderId, principal.getUser().getId()));
    }

    @PatchMapping("/orders/{orderId}/ready-for-pickup")
    public ResponseEntity<OrderResponse> markReady(
            @PathVariable Long orderId, @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.markReadyForPickup(orderId, principal.getUser().getId()));
    }
}
