package com.xerox.app.controller;

import com.xerox.app.entity.Order;
import com.xerox.app.entity.User;
import com.xerox.app.enums.Role;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.xerox.app.dto.OrderDtos.CreateOrderRequest;
import com.xerox.app.dto.OrderDtos.OrderResponse;
import com.xerox.app.security.UserPrincipal;
import com.xerox.app.service.FileStorageService;
import com.xerox.app.service.OrderService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final ObjectMapper objectMapper;
    private final FileStorageService fileStorageService;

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

    @GetMapping("/{orderId}/file")
    public ResponseEntity<Resource> getOrderFile(
            @PathVariable Long orderId,
            @AuthenticationPrincipal UserPrincipal principal) throws Exception {

        Order order = orderService.getOrderEntity(orderId);

        User user = principal.getUser();

        boolean allowed = user.getRole() == Role.ADMIN
                || (order.getCustomer() != null
                        && order.getCustomer().getId().equals(user.getId()))
                || (order.getShop() != null
                        && order.getShop().getId().equals(user.getId()))
                || (order.getDeliveryPerson() != null
                        && order.getDeliveryPerson().getId().equals(user.getId()));

        if (!allowed) {
            return ResponseEntity.status(403).build();
        }

        Path uploadPath = Paths.get(fileStorageService.getUploadDir())
                .toAbsolutePath()
                .normalize();

        Path filePath = uploadPath
                .resolve(order.getStoredFileName())
                .normalize();

        // Prevent path traversal
        if (!filePath.startsWith(uploadPath)) {
            return ResponseEntity.status(403).build();
        }

        Resource resource = new UrlResource(filePath.toUri());

        if (!resource.exists() || !resource.isReadable()) {
            return ResponseEntity.notFound().build();
        }

        String contentType = Files.probeContentType(filePath);

        if (contentType == null) {
            contentType = "application/octet-stream";
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + order.getOriginalFileName() + "\"")
                .body(resource);
    }
}
