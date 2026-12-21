package com.cherrycake.admin.service;

import static com.cherrycake.admin.service.AdminJdbcSupport.blankToNull;
import static com.cherrycake.admin.service.AdminJdbcSupport.requireKey;
import static com.cherrycake.admin.service.AdminJdbcSupport.toLocal;

import com.cherrycake.admin.dto.AdminDtos.AdminProductResponse;
import com.cherrycake.admin.dto.AdminDtos.AdminRegionResponse;
import com.cherrycake.admin.dto.AdminDtos.ProductRequest;
import com.cherrycake.admin.dto.AdminDtos.RegionalPriceView;
import com.cherrycake.common.exception.NotFoundException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Admin product catalog management: listing with regional price views, creation across all regions,
 * metadata updates, and order-history-safe deletion.
 */
@Service
@Transactional
public class AdminProductService
{
    private final JdbcTemplate jdbc;
    private final AdminCategoryService categories;
    private final AdminRegionService regions;

    public AdminProductService
    (
        JdbcTemplate jdbc,
        AdminCategoryService categories,
        AdminRegionService regions
    )
    {
        this.jdbc = jdbc;
        this.categories = categories;
        this.regions = regions;
    }

    @Transactional(readOnly = true)
    public List<AdminProductResponse> getProducts()
    {
        List<AdminRegionResponse> allRegions = regions.getRegions();
        Map<Long, Map<Long, PriceRow>> prices = new HashMap<>();
        jdbc.query
        (
            "SELECT product_id, region_id, price, in_stock FROM regional_prices",
            rs ->
            {
                prices.computeIfAbsent
                (
                    rs.getLong("product_id"),
                    k -> new HashMap<>()
                )
                .put
                (
                    rs.getLong("region_id"),
                    new PriceRow(rs.getBigDecimal("price"), rs.getBoolean("in_stock"))
                );
            }
        );
        return jdbc.query
        (
            "SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description, p.photo_url " +
            "FROM products p JOIN categories c ON c.id = p.category_id ORDER BY p.id",
            (rs, i) ->
            {
                long productId = rs.getLong("id");
                Map<Long, PriceRow> productPrices = prices.getOrDefault(productId, Map.of());
                List<RegionalPriceView> views = new ArrayList<>();
                for (AdminRegionResponse region : allRegions)
                {
                    PriceRow row = productPrices.get(region.id());
                    if (row != null)
                    {
                        views.add
                        (
                            new RegionalPriceView
                            (
                                region.code(),
                                region.currencyCode(),
                                row.price(),
                                toLocal(row.price(), region.exchangeRate()),
                                row.inStock()
                            )
                        );
                    }
                }
                return new AdminProductResponse
                (
                    productId,
                    rs.getLong("category_id"),
                    rs.getString("category_name"),
                    rs.getString("name"),
                    rs.getString("description"),
                    rs.getString("photo_url"),
                    views
                );
            }
        );
    }

    @Transactional(readOnly = true)
    public AdminProductResponse getProduct(Long id)
    {
        return getProducts()
        .stream()
        .filter(p -> p.id().equals(id))
        .findFirst()
        .orElseThrow(() -> new NotFoundException("Product " + id + " not found"));
    }

    /**
     * Creates the product and a price row in every region (same CU price, in stock), so the product
     * is immediately visible in all 17 countries. Per-region prices can then be changed one by one.
     */
    public AdminProductResponse createProduct(ProductRequest request)
    {
        categories.requireCategory(request.categoryId());
        BigDecimal price = request.price() == null ? BigDecimal.ZERO : request.price();
        KeyHolder keys = new GeneratedKeyHolder();
        jdbc.update
        (
            con ->
            {
                var ps = con.prepareStatement
                (
                    "INSERT INTO products (category_id, name, description, photo_url) VALUES (?, ?, ?, ?)",
                    new String[] { "id" }
                );
                ps.setLong(1, request.categoryId());
                ps.setString
                (
                    2,
                    request.name().trim()
                );
                ps.setString(3, blankToNull(request.description()));
                ps.setString(4, blankToNull(request.photoUrl()));
                return ps;
            },
            keys
        );
        Long productId = requireKey(keys);
        jdbc.update
        (
            "INSERT INTO regional_prices (product_id, region_id, price, in_stock) " +
            "SELECT ?, r.id, ?, TRUE FROM regions r",
            productId,
            price
        );
        return getProduct(productId);
    }

    public AdminProductResponse updateProduct(Long id, ProductRequest request)
    {
        categories.requireCategory(request.categoryId());
        int updated = jdbc.update
        (
            "UPDATE products SET category_id = ?, name = ?, description = ?, photo_url = ? WHERE id = ?",
            request.categoryId(),
            request.name().trim(),
            blankToNull(request.description()),
            blankToNull(request.photoUrl()),
            id
        );
        if (updated == 0)
            throw new NotFoundException("Product " + id + " not found");
        return getProduct(id);
    }

    /**
     * Deleting a product that was ever ordered would break order history, so such a product is only
     * hidden (out of stock everywhere). A never-ordered product is removed together with its prices
     * and modifiers (ON DELETE CASCADE).
     *
     * @return true when the product was deleted, false when it was hidden instead
     */
    public boolean deleteProduct(Long id)
    {
        Integer ordered = jdbc.queryForObject
        (
            "SELECT COUNT(*) FROM order_items WHERE product_id = ?",
            Integer.class,
            id
        );
        if (ordered != null && ordered > 0)
        {
            int hidden = jdbc.update
            (
                "UPDATE regional_prices SET in_stock = FALSE WHERE product_id = ?",
                id
            );
            if (hidden == 0 && !productExists(id))
                throw new NotFoundException("Product " + id + " not found");
            return false;
        }
        if (jdbc.update("DELETE FROM products WHERE id = ?", id) == 0)
            throw new NotFoundException("Product " + id + " not found");
        return true;
    }

    @Transactional(readOnly = true)
    public boolean productExists(Long id)
    {
        Integer count = jdbc.queryForObject
        (
            "SELECT COUNT(*) FROM products WHERE id = ?",
            Integer.class,
            id
        );
        return count != null && count > 0;
    }

    private record PriceRow(BigDecimal price, boolean inStock) {}
}