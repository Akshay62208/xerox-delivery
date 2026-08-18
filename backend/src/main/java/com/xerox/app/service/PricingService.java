package com.xerox.app.service;

import com.xerox.app.entity.Order;
import org.springframework.stereotype.Service;

@Service
public class PricingService {

    private static final double BW_A4_PAGE = 2.0;
    private static final double COLOUR_A4_PAGE = 10.0;
    private static final double A3_MULTIPLIER = 1.8;
    private static final double BACK_TO_BACK_DISCOUNT = 0.9; // slight discount per side for duplex
    private static final double SPIRAL_BINDING_COST = 30.0;
    private static final double STAPLE_BINDING_COST = 5.0;
    private static final double HARDCOVER_BINDING_COST = 120.0;
    private static final double SOFTCOVER_BINDING_COST = 60.0;

    /**
     * NOTE: page count isn't extracted from the uploaded file in this MVP (would require
     * a PDF parsing library). We estimate using a flat assumption of 1 "unit" per copy and
     * let the shop confirm final pricing after inspecting the document. This keeps the
     * estimate honest as a starting figure rather than a precise invoice.
     */
    public double estimate(Order order) {
        double perPage = order.getPrintColor().name().equals("COLOUR") ? COLOUR_A4_PAGE : BW_A4_PAGE;

        if (order.getPaperSize().name().equals("A3")) {
            perPage *= A3_MULTIPLIER;
        }

        double base = perPage * order.getCopies();

        if (order.getPrintSide().name().equals("BACK_TO_BACK")) {
            base *= BACK_TO_BACK_DISCOUNT;
        }

        double bindingCost = 0.0;
        if (order.isBindingRequired() && order.getBindingType() != null) {
            bindingCost = switch (order.getBindingType()) {
                case SPIRAL -> SPIRAL_BINDING_COST;
                case STAPLE -> STAPLE_BINDING_COST;
                case HARDCOVER -> HARDCOVER_BINDING_COST;
                case SOFTCOVER -> SOFTCOVER_BINDING_COST;
                case NONE -> 0.0;
            } * order.getCopies();
        }

        return Math.round((base + bindingCost) * 100.0) / 100.0;
    }
}
