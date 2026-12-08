package com.example.ui.components

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddLink
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Factory
import androidx.compose.material.icons.filled.Key
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.MailOutline
import androidx.compose.material.icons.filled.QrCode2
import androidx.compose.material.icons.filled.QrCodeScanner
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import com.example.domain.InviteMatchResult
import com.example.domain.InviteQrCodeGenerator
import com.example.domain.PLANT_SCOPE_ALL
import com.example.domain.PLANT_SCOPE_OPTIONS
import com.example.domain.PendingInvitePass
import com.example.domain.buildAndroidInviteDeepLink
import com.example.domain.buildPendingInviteShareText
import com.example.domain.buildPlantWorkspaceInviteLink
import com.example.domain.buildWorkspaceInviteCode
import com.example.domain.extractPlantFromWorkspaceName
import com.example.domain.findMatchingInviteByCodeOrLink
import com.example.domain.formatPlantWorkspaceName
import com.example.domain.plantScopeDisplayLabel
import com.example.model.WorkspaceInvite
import com.example.model.WorkspaceInviteStatus
import com.example.model.WorkspaceRole
import com.example.ui.screens.RoleBadgeChip
import kotlinx.coroutines.launch

fun launchInviteShareSheet(
    context: Context,
    title: String,
    shareText: String,
    onStatusMessage: (String) -> Unit
) {
    val shareIntent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_SUBJECT, title)
        putExtra(Intent.EXTRA_TEXT, shareText)
    }
    val chooser = Intent.createChooser(shareIntent, title).apply {
        if (context !is Activity) addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    try {
        context.startActivity(chooser)
    } catch (_: Exception) {
        val copied = copyReportTextToClipboard(context, title, shareText)
        onStatusMessage(
            if (copied) "Invite details copied to clipboard."
            else "Unable to open share sheet."
        )
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun JoinWorkspaceByCodeCard(
    signedInEmail: String,
    allMyInvites: List<WorkspaceInvite>,
    prefillCodeOrLink: String = "",
    onClearPrefill: () -> Unit = {},
    isRefreshingInvites: Boolean = false,
    onRefreshInvites: () -> Unit = {},
    onLookupInviteDirect: suspend (String) -> Result<InviteMatchResult?> = { Result.success(null) },
    onAcceptMatchedInvite: (WorkspaceInvite, String) -> Unit,
    onSwitchToMatchedWorkspace: (WorkspaceInvite, String) -> Unit,
    onShowMessage: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var codeInput by remember { mutableStateOf("") }
    var showQrScanner by remember { mutableStateOf(false) }
    var isLookingUp by remember { mutableStateOf(false) }

    val cameraPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            showQrScanner = true
        } else {
            onShowMessage("Camera permission is needed to scan an invite QR code. You can also paste the invite code or link above.")
        }
    }

    val applyMatchedResult: (InviteMatchResult) -> Unit = { match ->
        onClearPrefill()
        codeInput = ""
        if (match.invite.resolvedStatus() == WorkspaceInviteStatus.ACTIVE) {
            onSwitchToMatchedWorkspace(match.invite, match.plantSection)
        } else {
            onAcceptMatchedInvite(match.invite, match.plantSection)
        }
    }

    val handleJoinWithInput: (String, Boolean) -> Unit = { rawValue, fromScan ->
        val localMatch = findMatchingInviteByCodeOrLink(allMyInvites, rawValue)
        if (localMatch != null) {
            applyMatchedResult(localMatch)
        } else {
            scope.launch {
                isLookingUp = true
                val remoteResult = onLookupInviteDirect(rawValue)
                isLookingUp = false
                remoteResult.onSuccess { match ->
                    if (match != null) {
                        applyMatchedResult(match)
                    } else {
                        val pendingCount = allMyInvites.count {
                            it.resolvedStatus() == WorkspaceInviteStatus.PENDING
                        }
                        onShowMessage(
                            when {
                                fromScan && pendingCount > 0 ->
                                    "QR code scanned. Tap Find & Accept or check Pending Invitations above for $signedInEmail."
                                fromScan ->
                                    "Scanned QR code, but no workspace invite for $signedInEmail matched in this project."
                                pendingCount > 0 ->
                                    "No pending invite matched that code/link. Check the code or accept from Pending Invitations above."
                                else ->
                                    "No workspace invite for $signedInEmail matched that code/link. Verify the Admin invited $signedInEmail on this same project."
                            }
                        )
                    }
                }.onFailure { err ->
                    onShowMessage(err.localizedMessage ?: "Failed to check workspace invite.")
                }
            }
        }
    }

    LaunchedEffect(prefillCodeOrLink) {
        if (prefillCodeOrLink.isNotBlank()) {
            codeInput = prefillCodeOrLink
        }
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        shape = RoundedCornerShape(16.dp),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("join_by_code_card")
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Filled.Key,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = "Join Shared Plant via QR, Link, or Code",
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                )
            }
            Text(
                text = "Scan a plant admin's invite QR code with your camera, or paste an invite code (e.g. 10K-SRQ-...) or link for $signedInEmail.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            OutlinedTextField(
                value = codeInput,
                onValueChange = { codeInput = it },
                label = { Text("Invite Code or Link") },
                placeholder = { Text("10K-SRQ-A1B2C3 or https://...") },
                singleLine = true,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("join_by_code_input")
            )
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Button(
                    onClick = { handleJoinWithInput(codeInput, false) },
                    enabled = codeInput.isNotBlank() && !isLookingUp,
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("join_by_code_submit_button")
                ) {
                    if (isLookingUp) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(16.dp),
                            strokeWidth = 2.dp,
                            color = MaterialTheme.colorScheme.onPrimary
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Checking...")
                    } else {
                        Icon(Icons.Filled.AddLink, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Find & Accept Invite")
                    }
                }
                OutlinedButton(
                    onClick = {
                        val hasCamera = ContextCompat.checkSelfPermission(
                            context,
                            Manifest.permission.CAMERA
                        ) == PackageManager.PERMISSION_GRANTED
                        if (hasCamera) {
                            showQrScanner = true
                        } else {
                            cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
                        }
                    },
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("join_scan_qr_button")
                ) {
                    Icon(Icons.Filled.QrCodeScanner, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Scan QR Code")
                }
                OutlinedButton(
                    onClick = onRefreshInvites,
                    enabled = !isRefreshingInvites && !isLookingUp,
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("join_refresh_invites_button")
                ) {
                    Icon(Icons.Filled.Refresh, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (isRefreshingInvites) "Refreshing..." else "Refresh")
                }
                if (codeInput.isNotBlank()) {
                    TextButton(
                        onClick = {
                            codeInput = ""
                            onClearPrefill()
                        },
                        modifier = Modifier.minimumInteractiveComponentSize()
                    ) {
                        Text("Clear")
                    }
                }
            }
        }
    }

    if (showQrScanner) {
        InviteQrScannerDialog(
            onQrScanned = { scannedValue ->
                showQrScanner = false
                codeInput = scannedValue
                handleJoinWithInput(scannedValue, true)
            },
            onDismiss = { showQrScanner = false }
        )
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PendingInvitesSectionCard(
    activeWorkspaceOwnerId: String,
    signedInEmail: String,
    activeRole: WorkspaceRole,
    isWorkspaceOwner: Boolean,
    pendingInvites: List<WorkspaceInvite>,
    acceptedInvites: List<WorkspaceInvite> = emptyList(),
    generatedPass: PendingInvitePass?,
    onGenerateInvite: (
        email: String,
        displayName: String,
        plantSection: String,
        role: WorkspaceRole,
        onGenerated: (PendingInvitePass) -> Unit
    ) -> Unit,
    onDismissGeneratedPass: () -> Unit,
    onSwitchToOwnWorkspace: () -> Unit,
    onLaunchEmailForInvite: (
        recipientEmail: String,
        recipientName: String,
        role: WorkspaceRole,
        workspaceOwnerId: String,
        inviteId: String,
        plantSection: String,
        inviteCode: String
    ) -> Unit,
    onUpdateInviteRole: (WorkspaceInvite, WorkspaceRole) -> Unit,
    onRequestCancelInvite: (WorkspaceInvite) -> Unit,
    onShowMessage: (String) -> Unit
) {
    val context = LocalContext.current
    var selectedPlantSection by remember { mutableStateOf(PLANT_SCOPE_ALL) }
    var selectedRole by remember { mutableStateOf(WorkspaceRole.OPERATOR) }
    var emailInput by remember { mutableStateOf("") }
    var nameInput by remember { mutableStateOf("") }
    var emailError by remember { mutableStateOf<String?>(null) }
    var activeQrPass by remember { mutableStateOf<PendingInvitePass?>(null) }

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        shape = RoundedCornerShape(16.dp),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("pending_invites_card")
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Card Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.QrCode2,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = if (acceptedInvites.isNotEmpty()) {
                                "Pending Invites (${pendingInvites.size} pending • ${acceptedInvites.size} joined)"
                            } else {
                                "Pending Invites (${pendingInvites.size})"
                            },
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                        )
                    }
                    Text(
                        text = "Generate unique plant-scoped invitation links/codes and track both pending and joined teammates.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            // Admin Generator Form OR Non-Admin Hint
            if (activeRole.canManageTeam) {
                Surface(
                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("pending_invite_generator_box")
                ) {
                    Column(
                        modifier = Modifier.padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = "Generate & Share Plant Invite Link / Code",
                            style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.primary
                        )

                        Text(
                            text = "1. Select Target Plant Workspace",
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold)
                        )
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            PLANT_SCOPE_OPTIONS.forEach { (key, label) ->
                                val selected = selectedPlantSection == key
                                FilterChip(
                                    selected = selected,
                                    onClick = { selectedPlantSection = key },
                                    leadingIcon = if (selected) {
                                        {
                                            Icon(
                                                imageVector = Icons.Filled.Check,
                                                contentDescription = null,
                                                modifier = Modifier.size(16.dp)
                                            )
                                        }
                                    } else {
                                        {
                                            Icon(
                                                imageVector = Icons.Filled.Factory,
                                                contentDescription = null,
                                                modifier = Modifier.size(15.dp)
                                            )
                                        }
                                    },
                                    label = {
                                        Text(
                                            text = if (key == PLANT_SCOPE_ALL) "All Plants" else label,
                                            style = MaterialTheme.typography.labelMedium
                                        )
                                    },
                                    modifier = Modifier
                                        .minimumInteractiveComponentSize()
                                        .testTag("pending_plant_chip_${key.lowercase().replace(' ', '_')}")
                                )
                            }
                        }

                        Text(
                            text = "2. Assign Role",
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold)
                        )
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            WorkspaceRole.entries.forEach { role ->
                                val selected = selectedRole == role
                                FilterChip(
                                    selected = selected,
                                    onClick = { selectedRole = role },
                                    leadingIcon = if (selected) {
                                        {
                                            Icon(
                                                imageVector = Icons.Filled.Check,
                                                contentDescription = null,
                                                modifier = Modifier.size(16.dp)
                                            )
                                        }
                                    } else null,
                                    label = { Text(role.label) },
                                    modifier = Modifier
                                        .minimumInteractiveComponentSize()
                                        .testTag("pending_role_chip_${role.name.lowercase()}")
                                )
                            }
                        }

                        OutlinedTextField(
                            value = emailInput,
                            onValueChange = {
                                emailInput = it
                                emailError = null
                            },
                            label = { Text("Teammate Google Email") },
                            placeholder = { Text("teammate@gmail.com") },
                            singleLine = true,
                            isError = emailError != null,
                            supportingText = emailError?.let { msg -> { Text(msg) } },
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("pending_invite_email_input")
                        )

                        OutlinedTextField(
                            value = nameInput,
                            onValueChange = { nameInput = it },
                            label = { Text("Name / Position (optional)") },
                            placeholder = { Text("e.g., Shift Lead • San Roque") },
                            singleLine = true,
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("pending_invite_name_input")
                        )

                        Button(
                            onClick = {
                                val trimmed = emailInput.trim().lowercase()
                                if (trimmed.length < 3 || !trimmed.contains('@') || !trimmed.contains('.')) {
                                    emailError = "Enter a valid Google email address."
                                } else {
                                    onGenerateInvite(
                                        trimmed,
                                        nameInput.trim(),
                                        selectedPlantSection,
                                        selectedRole
                                    ) {
                                        emailInput = ""
                                        nameInput = ""
                                    }
                                }
                            },
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .minimumInteractiveComponentSize()
                                .testTag("generate_pending_invite_button")
                        ) {
                            Icon(Icons.Filled.AddLink, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "Generate Invite Link & Code (${plantScopeDisplayLabel(selectedPlantSection)})",
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            } else {
                Surface(
                    color = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.55f),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Admin Role Required to Generate Plant Invites",
                                style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold)
                            )
                            Text(
                                text = "You are currently viewing this workspace as ${activeRole.label}. Switch to your own workspace to invite teammates.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSecondaryContainer
                            )
                        }
                        if (!isWorkspaceOwner) {
                            OutlinedButton(
                                onClick = onSwitchToOwnWorkspace,
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("pending_switch_own_workspace_button")
                            ) {
                                Icon(Icons.Filled.SwapHoriz, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Own")
                            }
                        }
                    }
                }
            }

            // "Ready to Share" Generated Pass Card
            if (generatedPass != null) {
                val readyQrBitmap = remember(generatedPass.inviteLink) {
                    InviteQrCodeGenerator.renderInviteQrBitmap(generatedPass.inviteLink, sizePx = 360)
                }
                Surface(
                    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f),
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(1.2.dp, MaterialTheme.colorScheme.primary),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("ready_invite_pass_card")
                ) {
                    Column(
                        modifier = Modifier.padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "Ready to Share • ${generatedPass.memberEmail}",
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                    color = MaterialTheme.colorScheme.onPrimaryContainer
                                )
                                Text(
                                    text = "${generatedPass.workspaceName} • ${generatedPass.role.label}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onPrimaryContainer
                                )
                            }
                            Surface(
                                color = MaterialTheme.colorScheme.surface,
                                shape = RoundedCornerShape(8.dp),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary),
                                modifier = Modifier.testTag("ready_invite_code_pill")
                            ) {
                                Text(
                                    text = generatedPass.inviteCode,
                                    style = MaterialTheme.typography.labelLarge.copy(
                                        fontWeight = FontWeight.Bold,
                                        fontFamily = FontFamily.Monospace
                                    ),
                                    color = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                                )
                            }
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Surface(
                                color = Color.White,
                                shape = RoundedCornerShape(12.dp),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary),
                                modifier = Modifier
                                    .clickable { activeQrPass = generatedPass }
                                    .testTag("ready_invite_qr_card")
                            ) {
                                Image(
                                    bitmap = readyQrBitmap.asImageBitmap(),
                                    contentDescription = "QR code for ${generatedPass.memberEmail} invitation link",
                                    contentScale = ContentScale.Fit,
                                    filterQuality = FilterQuality.None,
                                    modifier = Modifier
                                        .size(104.dp)
                                        .padding(6.dp)
                                        .testTag("ready_invite_qr_image")
                                )
                            }
                            Column(
                                modifier = Modifier.weight(1f),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Surface(
                                    color = MaterialTheme.colorScheme.surface.copy(alpha = 0.9f),
                                    shape = RoundedCornerShape(8.dp),
                                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(
                                        text = generatedPass.inviteLink,
                                        style = MaterialTheme.typography.bodySmall.copy(fontFamily = FontFamily.Monospace),
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.padding(8.dp),
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                                Text(
                                    text = "Tap QR to enlarge or share. Teammate can scan with phone camera or Team → Scan QR Code.",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onPrimaryContainer
                                )
                            }
                        }

                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Button(
                                onClick = { activeQrPass = generatedPass },
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("show_ready_invite_qr_button")
                            ) {
                                Icon(Icons.Filled.QrCode2, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Show QR")
                            }
                            OutlinedButton(
                                onClick = {
                                    val copied = copyReportTextToClipboard(
                                        context,
                                        "10K Agri Ops Invite Code",
                                        generatedPass.inviteCode
                                    )
                                    onShowMessage(
                                        if (copied) "Copied invite code: ${generatedPass.inviteCode}"
                                        else "Unable to copy invite code."
                                    )
                                },
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("copy_generated_code_button")
                            ) {
                                Icon(Icons.Filled.ContentCopy, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Copy Code")
                            }
                            OutlinedButton(
                                onClick = {
                                    val copied = copyReportTextToClipboard(
                                        context,
                                        "10K Agri Ops Invite Link",
                                        generatedPass.inviteLink
                                    )
                                    onShowMessage(
                                        if (copied) "Copied invite link for ${generatedPass.memberEmail}."
                                        else "Unable to copy invite link."
                                    )
                                },
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("copy_generated_link_button")
                            ) {
                                Icon(Icons.Filled.Link, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Copy Link")
                            }
                            OutlinedButton(
                                onClick = {
                                    launchInviteShareSheet(
                                        context = context,
                                        title = "${generatedPass.workspaceName} Invite (${generatedPass.inviteCode})",
                                        shareText = generatedPass.shareText,
                                        onStatusMessage = onShowMessage
                                    )
                                },
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("share_generated_invite_button")
                            ) {
                                Icon(Icons.Filled.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Share")
                            }
                            OutlinedButton(
                                onClick = {
                                    onLaunchEmailForInvite(
                                        generatedPass.memberEmail,
                                        generatedPass.memberDisplayName,
                                        generatedPass.role,
                                        generatedPass.workspaceOwnerId,
                                        generatedPass.inviteId,
                                        generatedPass.plantSection,
                                        generatedPass.inviteCode
                                    )
                                },
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("email_generated_invite_button")
                            ) {
                                Icon(Icons.Filled.MailOutline, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Email")
                            }
                            TextButton(
                                onClick = onDismissGeneratedPass,
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("dismiss_generated_invite_button")
                            ) {
                                Text("Dismiss")
                            }
                        }
                    }
                }
            }

            // Tracked Pending Invites List
            if (pendingInvites.isEmpty()) {
                Surface(
                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.25f),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = if (acceptedInvites.isNotEmpty()) {
                            "No pending invites awaiting acceptance — ${acceptedInvites.size} invited teammate(s) have already joined (listed below and in Team Members)."
                        } else {
                            "No pending team invitations yet — use the generator above to create a plant-scoped invite link or code."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(14.dp)
                    )
                }
            } else {
                HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                pendingInvites.forEach { invite ->
                    PendingInviteRow(
                        invite = invite,
                        fallbackOwnerId = activeWorkspaceOwnerId,
                        canManageTeam = activeRole.canManageTeam,
                        statusOverride = null,
                        onCopyCode = { code ->
                            val copied = copyReportTextToClipboard(context, "Invite Code", code)
                            onShowMessage(if (copied) "Copied invite code: $code" else "Unable to copy code.")
                        },
                        onCopyLink = { link ->
                            val copied = copyReportTextToClipboard(context, "Invite Link", link)
                            onShowMessage(
                                if (copied) "Copied invite link for ${invite.memberEmail}."
                                else "Unable to copy link."
                            )
                        },
                        onShareInvite = { title, shareText ->
                            launchInviteShareSheet(
                                context = context,
                                title = title,
                                shareText = shareText,
                                onStatusMessage = onShowMessage
                            )
                        },
                        onEmailInvite = { plantSection, code ->
                            onLaunchEmailForInvite(
                                invite.memberEmail,
                                invite.memberDisplayName,
                                invite.resolvedRole(),
                                invite.workspaceOwnerId.ifBlank { activeWorkspaceOwnerId },
                                invite.id,
                                plantSection,
                                code
                            )
                        },
                        onShowQr = { pass -> activeQrPass = pass },
                        onChangeRole = { newRole -> onUpdateInviteRole(invite, newRole) },
                        onCancelInvite = { onRequestCancelInvite(invite) }
                    )
                }
            }

            if (acceptedInvites.isNotEmpty()) {
                HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                Text(
                    text = "Joined / Active Invites (${acceptedInvites.size})",
                    style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.primary
                )
                acceptedInvites.forEach { invite ->
                    PendingInviteRow(
                        invite = invite,
                        fallbackOwnerId = activeWorkspaceOwnerId,
                        canManageTeam = activeRole.canManageTeam,
                        statusOverride = "Joined • Active",
                        onCopyCode = { code ->
                            val copied = copyReportTextToClipboard(context, "Invite Code", code)
                            onShowMessage(if (copied) "Copied invite code: $code" else "Unable to copy code.")
                        },
                        onCopyLink = { link ->
                            val copied = copyReportTextToClipboard(context, "Invite Link", link)
                            onShowMessage(
                                if (copied) "Copied invite link for ${invite.memberEmail}."
                                else "Unable to copy link."
                            )
                        },
                        onShareInvite = { title, shareText ->
                            launchInviteShareSheet(
                                context = context,
                                title = title,
                                shareText = shareText,
                                onStatusMessage = onShowMessage
                            )
                        },
                        onEmailInvite = { plantSection, code ->
                            onLaunchEmailForInvite(
                                invite.memberEmail,
                                invite.memberDisplayName,
                                invite.resolvedRole(),
                                invite.workspaceOwnerId.ifBlank { activeWorkspaceOwnerId },
                                invite.id,
                                plantSection,
                                code
                            )
                        },
                        onShowQr = { pass -> activeQrPass = pass },
                        onChangeRole = { newRole -> onUpdateInviteRole(invite, newRole) },
                        onCancelInvite = { onRequestCancelInvite(invite) }
                    )
                }
            }
        }
    }

    activeQrPass?.let { pass ->
        InviteQrPassDialog(
            workspaceName = pass.workspaceName,
            role = pass.role,
            memberEmail = pass.memberEmail,
            inviteCode = pass.inviteCode,
            inviteLink = pass.inviteLink,
            onDismiss = { activeQrPass = null },
            onShowMessage = onShowMessage
        )
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun PendingInviteRow(
    invite: WorkspaceInvite,
    fallbackOwnerId: String,
    canManageTeam: Boolean,
    statusOverride: String? = null,
    onCopyCode: (String) -> Unit,
    onCopyLink: (String) -> Unit,
    onShareInvite: (title: String, shareText: String) -> Unit,
    onEmailInvite: (plantSection: String, inviteCode: String) -> Unit,
    onShowQr: (PendingInvitePass) -> Unit,
    onChangeRole: (WorkspaceRole) -> Unit,
    onCancelInvite: () -> Unit
) {
    var roleMenuExpanded by remember { mutableStateOf(false) }

    val ownerId = invite.workspaceOwnerId.ifBlank { fallbackOwnerId }
    val plantScope = remember(invite.workspaceName) {
        extractPlantFromWorkspaceName(invite.workspaceName)
    }
    val inviteCode = remember(invite.id, ownerId, plantScope) {
        buildWorkspaceInviteCode(
            inviteId = invite.id,
            workspaceOwnerId = ownerId,
            plantSection = plantScope
        )
    }
    val inviteLink = remember(ownerId, invite.memberEmail, invite.role, invite.id, plantScope, inviteCode) {
        buildPlantWorkspaceInviteLink(
            workspaceOwnerId = ownerId,
            recipientEmail = invite.memberEmail,
            role = invite.resolvedRole(),
            inviteId = invite.id,
            plantSection = plantScope,
            inviteCode = inviteCode
        )
    }
    val androidDeepLink = remember(ownerId, invite.memberEmail, invite.role, invite.id, plantScope, inviteCode) {
        buildAndroidInviteDeepLink(
            workspaceOwnerId = ownerId,
            recipientEmail = invite.memberEmail,
            role = invite.resolvedRole(),
            inviteId = invite.id,
            plantSection = plantScope,
            inviteCode = inviteCode
        )
    }
    val shareText = remember(invite.workspaceName, invite.role, invite.memberEmail, inviteCode, inviteLink, androidDeepLink, plantScope) {
        buildPendingInviteShareText(
            workspaceName = invite.workspaceName.ifBlank { formatPlantWorkspaceName(plantScope) },
            role = invite.resolvedRole(),
            memberEmail = invite.memberEmail,
            inviteCode = inviteCode,
            inviteLink = inviteLink,
            androidDeepLink = androidDeepLink
        )
    }
    val deliveryLabel = statusOverride ?: when (invite.emailDeliveryStatus.trim().lowercase()) {
        "sent" -> "Email sent"
        "failed" -> "Email failed (tap Email)"
        else -> "Pending sign-in"
    }

    Surface(
        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f),
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("pending_invite_row_${invite.memberEmail}")
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = invite.memberDisplayName.ifBlank { invite.memberEmail.substringBefore('@') },
                        style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = "${invite.memberEmail} • $deliveryLabel",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                if (canManageTeam) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box {
                            OutlinedButton(
                                onClick = { roleMenuExpanded = true },
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("pending_change_role_${invite.memberEmail}")
                            ) {
                                Text(invite.resolvedRole().label, style = MaterialTheme.typography.labelMedium)
                            }
                            DropdownMenu(
                                expanded = roleMenuExpanded,
                                onDismissRequest = { roleMenuExpanded = false }
                            ) {
                                WorkspaceRole.entries.forEach { candidate ->
                                    DropdownMenuItem(
                                        text = { Text(candidate.label, fontWeight = FontWeight.Bold) },
                                        onClick = {
                                            roleMenuExpanded = false
                                            if (candidate != invite.resolvedRole()) {
                                                onChangeRole(candidate)
                                            }
                                        }
                                    )
                                }
                            }
                        }
                        IconButton(
                            onClick = onCancelInvite,
                            modifier = Modifier
                                .minimumInteractiveComponentSize()
                                .testTag("cancel_pending_invite_${invite.memberEmail}")
                        ) {
                            Icon(
                                imageVector = Icons.Filled.DeleteOutline,
                                contentDescription = "Cancel invite for ${invite.memberEmail}",
                                tint = MaterialTheme.colorScheme.error
                            )
                        }
                    }
                } else {
                    RoleBadgeChip(role = invite.resolvedRole())
                }
            }

            // Plant badge + invite code badge
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Surface(
                    color = MaterialTheme.colorScheme.secondaryContainer,
                    shape = RoundedCornerShape(8.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Factory,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onSecondaryContainer,
                            modifier = Modifier.size(13.dp)
                        )
                        Text(
                            text = plantScopeDisplayLabel(plantScope),
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onSecondaryContainer
                        )
                    }
                }
                Surface(
                    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.65f),
                    shape = RoundedCornerShape(8.dp)
                ) {
                    Text(
                        text = inviteCode,
                        style = MaterialTheme.typography.labelSmall.copy(
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace
                        ),
                        color = MaterialTheme.colorScheme.onPrimaryContainer,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }

            // Inline QR Code / Copy Code / Copy Link / Share / Email actions
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                OutlinedButton(
                    onClick = {
                        onShowQr(
                            PendingInvitePass(
                                inviteId = invite.id,
                                workspaceOwnerId = ownerId,
                                workspaceName = invite.workspaceName.ifBlank { formatPlantWorkspaceName(plantScope) },
                                plantSection = plantScope,
                                memberEmail = invite.memberEmail,
                                memberDisplayName = invite.memberDisplayName,
                                role = invite.resolvedRole(),
                                inviteCode = inviteCode,
                                inviteLink = inviteLink,
                                androidDeepLink = androidDeepLink,
                                shareText = shareText
                            )
                        )
                    },
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("qr_invite_${invite.memberEmail}")
                ) {
                    Icon(Icons.Filled.QrCode2, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("QR Code", style = MaterialTheme.typography.labelMedium)
                }
                OutlinedButton(
                    onClick = { onCopyCode(inviteCode) },
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("copy_code_${invite.memberEmail}")
                ) {
                    Icon(Icons.Filled.ContentCopy, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Copy Code", style = MaterialTheme.typography.labelMedium)
                }
                OutlinedButton(
                    onClick = { onCopyLink(inviteLink) },
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("copy_link_${invite.memberEmail}")
                ) {
                    Icon(Icons.Filled.Link, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Copy Link", style = MaterialTheme.typography.labelMedium)
                }
                OutlinedButton(
                    onClick = {
                        onShareInvite(
                            "${invite.workspaceName.ifBlank { formatPlantWorkspaceName(plantScope) }} Invite ($inviteCode)",
                            shareText
                        )
                    },
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("share_invite_${invite.memberEmail}")
                ) {
                    Icon(Icons.Filled.Share, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Share", style = MaterialTheme.typography.labelMedium)
                }
                OutlinedButton(
                    onClick = { onEmailInvite(plantScope, inviteCode) },
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("email_invite_${invite.memberEmail}")
                ) {
                    Icon(Icons.Filled.MailOutline, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Email", style = MaterialTheme.typography.labelMedium)
                }
            }
        }
    }
}
