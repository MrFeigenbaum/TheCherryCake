package com.cherrycake.admin.service;

import static com.cherrycake.admin.service.AdminJdbcSupport.requireKey;

import com.cherrycake.admin.dto.AdminDtos.AdminCategoryResponse;
import com.cherrycake.admin.dto.AdminDtos.CategoryRequest;
import com.cherrycake.common.exception.ConflictException;
import com.cherrycake.common.exception.NotFoundException;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Admin category management: listing with product counts, creation, reordering, and safe deletion.
@Service
@Transactional
public class AdminCategoryService
{
    private final JdbcTemplate jdbc;

    public AdminCategoryService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Transactional(readOnly = true)
    public List<AdminCategoryResponse> getCategories()
    {
        return jdbc.query
        (
            "SELECT c.id, c.name, c.sort_order, " +
            "(SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count " +
            "FROM categories c ORDER BY c.sort_order, c.id",
            (rs, i) -> new AdminCategoryResponse
            (
                rs.getLong("id"),
                rs.getString("name"),
                rs.getInt("sort_order"),
                rs.getLong("product_count")
            )
        );
    }

    public AdminCategoryResponse createCategory(CategoryRequest request)
    {
        KeyHolder keys = new GeneratedKeyHolder();
        jdbc.update
        (
            con ->
            {
                var ps = con.prepareStatement
                (
                    "INSERT INTO categories (name, sort_order) VALUES (?, ?)",
                    new String[] { "id" }
                );
                ps.setString
                (
                    1,
                    request.name().trim()
                );
                ps.setInt(2, request.sortOrder());
                return ps;
            },
            keys
        );
        return getCategory(requireKey(keys));
    }

    public AdminCategoryResponse updateCategory(Long id, CategoryRequest request)
    {
        int updated = jdbc.update
        (
            "UPDATE categories SET name = ?, sort_order = ? WHERE id = ?",
            request.name().trim(),
            request.sortOrder(),
            id
        );
        if (updated == 0)
            throw new NotFoundException("Category " + id + " not found");
        return getCategory(id);
    }

    public void deleteCategory(Long id)
    {
        Integer products = jdbc.queryForObject
        (
            "SELECT COUNT(*) FROM products WHERE category_id = ?",
            Integer.class,
            id
        );
        if (products != null && products > 0)
        {
            throw new ConflictException("Category " +
            id +
            " still has " +
            products +
            " product(s); move or delete them first");
        }
        if (jdbc.update("DELETE FROM categories WHERE id = ?", id) == 0)
            throw new NotFoundException("Category " + id + " not found");
    }

    @Transactional(readOnly = true)
    public void requireCategory(Long categoryId)
    {
        Integer count = jdbc.queryForObject
        (
            "SELECT COUNT(*) FROM categories WHERE id = ?",
            Integer.class,
            categoryId
        );
        if (count == null || count == 0)
            throw new NotFoundException("Category " + categoryId + " not found");
    }

    private AdminCategoryResponse getCategory(Long id)
    {
        return getCategories()
        .stream()
        .filter(c -> c.id().equals(id))
        .findFirst()
        .orElseThrow(() -> new NotFoundException("Category " + id + " not found"));
    }
}