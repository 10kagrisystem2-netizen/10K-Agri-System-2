package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Image
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.domain.ExportFileFormat
import com.example.domain.OperationsCalculator
import com.example.domain.ReportExporter
import com.example.domain.SnapshotBitmapRenderer
import com.example.model.SkuInventorySummary
import com.example.ui.theme.MessengerBlue

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FinishedGoodsSnapshotPanel(
    summaries: List<SkuInventorySummary>,
    onShowToast: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val plantSections = remember(summaries) {
        SnapshotBitmapRenderer.availableSummarySections(summaries)
    }
    var sectionFilter by remember { mutableStateOf("ALL") }
    var noteText by remember { mutableStateOf("") }
    var showMessengerDialog by remember { mutableStateOf(false) }

    val filteredSummaries = remember(summaries, sectionFilter) {
        summaries.filter {
            sectionFilter == "ALL" || it.sku.section.equals(sectionFilter, ignoreCase = true)
        }
    }
    val totalBags = remember(filteredSummaries) {
        filteredSummaries.sumOf { kotlin.math.max(0.0, it.availableBags) }
    }
    val totalKg = remember(filteredSummaries) {
        filteredSummaries.sumOf { kotlin.math.max(0.0, it.availableStockKg) }
    }

    val snapshotPair = remember(summaries, sectionFilter, noteText) {
        val payload = SnapshotBitmapRenderer.buildFinishedGoodsSnapshotPayload(
            summaries = summaries,
            sectionFilter = sectionFilter,
            asOfDate = OperationsCalculator.todayIsoDate()
        )
        val bitmap = SnapshotBitmapRenderer.renderSnapshotBitmap(payload, noteText)
        payload to bitmap
    }
    val snapshotPayload = snapshotPair.first
    val snapshotBitmap = snapshotPair.second
    val imageBitmap = remember(snapshotBitmap) { snapshotBitmap.asImageBitmap() }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp, vertical = 12.dp)
            .testTag("fg_snapshot_panel"),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Surface(
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Snapshot",
                                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = "Available: ${OperationsCalculator.formatBags(totalBags)} bags (${OperationsCalculator.formatKg(totalKg)} kg)",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                        Icon(
                            imageVector = Icons.Filled.Image,
                            contentDescription = "Finished goods snapshot",
                            tint = MaterialTheme.colorScheme.primary
                        )
                    }

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        FilterChip(
                            selected = sectionFilter == "ALL",
                            onClick = { sectionFilter = "ALL" },
                            label = { Text("All Plants") },
                            modifier = Modifier.testTag("fg_snapshot_plant_all")
                        )
                        plantSections.forEach { sec ->
                            FilterChip(
                                selected = sectionFilter.equals(sec, ignoreCase = true),
                                onClick = { sectionFilter = sec },
                                label = { Text(sec) },
                                modifier = Modifier.testTag("fg_snapshot_plant_${sec.lowercase().replace(" ", "_")}")
                            )
                        }
                    }

                    OutlinedTextField(
                        value = noteText,
                        onValueChange = { noteText = it },
                        label = { Text("Snapshot Note (Optional)") },
                        placeholder = { Text("e.g. Today's ending plant inventory") },
                        singleLine = true,
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("fg_snapshot_note_input")
                    )

                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedButton(
                            onClick = {
                                try {
                                    val jpegBytes = SnapshotBitmapRenderer.compressBitmapToJpegBytes(snapshotBitmap)
                                    val saved = ReportExporter.saveSnapshotImageToGallery(
                                        context = context,
                                        fileName = snapshotPayload.fileName,
                                        jpegBytes = jpegBytes,
                                        width = snapshotBitmap.width,
                                        height = snapshotBitmap.height
                                    )
                                    if (saved.uri != null) {
                                        onShowToast("Snapshot saved to Pictures/FeedMill Ops: ${snapshotPayload.fileName}")
                                    } else {
                                        val shareUri = ReportExporter.createShareableSnapshotImageUri(
                                            context = context,
                                            fileName = snapshotPayload.fileName,
                                            jpegBytes = jpegBytes,
                                            width = snapshotBitmap.width,
                                            height = snapshotBitmap.height
                                        )
                                        shareExportedFileUri(context, shareUri, snapshotPayload.fileName, "image/jpeg")
                                    }
                                } catch (e: Exception) {
                                    onShowToast("Failed to save snapshot: ${e.localizedMessage}")
                                }
                            },
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier
                                .minimumInteractiveComponentSize()
                                .testTag("fg_snapshot_save_button")
                        ) {
                            Icon(Icons.Filled.Download, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Save JPEG")
                        }

                        OutlinedButton(
                            onClick = {
                                try {
                                    val jpegBytes = SnapshotBitmapRenderer.compressBitmapToJpegBytes(snapshotBitmap)
                                    val uri = ReportExporter.createShareableSnapshotImageUri(
                                        context = context,
                                        fileName = snapshotPayload.fileName,
                                        jpegBytes = jpegBytes,
                                        width = snapshotBitmap.width,
                                        height = snapshotBitmap.height
                                    )
                                    shareExportedFileUri(context, uri, snapshotPayload.fileName, "image/jpeg")
                                } catch (e: Exception) {
                                    onShowToast("Failed to share snapshot: ${e.localizedMessage}")
                                }
                            },
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier
                                .minimumInteractiveComponentSize()
                                .testTag("fg_snapshot_share_button")
                        ) {
                            Icon(Icons.Filled.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Share Image")
                        }

                        Button(
                            onClick = { showMessengerDialog = true },
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = MessengerBlue,
                                contentColor = Color.White
                            ),
                            modifier = Modifier
                                .minimumInteractiveComponentSize()
                                .testTag("fg_snapshot_messenger_button")
                        ) {
                            Icon(Icons.AutoMirrored.Filled.Send, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Send to Messenger")
                        }
                    }
                }
            }
        }

        item {
            Surface(
                color = Color.White,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
                    .clip(RoundedCornerShape(12.dp))
            ) {
                Column(
                    modifier = Modifier.padding(8.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Image(
                        bitmap = imageBitmap,
                        contentDescription = "Finished goods inventory snapshot matching Bulacan plant sheet layout",
                        contentScale = ContentScale.FillWidth,
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("fg_snapshot_bitmap_image")
                    )
                    Text(
                        text = "Snapshot (${snapshotBitmap.width}×${snapshotBitmap.height}) • 10K Agri Feeds – Bulacan Plant",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(horizontal = 4.dp)
                    )
                }
            }
        }
    }

    if (showMessengerDialog) {
        val summaryText = buildString {
            appendLine("10K Agri Feeds – Bulacan Plant")
            appendLine("Finished Goods Snapshot (${OperationsCalculator.todayIsoDate()})")
            appendLine("Plant: $sectionFilter")
            appendLine("Available: ${OperationsCalculator.formatBags(totalBags)} bags (${OperationsCalculator.formatKg(totalKg)} kg)")
        }.trim()
        SendToMessengerDialog(
            title = "Send Finished Goods Snapshot",
            defaultMessageText = summaryText,
            initialFormat = ExportFileFormat.PDF,
            initialMode = MessengerSendMode.SNAPSHOT,
            snapshotPlantOptions = plantSections,
            onRenderSnapshotPreview = { targetPlant, modalNote ->
                val effectiveScope = targetPlant ?: sectionFilter
                val payload = SnapshotBitmapRenderer.buildFinishedGoodsSnapshotPayload(
                    summaries = summaries,
                    sectionFilter = effectiveScope,
                    asOfDate = OperationsCalculator.todayIsoDate()
                )
                val bitmap = SnapshotBitmapRenderer.renderSnapshotBitmap(payload, modalNote.ifBlank { noteText })
                payload.fileName to bitmap
            },
            onDismiss = { showMessengerDialog = false },
            onShowToast = onShowToast
        )
    }
}
