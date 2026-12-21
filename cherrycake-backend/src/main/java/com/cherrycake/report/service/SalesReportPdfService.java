package com.cherrycake.report.service;

import com.cherrycake.report.dto.ReportFilters;
import com.cherrycake.report.dto.ReportFilters.GroupBy;
import com.cherrycake.report.dto.SalesReportResponse;
import com.cherrycake.report.dto.SalesReportResponse.Row;
import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class SalesReportPdfService
{
    private static final Font BODY = FontFactory.getFont(FontFactory.HELVETICA, 10);
    private static final Font HEADING = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);

    public byte[] render(ReportFilters filters, SalesReportResponse report)
    {
        try (var output = new ByteArrayOutputStream())
        {
            Document document = new Document(PageSize.A4, 36, 36, 32, 32);
            try
            {
                PdfWriter.getInstance(document, output);
                document.addTitle("Cherry Cake Sales Report");
                document.addAuthor("Cherry Cake");
                document.open();
                title(document, "Cherry Cake Sales Report");
                filters(document, filters, report);
                document.add(buildKpiTable(report));
                // Keep each chart legible for long ranges; every row is included in chronological order.
                int chunks = Math.max(1, (report.rows().size() + 11) / 12);
                for (int chunk = 0; chunk < chunks; chunk++)
                {
                    if (chunk > 0)
                    {
                        document.newPage();
                        title(document, "Sales charts continued");
                        filters(document, filters, report);
                    }
                    List<Row> rows = report.rows()
                    .subList
                    (
                        chunk * 12,
                        Math.min
                        (
                            report.rows().size(),
                            (chunk + 1) * 12
                        )
                    );
                    document.add(SalesReportChartRenderer.renderChart(rows, filters, report, true));
                    document.add(SalesReportChartRenderer.renderChart(rows, filters, report, false));
                }
                document.newPage();
                title(document, "Sales breakdown");
                filters(document, filters, report);
                document.add(buildBreakdownTable(filters, report));
                if (report.rows().isEmpty())
                    document.add(new Paragraph("No orders match the selected filters.", BODY));
            }
            finally { document.close(); }
            return output.toByteArray();
        }
        catch (IOException ex)
        { throw new IllegalStateException("Could not generate sales PDF", ex); }
    }

    private static PdfPTable buildKpiTable(SalesReportResponse report)
    {
        PdfPTable kpi = new PdfPTable(new float[] { 3, 2 });
        kpi.setWidthPercentage(100);
        add(kpi, "Metric", "Value");
        add(kpi, "Orders", Long.toString(report.kpi().ordersCount()));
        add
        (
            kpi,
            "Subtotal",
            report.kpi().subtotalSum().toPlainString()
        );
        add
        (
            kpi,
            "VAT",
            report.kpi().vatSum().toPlainString()
        );
        add
        (
            kpi,
            "Discount",
            report.kpi().discountSum().toPlainString()
        );
        add
        (
            kpi,
            "Total",
            report.kpi().totalSum().toPlainString()
        );
        add
        (
            kpi,
            "Average order value",
            report.kpi().averageOrderValue().toPlainString()
        );
        return kpi;
    }

    private static PdfPTable buildBreakdownTable(ReportFilters filters, SalesReportResponse report)
    {
        PdfPTable table = new PdfPTable(new float[] { 3, 2, 3 });
        table.setWidthPercentage(100);
        table.setHeaderRows(1);
        table.setSplitRows(false);
        add(table, filters.groupBy() == GroupBy.REGION ? "Region" : "Month", "Orders", "Total");
        for (Row row : report.rows())
        {
            add
            (
                table,
                row.label(),
                Long.toString(row.ordersCount()),
                row.total().toPlainString()
            );
        }
        return table;
    }

    private static void title(Document document, String text)
    {
        Paragraph title = new Paragraph(text, HEADING);
        title.setSpacingAfter(10);
        document.add(title);
    }

    private static void filters(Document document, ReportFilters filters, SalesReportResponse report)
    {
        Paragraph details = new Paragraph
        (
            "Period: " +
            filters.from() +
            " to " +
            filters.to() +
            " (inclusive)\nRegion: " +
            (filters.region() == null ? "All regions" : filters.region()) +
            " | Grouping: " +
            filters.groupBy() +
            " | Currency: " +
            (report.currencyCode() == null ? "No sales" : report.currencyCode()),
            BODY
        );
        details.setSpacingAfter(10);
        document.add(details);
        if ("MIXED".equals(report.currencyCode()))
        {
            Paragraph note = new Paragraph
            (
                "Totals combine stored local-currency amounts. " +
                "Select one region for a single-currency report; no currency conversion is applied.",
                BODY
            );
            note.setSpacingAfter(10);
            document.add(note);
        }
    }

    private static void add(PdfPTable table, String... values)
    {
        for (String value : values)
        {
            PdfPCell cell = new PdfPCell(new Phrase(value, BODY));
            cell.setPadding(7);
            cell.setBorderColor(new Color(210, 210, 210));
            table.addCell(cell);
        }
    }
}