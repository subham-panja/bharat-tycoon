package com.bharattycoon.chaitoipo.game

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.bharattycoon.chaitoipo.audio.SoundController
import com.bharattycoon.chaitoipo.model.*
import kotlin.math.*

class TycoonEngine(
    context: Context,
    private val sound: SoundController
) {
    private val prefs = context.getSharedPreferences("bharat_tycoon_kotlin_save", Context.MODE_PRIVATE)

    var state by mutableStateOf(loadInitialState())
        private set

    // Joystick vector normalized [-1, 1]
    @Volatile
    var joyX: Float = 0f
    @Volatile
    var joyY: Float = 0f

    private val padsByZone = mutableMapOf<Int, List<FloorPadState>>()
    private var nextCustomerId = 1
    private var nextCashId = 1
    private var nextToastId = 1

    private var customerSpawnAccum = 0f
    private var autoServeAccum = 0f
    private var passiveAccum = 0f
    private var riskCooldown = 38f
    private var drainTickAccum = 0f
    private var saveAccum = 0f

    // Layout landmarks in 3D world meters
    val brewX = -2.1f
    val brewZ = -1.1f
    val counterX = 0.0f
    val counterZ = -0.8f
    val garageX = -5.4f
    val garageZ = 4.1f
    val worldHalfExtent = 7.4f
    private val playerRadius = 0.46f

    private val queueSlots = listOf(
        Pair(0.0f, 1.4f),
        Pair(0.0f, 2.8f),
        Pair(0.0f, 4.2f),
        Pair(0.0f, 5.6f)
    )

    init {
        for (z in BharatCatalog.zones) {
            val savedPads = BharatCatalog.createPadsForZone(z.id).map { pad ->
                val unlocked = prefs.getBoolean("pad_${pad.id}", false)
                val paidSaved = prefs.getFloat("pad_${pad.id}_paid", 0f).toDouble()
                pad.copy(unlocked = unlocked, paid = if (unlocked) pad.cost else paidSaved.coerceIn(0.0, pad.cost))
            }
            padsByZone[z.id] = savedPads
        }
        state = state.copy(pads = padsByZone[state.activeZoneId] ?: emptyList())
        spawnCustomer(forceVip = false, instantSlot = true)
        spawnCustomer(forceVip = false, instantSlot = true)
        recomputeIncomePerSec()
    }

    private fun loadInitialState(): GameSnapshot {
        val rupees = prefs.getFloat("rupees", 500f).toDouble()
        val lifetime = prefs.getFloat("lifetime", 500f).toDouble()
        val gems = prefs.getInt("gems", 25)
        val equity = prefs.getInt("equity", 0)
        val ipoCount = prefs.getInt("ipo_count", 0)
        val activeZone = prefs.getInt("active_zone", 0).coerceIn(0, BharatCatalog.zones.lastIndex)
        val unlockedZones = (prefs.getString("unlocked_zones", "0") ?: "0")
            .split(",")
            .mapNotNull { it.toIntOrNull() }
            .toSet()
            .ifEmpty { setOf(0) }
        val ownedVehicles = (prefs.getString("owned_vehicles", "0") ?: "0")
            .split(",")
            .mapNotNull { it.toIntOrNull() }
            .toSet()
            .ifEmpty { setOf(0) }
        val equippedVehicle = prefs.getInt("equipped_vehicle", 0)
        val loginDay = prefs.getInt("login_day", 0)

        return GameSnapshot(
            screen = GameScreen.HOME,
            rupees = rupees,
            lifetimeRevenue = lifetime,
            gems = gems,
            founderEquity = equity,
            ipoCount = ipoCount,
            activeZoneId = activeZone,
            unlockedZoneIds = unlockedZones,
            ownedVehicleIds = ownedVehicles,
            equippedVehicleId = equippedVehicle,
            loginDayClaimed = loginDay
        )
    }

    fun persistSave() {
        val s = state
        prefs.edit().apply {
            putFloat("rupees", s.rupees.toFloat())
            putFloat("lifetime", s.lifetimeRevenue.toFloat())
            putInt("gems", s.gems)
            putInt("equity", s.founderEquity)
            putInt("ipo_count", s.ipoCount)
            putInt("active_zone", s.activeZoneId)
            putString("unlocked_zones", s.unlockedZoneIds.joinToString(","))
            putString("owned_vehicles", s.ownedVehicleIds.joinToString(","))
            putInt("equipped_vehicle", s.equippedVehicleId)
            putInt("login_day", s.loginDayClaimed)
            padsByZone.values.flatten().forEach { pad ->
                putBoolean("pad_${pad.id}", pad.unlocked)
                putFloat("pad_${pad.id}_paid", pad.paid.toFloat())
            }
            apply()
        }
    }

    fun startPlay() {
        sound.playSfx("audio/sfx/sfx_ui_tap.ogg")
        val zone = BharatCatalog.zones[state.activeZoneId]
        sound.playBgm(zone.bgmAsset)
        state = state.copy(screen = GameScreen.PLAYING, modal = ActiveModal.NONE)
        if (state.customers.isEmpty()) {
            spawnCustomer(forceVip = false, instantSlot = true)
            spawnCustomer(forceVip = false, instantSlot = true)
        }
    }

    fun setPaused(paused: Boolean) {
        sound.playSfx("audio/sfx/sfx_ui_tap.ogg")
        joyX = 0f
        joyY = 0f
        state = state.copy(
            screen = if (paused) GameScreen.PAUSED else GameScreen.PLAYING,
            modal = ActiveModal.NONE
        )
        if (paused) persistSave()
    }

    fun returnHome() {
        sound.playSfx("audio/sfx/sfx_ui_tap.ogg")
        joyX = 0f
        joyY = 0f
        persistSave()
        state = state.copy(screen = GameScreen.HOME, modal = ActiveModal.NONE)
    }

    fun openModal(modal: ActiveModal) {
        sound.playSfx("audio/sfx/sfx_ui_tap.ogg")
        joyX = 0f
        joyY = 0f
        val baseOffer = max(1500.0, BharatCatalog.zones[state.activeZoneId].baseOrderValue * 35.0)
        state = state.copy(modal = modal, dealStake = baseOffer, dealCursor = 0.5f, dealDirection = 1f)
    }

    fun closeModal() {
        sound.playSfx("audio/sfx/sfx_ui_tap.ogg")
        state = state.copy(modal = ActiveModal.NONE)
    }

    fun toggleBgm() {
        val next = !state.bgmEnabled
        sound.bgmEnabled = next
        state = state.copy(bgmEnabled = next)
    }

    fun toggleSfx() {
        val next = !state.sfxEnabled
        sound.sfxEnabled = next
        state = state.copy(sfxEnabled = next)
    }

    fun activate2xBoost() {
        sound.playSfx("audio/sfx/sfx_festival_diwali.ogg")
        state = state.copy(boost2xTimer = 45f)
        addToast("2x Revenue Boost Active (45s)!")
    }

    fun activateSpeedBoost() {
        sound.playSfx("audio/sfx/sfx_veh_bullet_rev.ogg")
        state = state.copy(speedBoostTimer = 35f)
        addToast("Hustle Sprint Active (35s)!")
    }

    fun triggerDealModal() {
        openModal(ActiveModal.DEAL)
    }

    fun lockDealNegotiation() {
        val cursor = state.dealCursor
        val dist = abs(cursor - 0.5f)
        val stake = state.dealStake
        if (dist <= 0.12f) {
            val payout = stake * 3.0
            sound.playSfx("audio/sfx/sfx_deal_success.ogg")
            state = state.copy(
                rupees = state.rupees + payout,
                lifetimeRevenue = state.lifetimeRevenue + payout,
                modal = ActiveModal.NONE
            )
            addToast("Shark Deal Won! +${formatINR(payout)}")
        } else {
            val consolation = stake * 0.5
            sound.playSfx("audio/sfx/sfx_deal_miss.ogg")
            state = state.copy(
                rupees = state.rupees + consolation,
                lifetimeRevenue = state.lifetimeRevenue + consolation,
                modal = ActiveModal.NONE
            )
            addToast("Partial Deal! +${formatINR(consolation)}", positive = false)
        }
        persistSave()
    }

    fun claimNextLoginReward() {
        val nextIndex = state.loginDayClaimed
        if (nextIndex >= BharatCatalog.loginRewards.size) return
        val reward = BharatCatalog.loginRewards[nextIndex].second
        val gemBonus = when (nextIndex) {
            1 -> 30
            2 -> 15
            4 -> 75
            5 -> 20
            6 -> 100
            else -> 0
        }
        sound.playSfx("audio/sfx/sfx_cash_stack_big.ogg")
        state = state.copy(
            rupees = state.rupees + reward,
            lifetimeRevenue = state.lifetimeRevenue + reward,
            gems = state.gems + gemBonus,
            loginDayClaimed = nextIndex + 1
        )
        addToast("Day ${nextIndex + 1} Reward Claimed!")
        persistSave()
    }

    fun selectOrUnlockZone(zoneId: Int) {
        val spec = BharatCatalog.zones.getOrNull(zoneId) ?: return
        if (state.unlockedZoneIds.contains(zoneId)) {
            sound.playSfx("audio/sfx/sfx_ui_tap.ogg")
            sound.playBgm(spec.bgmAsset)
            state = state.copy(
                activeZoneId = zoneId,
                pads = padsByZone[zoneId] ?: emptyList(),
                customers = emptyList(),
                cashStacks = emptyList(),
                playerX = -0.2f,
                playerZ = 1.8f,
                carriedItems = 0,
                modal = ActiveModal.NONE
            )
            spawnCustomer(false, instantSlot = true)
            spawnCustomer(false, instantSlot = true)
            recomputeIncomePerSec()
            return
        }
        if (state.rupees >= spec.unlockCost) {
            sound.playSfx("audio/sfx/sfx_zone_unlock_fanfare.ogg")
            sound.playBgm(spec.bgmAsset)
            state = state.copy(
                rupees = state.rupees - spec.unlockCost,
                activeZoneId = zoneId,
                unlockedZoneIds = state.unlockedZoneIds + zoneId,
                pads = padsByZone[zoneId] ?: emptyList(),
                customers = emptyList(),
                cashStacks = emptyList(),
                playerX = -0.2f,
                playerZ = 1.8f,
                carriedItems = 0,
                modal = ActiveModal.NONE
            )
            spawnCustomer(false, instantSlot = true)
            spawnCustomer(false, instantSlot = true)
            addToast("Opened ${spec.name} (${spec.city})!")
            recomputeIncomePerSec()
            persistSave()
        } else {
            sound.playSfx("audio/sfx/sfx_ui_error.ogg")
            addToast("Need ${formatINR(spec.unlockCost)} to unlock!", positive = false)
        }
    }

    fun buyOrEquipVehicle(vehicleId: Int) {
        val spec = BharatCatalog.vehicles.getOrNull(vehicleId) ?: return
        if (state.ownedVehicleIds.contains(vehicleId)) {
            sound.playSfx(spec.sfxAsset)
            state = state.copy(equippedVehicleId = vehicleId)
            addToast("Equipped ${spec.name}!")
            recomputeIncomePerSec()
            persistSave()
            return
        }
        if (state.rupees >= spec.cost) {
            sound.playSfx(spec.sfxAsset)
            state = state.copy(
                rupees = state.rupees - spec.cost,
                ownedVehicleIds = state.ownedVehicleIds + vehicleId,
                equippedVehicleId = vehicleId
            )
            addToast("Bought ${spec.name}!")
            recomputeIncomePerSec()
            persistSave()
        } else {
            sound.playSfx("audio/sfx/sfx_ui_error.ogg")
            addToast("Need ${formatINR(spec.cost)} for ${spec.name}", positive = false)
        }
    }

    fun calculatePendingEquity(): Int {
        return BharatCatalog.calculatePendingIpoEquity(state.lifetimeRevenue)
    }

    fun launchIpoPrestige() {
        val gain = calculatePendingEquity()
        if (gain <= 0) {
            sound.playSfx("audio/sfx/sfx_ui_error.ogg")
            addToast("Grow lifetime revenue past ₹50K for IPO!", positive = false)
            return
        }
        sound.playSfx("audio/sfx/sfx_ipo_bell_ring.ogg")
        for (z in BharatCatalog.zones) {
            padsByZone[z.id] = BharatCatalog.createPadsForZone(z.id)
        }
        state = state.copy(
            rupees = 500.0,
            founderEquity = state.founderEquity + gain,
            ipoCount = state.ipoCount + 1,
            activeZoneId = 0,
            unlockedZoneIds = setOf(0),
            pads = padsByZone[0] ?: emptyList(),
            customers = emptyList(),
            cashStacks = emptyList(),
            carriedItems = 0,
            playerX = -0.2f,
            playerZ = 1.8f,
            modal = ActiveModal.NONE
        )
        sound.playBgm(BharatCatalog.zones[0].bgmAsset)
        spawnCustomer(false, instantSlot = true)
        addToast("IPO Bell Rung! +$gain% Founder Equity!")
        recomputeIncomePerSec()
        persistSave()
    }

    fun resetProgress() {
        prefs.edit().clear().apply()
        for (z in BharatCatalog.zones) {
            padsByZone[z.id] = BharatCatalog.createPadsForZone(z.id)
        }
        state = GameSnapshot(
            screen = GameScreen.PLAYING,
            pads = padsByZone[0] ?: emptyList()
        )
        sound.playBgm(BharatCatalog.zones[0].bgmAsset)
        spawnCustomer(false, instantSlot = true)
        recomputeIncomePerSec()
        addToast("Fresh Tapri Started!")
    }

    private fun resolveObstacles(x: Float, z: Float, colliders: List<ColliderBox>): Pair<Float, Float> {
        var px = x.coerceIn(-worldHalfExtent + playerRadius, worldHalfExtent - playerRadius)
        var pz = z.coerceIn(-worldHalfExtent + playerRadius, 6.2f - playerRadius)
        repeat(2) {
            for (box in colliders) {
                val cx = px.coerceIn(box.minX, box.maxX)
                val cz = pz.coerceIn(box.minZ, box.maxZ)
                val dx = px - cx
                val dz = pz - cz
                val distSq = dx * dx + dz * dz
                if (distSq < playerRadius * playerRadius) {
                    if (distSq > 1e-6f) {
                        val dist = sqrt(distSq)
                        val push = playerRadius - dist
                        px += (dx / dist) * push
                        pz += (dz / dist) * push
                    } else {
                        val leftPen = abs(px - box.minX)
                        val rightPen = abs(box.maxX - px)
                        val topPen = abs(pz - box.minZ)
                        val botPen = abs(box.maxZ - pz)
                        when (min(min(leftPen, rightPen), min(topPen, botPen))) {
                            leftPen -> px = box.minX - playerRadius
                            rightPen -> px = box.maxX + playerRadius
                            topPen -> pz = box.minZ - playerRadius
                            else -> pz = box.maxZ + playerRadius
                        }
                    }
                }
            }
            px = px.coerceIn(-worldHalfExtent + playerRadius, worldHalfExtent - playerRadius)
            pz = pz.coerceIn(-worldHalfExtent + playerRadius, 6.2f - playerRadius)
        }
        return Pair(px, pz)
    }

    private fun resolveCustomerOverlap(x: Float, z: Float, customers: List<CustomerAgent>): Pair<Float, Float> {
        var px = x
        var pz = z
        val minDist = playerRadius + 0.35f
        for (c in customers) {
            if (c.leaving || c.isWalking) continue
            val dx = px - c.x
            val dz = pz - c.z
            val dSq = dx * dx + dz * dz
            if (dSq < minDist * minDist) {
                if (dSq > 1e-5f) {
                    val d = sqrt(dSq)
                    px += (dx / d) * (minDist - d)
                    pz += (dz / d) * (minDist - d)
                } else {
                    px += minDist
                }
            }
        }
        return Pair(px, pz)
    }

    fun tick(rawDt: Float) {
        val dt = rawDt.coerceIn(0.001f, 0.08f)

        if (state.modal == ActiveModal.DEAL) {
            var c = state.dealCursor + state.dealDirection * dt * 1.15f
            var d = state.dealDirection
            if (c >= 1f) { c = 1f; d = -1f }
            if (c <= 0f) { c = 0f; d = 1f }
            state = state.copy(dealCursor = c, dealDirection = d)
            return
        }

        if (state.screen != GameScreen.PLAYING || state.modal != ActiveModal.NONE) return

        val zone = BharatCatalog.zones[state.activeZoneId]
        val vehicle = BharatCatalog.vehicles[state.equippedVehicleId]
        val pads = (padsByZone[state.activeZoneId] ?: emptyList()).toMutableList()
        val colliders = BharatCatalog.collidersForZone(state.activeZoneId)

        val hasEquipment = pads.any { it.category == PadCategory.EQUIPMENT && it.unlocked }
        val hasSeating = pads.any { it.category == PadCategory.SEATING && it.unlocked }
        val hasChaiMaster = pads.any { it.category == PadCategory.STAFF_CHAI_MASTER && it.unlocked }
        val hasCashier = pads.any { it.category == PadCategory.STAFF_CASHIER && it.unlocked }
        val hasDelivery = pads.any { it.category == PadCategory.STAFF_DELIVERY && it.unlocked }
        val hasManager = pads.any { it.category == PadCategory.STAFF_MANAGER && it.unlocked }

        val carryCap = if (hasEquipment) 8 else 6
        val moveSpeed = (4.8f + vehicle.speedBonus) * (if (state.speedBoostTimer > 0f) 1.45f else 1f)

        // 1. Move founder with floating joystick + AABB obstacle & customer collision resolution
        var px = state.playerX
        var pz = state.playerZ
        var yaw = state.playerYawDeg
        val mag = hypot(joyX, joyY)
        val isMoving = mag > 0.08f
        if (isMoving) {
            val nx = joyX / max(1f, mag)
            val nz = joyY / max(1f, mag)
            val candX = px + nx * moveSpeed * dt
            val candZ = pz + nz * moveSpeed * dt
            val obsSolved = resolveObstacles(candX, candZ, colliders)
            val npcSolved = resolveCustomerOverlap(obsSolved.first, obsSolved.second, state.customers)
            val finalSolved = resolveObstacles(npcSolved.first, npcSolved.second, colliders)
            px = finalSolved.first
            pz = finalSolved.second
            yaw = Math.toDegrees(atan2(nx.toDouble(), nz.toDouble())).toFloat()
        }

        // 2. Brew station proximity
        var carried = state.carriedItems
        var brewProg = state.brewProgress
        val distBrew = hypot(px - brewX, pz - brewZ)
        if (distBrew < 1.95f && carried < carryCap) {
            val brewRate = if (hasEquipment) 1.6f else 1.1f
            brewProg += dt * brewRate
            if (brewProg >= 1f) {
                brewProg = 0f
                carried = (carried + 1).coerceAtMost(carryCap)
                sound.playSfx("audio/sfx/sfx_chai_pour.ogg", 0.7f)
            }
        } else {
            brewProg = max(0f, brewProg - dt * 1.4f)
        }

        // 3. Timers & Risk Events
        val boost2x = max(0f, state.boost2xTimer - dt)
        val speedBoost = max(0f, state.speedBoostTimer - dt)
        var riskType = state.riskEvent
        var riskTimer = state.riskEventTimer
        if (riskType != RiskEventType.NONE) {
            riskTimer -= dt
            if (riskTimer <= 0f) {
                riskType = RiskEventType.NONE
                riskTimer = 0f
                sound.playBgm(zone.bgmAsset)
            }
        } else {
            riskCooldown -= dt
            if (riskCooldown <= 0f) {
                riskCooldown = 48f
                when ((0..2).random()) {
                    0 -> {
                        riskType = RiskEventType.VIP_RUSH
                        riskTimer = 22f
                        sound.playSfx("audio/sfx/sfx_vip_horn.ogg")
                        spawnCustomer(forceVip = true)
                        addToast("VIP Politician Arrived! 5x Cash!")
                    }
                    1 -> {
                        riskType = RiskEventType.FESTIVAL_SURGE
                        riskTimer = 25f
                        sound.playSfx("audio/sfx/sfx_festival_diwali.ogg")
                        sound.playBgm("audio/bgm/bgm_festival_surge.ogg")
                        addToast("Diwali Festival Surge! 2x Footfall!")
                    }
                    else -> {
                        riskType = RiskEventType.INVESTOR_VAN
                        riskTimer = 18f
                        sound.playSfx("audio/sfx/sfx_investor_van.ogg")
                        addToast("Investor Van Outside! Tap Deal for 3x!")
                    }
                }
            }
        }

        // 4. Customer queue spawn & movement
        val customers = state.customers.toMutableList()
        val cashStacks = state.cashStacks.toMutableList()
        var servedCount = state.customersServed
        var rupees = state.rupees
        var lifetime = state.lifetimeRevenue

        val spawnInterval = if (riskType == RiskEventType.FESTIVAL_SURGE) 1.8f else 3.4f
        customerSpawnAccum += dt
        if (customerSpawnAccum >= spawnInterval && customers.count { !it.leaving } < queueSlots.size) {
            customerSpawnAccum = 0f
            val usedSlots = customers.filter { !it.leaving }.map { it.slotIndex }.toSet()
            val freeSlot = queueSlots.indices.firstOrNull { !usedSlots.contains(it) }
            if (freeSlot != null) {
                val (tx, tz) = queueSlots[freeSlot]
                customers.add(
                    CustomerAgent(
                        id = nextCustomerId++,
                        slotIndex = freeSlot,
                        isVip = false,
                        x = -6.8f,
                        z = 6.0f,
                        targetX = 0.0f,
                        targetZ = 6.0f,
                        waypoints = listOf(Pair(0.0f, 6.0f), Pair(tx, tz)),
                        yawDeg = 90f,
                        isWalking = true,
                        patience = 36f,
                        maxPatience = 36f
                    )
                )
            }
        }

        val orderMultiplier = totalMultiplier(
            vehicle = vehicle,
            hasSeating = hasSeating,
            hasManager = hasManager,
            boost2xActive = boost2x > 0f,
            festivalActive = riskType == RiskEventType.FESTIVAL_SURGE
        )

        val distCounter = hypot(px - counterX, pz - counterZ)
        val updatedCustomers = mutableListOf<CustomerAgent>()
        var servedThisFrame = false
        for (c in customers) {
            val wps = c.waypoints
            val activeTarget = wps.firstOrNull() ?: Pair(c.targetX, c.targetZ)
            val dx = activeTarget.first - c.x
            val dz = activeTarget.second - c.z
            val d = hypot(dx, dz)
            var nx = c.x
            var nz = c.z
            var nextWps = wps
            var nextYaw = c.yawDeg
            var walkingNow = false
            var nextPhase = c.walkPhase
            if (d > 0.14f) {
                val step = min(d, 3.0f * dt)
                nx += (dx / d) * step
                nz += (dz / d) * step
                nextYaw = Math.toDegrees(atan2(dx.toDouble(), dz.toDouble())).toFloat()
                walkingNow = true
                nextPhase += dt * 11.5f
            } else if (wps.size > 1) {
                nextWps = wps.drop(1)
                walkingNow = true
                nextPhase += dt * 11.5f
            } else if (!c.leaving) {
                nextYaw = 180f
                nextPhase += dt * 2.5f
            }

            if (c.leaving) {
                if (nx < 7.8f && nz < 7.6f) {
                    updatedCustomers.add(
                        c.copy(
                            x = nx, z = nz, waypoints = nextWps,
                            yawDeg = nextYaw, isWalking = walkingNow, walkPhase = nextPhase
                        )
                    )
                }
                continue
            }

            val atFront = c.slotIndex == 0 && d < 0.45f && nextWps.size <= 1
            if (atFront && !servedThisFrame && distCounter < 2.2f && carried > 0) {
                carried -= 1
                servedThisFrame = true
                servedCount += 1
                val payout = zone.baseOrderValue * orderMultiplier * (if (c.isVip) 5.0 else 1.0)
                sound.playSfx("audio/sfx/sfx_customer_happy.ogg", 0.85f)
                cashStacks.add(
                    CashStackNode(
                        id = nextCashId++,
                        x = counterX + 1.5f + ((nextCashId % 3) * 0.45f),
                        z = counterZ + ((nextCashId % 2) * 0.45f),
                        amount = payout
                    )
                )
                updatedCustomers.add(
                    c.copy(
                        x = nx, z = nz, served = true, leaving = true,
                        targetX = 7.9f, targetZ = 6.0f,
                        waypoints = listOf(Pair(2.6f, 6.0f), Pair(7.9f, 6.0f)),
                        isWalking = true, walkPhase = nextPhase
                    )
                )
            } else {
                val nextPatience = c.patience - dt
                if (nextPatience <= 0f) {
                    sound.playSfx("audio/sfx/sfx_customer_angry.ogg", 0.65f)
                    updatedCustomers.add(
                        c.copy(
                            x = nx, z = nz, leaving = true,
                            targetX = 7.9f, targetZ = 6.0f,
                            waypoints = listOf(Pair(2.6f, 6.0f), Pair(7.9f, 6.0f)),
                            isWalking = true, walkPhase = nextPhase
                        )
                    )
                } else {
                    updatedCustomers.add(
                        c.copy(
                            x = nx, z = nz, patience = nextPatience,
                            waypoints = nextWps, yawDeg = nextYaw,
                            isWalking = walkingNow, walkPhase = nextPhase
                        )
                    )
                }
            }
        }

        // Shift remaining customers up the queue
        val waiting = updatedCustomers.filter { !it.leaving }.sortedBy { it.slotIndex }
        val finalCustomers = updatedCustomers.map { c ->
            if (c.leaving) c else {
                val newIdx = waiting.indexOfFirst { it.id == c.id }.coerceAtLeast(0)
                val (tx, tz) = queueSlots[newIdx.coerceAtMost(queueSlots.lastIndex)]
                val nextWps = if (c.waypoints.size <= 1) listOf(Pair(tx, tz)) else c.waypoints.dropLast(1) + Pair(tx, tz)
                c.copy(slotIndex = newIdx, targetX = tx, targetZ = tz, waypoints = nextWps)
            }
        }.toMutableList()

        // 5. Hired Chai Master auto-serves front customer
        if (hasChaiMaster) {
            autoServeAccum += dt
            if (autoServeAccum >= 2.2f) {
                val frontIdx = finalCustomers.indexOfFirst { !it.leaving && it.slotIndex == 0 }
                if (frontIdx >= 0) {
                    autoServeAccum = 0f
                    val fc = finalCustomers[frontIdx]
                    servedCount += 1
                    val payout = zone.baseOrderValue * orderMultiplier * (if (fc.isVip) 5.0 else 1.0)
                    sound.playSfx("audio/sfx/sfx_chai_pour.ogg", 0.45f)
                    cashStacks.add(
                        CashStackNode(
                            id = nextCashId++,
                            x = counterX + 1.5f + ((nextCashId % 3) * 0.45f),
                            z = counterZ + ((nextCashId % 2) * 0.45f),
                            amount = payout
                        )
                    )
                    finalCustomers[frontIdx] = fc.copy(
                        served = true,
                        leaving = true,
                        targetX = 7.9f,
                        targetZ = 6.0f,
                        waypoints = listOf(Pair(2.6f, 6.0f), Pair(7.9f, 6.0f)),
                        isWalking = true
                    )
                }
            }
        }

        // 6. Cash stack collection (Founder proximity OR hired Cashier auto-collect)
        val remainingCash = mutableListOf<CashStackNode>()
        var collectedTotal = 0.0
        for (stack in cashStacks) {
            val dCash = hypot(px - stack.x, pz - stack.z)
            if (dCash < 2.1f || hasCashier) {
                collectedTotal += stack.amount
            } else {
                remainingCash.add(stack)
            }
        }
        if (collectedTotal > 0.0) {
            rupees += collectedTotal
            lifetime += collectedTotal
            sound.playSfx(
                if (collectedTotal >= zone.baseOrderValue * 3.0) "audio/sfx/sfx_cash_stack_big.ogg" else "audio/sfx/sfx_cash_pickup.ogg",
                0.8f
            )
        }

        // 7. Passive income summed cleanly across all unlocked empire pads * global multiplier
        val basePassivePerSec = computeBasePassiveIncome()
        val passivePerSec = basePassivePerSec * orderMultiplier
        passiveAccum += dt
        if (passiveAccum >= 0.5f && passivePerSec > 0.0) {
            val earned = passivePerSec * passiveAccum
            passiveAccum = 0f
            rupees += earned
            lifetime += earned
        }

        // 8. Glowing Floor Pad ₹ Drain on Founder Stand (supports partial paid persistence, Next Zone gate, & IPO Bell!)
        var padsChanged = false
        var switchZoneTo: Int? = null
        var openIpoModalNow = false
        for (i in pads.indices) {
            val pad = pads[i]
            if (pad.unlocked) continue
            val dPad = hypot(px - pad.x, pz - pad.z)
            if (dPad < 1.75f && rupees > 0.0) {
                val drainRate = max(pad.cost * 0.9, 180.0)
                val stepPay = min(min(rupees, pad.remaining), drainRate * dt)
                if (stepPay > 0.0) {
                    rupees -= stepPay
                    val newPaid = pad.paid + stepPay
                    drainTickAccum += dt
                    if (drainTickAccum >= 0.14f) {
                        drainTickAccum = 0f
                        sound.playSfx("audio/sfx/sfx_pad_drain_tick.ogg", 0.55f)
                    }
                    if (newPaid >= pad.cost - 0.5) {
                        pads[i] = pad.copy(paid = pad.cost, unlocked = true)
                        padsChanged = true
                        if (pad.category == PadCategory.NEXT_ZONE) {
                            sound.playSfx("audio/sfx/sfx_zone_unlock_fanfare.ogg")
                            switchZoneTo = (state.activeZoneId + 1).coerceAtMost(BharatCatalog.zones.lastIndex)
                        } else if (pad.category == PadCategory.IPO_BELL) {
                            sound.playSfx("audio/sfx/sfx_ipo_bell_ring.ogg")
                            openIpoModalNow = true
                        } else {
                            val isStaff = pad.category.name.startsWith("STAFF_")
                            sound.playSfx(if (isStaff) "audio/sfx/sfx_hire_staff.ogg" else "audio/sfx/sfx_pad_unlock_pop.ogg")
                            addToast("Unlocked: ${pad.label}!")
                        }
                    } else {
                        pads[i] = pad.copy(paid = newPaid)
                        padsChanged = true
                    }
                }
            }
        }
        if (padsChanged) {
            padsByZone[state.activeZoneId] = pads
            persistSave()
        }

        val nextToasts = state.toasts
            .map { it.copy(ttl = it.ttl - dt) }
            .filter { it.ttl > 0f }

        val incomeSec = passivePerSec + (if (hasChaiMaster) (zone.baseOrderValue * orderMultiplier / 2.2) else 0.0)

        state = state.copy(
            rupees = rupees,
            lifetimeRevenue = lifetime,
            playerX = px,
            playerZ = pz,
            playerYawDeg = yaw,
            playerMoving = isMoving,
            carriedItems = carried,
            carryCapacity = carryCap,
            brewProgress = brewProg,
            customersServed = servedCount,
            incomePerSec = incomeSec,
            boost2xTimer = boost2x,
            speedBoostTimer = speedBoost,
            riskEvent = riskType,
            riskEventTimer = riskTimer,
            pads = pads,
            customers = finalCustomers,
            cashStacks = remainingCash,
            toasts = nextToasts
        )

        if (switchZoneTo != null) {
            val nextSpec = BharatCatalog.zones[switchZoneTo]
            state = state.copy(unlockedZoneIds = state.unlockedZoneIds + switchZoneTo)
            selectOrUnlockZone(nextSpec.id)
        } else if (openIpoModalNow) {
            openModal(ActiveModal.IPO)
        }

        saveAccum += dt
        if (saveAccum >= 10f) {
            saveAccum = 0f
            persistSave()
        }
    }

    private fun spawnCustomer(forceVip: Boolean, instantSlot: Boolean = false) {
        val usedSlots = state.customers.filter { !it.leaving }.map { it.slotIndex }.toSet()
        val freeSlot = queueSlots.indices.firstOrNull { !usedSlots.contains(it) } ?: return
        val (tx, tz) = queueSlots[freeSlot]
        val agent = CustomerAgent(
            id = nextCustomerId++,
            slotIndex = freeSlot,
            isVip = forceVip,
            x = if (instantSlot) tx else -6.8f,
            z = if (instantSlot) tz else 6.0f,
            targetX = tx,
            targetZ = tz,
            waypoints = if (instantSlot) listOf(Pair(tx, tz)) else listOf(Pair(0.0f, 6.0f), Pair(tx, tz)),
            yawDeg = if (instantSlot) 180f else 90f,
            isWalking = !instantSlot,
            patience = if (forceVip) 26f else 36f,
            maxPatience = if (forceVip) 26f else 36f
        )
        state = state.copy(customers = state.customers + agent)
    }

    private fun totalMultiplier(
        vehicle: VehicleSpec,
        hasSeating: Boolean,
        hasManager: Boolean,
        boost2xActive: Boolean,
        festivalActive: Boolean
    ): Double {
        val equityMult = 1.0 + state.founderEquity * 0.15
        val seatingMult = if (hasSeating) 1.25 else 1.0
        val managerMult = if (hasManager) 1.35 else 1.0
        val vehMult = 1.0 + BharatCatalog.vehicles.filter { it.id <= state.equippedVehicleId }.sumOf { it.multiplierBonus }
        val boostMult = if (boost2xActive) 2.0 else 1.0
        val festMult = if (festivalActive) 2.0 else 1.0
        return equityMult * seatingMult * managerMult * vehMult * boostMult * festMult
    }

    private fun computeBasePassiveIncome(): Double {
        return padsByZone.values.flatten().filter { it.unlocked }.sumOf { it.passiveBonus }
    }

    private fun recomputeIncomePerSec() {
        val zone = BharatCatalog.zones[state.activeZoneId]
        val vehicle = BharatCatalog.vehicles[state.equippedVehicleId]
        val pads = padsByZone[state.activeZoneId] ?: emptyList()
        val hasSeating = pads.any { it.category == PadCategory.SEATING && it.unlocked }
        val hasChaiMaster = pads.any { it.category == PadCategory.STAFF_CHAI_MASTER && it.unlocked }
        val hasManager = pads.any { it.category == PadCategory.STAFF_MANAGER && it.unlocked }
        val mult = totalMultiplier(vehicle, hasSeating, hasManager, state.boost2xTimer > 0f, state.riskEvent == RiskEventType.FESTIVAL_SURGE)
        val passive = computeBasePassiveIncome() * mult
        val autoChai = if (hasChaiMaster) (zone.baseOrderValue * mult / 2.2) else 0.0
        state = state.copy(incomePerSec = passive + autoChai)
    }

    private fun addToast(message: String, positive: Boolean = true) {
        val list = (state.toasts + FloatingToast(nextToastId++, message, positive)).takeLast(3)
        state = state.copy(toasts = list)
    }
}
