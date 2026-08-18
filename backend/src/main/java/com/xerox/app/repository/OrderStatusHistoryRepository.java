package com.xerox.app.repository;

import com.xerox.app.entity.Order;
import com.xerox.app.entity.OrderStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderStatusHistoryRepository extends JpaRepository<OrderStatusHistory, Long> {
    List<OrderStatusHistory> findByOrderOrderByTimestampAsc(Order order);
}
