package com.cherrycake.admin.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Locale;
import org.springframework.jdbc.support.KeyHolder;

final class AdminJdbcSupport
{
    private AdminJdbcSupport() {}

    static String normalizeCode(String code)
    { return code == null ? "" : code.trim().toUpperCase(Locale.ROOT); }

    static Long requireKey(KeyHolder keys)
    {
        Number key = keys.getKey();
        if (key == null)
            throw new IllegalStateException("Database did not return the generated id");
        return key.longValue();
    }

    static String blankToNull(String value)
    { return value == null || value.isBlank() ? null : value.trim(); }

    static BigDecimal toLocal(BigDecimal conventionalUnits, BigDecimal exchangeRate)
    { return conventionalUnits.multiply(exchangeRate).setScale(2, RoundingMode.HALF_UP); }
}