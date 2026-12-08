package com.example.ui.screens

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ExitToApp
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Computer
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Factory
import androidx.compose.material.icons.filled.Group
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.MailOutline
import androidx.compose.material.icons.filled.OpenInNew
import androidx.compose.material.icons.filled.PersonAdd
import androidx.compose.material.icons.filled.RadioButtonChecked
import androidx.compose.material.icons.filled.RadioButtonUnchecked
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Security
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.WarningAmber
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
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
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.DialogProperties
import com.example.R
import com.example.domain.DEFAULT_INVITE_WEB_BASE_URL
import com.example.domain.InviteMatchResult
import com.example.domain.PLANT_SCOPE_ALL
import com.example.domain.PLANT_SCOPE_OPTIONS
import com.example.domain.PendingInvitePass
import com.example.domain.buildAndroidInviteDeepLink
import com.example.domain.buildPlantWorkspaceInviteLink
import com.example.domain.buildWorkspaceInviteCode
import com.example.domain.extractPlantFromWorkspaceName
import com.example.domain.formatPlantWorkspaceName
import com.example.domain.generatePendingInvitePass
import com.example.domain.normalizePlantSectionTarget
import com.example.model.SharedWorkspaceOption
import com.example.model.WorkspaceInvite
import com.example.model.WorkspaceInviteStatus
import com.example.model.WorkspaceMember
import com.example.model.WorkspaceRole
import com.example.ui.components.JoinWorkspaceByCodeCard
import com.example.ui.components.PendingInvitesSectionCard
import com.example.ui.components.WorkspaceQuickSwitchDropdown
import com.example.ui.components.copyReportTextToClipboard
import com.example.ui.theme.ForestEmerald
import com.example.ui.theme.ForestEmeraldDark
import com.example.ui.theme.GrainAmber
import com.example.ui.theme.SlateTeal
import com.example.ui.theme.StatusCritical
import com.example.ui.theme.StatusInProgress
import com.google.firebase.FirebaseApp

private const val GMAIL_PACKAGE = "com.google.android.gm"
const val APP_SHARED_WEB_URL = DEFAULT_INVITE_WEB_BASE_URL
const val WEB_PORTAL_URL = APP_SHARED_WEB_URL

enum class InviteDeliveryMode(
    val title: String,
    val subtitle: String
) {
    GOOGLE_AND_EMAIL(
        title = "Send to Google + Compose Email",
        subtitle = "Auto-sends invite to their Google account in the app and opens Gmail / email pre-filled with an invite link."
    ),
    GOOGLE_ONLY(
        title = "Send to Google Account Only",
        subtitle = "Auto-sends invite directly to their Google account in 10K Agri Ops without opening an email app."
    )
}

private data class RecentInviteEmailDraft(
    val email: String,
    val displayName: String,
    val role: WorkspaceRole,
    val customNote: String = "",
    val workspaceOwnerId: String = "",
    val inviteId: String = "",
    val plantSection: String = PLANT_SCOPE_ALL,
    val inviteCode: String = ""
)

fun buildWorkspaceInviteLink(
    workspaceOwnerId: String = "",
    recipientEmail: String = "",
    role: WorkspaceRole = WorkspaceRole.OPERATOR,
    inviteId: String = "",
    plantSection: String = PLANT_SCOPE_ALL,
    inviteCode: String = ""
): String = buildPlantWorkspaceInviteLink(
    workspaceOwnerId = workspaceOwnerId,
    recipientEmail = recipientEmail,
    role = role,
    inviteId = inviteId,
    plantSection = plantSection,
    inviteCode = inviteCode,
    baseUrl = APP_SHARED_WEB_URL
)

private fun isGmailInstalled(context: Context): Boolean = try {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        context.packageManager.getPackageInfo(GMAIL_PACKAGE, PackageManager.PackageInfoFlags.of(0))
    } else {
        @Suppress("DEPRECATION")
        context.packageManager.getPackageInfo(GMAIL_PACKAGE, 0)
    }
    true
} catch (_: Exception) {
    false
}

fun buildWorkspaceInviteEmailContent(
    recipientEmail: String,
    recipientName: String,
    role: WorkspaceRole,
    inviterEmail: String,
    workspaceName: String = "Bulacan Plant",
    customNote: String = "",
    workspaceOwnerId: String = "",
    inviteId: String = "",
    plantSection: String = "",
    inviteCode: String = ""
): Pair<String, String> {
    val cleanRecipient = recipientEmail.trim().lowercase()
    val greetingName = recipientName.trim().ifBlank { cleanRecipient.substringBefore('@') }
    val inviter = inviterEmail.trim().ifBlank { "a workspace administrator" }
    val note = customNote.trim()
    val resolvedPlant = if (plantSection.isNotBlank()) {
        normalizePlantSectionTarget(plantSection)
    } else {
        extractPlantFromWorkspaceName(workspaceName)
    }
    val resolvedWorkspaceName = if (plantSection.isNotBlank()) {
        formatPlantWorkspaceName(resolvedPlant)
    } else {
        workspaceName.ifBlank { "Bulacan Plant" }
    }
    val resolvedCode = inviteCode.trim().uppercase().ifBlank {
        if (inviteId.isNotBlank()) {
            buildWorkspaceInviteCode(
                inviteId = inviteId,
                workspaceOwnerId = workspaceOwnerId,
                plantSection = resolvedPlant
            )
        } else ""
    }
    val inviteLink = buildWorkspaceInviteLink(
        workspaceOwnerId = workspaceOwnerId,
        recipientEmail = cleanRecipient,
        role = role,
        inviteId = inviteId,
        plantSection = resolvedPlant,
        inviteCode = resolvedCode
    )
    val androidDeepLink = buildAndroidInviteDeepLink(
        workspaceOwnerId = workspaceOwnerId,
        recipientEmail = cleanRecipient,
        role = role,
        inviteId = inviteId,
        plantSection = resolvedPlant,
        inviteCode = resolvedCode
    )
    val subject = "Invitation to join $resolvedWorkspaceName (10K Agri Ops) as ${role.label}"
    val body = buildString {
        appendLine("Hi $greetingName,")
        appendLine()
        appendLine("$inviter invited you to collaborate on the $resolvedWorkspaceName workspace in 10K Agri Ops.")
        if (note.isNotEmpty()) {
            appendLine()
            appendLine("Note: $note")
        }
        appendLine()
        appendLine("Plant Scope: ${if (resolvedPlant == PLANT_SCOPE_ALL) "All Plants (Bulacan Plant)" else resolvedPlant}")
        appendLine("Assigned Role: ${role.label}")
        appendLine("Permissions: ${role.summary}")
        if (resolvedCode.isNotEmpty()) {
            appendLine("Invitation Code: $resolvedCode")
        }
        appendLine()
        appendLine("Open your invitation link:")
        appendLine(inviteLink)
        appendLine()
        appendLine("Direct Android App Link:")
        appendLine(androidDeepLink)
        appendLine()
        appendLine("How to accept your invite:")
        appendLine("1. Tap the invite link above (or paste the Invitation Code in Team & Access).")
        appendLine("2. Sign in with Google using this exact email: $cleanRecipient")
        appendLine("3. Tap \"Accept & Switch\" on the invitation banner (or go to More -> Team).")
    }.trim()
    return subject to body
}

fun launchWorkspaceInviteEmail(
    context: Context,
    recipientEmail: String,
    recipientName: String,
    role: WorkspaceRole,
    inviterEmail: String,
    customNote: String = "",
    workspaceOwnerId: String = "",
    inviteId: String = "",
    plantSection: String = PLANT_SCOPE_ALL,
    inviteCode: String = "",
    onStatusMessage: (String) -> Unit
): Boolean {
    val cleanRecipient = recipientEmail.trim().lowercase()
    val resolvedWorkspaceName = formatPlantWorkspaceName(plantSection)
    val (subject, body) = buildWorkspaceInviteEmailContent(
        recipientEmail = cleanRecipient,
        recipientName = recipientName,
        role = role,
        inviterEmail = inviterEmail,
        workspaceName = resolvedWorkspaceName,
        customNote = customNote,
        workspaceOwnerId = workspaceOwnerId,
        inviteId = inviteId,
        plantSection = plantSection,
        inviteCode = inviteCode
    )
    val baseMailtoIntent = Intent(Intent.ACTION_SENDTO, Uri.fromParts("mailto", cleanRecipient, null)).apply {
        putExtra(Intent.EXTRA_EMAIL, arrayOf(cleanRecipient))
        putExtra(Intent.EXTRA_SUBJECT, subject)
        putExtra(Intent.EXTRA_TEXT, body)
        if (context !is Activity) {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
    }

    if (isGmailInstalled(context)) {
        val gmailIntent = Intent(baseMailtoIntent).apply {
            setPackage(GMAIL_PACKAGE)
        }
        try {
            context.startActivity(gmailIntent)
            onStatusMessage("Opened Gmail with invite link for $cleanRecipient.")
            return true
        } catch (_: Exception) {
            // Fall through to generic mailto handler
        }
    }

    try {
        context.startActivity(baseMailtoIntent)
        onStatusMessage("Opened email app to invite $cleanRecipient.")
        return true
    } catch (_: ActivityNotFoundException) {
        // Fall through to share sheet / clipboard
    } catch (_: RuntimeException) {
        // Fall through to share sheet / clipboard
    }

    val copied = copyReportTextToClipboard(context, subject, body)
    val shareIntent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_EMAIL, arrayOf(cleanRecipient))
        putExtra(Intent.EXTRA_SUBJECT, subject)
        putExtra(Intent.EXTRA_TEXT, body)
    }
    val chooser = Intent.createChooser(shareIntent, "Send Invite to $cleanRecipient").apply {
        if (context !is Activity) {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
    }
    return try {
        context.startActivity(chooser)
        onStatusMessage(
            if (copied) "No email app found — share sheet opened and invite copied."
            else "No email app found — choose an app to send the invite."
        )
        true
    } catch (_: Exception) {
        onStatusMessage(
            if (copied) "Invite sent to Google account. No email app installed — invite copied to clipboard."
            else "Invite sent to Google account, but no email app was found on this device."
        )
        false
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun TeamAccessScreen(
    signedInUid: String,
    signedInEmail: String,
    isEmailVerified: Boolean = true,
    activeWorkspaceOwnerId: String,
    activeRole: WorkspaceRole,
    isWorkspaceOwner: Boolean,
    availableWorkspaces: List<SharedWorkspaceOption>,
    pendingInvitesForMe: List<WorkspaceInvite>,
    allMyInvites: List<WorkspaceInvite> = pendingInvitesForMe,
    invitesError: String? = null,
    isRefreshingInvites: Boolean = false,
    teamMembers: List<WorkspaceMember>,
    workspaceInvites: List<WorkspaceInvite>,
    lastSharedWorkspaceOwnerId: String = "",
    incomingInviteCodePrefill: String = "",
    onClearIncomingInvitePrefill: () -> Unit = {},
    onRefreshInvites: () -> Unit = {},
    onLookupInviteDirect: suspend (String) -> Result<InviteMatchResult?> = { Result.success(null) },
    onSwitchWorkspace: (String) -> Unit,
    onAcceptInvite: (WorkspaceInvite) -> Unit,
    onDeclineInvite: (WorkspaceInvite) -> Unit,
    onLeaveActiveSharedWorkspace: () -> Unit,
    onInviteMember: (email: String, displayName: String, role: WorkspaceRole, plantSection: String, onSaved: (String) -> Unit) -> Unit,
    onUpdateMemberRole: (memberUid: String, inviteId: String, memberEmail: String, newRole: WorkspaceRole) -> Unit,
    onRemoveMember: (memberUid: String, inviteId: String, memberEmail: String) -> Unit,
    onShowMessage: (String) -> Unit = {}
) {
    val context = LocalContext.current
    var showInviteDialog by remember { mutableStateOf(false) }
    var memberPendingRemoval by remember { mutableStateOf<Triple<String, String, String>?>(null) } // memberUid, inviteId, email
    var confirmLeaveShared by remember { mutableStateOf(false) }
    var recentInviteDraft by remember { mutableStateOf<RecentInviteEmailDraft?>(null) }
    var generatedPendingPass by remember(activeWorkspaceOwnerId) { mutableStateOf<PendingInvitePass?>(null) }

    val activeOption = remember(availableWorkspaces, activeWorkspaceOwnerId) {
        availableWorkspaces.firstOrNull { it.workspaceOwnerId == activeWorkspaceOwnerId }
    }
    val activeSharedInvitesForMe = remember(allMyInvites, signedInUid) {
        allMyInvites.filter {
            it.resolvedStatus() == WorkspaceInviteStatus.ACTIVE &&
                it.workspaceOwnerId.isNotBlank() &&
                it.workspaceOwnerId != signedInUid
        }
    }
    val pendingTeamInvites = remember(workspaceInvites) {
        workspaceInvites.filter { it.resolvedStatus() == WorkspaceInviteStatus.PENDING }
    }
    val acceptedTeamInvites = remember(workspaceInvites) {
        workspaceInvites.filter { it.resolvedStatus() == WorkspaceInviteStatus.ACTIVE }
    }

    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.TopCenter
    ) {
        LazyColumn(
            modifier = Modifier
                .widthIn(max = 980.dp)
                .fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // 1. Header Banner
            item {
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    modifier = Modifier.fillMaxWidth(),
                    shadowElevation = 2.dp
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(
                                Brush.linearGradient(
                                    colors = listOf(ForestEmerald, ForestEmeraldDark)
                                )
                            )
                            .padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(44.dp)
                                        .background(Color.White.copy(alpha = 0.14f), CircleShape),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Group,
                                        contentDescription = null,
                                        tint = Color.White,
                                        modifier = Modifier.size(24.dp)
                                    )
                                }
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = "Team & Shared Access",
                                        style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                                        color = Color.White
                                    )
                                    Text(
                                        text = if (isWorkspaceOwner) {
                                            "Bulacan Plant • Owner ($signedInEmail)"
                                        } else {
                                            "Shared Plant • Owner: ${activeOption?.ownerEmail?.ifBlank { activeWorkspaceOwnerId } ?: activeWorkspaceOwnerId}"
                                        },
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color.White.copy(alpha = 0.85f),
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }

                            RoleBadgeChip(role = activeRole, onDarkSurface = true)
                        }

                        Text(
                            text = activeRole.summary,
                            style = MaterialTheme.typography.bodySmall,
                            color = Color.White.copy(alpha = 0.9f)
                        )

                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            if (activeRole.canManageTeam) {
                                Button(
                                    onClick = { showInviteDialog = true },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = Color.White,
                                        contentColor = ForestEmerald
                                    ),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier
                                        .minimumInteractiveComponentSize()
                                        .testTag("invite_team_member_button")
                                ) {
                                    Icon(Icons.Filled.PersonAdd, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Invite Team Member", fontWeight = FontWeight.Bold)
                                }
                            } else {
                                Surface(
                                    color = Color.White.copy(alpha = 0.14f),
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Outlined.Lock,
                                            contentDescription = null,
                                            tint = Color.White,
                                            modifier = Modifier.size(16.dp)
                                        )
                                        Text(
                                            text = "Only Admins can invite or edit team roles",
                                            style = MaterialTheme.typography.labelMedium,
                                            color = Color.White
                                        )
                                    }
                                }
                            }

                            if (!isWorkspaceOwner) {
                                OutlinedButton(
                                    onClick = { confirmLeaveShared = true },
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                                    border = BorderStroke(1.dp, Color.White.copy(alpha = 0.45f)),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier
                                        .minimumInteractiveComponentSize()
                                        .testTag("leave_shared_workspace_button")
                                ) {
                                    Icon(Icons.AutoMirrored.Filled.ExitToApp, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Leave Workspace")
                                }
                            }
                        }
                    }
                }
            }

            recentInviteDraft?.let { draft ->
                item {
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.7f)
                        ),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.45f)),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("recent_invite_email_card")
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
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.MailOutline,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary
                                    )
                                    Text(
                                        text = "Invite Sent to ${draft.email}",
                                        style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold)
                                    )
                                }
                                TextButton(onClick = { recentInviteDraft = null }) {
                                    Text("Dismiss")
                                }
                            }
                            Text(
                                text = "Google account access (${draft.role.label}) is live in 10K Agri Ops. Compose a Gmail/email anytime to notify them.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSecondaryContainer
                            )
                            FlowRow(
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Button(
                                    onClick = {
                                        launchWorkspaceInviteEmail(
                                            context = context,
                                            recipientEmail = draft.email,
                                            recipientName = draft.displayName,
                                            role = draft.role,
                                            inviterEmail = signedInEmail,
                                            customNote = draft.customNote,
                                            workspaceOwnerId = draft.workspaceOwnerId,
                                            inviteId = draft.inviteId,
                                            plantSection = draft.plantSection,
                                            inviteCode = draft.inviteCode,
                                            onStatusMessage = onShowMessage
                                        )
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier
                                        .minimumInteractiveComponentSize()
                                        .testTag("recent_invite_open_email_button")
                                ) {
                                    Icon(Icons.Filled.MailOutline, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Compose Email")
                                }
                                OutlinedButton(
                                    onClick = {
                                        val inviteLink = buildWorkspaceInviteLink(
                                            workspaceOwnerId = draft.workspaceOwnerId,
                                            recipientEmail = draft.email,
                                            role = draft.role,
                                            inviteId = draft.inviteId,
                                            plantSection = draft.plantSection,
                                            inviteCode = draft.inviteCode
                                        )
                                        val copied = copyReportTextToClipboard(
                                            context,
                                            "10K Agri Ops Invite Link",
                                            inviteLink
                                        )
                                        onShowMessage(
                                            if (copied) "Invite link copied for ${draft.email}."
                                            else "Unable to copy invite link."
                                        )
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier
                                        .minimumInteractiveComponentSize()
                                        .testTag("recent_invite_copy_link_button")
                                ) {
                                    Icon(Icons.Filled.Link, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Copy Link")
                                }
                                OutlinedButton(
                                    onClick = {
                                        val (subject, body) = buildWorkspaceInviteEmailContent(
                                            recipientEmail = draft.email,
                                            recipientName = draft.displayName,
                                            role = draft.role,
                                            inviterEmail = signedInEmail,
                                            customNote = draft.customNote,
                                            workspaceOwnerId = draft.workspaceOwnerId,
                                            inviteId = draft.inviteId,
                                            plantSection = draft.plantSection,
                                            inviteCode = draft.inviteCode
                                        )
                                        val copied = copyReportTextToClipboard(context, subject, body)
                                        onShowMessage(
                                            if (copied) "Invite message copied for ${draft.email}."
                                            else "Unable to copy invite message."
                                        )
                                    },
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier
                                        .minimumInteractiveComponentSize()
                                        .testTag("recent_invite_copy_button")
                                ) {
                                    Icon(Icons.Filled.ContentCopy, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Copy Message")
                                }
                            }
                        }
                    }
                }
            }

            // 2. Pending Invitations Addressed to Signed-In User (always visible with Refresh + error diagnostics)
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Pending Invitations (${pendingInvitesForMe.size})",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = if (pendingInvitesForMe.isNotEmpty()) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
                    )
                    OutlinedButton(
                        onClick = onRefreshInvites,
                        enabled = !isRefreshingInvites,
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("refresh_invites_button")
                    ) {
                        if (isRefreshingInvites) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(14.dp),
                                strokeWidth = 2.dp
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Checking...")
                        } else {
                            Icon(Icons.Filled.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Refresh Invites")
                        }
                    }
                }
            }

            if (!invitesError.isNullOrBlank()) {
                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = StatusCritical.copy(alpha = 0.1f)),
                        border = BorderStroke(1.dp, StatusCritical.copy(alpha = 0.6f)),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("pending_invites_error_card")
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.WarningAmber,
                                    contentDescription = null,
                                    tint = StatusCritical
                                )
                                Text(
                                    text = "Unable to check invites for $signedInEmail",
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                    color = StatusCritical
                                )
                            }
                            Text(
                                text = invitesError,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = "Tip: Make sure your device is online and your Google account email ($signedInEmail) is verified.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            } else if (!isEmailVerified) {
                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = GrainAmber.copy(alpha = 0.12f)),
                        border = BorderStroke(1.dp, GrainAmber.copy(alpha = 0.6f)),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = "Email Verification Required",
                                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                color = GrainAmber
                            )
                            Text(
                                text = "Your signed-in account ($signedInEmail) is marked unverified. Sign in again with Google so Firestore security rules can list your pending invites.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            if (pendingInvitesForMe.isNotEmpty()) {
                items(pendingInvitesForMe, key = { it.id }) { invite ->
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.5f)
                        ),
                        border = BorderStroke(1.2.dp, MaterialTheme.colorScheme.primary),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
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
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.MailOutline,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = invite.workspaceName.ifBlank { "Bulacan Plant" },
                                            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold)
                                        )
                                        Text(
                                            text = "Invited by ${invite.invitedByEmail.ifBlank { invite.ownerEmail }}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }
                                RoleBadgeChip(role = invite.resolvedRole())
                            }

                            Row(
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Button(
                                    onClick = { onAcceptInvite(invite) },
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier
                                        .weight(1f)
                                        .minimumInteractiveComponentSize()
                                        .testTag("accept_invite_button")
                                ) {
                                    Icon(Icons.Filled.CheckCircle, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Accept & Switch")
                                }
                                OutlinedButton(
                                    onClick = { onDeclineInvite(invite) },
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier
                                        .minimumInteractiveComponentSize()
                                        .testTag("decline_invite_button")
                                ) {
                                    Text("Decline")
                                }
                            }
                        }
                    }
                }
            } else if (invitesError.isNullOrBlank()) {
                item {
                    Surface(
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.28f),
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = if (activeSharedInvitesForMe.isNotEmpty()) {
                                "No pending invites waiting — your ${activeSharedInvitesForMe.size} shared workspace invite(s) below are already Active."
                            } else {
                                "No pending invites found for $signedInEmail yet. If an admin already invited this email, tap Refresh Invites, confirm both apps use the same Firebase project below, or paste the Invite Link/Code below."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(12.dp)
                        )
                    }
                }
            }

            if (activeSharedInvitesForMe.isNotEmpty()) {
                item {
                    Text(
                        text = "Joined Workspace Invites (${activeSharedInvitesForMe.size})",
                        style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                        color = ForestEmerald
                    )
                }
                items(activeSharedInvitesForMe, key = { "active_${it.id}" }) { invite ->
                    val isCurrentlyViewing = invite.workspaceOwnerId == activeWorkspaceOwnerId
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = if (isCurrentlyViewing) {
                                ForestEmerald.copy(alpha = 0.08f)
                            } else {
                                MaterialTheme.colorScheme.surface
                            }
                        ),
                        border = BorderStroke(
                            1.dp,
                            if (isCurrentlyViewing) ForestEmerald else MaterialTheme.colorScheme.outlineVariant
                        ),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("joined_invite_card_${invite.workspaceOwnerId}")
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.CheckCircle,
                                contentDescription = null,
                                tint = ForestEmerald,
                                modifier = Modifier.size(22.dp)
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = invite.workspaceName.ifBlank { "Bulacan Plant" },
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold)
                                )
                                Text(
                                    text = "Invited by ${invite.invitedByEmail.ifBlank { invite.ownerEmail }} • Already Active",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            RoleBadgeChip(role = invite.resolvedRole())
                            if (isCurrentlyViewing) {
                                Surface(
                                    color = ForestEmerald.copy(alpha = 0.14f),
                                    shape = RoundedCornerShape(8.dp)
                                ) {
                                    Text(
                                        text = "Active Now",
                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                        color = ForestEmerald,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp)
                                    )
                                }
                            } else {
                                Button(
                                    onClick = { onSwitchWorkspace(invite.workspaceOwnerId) },
                                    shape = RoundedCornerShape(10.dp),
                                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                    modifier = Modifier
                                        .minimumInteractiveComponentSize()
                                        .testTag("switch_joined_invite_${invite.workspaceOwnerId}")
                                ) {
                                    Text("Switch")
                                }
                            }
                        }
                    }
                }
            }

            // 2b. Join by Code or Invite Link
            item {
                JoinWorkspaceByCodeCard(
                    signedInEmail = signedInEmail,
                    allMyInvites = allMyInvites,
                    prefillCodeOrLink = incomingInviteCodePrefill,
                    onClearPrefill = onClearIncomingInvitePrefill,
                    isRefreshingInvites = isRefreshingInvites,
                    onRefreshInvites = onRefreshInvites,
                    onLookupInviteDirect = onLookupInviteDirect,
                    onAcceptMatchedInvite = { matchedInvite, matchedPlant ->
                        onAcceptInvite(matchedInvite)
                        if (matchedPlant != PLANT_SCOPE_ALL) {
                            onShowMessage("Joined ${matchedInvite.workspaceName} ($matchedPlant).")
                        }
                    },
                    onSwitchToMatchedWorkspace = { matchedInvite, matchedPlant ->
                        onSwitchWorkspace(matchedInvite.workspaceOwnerId)
                        if (matchedPlant != PLANT_SCOPE_ALL) {
                            onShowMessage("Switched to ${matchedInvite.workspaceName} ($matchedPlant).")
                        }
                    },
                    onShowMessage = onShowMessage
                )
            }

            // 3. Workspace Switcher
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth()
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
                                imageVector = Icons.Filled.SwapHoriz,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary
                            )
                            Text(
                                text = "Plant Workspaces (${availableWorkspaces.size})",
                                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                            )
                        }
                        Text(
                            text = "Use the quick-switch dropdown below (or in the top bar) to jump between your own workspace and shared plant workspaces.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        WorkspaceQuickSwitchDropdown(
                            signedInUid = signedInUid,
                            signedInEmail = signedInEmail,
                            activeWorkspaceOwnerId = activeWorkspaceOwnerId,
                            activeRole = activeRole,
                            isWorkspaceOwner = isWorkspaceOwner,
                            availableWorkspaces = availableWorkspaces,
                            pendingInvitesForMe = pendingInvitesForMe,
                            lastSharedWorkspaceId = lastSharedWorkspaceOwnerId,
                            compactTopBarMode = false,
                            triggerTag = "team_workspace_quick_switch",
                            onSwitchWorkspace = onSwitchWorkspace,
                            onOpenTeamAccess = {}
                        )

                        availableWorkspaces.forEach { option ->
                            val isSelected = option.workspaceOwnerId == activeWorkspaceOwnerId
                            Surface(
                                onClick = { onSwitchWorkspace(option.workspaceOwnerId) },
                                shape = RoundedCornerShape(12.dp),
                                color = if (isSelected) {
                                    MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f)
                                } else {
                                    MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f)
                                },
                                border = BorderStroke(
                                    width = if (isSelected) 1.5.dp else 1.dp,
                                    color = if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant
                                ),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .minimumInteractiveComponentSize()
                                    .testTag("workspace_option_${option.workspaceOwnerId}")
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(horizontal = 14.dp, vertical = 12.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Icon(
                                        imageVector = if (isSelected) Icons.Filled.RadioButtonChecked else Icons.Filled.RadioButtonUnchecked,
                                        contentDescription = if (isSelected) "Active workspace" else "Select workspace",
                                        tint = if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = if (option.isPersonalOwner) {
                                                "My Bulacan Plant Workspace"
                                            } else {
                                                "Shared: ${option.workspaceName}"
                                            },
                                            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold)
                                        )
                                        Text(
                                            text = if (option.isPersonalOwner) {
                                                "Owner • $signedInEmail"
                                            } else {
                                                "Shared by ${option.ownerEmail.ifBlank { option.workspaceOwnerId }}"
                                            },
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                    RoleBadgeChip(role = option.role)
                                }
                            }
                        }
                    }
                }
            }

            // 4. Active Team Members Card
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = "Workspace Team Members (${teamMembers.size + 1})",
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                                )
                                Text(
                                    text = "Everyone collaborating on this Bulacan Plant workspace in real time",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        // Workspace Owner row
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(38.dp)
                                            .background(ForestEmerald.copy(alpha = 0.14f), CircleShape),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Filled.VerifiedUser,
                                            contentDescription = null,
                                            tint = ForestEmerald,
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = if (isWorkspaceOwner) "You (Workspace Owner)" else "Workspace Owner",
                                            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold)
                                        )
                                        Text(
                                            text = when {
                                                isWorkspaceOwner -> signedInEmail
                                                !activeOption?.ownerEmail.isNullOrBlank() -> activeOption?.ownerEmail.orEmpty()
                                                else -> activeWorkspaceOwnerId
                                            },
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }
                                RoleBadgeChip(role = WorkspaceRole.ADMIN, labelOverride = "Owner")
                            }
                        }

                        if (teamMembers.isEmpty()) {
                            Text(
                                text = "No collaborators have joined yet. Tap \"Invite Team Member\" to share access by Google email.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(vertical = 4.dp)
                            )
                        } else {
                            teamMembers.forEach { member ->
                                MemberAccessRow(
                                    displayName = member.displayName.ifBlank { member.email.substringBefore('@') },
                                    email = member.email,
                                    role = member.resolvedRole(),
                                    statusLabel = if (member.userId == signedInUid) "You • Active" else "Active",
                                    canManageTeam = activeRole.canManageTeam && member.userId != signedInUid,
                                    onChangeRole = { newRole ->
                                        onUpdateMemberRole(member.userId, member.inviteId, member.email, newRole)
                                    },
                                    onRemove = {
                                        memberPendingRemoval = Triple(member.userId, member.inviteId, member.email)
                                    }
                                )
                            }
                        }
                    }
                }
            }

            // 4b. Dedicated Pending Invites Area (Generate Plant Invite Link/Code + Ready-to-Share + Tracked List)
            item {
                PendingInvitesSectionCard(
                    activeWorkspaceOwnerId = activeWorkspaceOwnerId,
                    signedInEmail = signedInEmail,
                    activeRole = activeRole,
                    isWorkspaceOwner = isWorkspaceOwner,
                    pendingInvites = pendingTeamInvites,
                    acceptedInvites = acceptedTeamInvites,
                    generatedPass = generatedPendingPass,
                    onGenerateInvite = { email, displayName, plantSection, role, onGenerated ->
                        onInviteMember(email, displayName, role, plantSection) { inviteId ->
                            val pass = generatePendingInvitePass(
                                ownerId = activeWorkspaceOwnerId,
                                memberEmail = email,
                                memberDisplayName = displayName,
                                plantSection = plantSection,
                                role = role,
                                inviteIdOverride = inviteId,
                                baseUrl = APP_SHARED_WEB_URL
                            )
                            generatedPendingPass = pass
                            onGenerated(pass)
                        }
                    },
                    onDismissGeneratedPass = { generatedPendingPass = null },
                    onSwitchToOwnWorkspace = { onSwitchWorkspace(signedInUid) },
                    onLaunchEmailForInvite = { recipientEmail, recipientName, role, ownerId, inviteId, plantSection, inviteCode ->
                        launchWorkspaceInviteEmail(
                            context = context,
                            recipientEmail = recipientEmail,
                            recipientName = recipientName,
                            role = role,
                            inviterEmail = signedInEmail,
                            workspaceOwnerId = ownerId,
                            inviteId = inviteId,
                            plantSection = plantSection,
                            inviteCode = inviteCode,
                            onStatusMessage = onShowMessage
                        )
                    },
                    onUpdateInviteRole = { invite, newRole ->
                        onUpdateMemberRole(invite.memberUid, invite.id, invite.memberEmail, newRole)
                    },
                    onRequestCancelInvite = { invite ->
                        memberPendingRemoval = Triple(invite.memberUid, invite.id, invite.memberEmail)
                    },
                    onShowMessage = onShowMessage
                )
            }

            // 5. Computer & Website Access Card
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("computer_web_access_card")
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
                                imageVector = Icons.Filled.Computer,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary
                            )
                            Text(
                                text = "Use on Computer (Website Portal)",
                                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                            )
                        }
                        val firebaseProjectId = remember {
                            try {
                                FirebaseApp.getInstance().options.projectId?.takeIf { it.isNotBlank() } ?: "gen-lang-client-0885674879"
                            } catch (_: Exception) {
                                "gen-lang-client-0885674879"
                            }
                        }
                        val databaseId = remember(context) {
                            try {
                                context.getString(R.string.firestore_database_id)
                            } catch (_: Exception) {
                                ""
                            }
                        }
                        Text(
                            text = "Open 10K Agri Ops in any computer or mobile browser using the live Website Portal synced with this workspace. Make sure the Website is deployed and signed in with the same Firebase project and Google account (or an invited teammate email).",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(10.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = "Live Web Portal: $APP_SHARED_WEB_URL",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.primary
                                )
                                Text(
                                    text = "Signed-in Account: $signedInEmail (${if (isEmailVerified) "Verified" else "Unverified"})",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = if (isEmailVerified) MaterialTheme.colorScheme.onSurfaceVariant else GrainAmber
                                )
                                Text(
                                    text = "Firebase Project: $firebaseProjectId" +
                                        if (databaseId.isNotBlank()) " • DB: ${databaseId.take(22)}..." else "",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Button(
                                onClick = {
                                    try {
                                        val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(APP_SHARED_WEB_URL)).apply {
                                            if (context !is Activity) addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                        }
                                        context.startActivity(browserIntent)
                                    } catch (_: Exception) {
                                        val copied = copyReportTextToClipboard(context, "10K Agri Ops Live Link", APP_SHARED_WEB_URL)
                                        onShowMessage(if (copied) "Live link copied to clipboard." else "Unable to open browser.")
                                    }
                                },
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("open_live_computer_link_button")
                            ) {
                                Icon(Icons.Filled.OpenInNew, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Open Live Link")
                            }
                            OutlinedButton(
                                onClick = {
                                    val copied = copyReportTextToClipboard(context, "10K Agri Ops Shared Link", APP_SHARED_WEB_URL)
                                    onShowMessage(if (copied) "Shared link copied: $APP_SHARED_WEB_URL" else "Unable to copy URL.")
                                },
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("copy_web_portal_url_button")
                            ) {
                                Icon(Icons.Filled.ContentCopy, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Copy Live Link")
                            }
                        }
                    }
                }
            }

            // 6. Role Permissions Matrix Guide
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth()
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
                                imageVector = Icons.Filled.Security,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary
                            )
                            Text(
                                text = "Roles & Permissions Guide",
                                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                            )
                        }
                        RolePermissionGuideRow(
                            role = WorkspaceRole.ADMIN,
                            icon = Icons.Filled.AdminPanelSettings,
                            bullets = listOf(
                                "Full read/write across inventory, orders, dispatches, schedules & BOMs",
                                "Delete SKUs, restore JSON backups & run selective/factory resets",
                                "Invite members, assign roles & revoke shared access"
                            )
                        )
                        RolePermissionGuideRow(
                            role = WorkspaceRole.OPERATOR,
                            icon = Icons.Filled.Edit,
                            bullets = listOf(
                                "Create & update orders, dispatches, schedules, batches, reprocess & stock",
                                "Generate reports, snapshots & share summaries to Messenger",
                                "Cannot delete SKUs, reset workspace, restore backups, or edit team roles"
                            )
                        )
                        RolePermissionGuideRow(
                            role = WorkspaceRole.VIEWER,
                            icon = Icons.Filled.Visibility,
                            bullets = listOf(
                                "Read-only real-time access to dashboards, stock levels & activity history",
                                "View, export PDF/CSV & share Messenger snapshots",
                                "Blocked from creating, editing, or deleting any workspace records"
                            )
                        )
                    }
                }
            }
        }
    }

    if (showInviteDialog) {
        val existingEmails = remember(teamMembers, pendingTeamInvites) {
            (teamMembers.map { it.email.trim().lowercase() } + pendingTeamInvites.map { it.memberEmail.trim().lowercase() }).toSet()
        }
        InviteTeamMemberDialog(
            inviterEmail = signedInEmail,
            workspaceOwnerId = activeWorkspaceOwnerId,
            existingEmails = existingEmails,
            onDismiss = { showInviteDialog = false },
            onSendInvite = { email, displayName, role, plantSection, deliveryMode, customNote ->
                showInviteDialog = false
                onInviteMember(email, displayName, role, plantSection) { inviteId ->
                    val pass = generatePendingInvitePass(
                        ownerId = activeWorkspaceOwnerId,
                        memberEmail = email,
                        memberDisplayName = displayName,
                        plantSection = plantSection,
                        role = role,
                        inviteIdOverride = inviteId,
                        baseUrl = APP_SHARED_WEB_URL
                    )
                    generatedPendingPass = pass
                    recentInviteDraft = RecentInviteEmailDraft(
                        email = email,
                        displayName = displayName,
                        role = role,
                        customNote = customNote,
                        workspaceOwnerId = activeWorkspaceOwnerId,
                        inviteId = inviteId,
                        plantSection = plantSection,
                        inviteCode = pass.inviteCode
                    )
                    if (deliveryMode == InviteDeliveryMode.GOOGLE_AND_EMAIL) {
                        launchWorkspaceInviteEmail(
                            context = context,
                            recipientEmail = email,
                            recipientName = displayName,
                            role = role,
                            inviterEmail = signedInEmail,
                            customNote = customNote,
                            workspaceOwnerId = activeWorkspaceOwnerId,
                            inviteId = inviteId,
                            plantSection = plantSection,
                            inviteCode = pass.inviteCode,
                            onStatusMessage = onShowMessage
                        )
                    }
                }
            }
        )
    }

    memberPendingRemoval?.let { (memberUid, inviteId, email) ->
        AlertDialog(
            onDismissRequest = { memberPendingRemoval = null },
            properties = DialogProperties(dismissOnClickOutside = false),
            title = { Text("Remove Team Access") },
            text = {
                Text("Revoke shared Bulacan Plant access for $email? They will immediately lose access to this workspace.")
            },
            confirmButton = {
                Button(
                    onClick = {
                        onRemoveMember(memberUid, inviteId, email)
                        memberPendingRemoval = null
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                ) {
                    Text("Remove Access")
                }
            },
            dismissButton = {
                TextButton(onClick = { memberPendingRemoval = null }) {
                    Text("Cancel")
                }
            }
        )
    }

    if (confirmLeaveShared) {
        AlertDialog(
            onDismissRequest = { confirmLeaveShared = false },
            properties = DialogProperties(dismissOnClickOutside = false),
            title = { Text("Leave Shared Workspace") },
            text = {
                Text("Leave this shared Bulacan Plant workspace and switch back to your personal workspace?")
            },
            confirmButton = {
                Button(
                    onClick = {
                        onLeaveActiveSharedWorkspace()
                        confirmLeaveShared = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                ) {
                    Text("Leave Workspace")
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmLeaveShared = false }) {
                    Text("Stay")
                }
            }
        )
    }
}

@Composable
private fun MemberAccessRow(
    displayName: String,
    email: String,
    role: WorkspaceRole,
    statusLabel: String,
    canManageTeam: Boolean,
    onEmailInvite: (() -> Unit)? = null,
    onChangeRole: (WorkspaceRole) -> Unit,
    onRemove: () -> Unit
) {
    var roleMenuExpanded by remember { mutableStateOf(false) }

    Surface(
        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = displayName,
                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = "$email • $statusLabel",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }

            if (canManageTeam && onEmailInvite != null) {
                IconButton(
                    onClick = onEmailInvite,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("email_invite_${email}")
                ) {
                    Icon(
                        imageVector = Icons.Filled.MailOutline,
                        contentDescription = "Send email invite to $email",
                        tint = MaterialTheme.colorScheme.primary
                    )
                }
            }

            if (canManageTeam) {
                Box {
                    OutlinedButton(
                        onClick = { roleMenuExpanded = true },
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("change_role_${email}")
                    ) {
                        Text(role.label, style = MaterialTheme.typography.labelMedium)
                    }
                    DropdownMenu(
                        expanded = roleMenuExpanded,
                        onDismissRequest = { roleMenuExpanded = false }
                    ) {
                        WorkspaceRole.entries.forEach { candidate ->
                            DropdownMenuItem(
                                text = {
                                    Column {
                                        Text(candidate.label, fontWeight = FontWeight.Bold)
                                        Text(
                                            text = candidate.summary,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                },
                                onClick = {
                                    roleMenuExpanded = false
                                    if (candidate != role) {
                                        onChangeRole(candidate)
                                    }
                                }
                            )
                        }
                    }
                }

                IconButton(
                    onClick = onRemove,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("remove_member_${email}")
                ) {
                    Icon(
                        imageVector = Icons.Filled.DeleteOutline,
                        contentDescription = "Remove $email",
                        tint = MaterialTheme.colorScheme.error
                    )
                }
            } else {
                RoleBadgeChip(role = role)
            }
        }
    }
}

@Composable
private fun RolePermissionGuideRow(
    role: WorkspaceRole,
    icon: ImageVector,
    bullets: List<String>
) {
    Surface(
        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(imageVector = icon, contentDescription = null, tint = ForestEmerald, modifier = Modifier.size(18.dp))
                RoleBadgeChip(role = role)
            }
            bullets.forEach { bullet ->
                Text(
                    text = "• $bullet",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

@Composable
fun RoleBadgeChip(
    role: WorkspaceRole,
    onDarkSurface: Boolean = false,
    labelOverride: String? = null
) {
    val bgColor = if (onDarkSurface) {
        Color.White.copy(alpha = 0.2f)
    } else {
        when (role) {
            WorkspaceRole.ADMIN -> ForestEmerald.copy(alpha = 0.14f)
            WorkspaceRole.OPERATOR -> StatusInProgress.copy(alpha = 0.14f)
            WorkspaceRole.VIEWER -> GrainAmber.copy(alpha = 0.16f)
        }
    }
    val fgColor = if (onDarkSurface) {
        Color.White
    } else {
        when (role) {
            WorkspaceRole.ADMIN -> ForestEmerald
            WorkspaceRole.OPERATOR -> SlateTeal
            WorkspaceRole.VIEWER -> GrainAmber
        }
    }
    Surface(
        color = bgColor,
        shape = RoundedCornerShape(8.dp)
    ) {
        Text(
            text = labelOverride ?: role.label,
            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
            color = fgColor,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
        )
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun InviteTeamMemberDialog(
    inviterEmail: String = "",
    workspaceOwnerId: String = "",
    existingEmails: Set<String> = emptySet(),
    onDismiss: () -> Unit,
    onSendInvite: (
        email: String,
        displayName: String,
        role: WorkspaceRole,
        plantSection: String,
        deliveryMode: InviteDeliveryMode,
        customNote: String
    ) -> Unit
) {
    var email by remember { mutableStateOf("") }
    var displayName by remember { mutableStateOf("") }
    var selectedPlantSection by remember { mutableStateOf(PLANT_SCOPE_ALL) }
    var selectedRole by remember { mutableStateOf(WorkspaceRole.OPERATOR) }
    var deliveryMode by remember { mutableStateOf(InviteDeliveryMode.GOOGLE_AND_EMAIL) }
    var customNote by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    val normalizedEmail = email.trim().lowercase()
    val isExistingCollaborator = normalizedEmail.isNotEmpty() && normalizedEmail in existingEmails
    val previewPass = remember(
        normalizedEmail,
        displayName,
        selectedPlantSection,
        selectedRole,
        workspaceOwnerId
    ) {
        generatePendingInvitePass(
            ownerId = workspaceOwnerId.ifBlank { "workspace" },
            memberEmail = normalizedEmail.ifBlank { "teammate@gmail.com" },
            memberDisplayName = displayName,
            plantSection = selectedPlantSection,
            role = selectedRole,
            baseUrl = APP_SHARED_WEB_URL
        )
    }
    val previewPair = remember(
        normalizedEmail,
        displayName,
        selectedPlantSection,
        selectedRole,
        inviterEmail,
        customNote,
        workspaceOwnerId,
        previewPass
    ) {
        buildWorkspaceInviteEmailContent(
            recipientEmail = normalizedEmail.ifBlank { "teammate@gmail.com" },
            recipientName = displayName,
            role = selectedRole,
            inviterEmail = inviterEmail,
            workspaceName = formatPlantWorkspaceName(selectedPlantSection),
            customNote = customNote,
            workspaceOwnerId = workspaceOwnerId,
            inviteId = previewPass.inviteId,
            plantSection = selectedPlantSection,
            inviteCode = previewPass.inviteCode
        )
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(dismissOnClickOutside = false),
        title = { Text("Invite Team Member") },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text(
                    text = "Enter the collaborator's Google Sign-In email, choose the plant workspace scope, and generate their invite link/code.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                OutlinedTextField(
                    value = email,
                    onValueChange = {
                        email = it
                        errorMsg = null
                    },
                    label = { Text("Google Email Address") },
                    placeholder = { Text("teammate@gmail.com") },
                    singleLine = true,
                    isError = errorMsg != null,
                    supportingText = when {
                        errorMsg != null -> { { Text(errorMsg!!) } }
                        isExistingCollaborator -> {
                            { Text("Already in workspace — sending will update their assigned role.") }
                        }
                        else -> null
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("invite_email_input")
                )
                OutlinedTextField(
                    value = displayName,
                    onValueChange = { displayName = it },
                    label = { Text("Name / Position (optional)") },
                    placeholder = { Text("e.g., Shift Supervisor") },
                    singleLine = true,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("invite_name_input")
                )
                Text(
                    text = "Plant Workspace Scope",
                    style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold)
                )
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    PLANT_SCOPE_OPTIONS.forEach { (key, label) ->
                        val chosen = selectedPlantSection == key
                        FilterChip(
                            selected = chosen,
                            onClick = { selectedPlantSection = key },
                            leadingIcon = {
                                Icon(
                                    imageVector = if (chosen) Icons.Filled.Check else Icons.Filled.Factory,
                                    contentDescription = null,
                                    modifier = Modifier.size(15.dp)
                                )
                            },
                            label = {
                                Text(
                                    text = if (key == PLANT_SCOPE_ALL) "All Plants" else label,
                                    style = MaterialTheme.typography.labelMedium
                                )
                            },
                            modifier = Modifier.minimumInteractiveComponentSize()
                        )
                    }
                }
                Text(
                    text = "Assign Role",
                    style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold)
                )
                WorkspaceRole.entries.forEach { role ->
                    val chosen = selectedRole == role
                    Surface(
                        onClick = { selectedRole = role },
                        shape = RoundedCornerShape(10.dp),
                        color = if (chosen) {
                            MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f)
                        } else {
                            MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f)
                        },
                        border = BorderStroke(
                            width = if (chosen) 1.5.dp else 1.dp,
                            color = if (chosen) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("invite_role_${role.name.lowercase()}")
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            RadioButton(
                                selected = chosen,
                                onClick = { selectedRole = role }
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(role.label, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.titleSmall)
                                Text(
                                    text = role.summary,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }

                Text(
                    text = "Delivery Option",
                    style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold)
                )
                InviteDeliveryMode.entries.forEach { mode ->
                    val chosen = deliveryMode == mode
                    Surface(
                        onClick = { deliveryMode = mode },
                        shape = RoundedCornerShape(10.dp),
                        color = if (chosen) {
                            MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.7f)
                        } else {
                            MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f)
                        },
                        border = BorderStroke(
                            width = if (chosen) 1.5.dp else 1.dp,
                            color = if (chosen) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("invite_delivery_${mode.name.lowercase()}")
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            RadioButton(
                                selected = chosen,
                                onClick = { deliveryMode = mode }
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = mode.title,
                                    style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold)
                                )
                                Text(
                                    text = mode.subtitle,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }

                if (deliveryMode == InviteDeliveryMode.GOOGLE_AND_EMAIL) {
                    OutlinedTextField(
                        value = customNote,
                        onValueChange = { customNote = it },
                        label = { Text("Personal Note for Email (optional)") },
                        placeholder = { Text("e.g., Please accept before morning shift") },
                        singleLine = true,
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("invite_custom_note_input")
                    )

                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("invite_auto_email_preview")
                    ) {
                        Column(
                            modifier = Modifier.padding(10.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text(
                                text = "Auto-Generated Email Preview",
                                style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.primary
                            )
                            Text(
                                text = "To: ${normalizedEmail.ifBlank { "teammate@gmail.com" }}",
                                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold)
                            )
                            Text(
                                text = "Subject: ${previewPair.first}",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            HorizontalDivider(
                                modifier = Modifier.padding(vertical = 2.dp),
                                color = MaterialTheme.colorScheme.outlineVariant
                            )
                            Text(
                                text = previewPair.second,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val trimmed = email.trim().lowercase()
                    if (trimmed.length < 3 || !trimmed.contains('@') || !trimmed.contains('.')) {
                        errorMsg = "Please enter a valid Google email."
                    } else {
                        onSendInvite(
                            trimmed,
                            displayName.trim(),
                            selectedRole,
                            selectedPlantSection,
                            deliveryMode,
                            customNote.trim()
                        )
                    }
                },
                modifier = Modifier.testTag("confirm_send_invite_button")
            ) {
                Text(
                    if (deliveryMode == InviteDeliveryMode.GOOGLE_AND_EMAIL) {
                        "Send & Compose Email"
                    } else {
                        "Send to Google"
                    }
                )
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}
