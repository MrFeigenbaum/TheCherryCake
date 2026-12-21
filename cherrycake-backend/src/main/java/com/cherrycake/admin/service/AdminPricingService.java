package com.cherrycake.admin.service;

import com.cherrycake.admin.dto.AdminDtos.AdminProductResponse;
import com.cherrycake.admin.dto.AdminDtos.AvailabilityRequest;
import com.cherrycake.admin.dto.AdminDtos.PriceRequest;
import com.cherrycake.common.exception.NotFoundException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Admin per-region product pricing (conventional units) and stock availability management.
@Service
@Transactional
public class AdminPricingService
{
    private final JdbcTemplate jdbc;
    private final AdminProductService products;
    private final AdminRegionService regions;

    public AdminPricingService
    (
        JdbcTemplate jdbc,
        AdminProductService products,
        AdminRegionService regions
    )
    {
        this.jdbc = jdbc;
        this.products = products;
        this.regions = regions;
    }

    public AdminProductResponse updatePrice(Long productId, String regionCode, PriceRequest request)
    {
        Long regionId = regions.requireRegionId(regionCode);
        if (!products.productExists(productId))
            throw new NotFoundException("Product " + productId + " not found");
        int updated = jdbc.update
        (
            "UPDATE regional_prices SET price = ?, in_stock = ? WHERE product_id = ? AND region_id = ?",
            request.price(),
            request.inStock(),
            productId,
            regionId
        );
        if (updated == 0)
        {
            jdbc.update
            (
                "INSERT INTO regional_prices (product_id, region_id, price, in_stock) VALUES (?, ?, ?, ?)",
                productId,
                regionId,
                request.price(),
                request.inStock()
            );
        }
        return products.getProduct(productId);
    }

    public AdminProductResponse updateAvailability
    (
        Long productId,
        String regionCode,
        AvailabilityRequest request
    )
    {
        Long regionId = regions.requireRegionId(regionCode);
        int updated = jdbc.update
        (
            "UPDATE regional_prices SET in_stock = ? WHERE product_id = ? AND region_id = ?",
            request.inStock(),
            productId,
            regionId
        );
        if (updated == 0)
            throw new NotFoundException("Product " + productId + " has no price in region " + regionCode);
        return products.getProduct(productId);
    }
}