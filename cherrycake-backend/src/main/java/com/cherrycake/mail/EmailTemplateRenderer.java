package com.cherrycake.mail;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// Loads, caches, and interpolates classpath email templates alongside HTML escaping and money formatting.
final class EmailTemplateRenderer
{
    private static final String DEFAULT_APP_URL = "http://localhost:5173";
    private static final String TEMPLATE_ROOT = "mail/templates/";
    private static final Pattern PLACEHOLDER_PATTERN = Pattern.compile("\\{\\{([a-zA-Z0-9_]+)\\}\\}");
    private static final Map<String, String> TEMPLATE_CACHE = new ConcurrentHashMap<>();
    private EmailTemplateRenderer() {}

    static String render(String templateName, Map<String, String> variables)
    {
        String template = loadTemplate(templateName);
        Matcher matcher = PLACEHOLDER_PATTERN.matcher(template);
        StringBuilder out = new StringBuilder(template.length() + 64);
        while (matcher.find())
        {
            String key = matcher.group(1);
            String replacement = variables.getOrDefault(key, "");
            matcher.appendReplacement(out, Matcher.quoteReplacement(replacement));
        }
        matcher.appendTail(out);
        return out.toString();
    }

    static String loadTemplate(String templateName)
    {
        return TEMPLATE_CACHE.computeIfAbsent
        (
            templateName,
            name ->
            {
                String resourcePath = TEMPLATE_ROOT + name;
                try (InputStream in = EmailTemplateRenderer.class.getClassLoader()
                .getResourceAsStream(resourcePath))
                {
                    if (in == null)
                        throw new IllegalStateException("Missing email template resource: " + resourcePath);
                    return new String(in.readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n");
                }
                catch (IOException ex)
                { throw new UncheckedIOException("Failed to load email template: " + resourcePath, ex); }
            }
        );
    }

    static String logoSrc(String baseUrl)
    {
        if (baseUrl != null && baseUrl.startsWith("https://"))
            return escapeHtml(baseUrl + "/android-chrome-192x192.png");
        return "cid:cherryLogo";
    }

    static String normalizeBaseUrl(String appUrl)
    {
        if (appUrl == null || appUrl.isBlank())
            return DEFAULT_APP_URL;
        String trimmed = appUrl.trim();
        return trimmed.endsWith("/") ? trimmed.substring(0, trimmed.length() - 1) : trimmed;
    }

    static String encodeParam(String value)
    { return URLEncoder.encode(value == null ? "" : value.trim(), StandardCharsets.UTF_8); }

    static int percent(BigDecimal rate)
    {
        if (rate == null)
            return 0;
        return rate.multiply(BigDecimal.valueOf(100)).setScale(0, RoundingMode.HALF_UP).intValue();
    }

    static String formatMoney(BigDecimal amount, String currencyCode)
    {
        BigDecimal safe = amount == null ? BigDecimal.ZERO : amount;
        DecimalFormatSymbols symbols = DecimalFormatSymbols.getInstance(Locale.US);
        DecimalFormat format = new DecimalFormat("#,##0.00", symbols);
        String code = currencyCode == null || currencyCode.isBlank() ? "" : " " + currencyCode.trim();
        return format.format(safe) + code;
    }

    static String escapeHtml(String value)
    {
        if (value == null)
            return "";
        StringBuilder out = new StringBuilder(value.length() + 16);
        for (int i = 0; i < value.length(); i++)
        {
            char c = value.charAt(i);
            switch (c)
            {
                case '&' -> out.append("&amp;");
                case '<' -> out.append("&lt;");
                case '>' -> out.append("&gt;");
                case '"' -> out.append("&quot;");
                case '\'' -> out.append("&#39;");
                default -> out.append(c);
            }
        }
        return out.toString();
    }
}