package com.xerox.app.repository;

import com.xerox.app.entity.Order;
import com.xerox.app.entity.User;
import com.xerox.app.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomerOrderByCreatedAtDesc(User customer);
    List<Order> findByShopOrderByCreatedAtDesc(User shop);
    List<Order> findByDeliveryPersonOrderByCreatedAtDesc(User deliveryPerson);
    List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);
    List<Order> findAllByOrderByCreatedAtDesc();
}
