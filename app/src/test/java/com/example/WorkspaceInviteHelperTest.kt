package com.example

import com.example.domain.InviteQrCodeGenerator
import com.example.domain.PLANT_SCOPE_ALL
import com.example.domain.buildInviteDocIdDeterministic
import com.example.domain.buildPlantWorkspaceInviteLink
import com.example.domain.buildWorkspaceInviteCode
import com.example.domain.extractPlantFromWorkspaceName
import com.example.domain.findMatchingInviteByCodeOrLink
import com.example.domain.formatPlantWorkspaceName
import com.example.domain.generatePendingInvitePass
import com.example.domain.normalizePlantSectionTarget
import com.example.domain.parseInviteQueryParams
import com.example.domain.resolveQuickToggleTarget
import com.example.model.PlantSection
import com.example.model.SharedWorkspaceOption
import com.example.model.WorkspaceInvite
import com.example.model.WorkspaceInviteStatus
import com.example.model.WorkspaceRole
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class WorkspaceInviteHelperTest {

    @Test
    fun `plant normalization and workspace naming handle all plant sections cleanly`() {
        assertEquals(PLANT_SCOPE_ALL, normalizePlantSectionTarget(""))
        assertEquals(PLANT_SCOPE_ALL, normalizePlantSectionTarget("All Plants"))
        assertEquals("SAN ROQUE", normalizePlantSectionTarget("san roque"))
        assertEquals("LA UNION QUAIL FEEDS", normalizePlantSectionTarget("LA_UNION_QUAIL_FEEDS"))

        assertEquals("Bulacan Plant", formatPlantWorkspaceName(PLANT_SCOPE_ALL))
        assertEquals("Bulacan Plant • SAN ROQUE", formatPlantWorkspaceName("SAN ROQUE"))
        assertEquals("Bulacan Plant • SELECTA", formatPlantWorkspaceName(PlantSection.SELECTA.label))

        assertEquals(PLANT_SCOPE_ALL, extractPlantFromWorkspaceName("Bulacan Plant"))
        assertEquals("PANDACAQUI", extractPlantFromWorkspaceName("Bulacan Plant • PANDACAQUI"))
        assertEquals("LA UNION QUAIL FEEDS", extractPlantFromWorkspaceName("Bulacan Plant • LA UNION QUAIL FEEDS"))
    }

    @Test
    fun `buildWorkspaceInviteCode formats deterministic plant-tagged 10K codes`() {
        val docId = buildInviteDocIdDeterministic("owner_42", " Tech.Lead@Gmail.com ")
        assertTrue(docId.startsWith("inv_owner_42_"))

        val srqCode = buildWorkspaceInviteCode(
            inviteId = docId,
            workspaceOwnerId = "owner_42",
            plantSection = "SAN ROQUE"
        )
        assertTrue(Regex("^10K-SRQ-[0-9A-F]{6}$").matches(srqCode))

        val pdqCode = buildWorkspaceInviteCode(docId, "owner_42", "PANDACAQUI")
        assertTrue(pdqCode.startsWith("10K-PDQ-"))

        val luqCode = buildWorkspaceInviteCode(docId, "owner_42", "LA UNION QUAIL FEEDS")
        assertTrue(luqCode.startsWith("10K-LUQ-"))

        val selCode = buildWorkspaceInviteCode(docId, "owner_42", "SELECTA")
        assertTrue(selCode.startsWith("10K-SEL-"))

        val allCode = buildWorkspaceInviteCode(docId, "owner_42", PLANT_SCOPE_ALL)
        assertTrue(allCode.startsWith("10K-ALL-"))
    }

    @Test
    fun `generatePendingInvitePass creates plant-scoped code, link, shareText, and round-trips through parser and matcher`() {
        val pass = generatePendingInvitePass(
            ownerId = "owner_99",
            memberEmail = " ShiftLead@Gmail.com ",
            memberDisplayName = "Shift Lead",
            plantSection = "SAN ROQUE",
            role = WorkspaceRole.OPERATOR
        )

        assertEquals("Bulacan Plant • SAN ROQUE", pass.workspaceName)
        assertEquals("SAN ROQUE", pass.plantSection)
        assertEquals("shiftlead@gmail.com", pass.memberEmail)
        assertEquals("Shift Lead", pass.memberDisplayName)
        assertTrue(Regex("^10K-SRQ-[0-9A-F]{6}$").matches(pass.inviteCode))
        assertTrue(pass.androidDeepLink.startsWith("feedmillops://invite?"))
        assertTrue(pass.shareText.contains(pass.inviteCode))
        assertTrue(pass.shareText.contains(pass.inviteLink))
        assertTrue(pass.shareText.contains(pass.androidDeepLink))
        assertTrue(pass.shareText.contains("SAN ROQUE"))

        val parsed = parseInviteQueryParams(pass.inviteLink)
        assertEquals("team_invite", parsed.action)
        assertEquals(pass.inviteId, parsed.inviteId)
        assertEquals("owner_99", parsed.workspaceOwnerId)
        assertEquals("shiftlead@gmail.com", parsed.email)
        assertEquals("Operator", parsed.role)
        assertEquals("SAN ROQUE", parsed.plant)
        assertEquals(pass.inviteCode, parsed.inviteCode)

        val storedInvite = WorkspaceInvite(
            id = pass.inviteId,
            workspaceOwnerId = "owner_99",
            workspaceName = pass.workspaceName,
            memberEmail = pass.memberEmail,
            role = WorkspaceRole.OPERATOR.label,
            status = WorkspaceInviteStatus.PENDING.label
        )

        val byCode = findMatchingInviteByCodeOrLink(listOf(storedInvite), pass.inviteCode)
        assertNotNull(byCode)
        assertEquals(pass.inviteId, byCode?.invite?.id)
        assertEquals("SAN ROQUE", byCode?.plantSection)

        val byLink = findMatchingInviteByCodeOrLink(listOf(storedInvite), pass.inviteLink)
        assertNotNull(byLink)
        assertEquals(pass.inviteId, byLink?.invite?.id)
        assertEquals("SAN ROQUE", byLink?.plantSection)

        val byDeepLink = findMatchingInviteByCodeOrLink(listOf(storedInvite), pass.androidDeepLink)
        assertNotNull(byDeepLink)
        assertEquals(pass.inviteId, byDeepLink?.invite?.id)
        assertEquals("SAN ROQUE", byDeepLink?.plantSection)

        val byId = findMatchingInviteByCodeOrLink(listOf(storedInvite), pass.inviteId)
        assertNotNull(byId)
        assertEquals(pass.inviteId, byId?.invite?.id)

        assertNull(findMatchingInviteByCodeOrLink(listOf(storedInvite), "10K-SRQ-000000"))
    }

    @Test
    fun `buildPlantWorkspaceInviteLink omits plant param for ALL and includes it for specific plants`() {
        val allLink = buildPlantWorkspaceInviteLink(
            workspaceOwnerId = "owner_1",
            recipientEmail = "user@10k.ph",
            role = WorkspaceRole.VIEWER,
            inviteId = "inv_1",
            plantSection = PLANT_SCOPE_ALL
        )
        assertTrue(!allLink.contains("plant="))

        val selectaLink = buildPlantWorkspaceInviteLink(
            workspaceOwnerId = "owner_1",
            recipientEmail = "user@10k.ph",
            role = WorkspaceRole.OPERATOR,
            inviteId = "inv_1",
            plantSection = "SELECTA",
            inviteCode = "10K-SEL-ABCDEF"
        )
        assertTrue(selectaLink.contains("plant=SELECTA"))
        assertTrue(selectaLink.contains("code=10K-SEL-ABCDEF"))
    }

    @Test
    fun `resolveQuickToggleTarget toggles cleanly between own workspace and preferred shared workspace`() {
        val own = SharedWorkspaceOption(
            workspaceOwnerId = "uid_me",
            workspaceName = "Bulacan Plant",
            ownerEmail = "me@10kfeeds.ph",
            role = WorkspaceRole.ADMIN,
            isPersonalOwner = true
        )
        val shared1 = SharedWorkspaceOption(
            workspaceOwnerId = "owner_a",
            workspaceName = "Bulacan Plant • SAN ROQUE",
            ownerEmail = "boss.a@10kfeeds.ph",
            role = WorkspaceRole.OPERATOR,
            isPersonalOwner = false
        )
        val shared2 = SharedWorkspaceOption(
            workspaceOwnerId = "owner_b",
            workspaceName = "Bulacan Plant • SELECTA",
            ownerEmail = "boss.b@10kfeeds.ph",
            role = WorkspaceRole.VIEWER,
            isPersonalOwner = false
        )

        // When no shared workspaces exist, toggle target is null on own workspace
        assertNull(resolveQuickToggleTarget(listOf(own), "uid_me", "uid_me"))

        // When on own workspace with shared options, selects lastSharedWorkspaceId if present
        val toPreferredShared = resolveQuickToggleTarget(
            availableWorkspaces = listOf(own, shared1, shared2),
            activeWorkspaceOwnerId = "uid_me",
            personalUid = "uid_me",
            lastSharedWorkspaceId = "owner_b"
        )
        assertEquals("owner_b", toPreferredShared?.workspaceOwnerId)

        // Falls back to first shared workspace when no lastSharedWorkspaceId
        val toFirstShared = resolveQuickToggleTarget(
            availableWorkspaces = listOf(own, shared1, shared2),
            activeWorkspaceOwnerId = "uid_me",
            personalUid = "uid_me"
        )
        assertEquals("owner_a", toFirstShared?.workspaceOwnerId)

        // When on shared workspace, toggles right back to own workspace
        val backToOwn = resolveQuickToggleTarget(
            availableWorkspaces = listOf(own, shared1, shared2),
            activeWorkspaceOwnerId = "owner_b",
            personalUid = "uid_me"
        )
        assertEquals("uid_me", backToOwn?.workspaceOwnerId)
    }

    @Test
    fun `encodeInviteQrMatrix generates unique valid QR matrix per invitation link`() {
        val passA = generatePendingInvitePass(
            ownerId = "owner_1",
            memberEmail = "alpha@gmail.com",
            plantSection = "SAN ROQUE",
            role = WorkspaceRole.OPERATOR
        )
        val passB = generatePendingInvitePass(
            ownerId = "owner_1",
            memberEmail = "beta@gmail.com",
            plantSection = "SELECTA",
            role = WorkspaceRole.VIEWER
        )

        val matrixA = InviteQrCodeGenerator.encodeInviteQrMatrix(passA.inviteLink, sizePx = 128)
        val matrixB = InviteQrCodeGenerator.encodeInviteQrMatrix(passB.inviteLink, sizePx = 128)

        assertTrue(matrixA.size >= 128)
        assertEquals(matrixA.size * matrixA.size, matrixA.modules.size)
        assertTrue(matrixA.modules.any { it })
        assertTrue(matrixA.modules.any { !it })
        assertTrue(matrixA != matrixB)
    }
}
