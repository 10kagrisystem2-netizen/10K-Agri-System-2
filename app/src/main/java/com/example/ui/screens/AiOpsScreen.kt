package com.example.ui.screens

import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Inventory2
import androidx.compose.material.icons.filled.LocalShipping
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.RestartAlt
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AssistChip
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.isShiftPressed
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.domain.OperationsCalculator
import com.example.model.ChatMessage
import com.example.model.PlantKpis
import com.example.ui.components.LocalIsDesktopLayout
import com.example.ui.components.desktopPointerHand
import com.example.ui.theme.ForestEmerald
import com.example.ui.theme.StatusCriticalTextDark
import com.example.ui.theme.StatusHealthyTextDark
import com.example.ui.theme.StatusWatchTextDark
import com.example.viewmodel.AiInsightState

@Composable
fun AiOpsScreen(
    kpis: PlantKpis = PlantKpis(
        totalAvailableStockKg = 0.0,
        totalAvailableBags = 0.0,
        totalDispatchedKg = 0.0,
        totalOpenOrdersKg = 0.0,
        averageRecoveryPct = 100.0,
        skusNeedingProduction = 0,
        criticalSkuCount = 0
    ),
    urgentRawAlertsCount: Int = 0,
    activeReprocessCount: Int = 0,
    insightState: AiInsightState,
    chatMessages: List<ChatMessage>,
    isChatSending: Boolean,
    onRunPlantAnalysis: () -> Unit,
    onSendChatMessage: (String) -> Unit,
    onRetryChatMessage: (String, String) -> Unit = { _, prompt -> onSendChatMessage(prompt) },
    onClearChat: () -> Unit
) {
    var inputPrompt by remember { mutableStateOf("") }
    var compactSubTab by rememberSaveable { mutableIntStateOf(0) } // 0 = Chat, 1 = Plant Intelligence
    val listState = rememberLazyListState()
    val isDesktop = LocalIsDesktopLayout.current

    LaunchedEffect(
        chatMessages.size,
        chatMessages.lastOrNull()?.text?.length ?: 0,
        isChatSending,
        compactSubTab,
        isDesktop
    ) {
        if (chatMessages.isNotEmpty() && (isDesktop || compactSubTab == 0)) {
            listState.animateScrollToItem(chatMessages.lastIndex.coerceAtLeast(0))
        }
    }

    val sendPromptAction: () -> Unit = {
        val text = inputPrompt.trim()
        if (text.isNotBlank() && !isChatSending) {
            inputPrompt = ""
            onSendChatMessage(text)
        }
    }

    if (isDesktop) {
        Row(modifier = Modifier.fillMaxSize()) {
            Column(
                modifier = Modifier
                    .weight(0.42f)
                    .fillMaxHeight()
                    .verticalScroll(rememberScrollState())
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                PlantIntelligenceCard(
                    kpis = kpis,
                    urgentRawAlertsCount = urgentRawAlertsCount,
                    activeReprocessCount = activeReprocessCount,
                    insightState = insightState,
                    onRunPlantAnalysis = onRunPlantAnalysis
                )
            }

            VerticalDivider(color = MaterialTheme.colorScheme.outlineVariant)

            Column(
                modifier = Modifier
                    .weight(0.58f)
                    .fillMaxHeight()
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    ChatHeaderAndQuickPrompts(
                        hasMessages = chatMessages.isNotEmpty(),
                        isChatSending = isChatSending,
                        onClearChat = onClearChat,
                        onSendChatMessage = onSendChatMessage
                    )
                }

                LazyColumn(
                    state = listState,
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth(),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    items(chatMessages, key = { it.id }) { msg ->
                        ChatBubbleRow(
                            msg = msg,
                            maxWidthDp = 520,
                            isChatSending = isChatSending,
                            onRetry = { prompt -> onRetryChatMessage(msg.id, prompt) }
                        )
                    }
                }

                ChatInputBar(
                    inputPrompt = inputPrompt,
                    onInputChange = { inputPrompt = it },
                    isChatSending = isChatSending,
                    isDesktop = true,
                    onSend = sendPromptAction
                )
            }
        }
    } else {
        Column(modifier = Modifier.fillMaxSize()) {
            SingleChoiceSegmentedButtonRow(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp)
            ) {
                SegmentedButton(
                    selected = compactSubTab == 0,
                    onClick = { compactSubTab = 0 },
                    shape = SegmentedButtonDefaults.itemShape(index = 0, count = 2),
                    modifier = Modifier.testTag("agri_bot_tab_chat")
                ) {
                    Text("10K Agri bot Chat")
                }
                SegmentedButton(
                    selected = compactSubTab == 1,
                    onClick = { compactSubTab = 1 },
                    shape = SegmentedButtonDefaults.itemShape(index = 1, count = 2),
                    modifier = Modifier.testTag("agri_bot_tab_intelligence")
                ) {
                    Text("Plant Intelligence")
                }
            }

            if (compactSubTab == 0) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 4.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    ChatHeaderAndQuickPrompts(
                        hasMessages = chatMessages.isNotEmpty(),
                        isChatSending = isChatSending,
                        onClearChat = onClearChat,
                        onSendChatMessage = onSendChatMessage
                    )
                }

                LazyColumn(
                    state = listState,
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth(),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    items(chatMessages, key = { it.id }) { msg ->
                        ChatBubbleRow(
                            msg = msg,
                            maxWidthDp = 320,
                            isChatSending = isChatSending,
                            onRetry = { prompt -> onRetryChatMessage(msg.id, prompt) }
                        )
                    }
                }

                ChatInputBar(
                    inputPrompt = inputPrompt,
                    onInputChange = { inputPrompt = it },
                    isChatSending = isChatSending,
                    isDesktop = false,
                    onSend = sendPromptAction
                )
            } else {
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState())
                        .padding(horizontal = 16.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    PlantIntelligenceCard(
                        kpis = kpis,
                        urgentRawAlertsCount = urgentRawAlertsCount,
                        activeReprocessCount = activeReprocessCount,
                        insightState = insightState,
                        onRunPlantAnalysis = onRunPlantAnalysis
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun PlantIntelligenceCard(
    kpis: PlantKpis,
    urgentRawAlertsCount: Int,
    activeReprocessCount: Int,
    insightState: AiInsightState,
    onRunPlantAnalysis: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(16.dp)),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        "10K Agri bot Intelligence",
                        style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold)
                    )
                    Text(
                        "Full-plant diagnostics grounded in live SKUs, POs, recovery, schedules & BOMs",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Button(
                    onClick = onRunPlantAnalysis,
                    enabled = insightState !is AiInsightState.Loading,
                    modifier = Modifier
                        .desktopPointerHand()
                        .testTag("analyze_plant_button"),
                    shape = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = ForestEmerald,
                        contentColor = Color.White
                    )
                ) {
                    Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Analyze")
                }
            }

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                TelemetryPill("Avail: ${OperationsCalculator.formatKg(kpis.totalAvailableStockKg)} kg")
                TelemetryPill(
                    "Open PO: ${OperationsCalculator.formatKg(kpis.totalOpenOrdersKg)} kg",
                    isWarn = kpis.totalOpenOrdersKg > 0.0
                )
                TelemetryPill(
                    "Rec: ${String.format("%.1f%%", kpis.averageRecoveryPct)}",
                    isWarn = kpis.averageRecoveryPct < 98.5,
                    isHealthy = kpis.averageRecoveryPct >= 98.5
                )
                TelemetryPill(
                    "${kpis.criticalSkuCount} Critical SKUs",
                    isCritical = kpis.criticalSkuCount > 0,
                    isHealthy = kpis.criticalSkuCount == 0
                )
                TelemetryPill(
                    "$urgentRawAlertsCount Raw Alerts",
                    isWarn = urgentRawAlertsCount > 0,
                    isHealthy = urgentRawAlertsCount == 0
                )
                if (activeReprocessCount > 0) {
                    TelemetryPill("$activeReprocessCount Reprocess", isWarn = true)
                }
            }

            when (insightState) {
                AiInsightState.Idle -> {
                    Text(
                        "Tap Analyze for 10K Agri bot to evaluate stockouts, rush customer POs, BOM raw material shortages, recovery losses, and shift plans.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                AiInsightState.Loading -> {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        CircularProgressIndicator(modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
                        Text(
                            "10K Agri bot is analyzing Bulacan Plant inventory, POs, schedules & BOMs...",
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                }
                is AiInsightState.Error -> {
                    Surface(
                        color = MaterialTheme.colorScheme.errorContainer,
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(
                                text = insightState.message,
                                color = MaterialTheme.colorScheme.onErrorContainer,
                                style = MaterialTheme.typography.bodySmall
                            )
                            OutlinedButton(
                                onClick = onRunPlantAnalysis,
                                modifier = Modifier
                                    .desktopPointerHand()
                                    .testTag("retry_analyze_plant_button"),
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Icon(Icons.Filled.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Retry Analysis")
                            }
                        }
                    }
                }
                is AiInsightState.Success -> {
                    val data = insightState.insight
                    Text(data.executiveSummary, style = MaterialTheme.typography.bodyMedium)
                    if (data.stockoutAlerts.isNotEmpty()) {
                        InsightSection(
                            "Stockout & Low-Cover Alerts",
                            data.stockoutAlerts,
                            StatusCriticalTextDark,
                            Icons.Filled.Inventory2
                        )
                    }
                    if (data.orderPriorityAlerts.isNotEmpty()) {
                        InsightSection(
                            "Customer Order Priorities",
                            data.orderPriorityAlerts,
                            StatusCriticalTextDark,
                            Icons.Filled.ShoppingCart
                        )
                    }
                    if (data.recoveryWarnings.isNotEmpty()) {
                        InsightSection(
                            "Recovery & Reprocess Warnings",
                            data.recoveryWarnings,
                            StatusWatchTextDark,
                            Icons.Filled.Warning
                        )
                    }
                    if (data.rawMaterialAlerts.isNotEmpty()) {
                        InsightSection(
                            "Raw Material & BOM Bottlenecks",
                            data.rawMaterialAlerts,
                            StatusWatchTextDark,
                            Icons.Filled.Science
                        )
                    }
                    if (data.shiftRecommendations.isNotEmpty()) {
                        InsightSection(
                            "Next-Shift Production Plan",
                            data.shiftRecommendations,
                            MaterialTheme.colorScheme.primary,
                            Icons.Filled.LocalShipping
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun TelemetryPill(
    label: String,
    isCritical: Boolean = false,
    isWarn: Boolean = false,
    isHealthy: Boolean = false
) {
    val bg = when {
        isCritical -> MaterialTheme.colorScheme.errorContainer
        isWarn -> MaterialTheme.colorScheme.tertiaryContainer
        isHealthy -> MaterialTheme.colorScheme.secondaryContainer
        else -> MaterialTheme.colorScheme.surfaceVariant
    }
    val fg = when {
        isCritical -> MaterialTheme.colorScheme.onErrorContainer
        isWarn -> MaterialTheme.colorScheme.onTertiaryContainer
        isHealthy -> StatusHealthyTextDark
        else -> MaterialTheme.colorScheme.onSurfaceVariant
    }
    Surface(
        color = bg,
        shape = RoundedCornerShape(999.dp)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold),
            color = fg,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
        )
    }
}

@Composable
private fun ChatHeaderAndQuickPrompts(
    hasMessages: Boolean,
    isChatSending: Boolean,
    onClearChat: () -> Unit,
    onSendChatMessage: (String) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    "10K Agri bot Chat",
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                )
                Text(
                    "Multi-turn Bulacan Plant supervisor advisor",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            TextButton(
                onClick = onClearChat,
                enabled = hasMessages && !isChatSending,
                modifier = Modifier
                    .desktopPointerHand()
                    .testTag("reset_ai_chat_button")
            ) {
                Icon(
                    Icons.Filled.RestartAlt,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text("Reset Chat")
            }
        }
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf(
                "Which SKUs will stock out first?",
                "Which customer orders are at risk?",
                "Plan next 24h shift by milling line",
                "Summarize recovery losses < 98.5%",
                "Check raw material & BOM shortages"
            ).forEach { quick ->
                AssistChip(
                    onClick = { if (!isChatSending) onSendChatMessage(quick) },
                    enabled = !isChatSending,
                    label = { Text(quick) },
                    modifier = Modifier.desktopPointerHand()
                )
            }
        }
    }
}

@Composable
private fun ChatBubbleRow(
    msg: ChatMessage,
    maxWidthDp: Int,
    isChatSending: Boolean = false,
    onRetry: (String) -> Unit = {}
) {
    val isError = !msg.isUser && msg.failedPrompt != null
    val bubbleBg = when {
        msg.isUser -> ForestEmerald
        isError -> MaterialTheme.colorScheme.errorContainer
        else -> MaterialTheme.colorScheme.surfaceVariant
    }
    val bubbleFg = when {
        msg.isUser -> Color.White
        isError -> MaterialTheme.colorScheme.onErrorContainer
        else -> MaterialTheme.colorScheme.onSurfaceVariant
    }
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = if (msg.isUser) Arrangement.End else Arrangement.Start
    ) {
        Surface(
            color = bubbleBg,
            contentColor = bubbleFg,
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.widthIn(max = maxWidthDp.dp)
        ) {
            Column(modifier = Modifier.padding(12.dp)) {
                Text(
                    text = if (msg.isUser) "You" else "10K Agri bot",
                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold)
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = msg.text.ifBlank { if (msg.isStreaming) "Analyzing live plant telemetry..." else "" },
                    style = MaterialTheme.typography.bodyMedium
                )
                if (isError && msg.failedPrompt != null) {
                    Spacer(modifier = Modifier.height(8.dp))
                    OutlinedButton(
                        onClick = { onRetry(msg.failedPrompt) },
                        enabled = !isChatSending,
                        modifier = Modifier
                            .desktopPointerHand()
                            .testTag("retry_chat_button"),
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Icon(Icons.Filled.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Retry")
                    }
                }
            }
        }
    }
}

@Composable
private fun ChatInputBar(
    inputPrompt: String,
    onInputChange: (String) -> Unit,
    isChatSending: Boolean,
    isDesktop: Boolean,
    onSend: () -> Unit
) {
    Surface(
        tonalElevation = 3.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = inputPrompt,
                onValueChange = onInputChange,
                placeholder = {
                    Text(
                        if (isDesktop) "Ask 10K Agri bot about stock, POs, BOMs, or shift plans (Enter to send)..."
                        else "Ask 10K Agri bot about stock, POs, recovery, or shift plans..."
                    )
                },
                maxLines = 3,
                modifier = Modifier
                    .weight(1f)
                    .onPreviewKeyEvent { event ->
                        if (event.type == KeyEventType.KeyDown &&
                            (event.key == Key.Enter || event.key == Key.NumPadEnter) &&
                            !event.isShiftPressed
                        ) {
                            onSend()
                            true
                        } else {
                            false
                        }
                    }
                    .testTag("chat_input_field")
            )
            Button(
                onClick = onSend,
                enabled = inputPrompt.isNotBlank() && !isChatSending,
                modifier = Modifier
                    .height(52.dp)
                    .desktopPointerHand()
                    .testTag("chat_send_button"),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = ForestEmerald,
                    contentColor = Color.White
                )
            ) {
                if (isChatSending) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(18.dp),
                        color = Color.White,
                        strokeWidth = 2.dp
                    )
                } else {
                    Icon(Icons.AutoMirrored.Filled.Send, contentDescription = "Send message to 10K Agri bot")
                }
            }
        }
    }
}

@Composable
private fun InsightSection(
    title: String,
    items: List<String>,
    accent: Color,
    icon: androidx.compose.ui.graphics.vector.ImageVector = Icons.Filled.Warning
) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Icon(icon, contentDescription = null, tint = accent, modifier = Modifier.size(16.dp))
            Text(title, style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold), color = accent)
        }
        items.forEach { bullet ->
            Text("• $bullet", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurface)
        }
    }
}
