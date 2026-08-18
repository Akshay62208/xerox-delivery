package com.xerox.app.service;

import com.xerox.app.dto.OrderDtos.OrderResponse;
import com.xerox.app.entity.Order;
import com.xerox.app.entity.User;
import org.springframework.stereotype.Component;

@Component
public class OrderMapper {

    public OrderResponse toResponse(Order order) {
        OrderResponse dto = new OrderResponse();
        dto.setId(order.getId());

        User customer = order.getCustomer();
        dto.setCustomerId(customer.getId());
        dto.setCustomerName(customer.getName());
        dto.setCustomerPhone(customer.getPhone());

        User shop = order.getShop();
        if (shop != null) {
            dto.setShopId(shop.getId());
            dto.setShopName(shop.getShopName() != null ? shop.getShopName() : shop.getName());
        }

        User delivery = order.getDeliveryPerson();
        if (delivery != null) {
            dto.setDeliveryPersonId(delivery.getId());
            dto.setDeliveryPersonName(delivery.getName());
            dto.setDeliveryPersonPhone(delivery.getPhone());
        }

        dto.setOriginalFileName(order.getOriginalFileName());
        dto.setFileUrl(order.getFileUrl());

        dto.setCopies(order.getCopies());
        dto.setPrintColor(order.getPrintColor());
        dto.setPaperSize(order.getPaperSize());
        dto.setPrintSide(order.getPrintSide());
        dto.setBindingRequired(order.isBindingRequired());
        dto.setBindingType(order.getBindingType());
        dto.setAdditionalInstructions(order.getAdditionalInstructions());
        dto.setDeliveryLocation(order.getDeliveryLocation());
        dto.setEstimatedPrice(order.getEstimatedPrice());

        dto.setStatus(order.getStatus());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setUpdatedAt(order.getUpdatedAt());

        return dto;
    }
}
