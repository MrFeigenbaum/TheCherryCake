package com.cherrycake.admin.service;

import static com.cherrycake.admin.service.AdminJdbcSupport.normalizeCode;

import com.cherrycake.admin.dto.AdminDtos.AdminRegionResponse;
import com.cherrycake.admin.dto.AdminDtos.RegionRequest;
import com.cherrycake.common.exception.NotFoundException;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Admin region management: VAT rates and conventional-unit exchange rates across countries.
@Service
@Transactional
public class AdminRegionService
{
    private static final String REGION_SELECT = "SELECT id, code, name, currency_code, currency_symbol, vat_rate, exchange_rate FROM regions";

    private final JdbcTemplate jdbc;

    public AdminRegionService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Transactional(readOnly = true)
    public List<AdminRegionResponse> getRegions()
    {
        return jdbc.query
        (
            REGION_SELECT + " ORDER BY id",
            (rs, i) -> new AdminRegionResponse
            (
                rs.getLong("id"),
                rs.getString("code"),
                rs.getString("name"),
                rs.getString("currency_code"),
                rs.getString("currency_symbol"),
                rs.getBigDecimal("vat_rate"),
                rs.getBigDecimal("exchange_rate")
            )
        );
    }

    public AdminRegionResponse updateRegion(String code, RegionRequest request)
    {
        String normalized = normalizeCode(code);
        int updated = jdbc.update
        (
            "UPDATE regions SET vat_rate = ?, exchange_rate = ? WHERE code = ?",
            request.vatRate(),
            request.exchangeRate(),
            normalized
        );
        if (updated == 0)
            throw new NotFoundException("Region " + code + " not found");
        return getRegions()
        .stream()
        .filter(r -> r.code().equals(normalized))
        .findFirst()
        .orElseThrow(() -> new NotFoundException("Region " + code + " not found"));
    }

    @Transactional(readOnly = true)
    public Long requireRegionId(String code)
    {
        List<Long> ids = jdbc.queryForList
        (
            "SELECT id FROM regions WHERE code = ?",
            Long.class,
            normalizeCode(code)
        );
        if (ids.isEmpty())
            throw new NotFoundException("Region " + code + " not found");
        return ids.get(0);
    }
}