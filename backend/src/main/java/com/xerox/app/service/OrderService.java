package com.xerox.app.service;

import com.xerox.app.dto.OrderDtos.CreateOrderRequest;
import com.xerox.app.dto.OrderDtos.OrderResponse;
import com.xerox.app.entity.Order;
import com.xerox.app.entity.OrderStatusHistory;
import com.xerox.app.entity.User;
import com.xerox.app.enums.OrderStatus;
import com.xerox.app.enums.Role;
import com.xerox.app.exception.ResourceNotFoundException;
import com.xerox.app.repository.OrderRepository;
import com.xerox.app.repository.OrderStatusHistoryRepository;
import com.xerox.app.repository.UserRepository;
import com.xerox.app.service.FileStorageService.StoredFile;
import com.xerox.app.websocket.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final FileStorageService fileStorageService;
    private final PricingService pricingService;
    private final OrderMapper orderMapper;
    private final NotificationService notificationService;

    // ---------------- CUSTOMER ----------------

    @Transactional
    public OrderResponse createOrder(Long customerId, CreateOrderRequest request, MultipartFile file) {
        User customer = getUser(customerId, Role.CUSTOMER);

        if (Boolean.TRUE.equals(request.getBindingRequired()) && request.getBindingType() == null) {
            throw new IllegalArgumentException("Binding type is required when binding is requested.");
        }

        StoredFile stored = fileStorageService.store(file);

        Order order = Order.builder()
                .customer(customer)
                .originalFileName(stored.originalFileName())
                .storedFileName(stored.storedFileName())
                .fileUrl(stored.relativeUrl())
                .fileSizeBytes(stored.size())
                .copies(request.getCopies())
                .printColor(request.getPrintColor())
                .paperSize(request.getPaperSize())
                .printSide(request.getPrintSide())
                .bindingRequired(Boolean.TRUE.equals(request.getBindingRequired()))
                .bindingType(Boolean.TRUE.equals(request.getBindingRequired()) ? request.getBindingType() : null)
                .additionalInstructions(request.getAdditionalInstructions())
                .deliveryLocation(request.getDeliveryLocation())
                .status(OrderStatus.PLACED)
                .build();

        order.setEstimatedPrice(pricingService.estimate(order));

        order = orderRepository.save(order);
        logHistory(order, OrderStatus.PLACED, "Order placed by customer.");

        OrderResponse response = orderMapper.toResponse(order);
        notificationService.notifyAdminNewOrder(response);
        return response;
    }

    public List<OrderResponse> getOrdersForCustomer(Long customerId) {
        User customer = getUser(customerId, Role.CUSTOMER);
        return orderRepository.findByCustomerOrderByCreatedAtDesc(customer)
                .stream().map(orderMapper::toResponse).toList();
    }

    // ---------------- ADMIN ----------------

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(orderMapper::toResponse).toList();
    }

    public List<User> getAvailableShops() {
        return userRepository.findByRoleAndActiveTrue(Role.SHOP);
    }

    public List<User> getAvailableDeliveryPersons() {
        return userRepository.findByRoleAndActiveTrue(Role.DELIVERY);
    }

    @Transactional
    public OrderResponse assignShop(Long orderId, Long shopId) {
        Order order = getOrder(orderId);
        User shop = getUser(shopId, Role.SHOP);

        order.setShop(shop);
        if (order.getStatus() == OrderStatus.PLACED) {
            order.setStatus(OrderStatus.SHOP_ASSIGNED);
        }
        order = orderRepository.save(order);
        logHistory(order, order.getStatus(), "Assigned to xerox shop: " + shop.getShopName());

        OrderResponse response = orderMapper.toResponse(order);
        notificationService.notifyShopAssigned(shop.getId(), response);
        notificationService.notifyCustomerStatusUpdate(order.getCustomer().getId(), response);
        return response;
    }

    @Transactional
    public OrderResponse assignDeliveryPerson(Long orderId, Long deliveryPersonId) {
        Order order = getOrder(orderId);
        User deliveryPerson = getUser(deliveryPersonId, Role.DELIVERY);

        order.setDeliveryPerson(deliveryPerson);
        if (order.getStatus() == OrderStatus.SHOP_ASSIGNED || order.getStatus() == OrderStatus.PLACED) {
            order.setStatus(OrderStatus.DELIVERY_ASSIGNED);
        }
        order = orderRepository.save(order);
        logHistory(order, order.getStatus(), "Assigned to delivery person: " + deliveryPerson.getName());

        OrderResponse response = orderMapper.toResponse(order);
        notificationService.notifyDeliveryAssigned(deliveryPerson.getId(), response);
        notificationService.notifyCustomerStatusUpdate(order.getCustomer().getId(), response);
        return response;
    }

    // ---------------- SHOP ----------------

    public List<OrderResponse> getOrdersForShop(Long shopId) {
        User shop = getUser(shopId, Role.SHOP);
        return orderRepository.findByShopOrderByCreatedAtDesc(shop)
                .stream().map(orderMapper::toResponse).toList();
    }

    @Transactional
    public OrderResponse markPrinting(Long orderId, Long shopId) {
        Order order = getOrderOwnedByShop(orderId, shopId);
        order.setStatus(OrderStatus.PRINTING);
        order = orderRepository.save(order);
        logHistory(order, OrderStatus.PRINTING, "Shop started printing.");
        return pushCustomerUpdate(order);
    }

    @Transactional
    public OrderResponse markReadyForPickup(Long orderId, Long shopId) {
        Order order = getOrderOwnedByShop(orderId, shopId);
        order.setStatus(OrderStatus.READY_FOR_PICKUP);
        order = orderRepository.save(order);
        logHistory(order, OrderStatus.READY_FOR_PICKUP, "Printing complete. Ready for pickup.");

        OrderResponse response = pushCustomerUpdate(order);
        if (order.getDeliveryPerson() != null) {
            notificationService.notifyDeliveryAssigned(order.getDeliveryPerson().getId(), response);
        }
        return response;
    }

    // ---------------- DELIVERY ----------------

    public List<OrderResponse> getOrdersForDeliveryPerson(Long deliveryPersonId) {
        User deliveryPerson = getUser(deliveryPersonId, Role.DELIVERY);
        return orderRepository.findByDeliveryPersonOrderByCreatedAtDesc(deliveryPerson)
                .stream().map(orderMapper::toResponse).toList();
    }

    @Transactional
    public OrderResponse markPickedUp(Long orderId, Long deliveryPersonId) {
        Order order = getOrderOwnedByDelivery(orderId, deliveryPersonId);
        if (order.getStatus() != OrderStatus.READY_FOR_PICKUP) {
            throw new IllegalStateException("Order is not ready for pickup yet.");
        }
        order.setStatus(OrderStatus.PICKED_UP);
        order = orderRepository.save(order);
        logHistory(order, OrderStatus.PICKED_UP, "Delivery person collected the printed documents.");
        return pushCustomerUpdate(order);
    }

    @Transactional
    public OrderResponse markOutForDelivery(Long orderId, Long deliveryPersonId) {
        Order order = getOrderOwnedByDelivery(orderId, deliveryPersonId);
        order.setStatus(OrderStatus.OUT_FOR_DELIVERY);
        order = orderRepository.save(order);
        logHistory(order, OrderStatus.OUT_FOR_DELIVERY, "Out for delivery.");
        return pushCustomerUpdate(order);
    }

    @Transactional
    public OrderResponse markDelivered(Long orderId, Long deliveryPersonId) {
        Order order = getOrderOwnedByDelivery(orderId, deliveryPersonId);
        order.setStatus(OrderStatus.DELIVERED);
        order = orderRepository.save(order);
        logHistory(order, OrderStatus.DELIVERED, "Delivered to customer.");
        return pushCustomerUpdate(order);
    }

    // ---------------- SHARED ----------------

    public OrderResponse getOrderById(Long orderId) {
        return orderMapper.toResponse(getOrder(orderId));
    }

    public Order getOrderEntity(Long orderId) {
        return getOrder(orderId);
    }

    // ---------------- Helpers ----------------

    private OrderResponse pushCustomerUpdate(Order order) {
        OrderResponse response = orderMapper.toResponse(order);
        notificationService.notifyCustomerStatusUpdate(order.getCustomer().getId(), response);
        return response;
    }

    private void logHistory(Order order, OrderStatus status, String note) {
        historyRepository.save(OrderStatusHistory.builder()
                .order(order)
                .status(status)
                .note(note)
                .build());
    }

    private Order getOrder(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
    }

    private Order getOrderOwnedByShop(Long orderId, Long shopId) {
        Order order = getOrder(orderId);
        if (order.getShop() == null || !order.getShop().getId().equals(shopId)) {
            throw new IllegalStateException("This order is not assigned to your shop.");
        }
        return order;
    }

    private Order getOrderOwnedByDelivery(Long orderId, Long deliveryPersonId) {
        Order order = getOrder(orderId);
        if (order.getDeliveryPerson() == null || !order.getDeliveryPerson().getId().equals(deliveryPersonId)) {
            throw new IllegalStateException("This order is not assigned to you.");
        }
        return order;
    }

    private User getUser(Long userId, Role expectedRole) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        if (user.getRole() != expectedRole) {
            throw new IllegalArgumentException("User " + userId + " is not a " + expectedRole);
        }
        return user;
    }
}
