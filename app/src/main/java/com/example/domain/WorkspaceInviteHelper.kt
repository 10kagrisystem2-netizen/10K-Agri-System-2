package com.example.domain

import com.example.model.PlantSection
import com.example.model.SharedWorkspaceOption
import com.example.model.WorkspaceInvite
import com.example.model.WorkspaceRole
import java.net.URLDecoder
import java.net.URLEncoder
import java.security.MessageDigest

const val PLANT_SCOPE_ALL = "ALL"
const val DEFAULT_INVITE_WEB_BASE_URL =
    "https://ais-pre-6gcbgfqlp44sqjfuin6a7v-687226281361.asia-southeast1.run.app"

val PLANT_SCOPE_OPTIONS: List<Pair<String, String>> = listOf(
    PLANT_SCOPE_ALL to "All Plants (Bulacan Plant)"
) + PlantSection.entries.map { it.label to it.label }

val PLANT_CODE_TAGS: Map<String, String> = mapOf(
    PLANT_SCOPE_ALL to "ALL",
    PlantSection.SAN_ROQUE.label to "SRQ",
    PlantSection.PANDACAQUI.label to "PDQ",
    PlantSection.LA_UNION_QUAIL_FEEDS.label to "LUQ",
    PlantSection.SELECTA.label to "SEL"
)

data class PendingInvitePass(
    val inviteId: String,
    val workspaceOwnerId: String,
    val workspaceName: String,
    val plantSection: String,
    val memberEmail: String,
    val memberDisplayName: String,
    val role: WorkspaceRole,
    val inviteCode: String,
    val inviteLink: String,
    val androidDeepLink: String = "",
    val shareText: String
)

data class ParsedInviteQuery(
    val action: String = "",
    val inviteId: String = "",
    val workspaceOwnerId: String = "",
    val email: String = "",
    val role: String = "",
    val plant: String = PLANT_SCOPE_ALL,
    val inviteCode: String = ""
)

data class InviteMatchResult(
    val invite: WorkspaceInvite,
    val plantSection: String
)

fun normalizePlantSectionTarget(plantSection: String = PLANT_SCOPE_ALL): String {
    val raw = plantSection.trim()
    if (raw.isEmpty() || raw.equals(PLANT_SCOPE_ALL, ignoreCase = true) || raw.equals("All Plants", ignoreCase = true)) {
        return PLANT_SCOPE_ALL
    }
    val matched = PlantSection.entries.firstOrNull {
        it.label.equals(raw, ignoreCase = true) || it.name.equals(raw, ignoreCase = true)
    }
    return matched?.label ?: PLANT_SCOPE_ALL
}

fun formatPlantWorkspaceName(plantSection: String = PLANT_SCOPE_ALL): String {
    val normalized = normalizePlantSectionTarget(plantSection)
    return if (normalized == PLANT_SCOPE_ALL) {
        "Bulacan Plant"
    } else {
        "Bulacan Plant • $normalized"
    }
}

fun extractPlantFromWorkspaceName(workspaceName: String = ""): String {
    val upper = workspaceName.trim().uppercase()
    if (upper.isEmpty()) return PLANT_SCOPE_ALL
    val matched = PlantSection.entries.firstOrNull { section ->
        upper.contains(section.label.uppercase())
    }
    return matched?.label ?: PLANT_SCOPE_ALL
}

fun plantScopeDisplayLabel(plantSection: String): String {
    val normalized = normalizePlantSectionTarget(plantSection)
    return if (normalized == PLANT_SCOPE_ALL) "All Plants" else normalized
}

fun buildInviteDocIdDeterministic(workspaceOwnerId: String, memberEmail: String): String {
    val normalizedEmail = memberEmail.trim().lowercase()
    val digest = MessageDigest.getInstance("SHA-256")
        .digest(normalizedEmail.toByteArray(Charsets.UTF_8))
        .joinToString("") { "%02x".format(it) }
        .take(24)
    val cleanOwner = workspaceOwnerId.replace(Regex("[^a-zA-Z0-9_\\-]"), "").take(48)
    return "inv_${cleanOwner}_$digest"
}

fun buildWorkspaceInviteCode(
    inviteId: String,
    workspaceOwnerId: String = "",
    plantSection: String = PLANT_SCOPE_ALL
): String {
    val normalizedPlant = normalizePlantSectionTarget(plantSection)
    val tag = PLANT_CODE_TAGS[normalizedPlant] ?: "ALL"
    val cleanInvite = inviteId.trim()
    val lastSegment = if (cleanInvite.contains('_')) {
        cleanInvite.substringAfterLast('_')
    } else {
        cleanInvite
    }
    var token = lastSegment.replace(Regex("[^a-zA-Z0-9]"), "").uppercase().take(6)
    if (token.length < 6) {
        val ownerFallback = workspaceOwnerId.ifBlank { "10K" }
            .replace(Regex("[^a-zA-Z0-9]"), "")
            .uppercase()
        token = (token + ownerFallback + "000000").take(6)
    }
    return "10K-$tag-$token"
}

private fun encodeQueryComponent(value: String): String =
    URLEncoder.encode(value, Charsets.UTF_8.name())

private fun decodeQueryComponent(value: String): String = try {
    URLDecoder.decode(value, Charsets.UTF_8.name())
} catch (_: Exception) {
    value
}

private fun buildInviteQueryString(
    workspaceOwnerId: String = "",
    recipientEmail: String = "",
    role: WorkspaceRole = WorkspaceRole.OPERATOR,
    inviteId: String = "",
    plantSection: String = PLANT_SCOPE_ALL,
    inviteCode: String = ""
): String {
    val cleanWorkspace = workspaceOwnerId.trim()
    val cleanEmail = recipientEmail.trim().lowercase()
    val cleanInviteId = inviteId.trim()
    val normalizedPlant = normalizePlantSectionTarget(plantSection)
    val cleanCode = inviteCode.trim().uppercase()

    return buildList {
        add("action=team_invite")
        if (cleanInviteId.isNotEmpty()) add("invite=${encodeQueryComponent(cleanInviteId)}")
        if (cleanWorkspace.isNotEmpty()) add("workspace=${encodeQueryComponent(cleanWorkspace)}")
        if (cleanEmail.isNotEmpty()) add("email=${encodeQueryComponent(cleanEmail)}")
        add("role=${encodeQueryComponent(role.label)}")
        if (normalizedPlant != PLANT_SCOPE_ALL) add("plant=${encodeQueryComponent(normalizedPlant)}")
        if (cleanCode.isNotEmpty()) add("code=${encodeQueryComponent(cleanCode)}")
    }.joinToString("&")
}

fun buildPlantWorkspaceInviteLink(
    workspaceOwnerId: String = "",
    recipientEmail: String = "",
    role: WorkspaceRole = WorkspaceRole.OPERATOR,
    inviteId: String = "",
    plantSection: String = PLANT_SCOPE_ALL,
    inviteCode: String = "",
    baseUrl: String = DEFAULT_INVITE_WEB_BASE_URL
): String {
    val cleanBase = baseUrl.trim().ifBlank { DEFAULT_INVITE_WEB_BASE_URL }.trimEnd('/')
    val query = buildInviteQueryString(
        workspaceOwnerId = workspaceOwnerId,
        recipientEmail = recipientEmail,
        role = role,
        inviteId = inviteId,
        plantSection = plantSection,
        inviteCode = inviteCode
    )
    return "$cleanBase/?$query"
}

fun buildAndroidInviteDeepLink(
    workspaceOwnerId: String = "",
    recipientEmail: String = "",
    role: WorkspaceRole = WorkspaceRole.OPERATOR,
    inviteId: String = "",
    plantSection: String = PLANT_SCOPE_ALL,
    inviteCode: String = ""
): String {
    val query = buildInviteQueryString(
        workspaceOwnerId = workspaceOwnerId,
        recipientEmail = recipientEmail,
        role = role,
        inviteId = inviteId,
        plantSection = plantSection,
        inviteCode = inviteCode
    )
    return "feedmillops://invite?$query"
}

fun buildPendingInviteShareText(
    workspaceName: String,
    role: WorkspaceRole,
    memberEmail: String,
    inviteCode: String,
    inviteLink: String,
    androidDeepLink: String = ""
): String = buildList {
    add("10K Agri Ops • Plant Workspace Invite")
    add("Workspace: $workspaceName")
    add("Role: ${role.label}")
    add("Google Email: ${memberEmail.trim().lowercase()}")
    add("Invite Code: $inviteCode")
    add("Invite Link: $inviteLink")
    if (androidDeepLink.isNotBlank()) {
        add("Android App Link: $androidDeepLink")
    }
}.joinToString("\n")

fun generatePendingInvitePass(
    ownerId: String,
    memberEmail: String,
    memberDisplayName: String = "",
    plantSection: String = PLANT_SCOPE_ALL,
    role: WorkspaceRole = WorkspaceRole.OPERATOR,
    inviteIdOverride: String = "",
    baseUrl: String = DEFAULT_INVITE_WEB_BASE_URL
): PendingInvitePass {
    val cleanOwnerId = ownerId.trim()
    val cleanEmail = memberEmail.trim().lowercase()
    val cleanDisplayName = memberDisplayName.trim().ifBlank { cleanEmail.substringBefore('@') }
    val resolvedPlant = normalizePlantSectionTarget(plantSection)
    val workspaceName = formatPlantWorkspaceName(resolvedPlant)
    val resolvedInviteId = inviteIdOverride.trim().ifBlank {
        buildInviteDocIdDeterministic(cleanOwnerId, cleanEmail)
    }
    val inviteCode = buildWorkspaceInviteCode(
        inviteId = resolvedInviteId,
        workspaceOwnerId = cleanOwnerId,
        plantSection = resolvedPlant
    )
    val inviteLink = buildPlantWorkspaceInviteLink(
        workspaceOwnerId = cleanOwnerId,
        recipientEmail = cleanEmail,
        role = role,
        inviteId = resolvedInviteId,
        plantSection = resolvedPlant,
        inviteCode = inviteCode,
        baseUrl = baseUrl
    )
    val androidDeepLink = buildAndroidInviteDeepLink(
        workspaceOwnerId = cleanOwnerId,
        recipientEmail = cleanEmail,
        role = role,
        inviteId = resolvedInviteId,
        plantSection = resolvedPlant,
        inviteCode = inviteCode
    )
    val shareText = buildPendingInviteShareText(
        workspaceName = workspaceName,
        role = role,
        memberEmail = cleanEmail,
        inviteCode = inviteCode,
        inviteLink = inviteLink,
        androidDeepLink = androidDeepLink
    )
    return PendingInvitePass(
        inviteId = resolvedInviteId,
        workspaceOwnerId = cleanOwnerId,
        workspaceName = workspaceName,
        plantSection = resolvedPlant,
        memberEmail = cleanEmail,
        memberDisplayName = cleanDisplayName,
        role = role,
        inviteCode = inviteCode,
        inviteLink = inviteLink,
        androidDeepLink = androidDeepLink,
        shareText = shareText
    )
}

fun parseInviteQueryParams(rawUriOrQuery: String): ParsedInviteQuery {
    val trimmed = rawUriOrQuery.trim()
    if (trimmed.isEmpty()) return ParsedInviteQuery()
    val queryPart = when {
        trimmed.contains('?') -> trimmed.substringAfter('?').substringBefore('#')
        trimmed.startsWith("?") -> trimmed.drop(1).substringBefore('#')
        else -> trimmed.substringBefore('#')
    }
    val map = mutableMapOf<String, String>()
    queryPart.split('&').forEach { pair ->
        if (pair.isBlank()) return@forEach
        val idx = pair.indexOf('=')
        if (idx <= 0) return@forEach
        val k = decodeQueryComponent(pair.substring(0, idx)).trim()
        val v = decodeQueryComponent(pair.substring(idx + 1)).trim()
        if (k.isNotEmpty()) map[k] = v
    }
    return ParsedInviteQuery(
        action = map["action"].orEmpty(),
        inviteId = map["invite"].orEmpty().trim(),
        workspaceOwnerId = map["workspace"].orEmpty().trim(),
        email = map["email"].orEmpty().trim().lowercase(),
        role = map["role"].orEmpty().trim(),
        plant = normalizePlantSectionTarget(map["plant"].orEmpty()),
        inviteCode = map["code"].orEmpty().trim().uppercase()
    )
}

fun findMatchingInviteByCodeOrLink(
    invites: List<WorkspaceInvite>,
    rawInput: String
): InviteMatchResult? {
    val trimmed = rawInput.trim()
    if (trimmed.isEmpty()) return null

    var queryInviteId = ""
    var queryCode = ""
    var queryPlant = ""

    if (trimmed.contains("://") ||
        trimmed.contains("?") ||
        trimmed.contains("invite=") ||
        trimmed.contains("code=")
    ) {
        val parsed = parseInviteQueryParams(trimmed)
        queryInviteId = parsed.inviteId
        queryCode = parsed.inviteCode
        queryPlant = parsed.plant
    } else if (trimmed.startsWith("inv_")) {
        queryInviteId = trimmed
    } else {
        queryCode = trimmed.uppercase().replace(Regex("\\s+"), "")
    }

    for (inv in invites) {
        if (inv.id.isBlank()) continue
        val invPlant = extractPlantFromWorkspaceName(inv.workspaceName)
        val invCode = buildWorkspaceInviteCode(
            inviteId = inv.id,
            workspaceOwnerId = inv.workspaceOwnerId,
            plantSection = invPlant
        )
        val genericCode = buildWorkspaceInviteCode(
            inviteId = inv.id,
            workspaceOwnerId = inv.workspaceOwnerId,
            plantSection = PLANT_SCOPE_ALL
        )
        val matchesId = queryInviteId.isNotEmpty() && inv.id == queryInviteId
        val matchesCode = queryCode.isNotEmpty() && (
            invCode == queryCode ||
                genericCode == queryCode ||
                invCode.endsWith("-$queryCode")
            )
        if (matchesId || matchesCode) {
            val resolvedPlant = normalizePlantSectionTarget(
                if (queryPlant.isNotBlank() && queryPlant != PLANT_SCOPE_ALL) queryPlant else invPlant
            )
            return InviteMatchResult(invite = inv, plantSection = resolvedPlant)
        }
    }
    return null
}

fun resolveQuickToggleTarget(
    availableWorkspaces: List<SharedWorkspaceOption>,
    activeWorkspaceOwnerId: String,
    personalUid: String,
    lastSharedWorkspaceId: String = ""
): SharedWorkspaceOption? {
    if (personalUid.isBlank()) return null
    val isCurrentlyShared = activeWorkspaceOwnerId.isNotBlank() && activeWorkspaceOwnerId != personalUid
    return if (isCurrentlyShared) {
        availableWorkspaces.firstOrNull { it.workspaceOwnerId == personalUid || it.isPersonalOwner }
    } else {
        val sharedList = availableWorkspaces.filter {
            !it.isPersonalOwner && it.workspaceOwnerId.isNotBlank() && it.workspaceOwnerId != personalUid
        }
        sharedList.firstOrNull { it.workspaceOwnerId == lastSharedWorkspaceId } ?: sharedList.firstOrNull()
    }
}
