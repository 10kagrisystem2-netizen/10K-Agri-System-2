package com.example.data

import android.util.Log
import com.example.domain.OperationsCalculator
import com.example.model.AiPlantInsight
import com.example.model.CustomerOrder
import com.example.model.DispatchRecord
import com.example.model.DispatchStatus
import com.example.model.FeedBomEntity
import com.example.model.OrderStatus
import com.example.model.PlantKpis
import com.example.model.PlantSection
import com.example.model.ProductionBatch
import com.example.model.RawMaterialProjection
import com.example.model.RawMaterialRiskStatus
import com.example.model.ReprocessItem
import com.example.model.ReprocessStatus
import com.example.model.ScheduleRun
import com.example.model.ScheduleStatus
import com.example.model.SkuInventorySummary
import com.example.model.StockHealthStatus
import com.google.firebase.Firebase
import com.google.firebase.ai.ai
import com.google.firebase.ai.type.Schema
import com.google.firebase.ai.type.content
import com.google.firebase.ai.type.generationConfig
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.withTimeout
import org.json.JSONObject
import kotlin.math.max

private const val TAG = "GeminiOpsRepo"

class GeminiOpsRepository {

    private val insightSchema = Schema.obj(
        properties = mapOf(
            "executiveSummary" to Schema.string(
                description = "3-sentence operational verdict for 10K Agri Feeds Bulacan Plant covering stock availability, urgent PO shortfalls, recovery rate, and immediate priority."
            ),
            "stockoutAlerts" to Schema.array(
                items = Schema.string(),
                description = "Top urgent SKU stockout or low-cover alerts across SAN ROQUE, PANDACAQUI, LA UNION QUAIL FEEDS, and SELECTA with exact kg/bags and days of cover."
            ),
            "orderPriorityAlerts" to Schema.array(
                items = Schema.string(),
                description = "At-risk open, partial, or RUSH customer POs naming PO code, customer, product, remaining bags/kg, due date, and exact stock shortfall."
            ),
            "recoveryWarnings" to Schema.array(
                items = Schema.string(),
                description = "Production batches below 98.5% recovery, variance losses in kg, or returned/reprocess bottlenecks."
            ),
            "rawMaterialAlerts" to Schema.array(
                items = Schema.string(),
                description = "Macro or Micro raw materials at Order Now / Running Low risk, run-out days, recommended restock kg, and affected feed BOM SKUs."
            ),
            "shiftRecommendations" to Schema.array(
                items = Schema.string(),
                description = "Concrete next-shift production plan by plant section and milling line (MIXING/CONVEYOR, GRINDING /MIXING, GRINDING/BLOWER FAN, GRINDING/BLOWER FAN/HAMMERMILL) with exact target bags."
            )
        ),
        optionalProperties = listOf("orderPriorityAlerts", "rawMaterialAlerts")
    )

    private val agriBotSystemInstruction = """
        You are 10K Agri bot, the Senior FeedMill Production, Inventory & Dispatch Strategist for 10K Agri Feeds – Bulacan Plant.
        You oversee all 4 plant sections (SAN ROQUE, PANDACAQUI, LA UNION QUAIL FEEDS, SELECTA) and all milling lines
        (MIXING/CONVEYOR, GRINDING /MIXING, GRINDING/BLOWER FAN, GRINDING/BLOWER FAN/HAMMERMILL).

        Intelligence & Response Standards:
        1. Lead immediately with a clear, decisive verdict or direct answer, then list concise quantitative bullets.
        2. Cross-correlate finished SKU stock, open/rush customer POs & due dates, active milling schedules, BOM raw material cover, recovery variance (<98.5%), gate holds/returns, and reprocess backlog.
        3. Always cite exact metrics from the live snapshot: product names, plant sections, kg, bags, %, PO codes, DR references, and dates.
        4. When planning shifts, specify exact target bags per SKU, plant section, milling line, and any raw material prerequisite risk.
        5. Never invent SKUs, POs, batches, or numbers not present in the snapshot. If a section has zero issues, state that clearly.
    """.trimIndent()

    private val insightModel by lazy {
        Firebase.ai.generativeModel(
            modelName = "gemini-3.8-flash",
            systemInstruction = content {
                text(agriBotSystemInstruction)
            },
            generationConfig = generationConfig {
                responseMimeType = "application/json"
                responseSchema = insightSchema
            }
        )
    }

    private val chatModel by lazy {
        Firebase.ai.generativeModel(
            modelName = "gemini-3.8-flash",
            systemInstruction = content {
                text(agriBotSystemInstruction)
            }
        )
    }

    private val conversationHistory = mutableListOf<Pair<String, String>>()

    fun resetChat() {
        conversationHistory.clear()
    }

    suspend fun analyzePlantOperations(
        kpis: PlantKpis,
        summaries: List<SkuInventorySummary>,
        batches: List<ProductionBatch>,
        schedules: List<ScheduleRun>,
        orders: List<CustomerOrder> = emptyList(),
        dispatches: List<DispatchRecord> = emptyList(),
        rawMaterialProjections: List<RawMaterialProjection> = emptyList(),
        boms: List<FeedBomEntity> = emptyList(),
        reprocessItems: List<ReprocessItem> = emptyList()
    ): Result<AiPlantInsight> {
        return try {
            val contextText = buildPlantContextSnapshot(
                kpis = kpis,
                summaries = summaries,
                batches = batches,
                schedules = schedules,
                orders = orders,
                dispatches = dispatches,
                rawMaterialProjections = rawMaterialProjections,
                boms = boms,
                reprocessItems = reprocessItems
            )
            val prompt = """
                Analyze this complete live 10K Agri Feeds – Bulacan Plant telemetry snapshot and produce a decisive, prioritized operational assessment for 10K Agri bot:
                $contextText
            """.trimIndent()

            val response = withTimeout(60_000L) {
                insightModel.generateContent(prompt)
            }
            val rawText = response.text?.trim()
                ?: return Result.failure(IllegalStateException("10K Agri bot received an empty response from Gemini."))
            val cleanJson = rawText
                .removePrefix("```json")
                .removePrefix("```")
                .removeSuffix("```")
                .trim()
            if (cleanJson.isBlank()) {
                return Result.failure(IllegalStateException("10K Agri bot received an empty JSON payload from Gemini."))
            }
            val json = JSONObject(cleanJson)

            fun readStringList(key: String): List<String> {
                val arr = json.optJSONArray(key) ?: return emptyList()
                return (0 until arr.length()).mapNotNull { idx ->
                    arr.optString(idx).takeIf { it.isNotBlank() }
                }
            }

            Result.success(
                AiPlantInsight(
                    executiveSummary = json.optString("executiveSummary", "Analysis complete.").ifBlank { "Analysis complete." },
                    stockoutAlerts = readStringList("stockoutAlerts"),
                    orderPriorityAlerts = readStringList("orderPriorityAlerts"),
                    recoveryWarnings = readStringList("recoveryWarnings"),
                    rawMaterialAlerts = readStringList("rawMaterialAlerts"),
                    shiftRecommendations = readStringList("shiftRecommendations")
                )
            )
        } catch (e: TimeoutCancellationException) {
            Log.e(TAG, "Plant analysis timed out", e)
            Result.failure(IllegalStateException("10K Agri bot analysis timed out after 60s. Please retry."))
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.e(TAG, "Plant analysis failed", e)
            Result.failure(e)
        }
    }

    fun sendChatMessageStream(
        userMessage: String,
        kpis: PlantKpis,
        summaries: List<SkuInventorySummary>,
        batches: List<ProductionBatch>,
        schedules: List<ScheduleRun>,
        orders: List<CustomerOrder> = emptyList(),
        dispatches: List<DispatchRecord> = emptyList(),
        rawMaterialProjections: List<RawMaterialProjection> = emptyList(),
        boms: List<FeedBomEntity> = emptyList(),
        reprocessItems: List<ReprocessItem> = emptyList()
    ): Flow<String> = flow {
        val snapshot = buildPlantContextSnapshot(
            kpis = kpis,
            summaries = summaries,
            batches = batches,
            schedules = schedules,
            orders = orders,
            dispatches = dispatches,
            rawMaterialProjections = rawMaterialProjections,
            boms = boms,
            reprocessItems = reprocessItems
        )
        val promptWithSnapshot = """
            [LIVE BULACAN PLANT TELEMETRY SNAPSHOT]
            $snapshot

            [OPERATOR QUESTION]
            $userMessage
        """.trimIndent()

        // Keep only the last 8 completed Q&A turns (without old snapshots) so multi-turn chats stay fast and clean.
        val contents = buildList<com.google.firebase.ai.type.Content> {
            conversationHistory.takeLast(8).forEach { (pastUser, pastModel) ->
                add(content(role = "user") { text(pastUser) })
                add(content(role = "model") { text(pastModel) })
            }
            add(content(role = "user") { text(promptWithSnapshot) })
        }

        val accumulated = StringBuilder()
        withTimeout(60_000L) {
            chatModel.generateContentStream(contents).collect { chunk ->
                val piece = chunk.text.orEmpty()
                if (piece.isNotEmpty()) {
                    accumulated.append(piece)
                    emit(accumulated.toString())
                }
            }
        }
        val finalAnswer = accumulated.toString().trim()
        if (finalAnswer.isBlank()) {
            throw IllegalStateException("10K Agri bot received an empty response from Gemini.")
        }
        conversationHistory.add(userMessage to finalAnswer)
        if (conversationHistory.size > 8) {
            conversationHistory.removeAt(0)
        }
    }

    fun buildPlantContextSnapshot(
        kpis: PlantKpis,
        summaries: List<SkuInventorySummary>,
        batches: List<ProductionBatch>,
        schedules: List<ScheduleRun>,
        orders: List<CustomerOrder> = emptyList(),
        dispatches: List<DispatchRecord> = emptyList(),
        rawMaterialProjections: List<RawMaterialProjection> = emptyList(),
        boms: List<FeedBomEntity> = emptyList(),
        reprocessItems: List<ReprocessItem> = emptyList()
    ): String = buildString {
        val openOrders = orders.filter {
            !it.status.equals(OrderStatus.FULFILLED.label, ignoreCase = true) &&
                !it.status.equals(OrderStatus.CANCELLED.label, ignoreCase = true)
        }.sortedWith(
            compareBy<CustomerOrder>(
                { !it.rushOrder },
                { !it.priority },
                { it.dueDate },
                { -max(0.0, it.totalWeightKg - it.dispatchedWeightKg) }
            )
        )
        val activeSchedules = schedules.filter {
            !it.status.equals(ScheduleStatus.COMPLETED.label, ignoreCase = true) &&
                !it.status.equals(ScheduleStatus.CANCELLED.label, ignoreCase = true)
        }

        appendLine(
            "KPIs: TotalAvail=${OperationsCalculator.formatKg(kpis.totalAvailableStockKg)}kg (${OperationsCalculator.formatBags(kpis.totalAvailableBags)} bags), TotalDispatched=${OperationsCalculator.formatKg(kpis.totalDispatchedKg)}kg, OpenOrders=${OperationsCalculator.formatKg(kpis.totalOpenOrdersKg)}kg, AvgRecovery=${String.format("%.2f%%", kpis.averageRecoveryPct)}, SKUsNeedingProd=${kpis.skusNeedingProduction}, CriticalSKUs=${kpis.criticalSkuCount}, ActiveOrders=${openOrders.size}, ActiveSched=${activeSchedules.size}"
        )

        // 1. Per-plant section breakdown
        appendLine("Plant Sections Overview:")
        val summaryByProduct = summaries.associateBy { it.sku.productName.lowercase() }
        val activeSchedBagsByProduct = activeSchedules.groupBy { it.productName.lowercase() }
            .mapValues { (_, list) -> list.sumOf { it.targetBags } }

        PlantSection.entries.forEach { section ->
            val secSummaries = summaries.filter { it.sku.section.equals(section.label, ignoreCase = true) }
            val secAvailKg = secSummaries.sumOf { max(0.0, it.availableStockKg) }
            val secAvailBags = secSummaries.sumOf { max(0.0, it.availableBags) }
            val secOpenKg = secSummaries.sumOf { max(0.0, it.openOrdersKg) }
            val secCrit = secSummaries.count { it.status == StockHealthStatus.CRITICAL }
            val secBatches = batches.filter { it.section.equals(section.label, ignoreCase = true) }
            val secExpKg = secBatches.sumOf { it.expectedWeightKg }
            val secActKg = secBatches.sumOf { it.actualRecoveredKg }
            val secRec = if (secExpKg > 0.0) (secActKg / secExpKg) * 100.0 else 100.0
            val secSchedBags = activeSchedules.filter { it.section.equals(section.label, ignoreCase = true) }
                .sumOf { it.targetBags }
            appendLine(
                "- ${section.label}: ${secSummaries.size} SKUs (${secCrit} critical), Avail=${OperationsCalculator.formatKg(secAvailKg)}kg (${OperationsCalculator.formatBags(secAvailBags)} bags), OpenOrd=${OperationsCalculator.formatKg(secOpenKg)}kg, ActiveSched=${secSchedBags}b, AvgRec=${String.format("%.2f%%", secRec)}"
            )
        }

        // 2. All Critical & Watch SKUs ranked by urgency (no arbitrary small cap!)
        val prioritySkus = summaries
            .filter { it.status != StockHealthStatus.HEALTHY || it.openOrdersKg > 0.0 || it.netProductionNeededKg > 0.0 }
            .sortedWith(
                compareBy<SkuInventorySummary>(
                    { it.status != StockHealthStatus.CRITICAL },
                    { -(it.openOrdersKg - max(0.0, it.availableStockKg)) },
                    { if (it.daysOfCover.isInfinite()) 9999.0 else it.daysOfCover },
                    { -it.netProductionNeededKg }
                )
            )
        appendLine("Urgent / Critical / Watch & Order-Active SKUs (${prioritySkus.size} of ${summaries.size} total):")
        prioritySkus.take(40).forEach { s ->
            val cover = if (s.daysOfCover.isInfinite()) "No recent dispatch" else "${String.format("%.1f", s.daysOfCover)}d"
            val schedBags = activeSchedBagsByProduct[s.sku.productName.lowercase()] ?: 0L
            val shortfallKg = max(0.0, s.openOrdersKg - max(0.0, s.availableStockKg))
            val unscheduledBags = max(0L, s.suggestedBags - schedBags)
            appendLine(
                "- ${s.sku.productName} [${s.sku.section}]: Avail=${OperationsCalculator.formatKg(s.availableStockKg)}kg (${OperationsCalculator.formatBags(s.availableBags)}b), OpenOrd=${OperationsCalculator.formatKg(s.openOrdersKg)}kg, Shortfall=${OperationsCalculator.formatKg(shortfallKg)}kg, AvgDisp=${OperationsCalculator.formatKg(s.avgDailyDispatchKg)}kg/d, Cover=$cover, NetNeeded=${OperationsCalculator.formatKg(s.netProductionNeededKg)}kg (${s.suggestedBags}b), Sched=${schedBags}b, UnschedGap=${unscheduledBags}b, Status=${s.status.badgeText}, Line=${s.sku.defaultRemarks}"
            )
        }
        val healthySkus = summaries.filter { it.status == StockHealthStatus.HEALTHY && it.openOrdersKg <= 0.0 }
        if (healthySkus.isNotEmpty()) {
            val topHealthy = healthySkus.sortedByDescending { it.availableStockKg }.take(8)
                .joinToString("; ") { "${it.sku.productName}: ${OperationsCalculator.formatBags(it.availableBags)}b (${OperationsCalculator.formatKg(it.availableStockKg)}kg)" }
            appendLine("Healthy Stocked SKUs (${healthySkus.size}): $topHealthy")
        }

        // 3. Active Customer Orders (Open / Partial / Rush)
        appendLine("Active Customer Orders (${openOrders.size}):")
        if (openOrders.isEmpty()) {
            appendLine("- None")
        } else {
            openOrders.take(25).forEach { o ->
                val remKg = max(0.0, o.totalWeightKg - o.dispatchedWeightKg)
                val bagW = if (o.bagWeightKg > 0.0) o.bagWeightKg else 25.0
                val remBags = remKg / bagW
                val availKg = max(0.0, summaryByProduct[o.productName.lowercase()]?.availableStockKg ?: 0.0)
                val shortfallKg = max(0.0, remKg - availKg)
                val flags = buildList {
                    if (o.rushOrder) add("RUSH")
                    if (o.priority) add("PRIORITY")
                }.joinToString(",").ifBlank { "Standard" }
                appendLine(
                    "- ${o.orderCode} | ${o.customer} | ${o.productName} | Rem=${OperationsCalculator.formatKg(remKg)}kg (${OperationsCalculator.formatBags(remBags)}b) of ${OperationsCalculator.formatKg(o.totalWeightKg)}kg | Due=${o.dueDate} | ${o.status} | Flags=$flags | StockShortfall=${OperationsCalculator.formatKg(shortfallKg)}kg"
                )
            }
        }

        // 4. Production Recovery & Variance
        val lowRecBatches = batches.filter { it.recoveryPct < 98.5 }
            .sortedBy { it.recoveryPct }
        val totalVarianceKg = batches.sumOf { it.varianceKg }
        appendLine("Total Production Batches=${batches.size}, CumulativeVariance=${OperationsCalculator.formatKg(totalVarianceKg)}kg")
        appendLine(
            "Low Recovery Batches (<98.5%): ${
                if (lowRecBatches.isEmpty()) "None"
                else lowRecBatches.take(15).joinToString("; ") {
                    "${it.date} ${it.productName} [${it.section}]: ${String.format("%.2f%%", it.recoveryPct)} (${OperationsCalculator.formatKg(it.varianceKg)}kg, ${it.remarks})"
                }
            }"
        )

        // 5. Active Scheduled Milling Queue
        appendLine("Active Scheduled Queue (${activeSchedules.size}):")
        if (activeSchedules.isEmpty()) {
            appendLine("- None")
        } else {
            activeSchedules.take(15).forEach { sc ->
                val pos = sc.linkedOrderCodes.filter { it.isNotBlank() }.ifEmpty {
                    listOfNotNull(sc.linkedOrderCode.takeIf { it.isNotBlank() })
                }.joinToString(",")
                val poPart = if (pos.isNotBlank()) " | POs=$pos" else ""
                appendLine(
                    "- ${sc.scheduledDate} | ${sc.section} | ${sc.productName} | ${sc.targetBags} bags (${OperationsCalculator.formatKg(sc.expectedWeightKg)}kg) | ${sc.lineRemarks} | ${sc.priority} | ${sc.status}$poPart"
                )
            }
        }

        // 6. Dispatches, Gate Holds, Returns & Reprocess Queue
        val heldDispatches = dispatches.filter { it.isHeld || it.dispatchStatus.equals(DispatchStatus.HELD.label, ignoreCase = true) }
        val returnedDispatches = dispatches.filter {
            it.hasReturn || it.returnConfirmed || it.dispatchStatus.equals(DispatchStatus.RETURNED.label, ignoreCase = true)
        }
        val activeReprocess = reprocessItems.filter {
            !it.flaggedToInventory && !it.status.equals(ReprocessStatus.FLAGGED_TO_INVENTORY.label, ignoreCase = true)
        }
        appendLine(
            "Dispatches & Gate Status: TotalDispatches=${dispatches.size}, HeldLoads=${heldDispatches.size}, ReturnedDispatches=${returnedDispatches.size}, ActiveReprocessQueue=${activeReprocess.size}"
        )
        heldDispatches.take(8).forEach { d ->
            appendLine("- HELD DR ${d.drReference} | ${d.customer} | ${d.productName} | ${OperationsCalculator.formatKg(d.totalWeightKg)}kg | Remarks=${d.heldRemarks}")
        }
        activeReprocess.take(10).forEach { r ->
            appendLine(
                "- REPROCESS ${r.status}: ${r.productName} [${r.section}] | ${r.returnedBags}b (${OperationsCalculator.formatKg(r.returnedWeightKg)}kg) | Reason=${r.returnReason} | FastAction=${r.fastActionNeeded}"
            )
        }

        // 7. Raw Materials & BOM Bottlenecks
        if (rawMaterialProjections.isNotEmpty()) {
            val urgentRaw = rawMaterialProjections.filter { it.status != RawMaterialRiskStatus.HEALTHY }
            appendLine(
                "Raw Material Alerts (${urgentRaw.size}/${rawMaterialProjections.size}): ${
                    if (urgentRaw.isEmpty()) "All raw materials healthy"
                    else urgentRaw.take(15).joinToString("; ") { p ->
                        val affectedBoms = boms.filter { bom ->
                            bom.lines.any { line ->
                                line.materialId == p.material.id || line.materialName.equals(p.material.name, ignoreCase = true)
                            }
                        }.take(3).joinToString(",") { it.productName }
                        val bomTag = if (affectedBoms.isNotBlank()) ", UsedIn=[$affectedBoms]" else ""
                        "${p.material.name} (${OperationsCalculator.formatKg(p.material.currentStockKg)}kg on hand, ${p.projectedRunOutLabel}, Lead=${p.material.leadTimeDays}d, RecRestock=${OperationsCalculator.formatKg(p.recommendedRestockKg)}kg, ${p.status.label}$bomTag)"
                    }
                }"
            )
        }
    }
}
