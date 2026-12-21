package com.cherrycake.order.service;

import com.cherrycake.catalog.entity.Product;
import com.cherrycake.catalog.entity.Region;
import com.cherrycake.common.exception.NotFoundException;
import com.cherrycake.fulfillment.service.FulfillmentChoice;
import com.cherrycake.order.dto.CreateOrderRequest;
import com.cherrycake.order.dto.OrderResponse;
import com.cherrycake.order.entity.Order;
import com.cherrycake.order.entity.OrderItem;
import com.cherrycake.pricing.dto.CalculateCartRequest;
import com.cherrycake.pricing.dto.CalculateCartResponse;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;

// Maps CreateOrderRequest + calculated cart lines into persistent Order entities and OrderResponse DTOs.
final class OrderMapper
{
    private OrderMapper() {}

    static Order buildOrder
    (
        CreateOrderRequest request,
        Region region,
        FulfillmentChoice fulfillment,
        CalculateCartResponse calculated,
        Map<Long, Product> productsById,
        String normalizedClientId,
        long sequenceNumber,
        Function<List<Long>, String> modifierSerializer
    )
    {
        Order order = new Order();
        LocalDateTime createdAt = LocalDateTime.now();
        order.setOrderNumber(String.format(Locale.ROOT, "CC-%d-%06d", createdAt.getYear(), sequenceNumber));
        order.setOrderDate(request.orderDate());
        order.setRegionId(region.getId());
        order.setCustomerName(request.customer().name().trim());
        order.setPhone(request.customer().phone().trim());
        order.setEmail(request.customer().email().trim());
        order.setSubtotal(calculated.subtotal());
        order.setVatRate(calculated.vatRate());
        order.setVatAmount(calculated.vatAmount());
        order.setAmountInclVat(calculated.amountInclVat());
        order.setDiscountRate(calculated.discountRate());
        order.setDiscountAmount(calculated.discountAmount());
        order.setDeliveryFee(calculated.deliveryFee());
        order.setTotal(calculated.total());
        order.setCurrencyCode(calculated.currencyCode());
        order.setCreatedAt(createdAt);
        order.setClientId(normalizedClientId);
        order.setFulfillmentType(fulfillment.type());
        order.setPickupPointId(fulfillment.pickupPointId());
        order.setDeliveryZoneId(fulfillment.deliveryZoneId());
        order.setTimeSlotId(fulfillment.timeSlotId());
        order.setComment(request.comment() == null || request.comment().isBlank() ? null : request.comment()
        .trim());
        List<CalculateCartResponse.Item> pricedItems = calculated.items();
        for (int i = 0; i < pricedItems.size(); i++)
        {
            CalculateCartResponse.Item priced = pricedItems.get(i);
            CalculateCartRequest.Item reqItem = request.items().get(i);
            Product product = productsById.get(priced.productId());
            if (product == null)
                throw new NotFoundException("Product " + priced.productId() + " not found");
            OrderItem item = new OrderItem();
            item.setProductId(priced.productId());
            item.setProductName(product.getName());
            item.setQuantity(priced.quantity());
            item.setUnitPrice(priced.unitPrice());
            item.setModifiersPrice(priced.modifiersPrice());
            item.setModifiersJson(modifierSerializer.apply(reqItem.modifierIds()));
            item.setLineTotal(priced.lineTotal());
            order.addItem(item);
        }
        return order;
    }

    static OrderResponse toResponse(Order order, String regionCode)
    {
        List<OrderResponse.Item> items = order.getItems()
        .stream()
        .map
        (
            i -> new OrderResponse.Item
            (
                i.getProductId(),
                i.getProductName(),
                i.getUnitPrice(),
                i.getModifiersPrice(),
                i.getQuantity(),
                i.getLineTotal()
            )
        )
        .toList();
        return new OrderResponse
        (
            order.getOrderNumber(),
            order.getOrderDate(),
            regionCode,
            new OrderResponse.Customer(order.getCustomerName(), order.getPhone(), order.getEmail()),
            items,
            order.getSubtotal(),
            order.getVatRate(),
            order.getVatAmount(),
            order.getAmountInclVat(),
            order.getDiscountRate(),
            order.getDiscountAmount(),
            order.getDeliveryFee(),
            order.getTotal(),
            order.getCurrencyCode(),
            order.getCreatedAt(),
            order.getFulfillmentType(),
            order.getPickupPointId(),
            order.getDeliveryZoneId(),
            order.getTimeSlotId(),
            order.getComment()
        );
    }
}