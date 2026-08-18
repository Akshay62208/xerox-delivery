package com.xerox.app.websocket;

import com.xerox.app.dto.OrderDtos.OrderResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public void notifyAdminNewOrder(OrderResponse order) {
        messagingTemplate.convertAndSend("/topic/admin", order);
    }

    public void notifyShopAssigned(Long shopId, OrderResponse order) {
        messagingTemplate.convertAndSend("/topic/shop/" + shopId, order);
    }

    public void notifyDeliveryAssigned(Long deliveryPersonId, OrderResponse order) {
        messagingTemplate.convertAndSend("/topic/delivery/" + deliveryPersonId, order);
    }

    public void notifyCustomerStatusUpdate(Long customerId, OrderResponse order) {
        messagingTemplate.convertAndSend("/topic/customer/" + customerId, order);
    }
}
