package com.example

import com.example.data.GeminiOpsRepository
import com.example.model.BomIngredientLine
import com.example.model.CustomerOrder
import com.example.model.DispatchRecord
import com.example.model.DispatchStatus
import com.example.model.FeedBomEntity
import com.example.model.OrderStatus
import com.example.model.PlantKpis
import com.example.model.ProductionBatch
import com.example.model.RawMaterialEntity
import com.example.model.RawMaterialProjection
import com.example.model.RawMaterialRiskStatus
import com.example.model.ReprocessItem
import com.example.model.SchedulePriority
import com.example.model.ScheduleRun
import com.example.model.SkuEntity
import com.example.model.SkuInventorySummary
import com.example.model.StockHealthStatus
import org.junit.Assert.assertTrue
import org.junit.Test

class AgriBotContextTest {

    @Test
    fun buildPlantContextSnapshotIncludesAllPlantTelemetry() {
        val repo = GeminiOpsRepository()
        val sku = SkuEntity(
            id = "sku_1",
            productName = "Hog Starter Crumble",
            section = "SAN ROQUE",
            openingStockKg = 100.0,
            standardBagWeightKg = 25.0,
            defaultRemarks = "MIXING/CONVEYOR"
        )
        val summary = SkuInventorySummary(
            sku = sku,
            openingStockKg = 100.0,
            recoveredKg = 0.0,
            dispatchedKg = 0.0,
            availableStockKg = 100.0,
            availableBags = 4.0,
            avgDailyDispatchKg = 250.0,
            daysOfCover = 0.4,
            openOrdersKg = 500.0,
            safetyBufferKg = 100.0,
            netProductionNeededKg = 500.0,
            suggestedBags = 20L,
            avgRecoveryPct = 96.0,
            recommendedPriority = SchedulePriority.URGENT,
            status = StockHealthStatus.CRITICAL
        )
        val order = CustomerOrder(
            id = "ord_1",
            orderCode = "PO-999",
            customer = "Bulacan Farm",
            productName = "Hog Starter Crumble",
            orderedBags = 20L,
            bagWeightKg = 25.0,
            totalWeightKg = 500.0,
            dispatchedWeightKg = 0.0,
            dueDate = "2026-11-28",
            priority = true,
            rushOrder = true,
            status = OrderStatus.OPEN.label
        )
        val batch = ProductionBatch(
            id = "b_1",
            date = "2026-11-27",
            section = "SAN ROQUE",
            productName = "Hog Starter Crumble",
            bagsProduced = 10L,
            expectedWeightKg = 250.0,
            actualRecoveredKg = 240.0,
            varianceKg = -10.0,
            recoveryPct = 96.0,
            remarks = "MIXING/CONVEYOR"
        )
        val schedule = ScheduleRun(
            id = "s_1",
            scheduledDate = "2026-11-28",
            section = "SAN ROQUE",
            productName = "Hog Starter Crumble",
            targetBags = 12L,
            expectedWeightKg = 300.0,
            lineRemarks = "MIXING/CONVEYOR",
            linkedOrderCodes = listOf("PO-999")
        )
        val dispatch = DispatchRecord(
            id = "d_1",
            drReference = "DR-707",
            customer = "Bulacan Farm",
            productName = "Hog Starter Crumble",
            totalWeightKg = 50.0,
            dispatchStatus = DispatchStatus.HELD.label,
            isHeld = true,
            heldRemarks = "Weight check"
        )
        val rawMat = RawMaterialEntity(
            id = "rm_corn",
            name = "Whole Yellow Corn/Balanok Corn",
            currentStockKg = 300.0,
            leadTimeDays = 3L
        )
        val rawProj = RawMaterialProjection(
            material = rawMat,
            historicalAvgDailyKg = 150.0,
            simulatedAvgDailyKg = 200.0,
            recentTotalConsumedKg = 1050.0,
            scheduledDemandKg = 600.0,
            daysUntilRunOut = 1.5,
            projectedRunOutIsoDate = "2026-11-29",
            projectedRunOutLabel = "1.5d (2026-11-29)",
            reorderTriggerKg = 900.0,
            recommendedRestockKg = 1200.0,
            status = RawMaterialRiskStatus.CRITICAL,
            statusReason = "Below lead-time cover",
            dailyTrend = emptyList()
        )
        val bom = FeedBomEntity(
            id = "bom_1",
            productName = "Hog Starter Crumble",
            lines = listOf(BomIngredientLine(materialId = "rm_corn", materialName = "Whole Yellow Corn/Balanok Corn", inclusionPct = 50.0))
        )
        val reprocess = ReprocessItem(
            id = "rep_1",
            productName = "Hog Starter Crumble",
            section = "SAN ROQUE",
            returnedBags = 2L,
            returnedWeightKg = 50.0,
            status = "Pending Reprocess",
            returnReason = "Moisture",
            fastActionNeeded = true
        )
        val kpis = PlantKpis(
            totalAvailableStockKg = 100.0,
            totalAvailableBags = 4.0,
            totalDispatchedKg = 0.0,
            totalOpenOrdersKg = 500.0,
            averageRecoveryPct = 96.0,
            skusNeedingProduction = 1,
            criticalSkuCount = 1
        )

        val snapshot = repo.buildPlantContextSnapshot(
            kpis = kpis,
            summaries = listOf(summary),
            batches = listOf(batch),
            schedules = listOf(schedule),
            orders = listOf(order),
            dispatches = listOf(dispatch),
            rawMaterialProjections = listOf(rawProj),
            boms = listOf(bom),
            reprocessItems = listOf(reprocess)
        )

        assertTrue(snapshot.contains("Plant Sections Overview:"))
        assertTrue(snapshot.contains("SAN ROQUE:"))
        assertTrue(snapshot.contains("PO-999 | Bulacan Farm"))
        assertTrue(snapshot.contains("Shortfall=400.00kg"))
        assertTrue(snapshot.contains("UnschedGap=8b"))
        assertTrue(snapshot.contains("Low Recovery Batches (<98.5%):"))
        assertTrue(snapshot.contains("HELD DR DR-707"))
        assertTrue(snapshot.contains("REPROCESS Pending Reprocess"))
        assertTrue(snapshot.contains("UsedIn=[Hog Starter Crumble]"))
    }
}
