package com.xerox.app.dto;

import com.xerox.app.enums.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

public class OrderDtos {

    /**
     * Sent as a form field named "order" (JSON string) alongside the multipart file
     * under field name "file" when creating an order.
     */
    @Data
    public static class CreateOrderRequest {
        @NotNull @Min(1)
        private Integer copies;

        @NotNull
        private PrintColor printColor;

        @NotNull
        private PaperSize paperSize;

        @NotNull
        private PrintSide printSide;

        @NotNull
        private Boolean bindingRequired;

        private BindingType bindingType; // required if bindingRequired == true

        @NotBlank
        private String deliveryLocation;

        private String additionalInstructions;
    }

    @Data
    public static class AssignShopRequest {
        @NotNull
        private Long shopId;
    }

    @Data
    public static class AssignDeliveryRequest {
        @NotNull
        private Long deliveryPersonId;
    }

    @Data
    public static class UpdateStatusRequest {
        @NotNull
        private OrderStatus status;
        private String note;
    }

    @Data
    public static class OrderResponse {
        private Long id;

        private Long customerId;
        private String customerName;
        private String customerPhone;

        private Long shopId;
        private String shopName;

        private Long deliveryPersonId;
        private String deliveryPersonName;
        private String deliveryPersonPhone;

        private String originalFileName;
        private String fileUrl;

        private Integer copies;
        private PrintColor printColor;
        private PaperSize paperSize;
        private PrintSide printSide;
        private boolean bindingRequired;
        private BindingType bindingType;
        private String additionalInstructions;
        private String deliveryLocation;
        private Double estimatedPrice;

        private OrderStatus status;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
