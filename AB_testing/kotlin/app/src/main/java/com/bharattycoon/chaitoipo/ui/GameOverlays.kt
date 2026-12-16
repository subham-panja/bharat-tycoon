package com.bharattycoon.chaitoipo.ui

import android.graphics.BitmapFactory
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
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
private val Marigold = Color(0xFFFFB703)
private val Emerald = Color(0xFF138808)
private val DarkWood = Color(0xE61F140E)
private val CreamText = Color(0xFFFFF8EE)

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
                GameplayHudOverlay(engine, s)
                FloatingJoystickPad(
                    onMove = { dx, dy ->
                        engine.joyX = dx
                        engine.joyY = dy
                    },
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(start = 24.dp, bottom = 92.dp)
                )
            }
            GameScreen.PAUSED -> {
                GameplayHudOverlay(engine, s)
                PauseMenuOverlay(engine, s)
            }
        }

        if (s.modal != ActiveModal.NONE && s.screen == GameScreen.PLAYING) {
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
                    listOf(Color(0x661A0E08), Color(0x001A0E08), Color(0x001A0E08), Color(0xAA1A0E08))
                )
            )
            .padding(horizontal = 24.dp, vertical = 28.dp)
    ) {
        Column(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .padding(top = 18.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Column(
                modifier = Modifier
                    .clip(RoundedCornerShape(22.dp))
                    .background(Color(0xE83B1D0F))
                    .border(2.5.dp, Marigold, RoundedCornerShape(22.dp))
                    .padding(horizontal = 24.dp, vertical = 14.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    AssetIcon("ui/icons/icon_chai_kulhad.png", "Chai Kulhad", 44.dp)
                    Text(
                        text = "BHARAT TYCOON",
                        color = Marigold,
                        fontSize = 26.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = 1.4.sp
                    )
                }
                Spacer(Modifier.height(6.dp))
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Saffron)
                        .padding(horizontal = 16.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = "CHAI TO IPO",
                        color = CreamText,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = 3.sp
                    )
                }
            }
        }

        Column(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .padding(bottom = 26.dp)
                .fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Button(
                onClick = { engine.startPlay() },
                colors = ButtonDefaults.buttonColors(containerColor = Emerald),
                shape = RoundedCornerShape(18.dp),
                modifier = Modifier
                    .fillMaxWidth(0.76f)
                    .height(60.dp)
                    .border(2.dp, Marigold, RoundedCornerShape(18.dp))
            ) {
                Text(
                    text = if (s.customersServed > 0) "CONTINUE ▶" else "PLAY ▶",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White,
                    letterSpacing = 1.5.sp
                )
            }
            Spacer(Modifier.height(12.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                OutlinedButton(
                    onClick = { engine.toggleBgm() },
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.outlinedButtonColors(containerColor = Color(0xAA1F140E))
                ) {
                    Text(if (s.bgmEnabled) "Music: ON" else "Music: OFF", color = CreamText)
                }
                OutlinedButton(
                    onClick = { engine.toggleSfx() },
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.outlinedButtonColors(containerColor = Color(0xAA1F140E))
                ) {
                    Text(if (s.sfxEnabled) "SFX: ON" else "SFX: OFF", color = CreamText)
                }
            }
        }
    }
}

@Composable
private fun GameplayHudOverlay(engine: TycoonEngine, s: GameSnapshot) {
    val zone = BharatCatalog.zones[s.activeZoneId]

    Box(modifier = Modifier.fillMaxSize()) {
    // Top Currency & Controls Bar
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp, vertical = 14.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            // Rupees Counter
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(14.dp))
                    .background(DarkWood)
                    .border(1.5.dp, Marigold, RoundedCornerShape(14.dp))
                    .padding(horizontal = 12.dp, vertical = 7.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                AssetIcon("ui/icons/icon_rupee_coin.png", "Rupees", 28.dp)
                Spacer(Modifier.width(8.dp))
                Column {
                    Text(formatINR(s.rupees), color = CreamText, fontSize = 17.sp, fontWeight = FontWeight.ExtraBold)
                    Text("${formatINR(s.incomePerSec)}/s", color = Color(0xFF9DF59C), fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                }
            }

            // Zone Badge
            Column(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .background(DarkWood)
                    .padding(horizontal = 10.dp, vertical = 6.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(zone.name, color = Marigold, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                Text("${zone.city} • Tray ${s.carriedItems}/${s.carryCapacity}", color = CreamText, fontSize = 11.sp)
            }

            // Pause Button
            Button(
                onClick = { engine.setPaused(true) },
                colors = ButtonDefaults.buttonColors(containerColor = DarkWood),
                shape = RoundedCornerShape(12.dp),
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
            ) {
                Text("II", color = Marigold, fontWeight = FontWeight.Black, fontSize = 16.sp)
            }
        }

        // Risk event alert banner
        if (s.riskEvent != RiskEventType.NONE) {
            Spacer(Modifier.height(8.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(Saffron)
                    .clickable {
                        if (s.riskEvent == RiskEventType.INVESTOR_VAN) engine.triggerDealModal()
                    }
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                val icon = when (s.riskEvent) {
                    RiskEventType.VIP_RUSH -> "ui/icons/icon_vip_crown.png"
                    RiskEventType.INVESTOR_VAN -> "ui/icons/icon_investor_van.png"
                    else -> "ui/icons/icon_2x_boost.png"
                }
                val label = when (s.riskEvent) {
                    RiskEventType.VIP_RUSH -> "VIP RUSH — Serve Politician for 5x!"
                    RiskEventType.INVESTOR_VAN -> "INVESTOR VAN — Tap to Pitch Deal!"
                    else -> "DIWALI SURGE — 2x Footfall Active!"
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    AssetIcon(icon, label, 24.dp)
                    Spacer(Modifier.width(8.dp))
                    Text(label, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
                Text("${s.riskEventTimer.toInt()}s", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
            }
        }

        // Pad Guide strip (next cheapest locked pad)
        val nextPad = s.pads.firstOrNull { !it.unlocked }
        if (nextPad != null) {
            Spacer(Modifier.height(6.dp))
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(10.dp))
                    .background(Color(0xB31F140E))
                    .padding(horizontal = 10.dp, vertical = 5.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                AssetIcon("ui/icons/icon_staff_badge.png", "Next Pad", 18.dp)
                Spacer(Modifier.width(6.dp))
                Text(
                    "Walk onto pad: ${nextPad.label} (${formatINR(nextPad.remaining)} left)",
                    color = Color(0xFFFFE5B4),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Medium
                )
            }
        }

        // Toasts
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

    // Right-Side Boost & Deal Rail
    Column(
        modifier = Modifier
            .align(Alignment.CenterEnd)
            .padding(end = 10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        HudActionChip("ui/icons/icon_2x_boost.png", if (s.boost2xTimer > 0f) "${s.boost2xTimer.toInt()}s" else "2x") {
            engine.activate2xBoost()
        }
        HudActionChip("ui/icons/icon_speed_boost.png", if (s.speedBoostTimer > 0f) "${s.speedBoostTimer.toInt()}s" else "Sprint") {
            engine.activateSpeedBoost()
        }
        HudActionChip("ui/icons/icon_investor_van.png", "Deal") {
            engine.triggerDealModal()
        }
    }

    // Bottom Navigation Dock
    Row(
        modifier = Modifier
            .align(Alignment.BottomCenter)
            .fillMaxWidth()
            .background(DarkWood)
            .padding(horizontal = 8.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.SpaceEvenly
    ) {
        DockButton("ui/icons/icon_zones_map.png", "Zones") { engine.openModal(ActiveModal.ZONES) }
        DockButton("ui/icons/icon_garage_auto.png", "Garage") { engine.openModal(ActiveModal.GARAGE) }
        DockButton("ui/icons/icon_calendar_7day.png", "7-Day") { engine.openModal(ActiveModal.LOGIN_REWARDS) }
        DockButton("ui/icons/icon_ipo_bell.png", "IPO") { engine.openModal(ActiveModal.IPO) }
    }
    }
}

@Composable
private fun HudActionChip(icon: String, label: String, onClick: () -> Unit) {
    Column(
        modifier = Modifier
            .clip(RoundedCornerShape(14.dp))
            .background(DarkWood)
            .border(1.dp, Marigold, RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 8.dp, vertical = 6.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        AssetIcon(icon, label, 28.dp)
        Text(label, color = CreamText, fontSize = 10.sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun DockButton(icon: String, label: String, onClick: () -> Unit) {
    Column(
        modifier = Modifier
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        AssetIcon(icon, label, 30.dp)
        Spacer(Modifier.height(2.dp))
        Text(label, color = CreamText, fontSize = 11.sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun FloatingJoystickPad(
    onMove: (Float, Float) -> Unit,
    modifier: Modifier = Modifier
) {
    var knobOffset by remember { mutableStateOf(Offset.Zero) }
    val maxRadiusPx = 92f

    Box(
        modifier = modifier
            .size(128.dp)
            .pointerInput(Unit) {
                detectDragGestures(
                    onDragEnd = {
                        knobOffset = Offset.Zero
                        onMove(0f, 0f)
                    },
                    onDragCancel = {
                        knobOffset = Offset.Zero
                        onMove(0f, 0f)
                    },
                    onDrag = { change, dragAmount ->
                        change.consume()
                        val raw = knobOffset + dragAmount
                        val dist = hypot(raw.x, raw.y)
                        val clamped = if (dist > maxRadiusPx) {
                            Offset(raw.x / dist * maxRadiusPx, raw.y / dist * maxRadiusPx)
                        } else raw
                        knobOffset = clamped
                        onMove(clamped.x / maxRadiusPx, clamped.y / maxRadiusPx)
                    }
                )
            }
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val center = Offset(size.width / 2f, size.height / 2f)
            drawCircle(color = Color(0x551F140E), radius = size.minDimension / 2f, center = center)
            drawCircle(color = Marigold.copy(alpha = 0.65f), radius = size.minDimension / 2f, center = center, style = androidx.compose.ui.graphics.drawscope.Stroke(width = 4f))
            drawCircle(color = Saffron, radius = 28.dp.toPx(), center = center + knobOffset)
        }
    }
}

@Composable
private fun PauseMenuOverlay(engine: TycoonEngine, s: GameSnapshot) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xBB120B07)),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth(0.82f)
                .clip(RoundedCornerShape(20.dp))
                .background(Color(0xFF281910))
                .border(2.dp, Marigold, RoundedCornerShape(20.dp))
                .padding(22.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("PAUSED", color = Marigold, fontSize = 24.sp, fontWeight = FontWeight.ExtraBold)
            Text("Customers Served: ${s.customersServed} • Equity: ${s.founderEquity}", color = CreamText, fontSize = 13.sp)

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
            .background(Color(0xBB120B07))
            .padding(18.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight(0.76f)
                .clip(RoundedCornerShape(20.dp))
                .background(Color(0xFF281910))
                .border(2.dp, Marigold, RoundedCornerShape(20.dp))
                .padding(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                val title = when (s.modal) {
                    ActiveModal.ZONES -> "Indian Business Zones"
                    ActiveModal.GARAGE -> "Status Garage"
                    ActiveModal.LOGIN_REWARDS -> "7-Day Hustle Streak"
                    ActiveModal.DEAL -> "Shark Investor Pitch"
                    ActiveModal.IPO -> "Dalal Street IPO Bell"
                    else -> ""
                }
                Text(title, color = Marigold, fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
                TextButton(onClick = { engine.closeModal() }) {
                    Text("CLOSE", color = CreamText, fontWeight = FontWeight.Bold)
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
                                    .background(Color(0xFF3A2418))
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("${z.name} (${z.city})", color = CreamText, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                    Text("${z.productName} • Base ${formatINR(z.baseOrderValue)}", color = Color(0xFFD7BE9E), fontSize = 12.sp)
                                }
                                Button(
                                    onClick = { engine.selectOrUnlockZone(z.id) },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = when {
                                            active -> Emerald
                                            owned -> Saffron
                                            else -> Color(0xFF6B4C3B)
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
                                    .background(Color(0xFF3A2418))
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(v.name, color = CreamText, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                    Text("+${(v.multiplierBonus * 100).toInt()}% Revenue • +${v.speedBonus} Speed", color = Color(0xFFD7BE9E), fontSize = 12.sp)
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
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(BharatCatalog.loginRewards.indices.toList()) { idx ->
                            val (day, amount) = BharatCatalog.loginRewards[idx]
                            val claimed = idx < s.loginDayClaimed
                            val claimable = idx == s.loginDayClaimed
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(Color(0xFF3A2418))
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("$day — ${formatINR(amount)} + 5 Gems", color = CreamText, fontWeight = FontWeight.Bold)
                                Button(
                                    onClick = { engine.claimNextLoginReward() },
                                    enabled = claimable,
                                    colors = ButtonDefaults.buttonColors(containerColor = Emerald)
                                ) {
                                    Text(if (claimed) "CLAIMED" else if (claimable) "CLAIM" else "LOCKED")
                                }
                            }
                        }
                    }
                }

                ActiveModal.DEAL -> {
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        AssetIcon("ui/icons/icon_investor_van.png", "Investor Pitch", 64.dp)
                        Spacer(Modifier.height(12.dp))
                        Text(
                            "Stop the needle in the green zone to win ${formatINR(s.dealStake * 2.5)}!",
                            color = CreamText,
                            textAlign = TextAlign.Center
                        )
                        Spacer(Modifier.height(20.dp))
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(34.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0xFF4B2E1E))
                        ) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.Center)
                                    .fillMaxWidth(0.28f)
                                    .fillMaxHeight()
                                    .background(Emerald)
                            )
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
                                        .background(Marigold)
                                )
                            }
                        }
                        Spacer(Modifier.height(22.dp))
                        Button(
                            onClick = { engine.lockDealNegotiation() },
                            colors = ButtonDefaults.buttonColors(containerColor = Saffron),
                            modifier = Modifier.fillMaxWidth(0.75f).height(52.dp)
                        ) {
                            Text("SEAL THE DEAL!", fontSize = 17.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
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
                        AssetIcon("ui/icons/icon_ipo_bell.png", "IPO Bell", 72.dp)
                        Spacer(Modifier.height(12.dp))
                        Text("Lifetime Revenue: ${formatINR(s.lifetimeRevenue)}", color = CreamText, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                        Text("Current Equity: ${s.founderEquity} (+${s.founderEquity * 25}% Profit)", color = Marigold, fontSize = 14.sp)
                        Spacer(Modifier.height(10.dp))
                        Text("Pending Founder Equity: +$pending", color = Color(0xFF9DF59C), fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
                        Spacer(Modifier.height(20.dp))
                        Button(
                            onClick = { engine.launchIpoPrestige() },
                            colors = ButtonDefaults.buttonColors(containerColor = Saffron),
                            modifier = Modifier.fillMaxWidth(0.8f).height(54.dp)
                        ) {
                            Text("RING THE IPO BELL", fontWeight = FontWeight.ExtraBold, color = Color.White)
                        }
                    }
                }

                ActiveModal.NONE -> {}
            }
        }
    }
}
