package com.xerox.app.enums;

/**
 * Full order lifecycle, matching the required workflow:
 * CUSTOMER submits -> ADMIN assigns shop + delivery -> SHOP prints ->
 * DELIVERY picks up -> DELIVERY delivers -> CUSTOMER receives
 */
public enum OrderStatus {
    PLACED,              // Customer submitted the order
    SHOP_ASSIGNED,        // Admin assigned a xerox shop (delivery may or may not be assigned yet)
    DELIVERY_ASSIGNED,    // Admin assigned a delivery person
    PRINTING,             // Shop has started printing
    READY_FOR_PICKUP,     // Shop marked the order as printed / ready
    PICKED_UP,            // Delivery person collected the printed documents
    OUT_FOR_DELIVERY,     // Delivery person is en route
    DELIVERED,            // Customer received the order
    CANCELLED
}
