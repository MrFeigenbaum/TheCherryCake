package com.cherrycake.mail;

import static com.cherrycake.mail.EmailTemplateRenderer.encodeParam;
import static com.cherrycake.mail.EmailTemplateRenderer.escapeHtml;
import static com.cherrycake.mail.EmailTemplateRenderer.formatMoney;
import static com.cherrycake.mail.EmailTemplateRenderer.loadTemplate;
import static com.cherrycake.mail.EmailTemplateRenderer.logoSrc;
import static com.cherrycake.mail.EmailTemplateRenderer.normalizeBaseUrl;
import static com.cherrycake.mail.EmailTemplateRenderer.percent;
import static com.cherrycake.mail.EmailTemplateRenderer.render;

import com.cherrycake.fulfillment.entity.FulfillmentType;
import com.cherrycake.order.dto.OrderResponse;
import java.math.BigDecimal;
import java.util.Map;

// Assembles branded Dark Cherry Cake HTML and plain-text transactional emails from classpath templates.
public final class CherryCakeEmailTemplates
{
    private CherryCakeEmailTemplates() {}

    public record RenderedEmail
    (
        String subject,
        String html,
        String text
    ) {}

    public record OrderEmailDetails
    (
        OrderResponse order,
        String locationLabel,
        String timeSlotLabel
    ) {}

    public static RenderedEmail loginCode(String email, String code, String appUrl)
    {
        String baseUrl = normalizeBaseUrl(appUrl);
        String enterCodeUrl = baseUrl + "/account?email=" + encodeParam(email) + "&step=code";
        String autofillUrl = baseUrl +
        "/account?email=" +
        encodeParam(email) +
        "&code=" +
        encodeParam(code);
        String subject = code + " is your Cherry Cake sign-in code";
        String preheader = "Your Cherry Cake verification code is " + code + ". Valid for 5 minutes.";
        String hero = render("login-code-hero.html", Map.of("digitCells", renderDigitCells(code)));
        String body = render
        (
            "login-code-body.html",
            Map.of
            (
                "email",
                escapeHtml(email),
                "enterCodeUrl",
                escapeHtml(enterCodeUrl),
                "autofillUrl",
                escapeHtml(autofillUrl)
            )
        );
        String html = renderBaseLayout
        (
            preheader,
            "SECURITY &amp; ACCESS",
            logoSrc(baseUrl),
            hero,
            body,
            loadTemplate("login-code-info.html")
        );
        String text = render
        (
            "login-code.txt",
            Map.of
            (
                "code",
                code == null ? "" : code,
                "email",
                email == null ? "" : email,
                "enterCodeUrl",
                enterCodeUrl,
                "autofillUrl",
                autofillUrl
            )
        );
        return new RenderedEmail(subject, html, text);
    }

    public static RenderedEmail orderConfirmation(OrderEmailDetails details, String appUrl)
    {
        OrderResponse order = details.order();
        String baseUrl = normalizeBaseUrl(appUrl);
        String accountUrl = baseUrl + "/account";
        String totalFormatted = formatMoney(order.total(), order.currencyCode());
        String subject = "Order " + order.orderNumber() + " confirmed - Cherry Cake";
        String preheader = "Thank you for your Cherry Cake order " +
        order.orderNumber() +
        "! Total: " +
        totalFormatted;
        int vatPct = percent(order.vatRate());
        int discountPct = percent(order.discountRate());
        String hero = render
        (
            "order-confirmation-hero.html",
            Map.of
            (
                "customerName",
                escapeHtml(order.customer().name()),
                "orderNumber",
                escapeHtml(order.orderNumber())
            )
        );
        String body = render
        (
            "order-confirmation-body.html",
            Map.ofEntries
            (
                Map.entry("fulfillmentSummary", formatFulfillmentSummary(order, details.locationLabel())),
                Map.entry("dateAndTime", formatDateAndTime(order, details.timeSlotLabel())),
                Map.entry("customerName", escapeHtml(order.customer().name())),
                Map.entry("customerPhone", escapeHtml(order.customer().phone())),
                Map.entry("customerEmail", escapeHtml(order.customer().email())),
                Map.entry("region", escapeHtml(order.region())),
                Map.entry("itemsRows", renderOrderItems(order)),
                Map.entry("totalsRows", renderOrderTotals(order, vatPct, discountPct)),
                Map.entry("totalFormatted", escapeHtml(totalFormatted)),
                Map.entry("accountUrl", escapeHtml(accountUrl))
            )
        );
        String infoRows = render
        (
            "order-confirmation-info.html",
            Map.of("customerEmail", escapeHtml(order.customer().email()))
        );
        String html = renderBaseLayout(preheader, "ORDER RECEIPT", logoSrc(baseUrl), hero, body, infoRows);
        String text = buildOrderText(details, vatPct, discountPct, totalFormatted, accountUrl);
        return new RenderedEmail(subject, html, text);
    }

    private static String renderBaseLayout
    (
        String preheader,
        String eyebrow,
        String logoSrc,
        String heroContent,
        String bodyContent,
        String infoRows
    )
    {
        return render
        (
            "base-layout.html",
            Map.of
            (
                "preheader",
                escapeHtml(preheader),
                "eyebrow",
                eyebrow,
                "logoSrc",
                logoSrc,
                "heroContent",
                heroContent,
                "bodyContent",
                bodyContent,
                "infoRows",
                infoRows
            )
        );
    }

    private static String renderDigitCells(String code)
    {
        String raw = code == null ? "" : code.trim();
        StringBuilder cells = new StringBuilder();
        for (int i = 0; i < raw.length(); i++)
        {
            cells.append
            (
                render
                (
                    "fragments/digit-box.html",
                    Map.of("digit", escapeHtml(String.valueOf(raw.charAt(i))))
                )
            );
        }
        return cells.toString();
    }

    private static String renderOrderItems(OrderResponse order)
    {
        StringBuilder itemsRows = new StringBuilder();
        for (int i = 0; i < order.items().size(); i++)
        {
            OrderResponse.Item item = order.items().get(i);
            String borderBottom = i < order.items().size() - 1 ? "border-bottom:1px solid #35142d;" : "";
            boolean hasModifiers = item.modifiersPrice() != null && item.modifiersPrice()
            .compareTo(BigDecimal.ZERO) > 0;
            String modifiersLine = hasModifiers ? render
            (
                "fragments/order-item-modifiers.html",
                Map.of
                (
                    "modifiersPrice",
                    escapeHtml(formatMoney(item.modifiersPrice(), order.currencyCode()))
                )
            ) : "";
            itemsRows.append
            (
                render
                (
                    "fragments/order-item-row.html",
                    Map.of
                    (
                        "borderBottom",
                        borderBottom,
                        "productName",
                        escapeHtml(item.productName()),
                        "quantity",
                        String.valueOf(item.quantity()),
                        "unitPrice",
                        escapeHtml(formatMoney(item.unitPrice(), order.currencyCode())),
                        "modifiersLine",
                        modifiersLine,
                        "lineTotal",
                        escapeHtml(formatMoney(item.lineTotal(), order.currencyCode()))
                    )
                )
            );
        }
        return itemsRows.toString();
    }

    private static String renderOrderTotals(OrderResponse order, int vatPct, int discountPct)
    {
        StringBuilder totalsRows = new StringBuilder();
        totalsRows.append(summaryRow
        (
            "Subtotal",
            formatMoney(order.subtotal(), order.currencyCode()),
            "#fdf2f5"
        ));
        totalsRows.append
        (
            summaryRow
            (
                "VAT (" + vatPct + "%)",
                formatMoney(order.vatAmount(), order.currencyCode()),
                "#fdf2f5"
            )
        );
        if (order.discountAmount() != null && order.discountAmount().compareTo(BigDecimal.ZERO) > 0)
        {
            totalsRows.append
            (
                summaryRow
                (
                    "Discount (" + discountPct + "%)",
                    "-" + formatMoney(order.discountAmount(), order.currencyCode()),
                    "#ffb7c5"
                )
            );
        }
        if (order.deliveryFee() != null && order.deliveryFee().compareTo(BigDecimal.ZERO) > 0)
        {
            totalsRows.append(summaryRow
            (
                "Delivery",
                formatMoney(order.deliveryFee(), order.currencyCode()),
                "#fdf2f5"
            ));
        }
        return totalsRows.toString();
    }

    private static String summaryRow(String label, String value, String valueColor)
    {
        return render
        (
            "fragments/order-summary-row.html",
            Map.of
            (
                "labelColor",
                "#c9a8b8",
                "label",
                escapeHtml(label),
                "valueColor",
                valueColor,
                "value",
                escapeHtml(value)
            )
        );
    }

    private static String formatFulfillmentSummary(OrderResponse order, String locationLabel)
    {
        String suffix = locationLabel != null && !locationLabel.isBlank() ? " &middot; " + escapeHtml(locationLabel) : "";
        if (order.fulfillmentType() == FulfillmentType.DELIVERY)
            return "Courier Delivery" + suffix;
        if (order.fulfillmentType() == FulfillmentType.PICKUP)
            return "Café Pickup" + suffix;
        return "Cherry Cake Order";
    }

    private static String formatDateAndTime(OrderResponse order, String timeSlotLabel)
    {
        String date = escapeHtml(order.orderDate() != null ? order.orderDate().toString() : "");
        if (timeSlotLabel != null && !timeSlotLabel.isBlank())
            return date + " &middot; " + escapeHtml(timeSlotLabel);
        return date;
    }

    private static String buildOrderText
    (
        OrderEmailDetails details,
        int vatPct,
        int discountPct,
        String totalFormatted,
        String accountUrl
    )
    {
        OrderResponse order = details.order();
        String orderDateLine = String.valueOf(order.orderDate()) + (details.timeSlotLabel() != null && !details.timeSlotLabel()
        .isBlank() ? " (" + details.timeSlotLabel() + ")" : "");
        String fulfillmentLine = "";
        if (order.fulfillmentType() != null)
        {
            String locSuffix = details.locationLabel() != null && !details.locationLabel().isBlank() ? " - " + details.locationLabel() : "";
            fulfillmentLine = "Fulfillment: " + order.fulfillmentType() + locSuffix + "\n";
        }
        StringBuilder itemsLines = new StringBuilder();
        for (OrderResponse.Item item : order.items())
        {
            itemsLines.append("- ")
            .append(item.productName())
            .append(" x ")
            .append(item.quantity())
            .append(" = ")
            .append(formatMoney(item.lineTotal(), order.currencyCode()))
            .append('\n');
        }
        String discountLine = order.discountAmount() != null && order.discountAmount()
        .compareTo(BigDecimal.ZERO) > 0 ? "\nDiscount (" +
        discountPct +
        "%): -" +
        formatMoney(order.discountAmount(), order.currencyCode()) : "";
        String deliveryLine = order.deliveryFee() != null && order.deliveryFee()
        .compareTo(BigDecimal.ZERO) > 0 ? "\nDelivery: " + formatMoney
        (
            order.deliveryFee(),
            order.currencyCode()
        ) : "";
        return render
        (
            "order-confirmation.txt",
            Map.ofEntries
            (
                Map.entry
                (
                    "customerName",
                    order.customer().name()
                ),
                Map.entry("orderNumber", order.orderNumber()),
                Map.entry("orderDateLine", orderDateLine),
                Map.entry("fulfillmentLine", fulfillmentLine),
                Map.entry("region", order.region()),
                Map.entry("itemsLines", itemsLines.toString()),
                Map.entry("subtotal", formatMoney(order.subtotal(), order.currencyCode())),
                Map.entry("vatPct", String.valueOf(vatPct)),
                Map.entry("vatAmount", formatMoney(order.vatAmount(), order.currencyCode())),
                Map.entry("discountLine", discountLine),
                Map.entry("deliveryLine", deliveryLine),
                Map.entry("totalFormatted", totalFormatted),
                Map.entry("accountUrl", accountUrl)
            )
        );
    }
}