package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Group
import androidx.compose.material.icons.filled.HomeWork
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.MailOutline
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.domain.PLANT_SCOPE_ALL
import com.example.domain.extractPlantFromWorkspaceName
import com.example.domain.resolveQuickToggleTarget
import com.example.model.SharedWorkspaceOption
import com.example.model.WorkspaceInvite
import com.example.model.WorkspaceRole
import com.example.ui.screens.RoleBadgeChip

@Composable
fun WorkspaceQuickSwitchDropdown(
    signedInUid: String,
    signedInEmail: String,
    activeWorkspaceOwnerId: String,
    activeRole: WorkspaceRole,
    isWorkspaceOwner: Boolean,
    availableWorkspaces: List<SharedWorkspaceOption>,
    pendingInvitesForMe: List<WorkspaceInvite>,
    onSwitchWorkspace: (String) -> Unit,
    onOpenTeamAccess: () -> Unit,
    modifier: Modifier = Modifier,
    lastSharedWorkspaceId: String = "",
    compactTopBarMode: Boolean = true,
    triggerTag: String = "topbar_workspace_role_chip"
) {
    var expanded by remember { mutableStateOf(false) }

    val activeOption = remember(availableWorkspaces, activeWorkspaceOwnerId) {
        availableWorkspaces.firstOrNull { it.workspaceOwnerId == activeWorkspaceOwnerId }
    }
    val ownWorkspaces = remember(availableWorkspaces, signedInUid) {
        availableWorkspaces.filter { it.isPersonalOwner || it.workspaceOwnerId == signedInUid }
    }
    val sharedWorkspaces = remember(availableWorkspaces, signedInUid) {
        availableWorkspaces.filter { !it.isPersonalOwner && it.workspaceOwnerId != signedInUid }
    }
    val quickTarget = remember(
        availableWorkspaces,
        activeWorkspaceOwnerId,
        signedInUid,
        lastSharedWorkspaceId
    ) {
        resolveQuickToggleTarget(
            availableWorkspaces = availableWorkspaces,
            activeWorkspaceOwnerId = activeWorkspaceOwnerId,
            personalUid = signedInUid,
            lastSharedWorkspaceId = lastSharedWorkspaceId
        )
    }

    val activePlantTag = remember(activeOption, isWorkspaceOwner) {
        if (isWorkspaceOwner || activeOption == null) {
            PLANT_SCOPE_ALL
        } else {
            extractPlantFromWorkspaceName(activeOption.workspaceName)
        }
    }

    val compactTriggerLabel = remember(isWorkspaceOwner, activePlantTag, activeRole, pendingInvitesForMe.size) {
        buildString {
            if (isWorkspaceOwner) {
                append("Own • ${activeRole.label}")
            } else {
                append("Shared")
                if (activePlantTag != PLANT_SCOPE_ALL) append(" ($activePlantTag)")
                append(" • ${activeRole.label}")
            }
            if (pendingInvitesForMe.isNotEmpty()) {
                append(" • ${pendingInvitesForMe.size}")
            }
        }
    }

    Box(modifier = modifier) {
        if (compactTopBarMode) {
            Surface(
                onClick = { expanded = true },
                color = if (!isWorkspaceOwner) {
                    MaterialTheme.colorScheme.tertiaryContainer.copy(alpha = 0.28f)
                } else {
                    Color.White.copy(alpha = 0.18f)
                },
                shape = RoundedCornerShape(8.dp),
                border = if (!isWorkspaceOwner) {
                    BorderStroke(1.dp, Color.White.copy(alpha = 0.45f))
                } else null,
                modifier = Modifier
                    .minimumInteractiveComponentSize()
                    .testTag(triggerTag)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(
                        imageVector = if (isWorkspaceOwner) Icons.Filled.HomeWork else Icons.Filled.SwapHoriz,
                        contentDescription = "Quick switch workspace",
                        tint = Color.White,
                        modifier = Modifier.size(14.dp)
                    )
                    Text(
                        text = compactTriggerLabel,
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                        color = Color.White,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Icon(
                        imageVector = Icons.Filled.KeyboardArrowDown,
                        contentDescription = "Open workspace switcher",
                        tint = Color.White,
                        modifier = Modifier.size(16.dp)
                    )
                }
            }
        } else {
            Surface(
                onClick = { expanded = true },
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
                shape = RoundedCornerShape(12.dp),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                modifier = Modifier
                    .fillMaxWidth()
                    .minimumInteractiveComponentSize()
                    .testTag(triggerTag)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Icon(
                        imageVector = if (isWorkspaceOwner) Icons.Filled.HomeWork else Icons.Filled.SwapHoriz,
                        contentDescription = "Active workspace",
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(20.dp)
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (isWorkspaceOwner) {
                                "Own Workspace • My Bulacan Plant"
                            } else {
                                "Shared: ${activeOption?.workspaceName ?: "Bulacan Plant"}"
                            },
                            style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = if (isWorkspaceOwner) {
                                "Owner • ${activeRole.label} (${sharedWorkspaces.size} shared)"
                            } else {
                                "${activeRole.label} • ${activeOption?.ownerEmail?.ifBlank { activeWorkspaceOwnerId } ?: activeWorkspaceOwnerId}"
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    Icon(
                        imageVector = Icons.Filled.KeyboardArrowDown,
                        contentDescription = "Open workspace dropdown",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        DropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false },
            modifier = Modifier
                .widthIn(min = 290.dp, max = 360.dp)
                .testTag("workspace_quick_switch_menu")
        ) {
            if (quickTarget != null) {
                DropdownMenuItem(
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Filled.SwapHoriz,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary
                        )
                    },
                    text = {
                        Column {
                            Text(
                                text = if (quickTarget.isPersonalOwner) {
                                    "Quick Switch → Own Workspace"
                                } else {
                                    val plant = extractPlantFromWorkspaceName(quickTarget.workspaceName)
                                    val scopeSuffix = if (plant == PLANT_SCOPE_ALL) "" else " ($plant)"
                                    "Quick Switch → Shared$scopeSuffix"
                                },
                                style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                                color = MaterialTheme.colorScheme.primary
                            )
                            Text(
                                text = if (quickTarget.isPersonalOwner) {
                                    "Return to your personal Admin workspace"
                                } else {
                                    "${quickTarget.ownerEmail.ifBlank { quickTarget.workspaceName }} • ${quickTarget.role.label}"
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    },
                    onClick = {
                        expanded = false
                        onSwitchWorkspace(quickTarget.workspaceOwnerId)
                    },
                    modifier = Modifier.testTag("quick_toggle_workspace_item")
                )
                HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            }

            Text(
                text = "OWN WORKSPACE",
                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
            )

            ownWorkspaces.forEach { option ->
                val selected = option.workspaceOwnerId == activeWorkspaceOwnerId
                DropdownMenuItem(
                    leadingIcon = {
                        Icon(
                            imageVector = if (selected) Icons.Filled.CheckCircle else Icons.Filled.HomeWork,
                            contentDescription = if (selected) "Active" else "Switch to own workspace",
                            tint = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    },
                    text = {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "My Bulacan Plant Workspace",
                                    style = MaterialTheme.typography.bodyMedium.copy(
                                        fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold
                                    ),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = "Owner • $signedInEmail",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            RoleBadgeChip(role = option.role)
                        }
                    },
                    onClick = {
                        expanded = false
                        if (!selected) onSwitchWorkspace(option.workspaceOwnerId)
                    },
                    modifier = Modifier.testTag("quick_switch_option_${option.workspaceOwnerId}")
                )
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            Text(
                text = "SHARED WORKSPACES (${sharedWorkspaces.size})",
                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
            )

            if (sharedWorkspaces.isEmpty()) {
                DropdownMenuItem(
                    enabled = false,
                    text = {
                        Text(
                            text = "No shared workspaces joined yet",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    },
                    onClick = {}
                )
            } else {
                sharedWorkspaces.forEach { option ->
                    val selected = option.workspaceOwnerId == activeWorkspaceOwnerId
                    DropdownMenuItem(
                        leadingIcon = {
                            Icon(
                                imageVector = if (selected) Icons.Filled.CheckCircle else Icons.Filled.Group,
                                contentDescription = if (selected) "Active" else "Switch to shared workspace",
                                tint = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        },
                        text = {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = option.workspaceName.ifBlank { "Bulacan Plant" },
                                        style = MaterialTheme.typography.bodyMedium.copy(
                                            fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold
                                        ),
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Text(
                                        text = "By ${option.ownerEmail.ifBlank { option.workspaceOwnerId }}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                                Spacer(modifier = Modifier.width(8.dp))
                                RoleBadgeChip(role = option.role)
                            }
                        },
                        onClick = {
                            expanded = false
                            if (!selected) onSwitchWorkspace(option.workspaceOwnerId)
                        },
                        modifier = Modifier.testTag("quick_switch_option_${option.workspaceOwnerId}")
                    )
                }
            }

            if (pendingInvitesForMe.isNotEmpty()) {
                HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                DropdownMenuItem(
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Filled.MailOutline,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary
                        )
                    },
                    text = {
                        Text(
                            text = "Review ${pendingInvitesForMe.size} Pending Invite(s)",
                            style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.primary
                        )
                    },
                    onClick = {
                        expanded = false
                        onOpenTeamAccess()
                    },
                    modifier = Modifier.testTag("quick_switch_review_invites")
                )
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            DropdownMenuItem(
                leadingIcon = {
                    Icon(
                        imageVector = Icons.Filled.Group,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                },
                text = {
                    Text(
                        text = "Join by Code / Manage Team & Invites",
                        style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium)
                    )
                },
                onClick = {
                    expanded = false
                    onOpenTeamAccess()
                },
                modifier = Modifier.testTag("quick_switch_manage_team")
            )
        }
    }
}
