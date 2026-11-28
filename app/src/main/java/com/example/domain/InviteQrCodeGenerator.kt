package com.example.domain

import android.app.Activity
import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.net.Uri
import androidx.core.content.FileProvider
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.QRCodeWriter
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel
import java.io.File
import java.io.FileOutputStream

data class QrMatrix(
    val size: Int,
    val modules: BooleanArray
) {
    fun get(x: Int, y: Int): Boolean = modules[y * size + x]

    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other !is QrMatrix) return false
        return size == other.size && modules.contentEquals(other.modules)
    }

    override fun hashCode(): Int {
        var result = size
        result = 31 * result + modules.contentHashCode()
        return result
    }
}

object InviteQrCodeGenerator {

    fun encodeInviteQrMatrix(content: String, sizePx: Int = 512): QrMatrix {
        val safeContent = content.trim().ifBlank { DEFAULT_INVITE_WEB_BASE_URL }
        val safeSize = sizePx.coerceIn(64, 2048)
        val hints = mapOf(
            EncodeHintType.ERROR_CORRECTION to ErrorCorrectionLevel.M,
            EncodeHintType.MARGIN to 2,
            EncodeHintType.CHARACTER_SET to "UTF-8"
        )
        val bitMatrix = QRCodeWriter().encode(
            safeContent,
            BarcodeFormat.QR_CODE,
            safeSize,
            safeSize,
            hints
        )
        val w = bitMatrix.width
        val h = bitMatrix.height
        val modules = BooleanArray(w * h)
        for (y in 0 until h) {
            val rowOffset = y * w
            for (x in 0 until w) {
                modules[rowOffset + x] = bitMatrix[x, y]
            }
        }
        return QrMatrix(size = w, modules = modules)
    }

    fun renderInviteQrBitmap(
        content: String,
        sizePx: Int = 512,
        darkColor: Int = Color.BLACK,
        lightColor: Int = Color.WHITE
    ): Bitmap {
        val matrix = encodeInviteQrMatrix(content, sizePx)
        val pixels = IntArray(matrix.size * matrix.size) { idx ->
            if (matrix.modules[idx]) darkColor else lightColor
        }
        return Bitmap.createBitmap(matrix.size, matrix.size, Bitmap.Config.ARGB_8888).apply {
            setPixels(pixels, 0, matrix.size, 0, 0, matrix.size, matrix.size)
        }
    }

    fun renderInvitePassCardBitmap(
        inviteLink: String,
        workspaceName: String,
        roleLabel: String,
        memberEmail: String,
        inviteCode: String
    ): Bitmap {
        val width = 760
        val height = 980
        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        canvas.drawColor(Color.WHITE)

        val headerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#0B6E4F")
        }
        canvas.drawRect(0f, 0f, width.toFloat(), 154f, headerPaint)

        val titlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            textSize = 32f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText("10K AGRI OPS • WORKSPACE INVITE", width / 2f, 66f, titlePaint)

        val subtitlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#D1FAE5")
            textSize = 24f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText("$workspaceName • $roleLabel", width / 2f, 114f, subtitlePaint)

        val emailPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#1F2937")
            textSize = 23f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText("Google Account: ${memberEmail.trim().lowercase()}", width / 2f, 204f, emailPaint)

        val qrSize = 520
        val qrBitmap = renderInviteQrBitmap(inviteLink, qrSize)
        val qrLeft = (width - qrSize) / 2f
        val qrTop = 236f

        val framePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#D1D5DB")
            style = Paint.Style.STROKE
            strokeWidth = 3f
        }
        canvas.drawRoundRect(
            RectF(qrLeft - 18f, qrTop - 18f, qrLeft + qrSize + 18f, qrTop + qrSize + 18f),
            24f,
            24f,
            framePaint
        )
        canvas.drawBitmap(qrBitmap, qrLeft, qrTop, null)

        val codeBoxPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#ECFDF5")
        }
        canvas.drawRoundRect(
            RectF(120f, 800f, width - 120f, 872f),
            18f,
            18f,
            codeBoxPaint
        )

        val codeTextPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#065F46")
            textSize = 32f
            typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText(inviteCode, width / 2f, 847f, codeTextPaint)

        val hintPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#4B5563")
            textSize = 20f
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText(
            "Scan QR with your mobile camera or open Team → Scan QR",
            width / 2f,
            926f,
            hintPaint
        )

        return bitmap
    }

    fun createShareableQrImageUri(
        context: Context,
        inviteCode: String,
        bitmap: Bitmap
    ): Uri {
        val dir = File(context.cacheDir, "shared_reports")
        if (!dir.exists()) dir.mkdirs()
        val safeCode = inviteCode.replace(Regex("[^A-Za-z0-9_-]"), "_").ifBlank { "invite" }
        val file = File(dir, "10K_Invite_QR_${safeCode}_${System.currentTimeMillis()}.png")
        FileOutputStream(file).use { out ->
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
            out.flush()
        }
        return FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
    }

    fun shareInviteQrPassImage(
        context: Context,
        inviteLink: String,
        workspaceName: String,
        roleLabel: String,
        memberEmail: String,
        inviteCode: String,
        onStatusMessage: (String) -> Unit
    ) {
        try {
            val cardBitmap = renderInvitePassCardBitmap(
                inviteLink = inviteLink,
                workspaceName = workspaceName,
                roleLabel = roleLabel,
                memberEmail = memberEmail,
                inviteCode = inviteCode
            )
            val uri = createShareableQrImageUri(context, inviteCode, cardBitmap)
            val caption = "10K Agri Ops Invite ($workspaceName • $roleLabel)\nCode: $inviteCode\nLink: $inviteLink"
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = "image/png"
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_SUBJECT, "$workspaceName Invite QR ($inviteCode)")
                putExtra(Intent.EXTRA_TEXT, caption)
                clipData = ClipData.newUri(context.contentResolver, "Invite QR Pass", uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            val chooser = Intent.createChooser(intent, "Share Workspace Invite QR").apply {
                if (context !is Activity) addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(chooser)
        } catch (e: Exception) {
            onStatusMessage("Unable to share QR image: ${e.message ?: "unexpected error"}")
        }
    }
}
