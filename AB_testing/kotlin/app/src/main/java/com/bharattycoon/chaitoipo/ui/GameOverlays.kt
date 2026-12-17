package com.bharattycoon.chaitoipo.ui

import android.graphics.BitmapFactory
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bharattycoon.chaitoipo.game.TycoonEngine
import com.bharattycoon.chaitoipo.model.*
import kotlin.math.hypot
import kotlin.math.min

private val Saffron = Color(0xFFFF6B00)
private val Marigold = Color(0xFFF4B400)
private val Emerald = Color(0xFF16A34A)
private val NavyCrest = Color(0xFF1A243B)
private val CreamText = Color(0xFFFFF8EC)
private val Espresso = Color(0xFF2F1A0C)

@Composable
fun AssetIcon(assetPath: String, contentDescription: String, size: Dp = 28.dp) {
    val context = LocalContext.current
    val bitmap: ImageBitmap? = remember(assetPath) {
        try {
            context.assets.open(assetPath).use { stream ->
                BitmapFactory.decodeStream(stream)?.asImageBitmap()
            }
        } catch (_: Exception) {
            null
        }
    }
    if (bitmap != null) {
        Image(
            bitmap = bitmap,
            contentDescription = contentDescription,
            modifier = Modifier.size(size)
        )
    } else {
        Box(
            modifier = Modifier
                .size(size)
                .clip(CircleShape)
                .background(Marigold)
        )
    }
}

@Composable
fun BharatGameOverlays(engine: TycoonEngine) {
    val s = engine.state

    Box(modifier = Modifier.fillMaxSize()) {
        when (s.screen) {
            GameScreen.HOME -> HomeMenuOverlay(engine, s)
            GameScreen.PLAYING -> {
                if (s.modal == ActiveModal.NONE) {
                    DynamicFloatingJoystickOverlay(
                        onMove = { dx, dy ->
                            engine.joyX = dx
                            engine.joyY = dy
                        },
                        modifier = Modifier.fillMaxSize()
                    )
                }
                GameplayHudOverlay(engine, s)
            }
            GameScreen.PAUSED -> {
                GameplayHudOverlay(engine, s)
                PauseMenuOverlay(engine, s)
            }
        }

        if (s.modal != ActiveModal.NONE) {
            FeatureModalOverlay(engine, s)
        }
    }
}

@Composable
private fun HomeMenuOverlay(engine: TycoonEngine, s: GameSnapshot) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(Color(0x55160E09), Color(0x00160E09), Color(0x00160E09), Color(0x88160E09))
                )
            )
    ) {
        // Top-right currency pills + Ornate Arched Crest (Concept 01)
        Column(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End,
                verticalAlignment = Alignment.CenterVertically
            ) {
                HomeTopPill("ui/icons/icon_rupee_coin.png", formatINR(s.rupees))
                Spacer(Modifier.width(8.dp))
                HomeTopPill("ui/icons/icon_gem.png", "${s.gems}")
            }
            Spacer(Modifier.height(10.dp))
            Column(
                modifier = Modifier
                    .clip(RoundedCornerShape(topStart = 72.dp, topEnd = 72.dp, bottomStart = 24.dp, bottomEnd = 24.dp))
                    .background(Brush.verticalGradient(listOf(Color(0xFF223452), Color(0xFF131F34))))
                    .border(3.dp, Marigold, RoundedCornerShape(topStart = 72.dp, topEnd = 72.dp, bottomStart = 24.dp, bottomEnd = 24.dp))
                    .padding(horizontal = 28.dp, vertical = 14.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "BHARAT\nTYCOON",
                    textAlign = TextAlign.Center,
                    color = Color(0xFFFFD95A),
                    fontSize = 28.sp,
                    lineHeight = 28.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = 1.4.sp
                )
                Spacer(Modifier.height(6.dp))
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(999.dp))
                        .background(Brush.horizontalGradient(listOf(Color(0xFFF59E0B), Color(0xFFC2410C))))
                        .border(1.5.dp, Color(0xFFFEF08A), RoundedCornerShape(999.dp))
                        .padding(horizontal = 18.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = "CHAI TO IPO",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = 2.4.sp
                    )
                }
            }
        }

        // Play CTA + 4-tile Bottom Home Dock (Concept 01)
        Column(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Button(
                onClick = { engine.startPlay() },
                colors = ButtonDefaults.buttonColors(containerColor = Emerald),
                shape = RoundedCornerShape(18.dp),
                modifier = Modifier
                    .fillMaxWidth(0.74f)
                    .height(58.dp)
                    .border(3.dp, Color(0xFFFEF08A), RoundedCornerShape(18.dp))
            ) {
                Text(
                    text = if (s.customersServed > 0) "CONTINUE ▶" else "PLAY ▶",
                    fontSize = 23.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White,
                    letterSpacing = 1.6.sp
                )
            }
            Spacer(Modifier.height(14.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp))
                    .background(Brush.verticalGradient(listOf(Color(0xFF25334D), Color(0xFF182235))))
                    .border(2.dp, Marigold, RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp))
                    .padding(horizontal = 10.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.SpaceAround
            ) {
                HomeDockTile("ui/icons/icon_zones_map.png", "Zones") { engine.openModal(ActiveModal.ZONES) }
                HomeDockTile("ui/icons/icon_garage_auto.png", "Garage") { engine.openModal(ActiveModal.GARAGE) }
                HomeDockTile("ui/icons/icon_calendar_7day.png", "Calendar") { engine.openModal(ActiveModal.LOGIN_REWARDS) }
                HomeDockTile("ui/icons/icon_vip_crown.png", "Pitch Deal") { engine.openModal(ActiveModal.DEAL) }
            }
        }
    }
}

@Composable
private fun HomeTopPill(icon: String, text: String) {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(999.dp))
            .background(NavyCrest.copy(alpha = 0.92f))
            .border(2.dp, Marigold, RoundedCornerShape(999.dp))
            .padding(horizontal = 12.dp, vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AssetIcon(icon, text, 20.dp)
        Spacer(Modifier.width(6.dp))
        Text(text, color = CreamText, fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
    }
}

@Composable
private fun HomeDockTile(icon: String, label: String, onClick: () -> Unit) {
    Column(
        modifier = Modifier
            .width(76.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(Color.White.copy(alpha = 0.08f))
            .border(1.5.dp, Color(0x55FFE8A0), RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 7.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        AssetIcon(icon, label, 28.dp)
        Spacer(Modifier.height(3.dp))
        Text(label, color = CreamText, fontSize = 11.sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun GameplayHudOverlay(engine: TycoonEngine, s: GameSnapshot) {
    val zone = BharatCatalog.zones[s.activeZoneId]

    Box(modifier = Modifier.fillMaxSize()) {
        // Top Ivory-Cream Currency Pills + Centered Crimson Stage Ribbon (Concepts 03 & 14)
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                    CreamStatPill(
                        icon = "ui/icons/icon_rupee_coin.png",
                        value = formatINR(s.rupees),
                        sub = "+${formatINR(s.incomePerSec)}/s",
                        borderColor = Emerald,
                        subColor = Color(0xFF15803D)
                    )
                    CreamStatPill(
                        icon = "ui/icons/icon_gem.png",
                        value = "${s.gems}",
                        sub = "Gems",
                        borderColor = Color(0xFF38BDF8)
                    )
                    CreamStatPill(
                        icon = "ui/icons/icon_chai_kulhad.png",
                        value = "${s.carriedItems}/${s.carryCapacity}",
                        sub = zone.productName.split(" ").first(),
                        borderColor = Color(0xFFD97706)
                    )
                    CreamStatPill(
                        icon = "ui/icons/icon_ipo_bell.png",
                        value = "${s.founderEquity}%",
                        sub = "Equity",
                        borderColor = Marigold,
                        subColor = Color(0xFFB45309)
                    )
                }

                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(CreamText)
                        .border(2.dp, Color(0xFFC9973B), RoundedCornerShape(12.dp))
                        .clickable { engine.setPaused(true) },
                    contentAlignment = Alignment.Center
                ) {
                    Text("❚❚", color = Espresso, fontWeight = FontWeight.Black, fontSize = 14.sp)
                }
            }

            Spacer(Modifier.height(6.dp))
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(999.dp))
                    .background(Brush.verticalGradient(listOf(Color(0xFFDC2626), Color(0xFF991B1B))))
                    .border(2.dp, Color(0xFFFDE047), RoundedCornerShape(999.dp))
                    .padding(horizontal = 16.dp, vertical = 4.dp)
            ) {
                Text("Stage ${s.activeZoneId + 1}: ${zone.name}", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
            }

            if (s.riskEvent != RiskEventType.NONE) {
                Spacer(Modifier.height(6.dp))
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(Brush.verticalGradient(listOf(Color(0xFFF59E0B), Color(0xFFB45309))))
                        .border(2.dp, Color(0xFFFEF08A), RoundedCornerShape(12.dp))
                        .clickable {
                            if (s.riskEvent == RiskEventType.INVESTOR_VAN) engine.triggerDealModal()
                        }
                        .padding(horizontal = 14.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    val label = when (s.riskEvent) {
                        RiskEventType.VIP_RUSH -> "★ VIP RUSH — 5x CASH!"
                        RiskEventType.INVESTOR_VAN -> "★ INVESTOR VAN — TAP TO PITCH!"
                        else -> "★ DIWALI SURGE — 2x FOOTFALL!"
                    }
                    Text(label, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                    Spacer(Modifier.width(8.dp))
                    Text("${s.riskEventTimer.toInt()}s", color = Color(0xFFFEF08A), fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                }
            }

            val nextPad = s.pads.firstOrNull { !it.unlocked }
            if (nextPad != null) {
                Spacer(Modifier.height(5.dp))
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .background(Color(0xAA1F140E))
                        .padding(horizontal = 10.dp, vertical = 3.dp)
                ) {
                    Text(
                        "Next Pad: ${nextPad.label} (${formatINR(nextPad.remaining)} left)",
                        color = Color(0xFFFFE5B4),
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            s.toasts.forEach { toast ->
                Spacer(Modifier.height(4.dp))
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .background(if (toast.isPositive) Emerald else Color(0xFFB71C1C))
                        .padding(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text(toast.text, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        // Right-Edge Golden 2x CASH + Sprint Rail (Concept 03)
        Column(
            modifier = Modifier
                .align(Alignment.CenterEnd)
                .padding(end = 10.dp),
            horizontalAlignment = Alignment.End,
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(14.dp))
                    .background(Brush.verticalGradient(listOf(Color(0xFFFACC15), Color(0xFFCA8A04))))
                    .border(2.dp, Color(0xFFFEF08A), RoundedCornerShape(14.dp))
                    .clickable { engine.activate2xBoost() }
                    .padding(horizontal = 10.dp, vertical = 7.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                AssetIcon("ui/icons/icon_2x_boost.png", "2x Cash", 24.dp)
                Spacer(Modifier.width(5.dp))
                Column {
                    Text("2x", color = Color(0xFF3B1D06), fontSize = 14.sp, fontWeight = FontWeight.Black, lineHeight = 14.sp)
                    Text(if (s.boost2xTimer > 0f) "${s.boost2xTimer.toInt()}s" else "CASH", color = Color(0xFF3B1D06), fontSize = 9.sp, fontWeight = FontWeight.ExtraBold)
                }
            }
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(999.dp))
                    .background(if (s.speedBoostTimer > 0f) Color(0xFF0284C7) else CreamText)
                    .border(1.8.dp, Color(0xFFC9973B), RoundedCornerShape(999.dp))
                    .clickable { engine.activateSpeedBoost() }
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
                Text(
                    if (s.speedBoostTimer > 0f) "⚡ ${s.speedBoostTimer.toInt()}s" else "⚡ SPRINT",
                    color = if (s.speedBoostTimer > 0f) Color.White else Espresso,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.ExtraBold
                )
            }
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(999.dp))
                    .background(CreamText)
                    .border(1.8.dp, Color(0xFFC9973B), RoundedCornerShape(999.dp))
                    .clickable { engine.triggerDealModal() }
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            ) {
                Text("★ DEAL", color = Espresso, fontSize = 10.sp, fontWeight = FontWeight.ExtraBold)
            }
        }

        // Warm Cream Bottom Navigation Dock with Colorful App Tiles (Concept 14)
        Row(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .padding(horizontal = 10.dp, vertical = 8.dp)
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(Color(0xF5FFF8EC))
                .border(2.dp, Color(0xFFC9973B), RoundedCornerShape(20.dp))
                .padding(horizontal = 8.dp, vertical = 7.dp),
            horizontalArrangement = Arrangement.SpaceAround
        ) {
            ColorDockTile("ui/icons/icon_zones_map.png", "Zones", Color(0xFF0284C7)) { engine.openModal(ActiveModal.ZONES) }
            ColorDockTile("ui/icons/icon_garage_auto.png", "Garage", Color(0xFFEA580C)) { engine.openModal(ActiveModal.GARAGE) }
            ColorDockTile("ui/icons/icon_calendar_7day.png", "7-Day", Color(0xFF0D9488)) { engine.openModal(ActiveModal.LOGIN_REWARDS) }
            ColorDockTile("ui/icons/icon_ipo_bell.png", "IPO", Emerald) { engine.openModal(ActiveModal.IPO) }
        }
    }
}

@Composable
private fun CreamStatPill(
    icon: String,
    value: String,
    sub: String,
    borderColor: Color,
    subColor: Color = Color(0xFF7C5128)
) {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(999.dp))
            .background(Brush.verticalGradient(listOf(Color(0xFFFFFDF8), Color(0xFFF5EAD4))))
            .border(2.dp, borderColor, RoundedCornerShape(999.dp))
            .padding(horizontal = 9.dp, vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AssetIcon(icon, value, 20.dp)
        Spacer(Modifier.width(5.dp))
        Column {
            Text(value, color = Espresso, fontSize = 13.sp, fontWeight = FontWeight.Black, lineHeight = 14.sp)
            Text(sub, color = subColor, fontSize = 9.sp, fontWeight = FontWeight.Bold, lineHeight = 10.sp)
        }
    }
}

@Composable
private fun ColorDockTile(icon: String, label: String, color: Color, onClick: () -> Unit) {
    Column(
        modifier = Modifier
            .width(74.dp)
            .clip(RoundedCornerShape(13.dp))
            .background(color)
            .border(1.5.dp, Color(0x44000000), RoundedCornerShape(13.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 5.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        AssetIcon(icon, label, 24.dp)
        Spacer(Modifier.height(2.dp))
        Text(label, color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.ExtraBold)
    }
}

@Composable
private fun DynamicFloatingJoystickOverlay(
    onMove: (Float, Float) -> Unit,
    modifier: Modifier = Modifier
) {
    var touchOrigin by remember { mutableStateOf<Offset?>(null) }
    var knobOffset by remember { mutableStateOf(Offset.Zero) }
    val maxRadiusPx = 92f

    DisposableEffect(Unit) {
        onDispose {
            onMove(0f, 0f)
        }
    }

    Box(
        modifier = modifier
            .pointerInput(Unit) {
                val topGuard = 104.dp.toPx()
                val bottomGuard = 94.dp.toPx()
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    val sy = down.position.y
                    if (sy < topGuard || sy > size.height - bottomGuard) {
                        return@awaitEachGesture
                    }
                    touchOrigin = down.position
                    knobOffset = Offset.Zero
                    onMove(0f, 0f)

                    while (true) {
                        val event = awaitPointerEvent()
                        val pointer = event.changes.firstOrNull { it.id == down.id } ?: break
                        if (!pointer.pressed) {
                            break
                        }
                        pointer.consume()
                        val originNow = touchOrigin ?: break
                        val raw = pointer.position - originNow
                        val dist = hypot(raw.x, raw.y)
                        val clamped = if (dist > maxRadiusPx) {
                            Offset(raw.x / dist * maxRadiusPx, raw.y / dist * maxRadiusPx)
                        } else {
                            raw
                        }
                        knobOffset = clamped
                        val normX = clamped.x / maxRadiusPx
                        val normY = clamped.y / maxRadiusPx
                        if (hypot(normX, normY) < 0.1f) {
                            onMove(0f, 0f)
                        } else {
                            onMove(normX, normY)
                        }
                    }
                    touchOrigin = null
                    knobOffset = Offset.Zero
                    onMove(0f, 0f)
                }
            }
    ) {
        val origin = touchOrigin
        if (origin != null) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val outerRadius = 56.dp.toPx()
                val innerRadius = 22.dp.toPx()
                drawCircle(
                    color = Color(0x40140C06),
                    radius = outerRadius,
                    center = origin
                )
                drawCircle(
                    color = Color(0xCCFFF8EC),
                    radius = outerRadius,
                    center = origin,
                    style = androidx.compose.ui.graphics.drawscope.Stroke(width = 3.dp.toPx())
                )
                drawCircle(
                    color = Saffron,
                    radius = innerRadius,
                    center = origin + knobOffset
                )
                drawCircle(
                    color = Color(0xEEFFF8EC),
                    radius = innerRadius,
                    center = origin + knobOffset,
                    style = androidx.compose.ui.graphics.drawscope.Stroke(width = 2.5.dp.toPx())
                )
            }
        }
    }
}

@Composable
private fun PauseMenuOverlay(engine: TycoonEngine, s: GameSnapshot) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xCC0C0E18)),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth(0.82f)
                .clip(RoundedCornerShape(20.dp))
                .background(Color(0xFF1D263B))
                .border(2.5.dp, Marigold, RoundedCornerShape(20.dp))
                .padding(22.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("GAME PAUSED", color = Color(0xFFFFD95A), fontSize = 22.sp, fontWeight = FontWeight.ExtraBold)
            Text("Customers Served: ${s.customersServed} • Equity: ${s.founderEquity}%", color = CreamText, fontSize = 13.sp)

            Button(
                onClick = { engine.setPaused(false) },
                colors = ButtonDefaults.buttonColors(containerColor = Emerald),
                modifier = Modifier.fillMaxWidth()
            ) { Text("RESUME", fontWeight = FontWeight.Bold, color = Color.White) }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedButton(onClick = { engine.toggleBgm() }, modifier = Modifier.weight(1f)) {
                    Text(if (s.bgmEnabled) "BGM: ON" else "BGM: OFF", color = CreamText)
                }
                OutlinedButton(onClick = { engine.toggleSfx() }, modifier = Modifier.weight(1f)) {
                    Text(if (s.sfxEnabled) "SFX: ON" else "SFX: OFF", color = CreamText)
                }
            }

            OutlinedButton(onClick = { engine.returnHome() }, modifier = Modifier.fillMaxWidth()) {
                Text("MAIN MENU", color = Marigold)
            }
            TextButton(onClick = { engine.resetProgress() }) {
                Text("Reset Save Data", color = Color(0xFFFF8A80))
            }
        }
    }
}

@Composable
private fun FeatureModalOverlay(engine: TycoonEngine, s: GameSnapshot) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xCC0C0E18))
            .padding(16.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight(0.76f)
                .clip(RoundedCornerShape(20.dp))
                .background(Brush.verticalGradient(listOf(Color(0xFF222B42), Color(0xFF161D30))))
                .border(2.5.dp, Color(0xFFC9973B), RoundedCornerShape(20.dp))
                .padding(16.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(5.dp)
                    .clip(RoundedCornerShape(4.dp))
                    .background(Brush.horizontalGradient(listOf(Saffron, Marigold, Emerald, Marigold, Saffron)))
            )
            Spacer(Modifier.height(10.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                val title = when (s.modal) {
                    ActiveModal.ZONES -> "INDIAN BUSINESS ZONES"
                    ActiveModal.GARAGE -> "STATUS GARAGE"
                    ActiveModal.LOGIN_REWARDS -> "7-DAY LOGIN REWARDS"
                    ActiveModal.DEAL -> "DEAL NEGOTIATION"
                    ActiveModal.IPO -> "DALAL STREET IPO 🔔"
                    else -> ""
                }
                Text(title, color = CreamText, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (s.modal == ActiveModal.DEAL) {
                        Box(
                            modifier = Modifier
                                .padding(end = 8.dp)
                                .clip(RoundedCornerShape(999.dp))
                                .background(Color(0xFFF97316))
                                .padding(horizontal = 10.dp, vertical = 4.dp)
                        ) {
                            Text("⏱ 10s", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                        }
                    }
                    Box(
                        modifier = Modifier
                            .size(30.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .background(Color.White.copy(alpha = 0.1f))
                            .clickable { engine.closeModal() },
                        contentAlignment = Alignment.Center
                    ) {
                        Text("✕", color = CreamText, fontWeight = FontWeight.Bold)
                    }
                }
            }
            Spacer(Modifier.height(10.dp))

            when (s.modal) {
                ActiveModal.ZONES -> {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(BharatCatalog.zones) { z ->
                            val owned = s.unlockedZoneIds.contains(z.id)
                            val active = s.activeZoneId == z.id
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color.White.copy(alpha = 0.08f))
                                    .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(14.dp))
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("${z.name} (${z.city})", color = CreamText, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                    Text("${z.productName} • Base ${formatINR(z.baseOrderValue)}", color = Color(0xFFCBD5E1), fontSize = 12.sp)
                                }
                                Button(
                                    onClick = { engine.selectOrUnlockZone(z.id) },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = when {
                                            active -> Emerald
                                            owned -> Saffron
                                            else -> Color(0xFF475569)
                                        }
                                    )
                                ) {
                                    Text(
                                        when {
                                            active -> "ACTIVE"
                                            owned -> "VISIT"
                                            else -> formatINR(z.unlockCost)
                                        },
                                        color = Color.White,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                        }
                    }
                }

                ActiveModal.GARAGE -> {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(BharatCatalog.vehicles) { v ->
                            val owned = s.ownedVehicleIds.contains(v.id)
                            val equipped = s.equippedVehicleId == v.id
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color.White.copy(alpha = 0.08f))
                                    .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(14.dp))
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(v.name, color = CreamText, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                    Text("+${(v.multiplierBonus * 100).toInt()}% Revenue • +${v.speedBonus} Speed", color = Color(0xFFCBD5E1), fontSize = 12.sp)
                                }
                                Button(
                                    onClick = { engine.buyOrEquipVehicle(v.id) },
                                    colors = ButtonDefaults.buttonColors(containerColor = if (equipped) Emerald else Saffron)
                                ) {
                                    Text(
                                        when {
                                            equipped -> "PARKED"
                                            owned -> "EQUIP"
                                            else -> formatINR(v.cost)
                                        },
                                        color = Color.White
                                    )
                                }
                            }
                        }
                    }
                }

                ActiveModal.LOGIN_REWARDS -> {
                    Column(modifier = Modifier.fillMaxSize()) {
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(modifier = Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                for (i in 0..3) {
                                    Box(modifier = Modifier.weight(1f).fillMaxHeight()) {
                                        DayTileCard(i, i < s.loginDayClaimed, i == s.loginDayClaimed, false) { engine.claimNextLoginReward() }
                                    }
                                }
                            }
                            Row(modifier = Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                for (i in 4..5) {
                                    Box(modifier = Modifier.weight(1f).fillMaxHeight()) {
                                        DayTileCard(i, i < s.loginDayClaimed, i == s.loginDayClaimed, false) { engine.claimNextLoginReward() }
                                    }
                                }
                                Box(modifier = Modifier.weight(2f).fillMaxHeight()) {
                                    DayTileCard(6, 6 < s.loginDayClaimed, 6 == s.loginDayClaimed, true) { engine.claimNextLoginReward() }
                                }
                            }
                        }
                        Spacer(Modifier.height(12.dp))
                        Button(
                            onClick = { engine.claimNextLoginReward() },
                            enabled = s.loginDayClaimed < BharatCatalog.loginRewards.size,
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF97316)),
                            modifier = Modifier.fillMaxWidth().height(48.dp)
                        ) {
                            Text("CLAIM REWARD", color = Color.White, fontWeight = FontWeight.ExtraBold)
                        }
                    }
                }

                ActiveModal.DEAL -> {
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Text(
                            "Lock the needle in SWEET SPOT for ${formatINR(s.dealStake * 3.0)}!",
                            color = Color(0xFFCBD5E1),
                            textAlign = TextAlign.Center,
                            fontSize = 13.sp
                        )
                        Spacer(Modifier.height(16.dp))
                        Text("SWEET SPOT", color = Color(0xFF4ADE80), fontSize = 12.sp, fontWeight = FontWeight.Black, letterSpacing = 1.5.sp)
                        Spacer(Modifier.height(6.dp))
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(26.dp)
                                .clip(RoundedCornerShape(999.dp))
                                .border(2.dp, CreamText, RoundedCornerShape(999.dp))
                                .background(
                                    Brush.horizontalGradient(
                                        0.0f to Color(0xFFEF4444),
                                        0.18f to Color(0xFFFACC15),
                                        0.40f to Color(0xFF22C55E),
                                        0.60f to Color(0xFF22C55E),
                                        0.82f to Color(0xFFFACC15),
                                        1.0f to Color(0xFFEF4444)
                                    )
                                )
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth(min(1f, s.dealCursor.coerceAtLeast(0.02f)))
                                    .fillMaxHeight(),
                                contentAlignment = Alignment.CenterEnd
                            ) {
                                Box(
                                    modifier = Modifier
                                        .width(8.dp)
                                        .fillMaxHeight()
                                        .background(Color.White)
                                )
                            }
                        }
                        Spacer(Modifier.height(6.dp))
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("LOW", color = Color(0xFF94A3B8), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            Text("OPTIMAL", color = Color(0xFF94A3B8), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            Text("HIGH", color = Color(0xFF94A3B8), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                        Spacer(Modifier.height(20.dp))
                        Button(
                            onClick = { engine.lockDealNegotiation() },
                            colors = ButtonDefaults.buttonColors(containerColor = Emerald),
                            modifier = Modifier.fillMaxWidth().height(50.dp)
                        ) {
                            Text("LOCK DEAL", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                        }
                    }
                }

                ActiveModal.IPO -> {
                    val pending = engine.calculatePendingEquity()
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(16.dp))
                                .background(Brush.verticalGradient(listOf(Emerald, Color(0xFF14532D))))
                                .border(2.dp, Marigold, RoundedCornerShape(16.dp))
                                .padding(horizontal = 20.dp, vertical = 12.dp)
                        ) {
                            Text("✦ +$pending% Founder Equity ✦", color = Color(0xFFFEF08A), fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
                        }
                        Spacer(Modifier.height(10.dp))
                        Text("LISTING DAY BONUS • BOMBAY STOCK EXCHANGE", color = Color(0xFFCBD5E1), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        Spacer(Modifier.height(8.dp))
                        Text("Lifetime Revenue: ${formatINR(s.lifetimeRevenue)}", color = CreamText, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                        if (pending <= 0) {
                            Spacer(Modifier.height(4.dp))
                            Text("Reach ₹50K lifetime revenue to go public!", color = Color(0xFFFCA5A5), fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                        Spacer(Modifier.height(18.dp))
                        Button(
                            onClick = { engine.launchIpoPrestige() },
                            enabled = pending > 0,
                            colors = ButtonDefaults.buttonColors(containerColor = Marigold),
                            modifier = Modifier.fillMaxWidth().height(52.dp)
                        ) {
                            Text("🔔 RING IPO BELL", fontWeight = FontWeight.ExtraBold, color = Color(0xFF3A1A05), fontSize = 16.sp)
                        }
                    }
                }

                ActiveModal.NONE -> {}
            }
        }
    }
}

@Composable
private fun DayTileCard(idx: Int, claimed: Boolean, current: Boolean, isDay7: Boolean, onTap: () -> Unit) {
    val (day, amount) = BharatCatalog.loginRewards[idx]
    Column(
        modifier = Modifier
            .fillMaxSize()
            .clip(RoundedCornerShape(12.dp))
            .background(if (isDay7) Color(0x44F4B400) else if (current) Color(0x33F97316) else Color.White.copy(alpha = 0.06f))
            .border(
                2.dp,
                when {
                    claimed -> Emerald
                    isDay7 -> Marigold
                    current -> Color(0xFFF97316)
                    else -> Color(0xFF475569)
                },
                RoundedCornerShape(12.dp)
            )
            .clickable(enabled = current, onClick = onTap)
            .padding(6.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text(day.uppercase(), color = Color(0xFFFFD95A), fontSize = 10.sp, fontWeight = FontWeight.ExtraBold)
        Spacer(Modifier.height(4.dp))
        val rewardIcon = when {
            isDay7 -> "ui/icons/icon_vip_crown.png"
            idx == 1 || idx == 4 -> "ui/icons/icon_gem.png"
            else -> "ui/icons/icon_rupee_coin.png"
        }
        val rewardLabel = when {
            isDay7 -> "Rare Manager"
            idx == 1 -> "15 Gems"
            idx == 4 -> "50 Gems"
            else -> formatINR(amount)
        }
        AssetIcon(rewardIcon, day, 24.dp)
        Spacer(Modifier.height(4.dp))
        Text(rewardLabel, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
    }
}
