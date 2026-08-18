package com.xerox.app.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.xerox.app.dto.OrderDtos.CreateOrderRequest;
import com.xerox.app.dto.OrderDtos.OrderResponse;
import com.xerox.app.security.UserPrincipal;
import com.xerox.app.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final ObjectMapper objectMapper;

    /**
     * Multipart endpoint: field "file" = the PDF/photo, field "order" = JSON string
     * matching CreateOrderRequest.
     */
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<OrderResponse> createOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart("file") MultipartFile file,
            @RequestPart("order") String orderJson) throws Exception {

        CreateOrderRequest request = objectMapper.readValue(orderJson, CreateOrderRequest.class);
        OrderResponse response = orderService.createOrder(principal.getUser().getId(), request, file);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my")
    public ResponseEntity<List<OrderResponse>> getMyOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(orderService.getOrdersForCustomer(principal.getUser().getId()));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getOrderById(orderId));
    }
}
