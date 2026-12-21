package com.cherrycake.report.service;

import com.cherrycake.report.dto.ReportFilters;
import com.cherrycake.report.dto.ReportFilters.GroupBy;
import com.cherrycake.report.dto.SalesReportResponse;
import com.cherrycake.report.dto.SalesReportResponse.Row;
import com.lowagie.text.Image;
import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Font;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Locale;
import org.jfree.chart.ChartFactory;
import org.jfree.chart.ChartUtils;
import org.jfree.chart.JFreeChart;
import org.jfree.chart.axis.CategoryLabelPositions;
import org.jfree.chart.axis.NumberAxis;
import org.jfree.chart.plot.PlotOrientation;
import org.jfree.data.category.DefaultCategoryDataset;

// Builds high-resolution JFreeChart bar and line chart images for PDF sales reports.
final class SalesReportChartRenderer
{
    private static final Color CHERRY = new Color(124, 63, 88);
    private static final Color ROSE = new Color(201, 76, 109);
    private SalesReportChartRenderer() {}

    static Image renderChart
    (
        List<Row> rows,
        ReportFilters filters,
        SalesReportResponse report,
        boolean orders
    ) throws IOException
    {
        DefaultCategoryDataset dataset = new DefaultCategoryDataset();
        String series = orders ? "Orders" : "Revenue";
        for (Row row : rows)
            dataset.addValue(orders ? Long.valueOf(row.ordersCount()) : row.total(), series, row.label());
        String dimension = filters.groupBy() == GroupBy.REGION ? "Region" : "Month";
        String units = orders ? "Orders" : "Revenue (" +
        (report.currencyCode() == null ? "local amounts" : report.currencyCode()) +
        ")";
        JFreeChart chart = orders ? ChartFactory.createBarChart
        (
            "Orders by " + dimension.toLowerCase(Locale.ROOT),
            dimension,
            units,
            dataset,
            PlotOrientation.VERTICAL,
            false,
            false,
            false
        ) : ChartFactory.createLineChart
        (
            "Revenue trend",
            dimension,
            units,
            dataset,
            PlotOrientation.VERTICAL,
            false,
            false,
            false
        );
        chart.setBackgroundPaint(Color.WHITE);
        chart.getTitle().setFont(new Font("SansSerif", Font.BOLD, 24));
        var plot = chart.getCategoryPlot();
        plot.getDomainAxis().setLabelFont(new Font("SansSerif", Font.PLAIN, 20));
        plot.getDomainAxis().setTickLabelFont(new Font("SansSerif", Font.PLAIN, 18));
        if (rows.size() > 6)
        {
            plot.getDomainAxis().setCategoryLabelPositions(CategoryLabelPositions.UP_45);
            plot.getDomainAxis().setMaximumCategoryLabelWidthRatio(1.8f);
        }
        plot.getRangeAxis().setLabelFont(new Font("SansSerif", Font.PLAIN, 20));
        plot.getRangeAxis().setTickLabelFont(new Font("SansSerif", Font.PLAIN, 18));
        plot.setBackgroundPaint(Color.WHITE);
        plot.setRangeGridlinePaint(new Color(225, 225, 225));
        plot.setNoDataMessage("No orders match the selected filters");
        plot.getRenderer().setSeriesPaint(0, orders ? ROSE : CHERRY);
        plot.getRenderer()
        .setSeriesStroke
        (
            0,
            new BasicStroke(2.5f)
        );
        ((NumberAxis) plot.getRangeAxis()).setAutoRangeIncludesZero(true);
        if (orders)
            ((NumberAxis) plot.getRangeAxis()).setStandardTickUnits(NumberAxis.createIntegerTickUnits());
        try (var bytes = new ByteArrayOutputStream())
        {
            ChartUtils.writeChartAsPNG(bytes, chart, 1100, 340);
            Image image = Image.getInstance(bytes.toByteArray());
            image.scaleToFit(520, 161);
            image.setSpacingBefore(12);
            return image;
        }
    }
}