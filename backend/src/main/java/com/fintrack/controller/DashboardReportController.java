package com.fintrack.controller;

import com.fintrack.dto.FinanceDtos.DashboardResponse;
import com.fintrack.dto.FinanceDtos.ReportResponse;
import com.fintrack.entity.User;
import com.fintrack.security.CurrentUser;
import com.fintrack.service.DashboardReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api")
@Tag(name = "Dashboard & Reports")
public class DashboardReportController {

    private final DashboardReportService dashboardReportService;
    private final CurrentUser currentUser;

    public DashboardReportController(DashboardReportService dashboardReportService, CurrentUser currentUser) {
        this.dashboardReportService = dashboardReportService;
        this.currentUser = currentUser;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get live dashboard metrics, charts, budgets, goals, and recent transactions")
    public DashboardResponse dashboard(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year) {
        LocalDate now = LocalDate.now();
        int m = (month != null && month >= 1 && month <= 12) ? month : now.getMonthValue();
        int y = (year != null && year >= 2000 && year <= 2100) ? year : now.getYear();
        return dashboardReportService.getDashboard(currentUser.id(), m, y);
    }

    @GetMapping("/reports")
    @Operation(summary = "Get monthly or yearly financial report")
    public ReportResponse report(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        int y = (year != null && year >= 2000 && year <= 2100) ? year : LocalDate.now().getYear();
        return dashboardReportService.getReport(currentUser.id(), y, month);
    }

    @GetMapping("/reports/export/csv")
    @Operation(summary = "Export report transactions to CSV")
    public ResponseEntity<byte[]> exportCsv(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        int y = (year != null && year >= 2000 && year <= 2100) ? year : LocalDate.now().getYear();
        byte[] csv = dashboardReportService.exportCsv(currentUser.id(), y, month);
        String filename = month != null ? String.format("fintrack-report-%d-%02d.csv", y, month) : String.format("fintrack-report-%d.csv", y);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv);
    }

    @GetMapping("/reports/export/pdf")
    @Operation(summary = "Export financial report to PDF")
    public ResponseEntity<byte[]> exportPdf(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        User user = currentUser.entity();
        int y = (year != null && year >= 2000 && year <= 2100) ? year : LocalDate.now().getYear();
        byte[] pdf = dashboardReportService.exportPdf(user, y, month);
        String filename = month != null ? String.format("fintrack-report-%d-%02d.pdf", y, month) : String.format("fintrack-report-%d.pdf", y);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
