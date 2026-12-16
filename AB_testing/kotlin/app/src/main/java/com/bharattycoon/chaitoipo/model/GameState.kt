package com.bharattycoon.chaitoipo.model

import kotlin.math.abs
import kotlin.math.floor

enum class GameScreen {
    HOME,
    PLAYING,
    PAUSED
}

enum class ActiveModal {
    NONE,
    ZONES,
    GARAGE,
    LOGIN_REWARDS,
    DEAL,
    IPO
}

enum class RiskEventType {
    NONE,
    VIP_RUSH,
    FESTIVAL_SURGE,
    INVESTOR_VAN
}

enum class PadCategory {
    EQUIPMENT,
    SEATING,
    STAFF_CHAI_MASTER,
    STAFF_CASHIER,
    STAFF_DELIVERY,
    STAFF_MANAGER
}

data class ZoneSpec(
    val id: Int,
    val name: String,
    val city: String,
    val productName: String,
    val unlockCost: Double,
    val baseOrderValue: Double,
    val bgmAsset: String,
    val groundColorHex: Long,
    val accentColorHex: Long,
    val heroModel: String,
    val brewModel: String,
    val counterModel: String,
    val decorModelA: String,
    val decorModelB: String
)

data class VehicleSpec(
    val id: Int,
    val name: String,
    val cost: Double,
    val speedBonus: Float,
    val multiplierBonus: Double,
    val modelAsset: String,
    val sfxAsset: String
)

data class FloorPadState(
    val id: String,
    val label: String,
    val category: PadCategory,
    val cost: Double,
    val paid: Double = 0.0,
    val unlocked: Boolean = false,
    val x: Float,
    val z: Float,
    val modelAsset: String
) {
    val remaining: Double get() = (cost - paid).coerceAtLeast(0.0)
    val progress: Float get() = if (cost <= 0.0) 1f else (paid / cost).toFloat().coerceIn(0f, 1f)
}

data class CustomerAgent(
    val id: Int,
    val slotIndex: Int,
    val isVip: Boolean,
    val x: Float,
    val z: Float,
    val targetX: Float,
    val targetZ: Float,
    val waypoints: List<Pair<Float, Float>> = emptyList(),
    val yawDeg: Float = 180f,
    val isWalking: Boolean = true,
    val walkPhase: Float = 0f,
    val patience: Float,
    val maxPatience: Float,
    val served: Boolean = false,
    val leaving: Boolean = false
)

data class CashStackNode(
    val id: Int,
    val x: Float,
    val z: Float,
    val amount: Double
)

data class FloatingToast(
    val id: Int,
    val text: String,
    val isPositive: Boolean = true,
    val ttl: Float = 1.6f
)

data class GameSnapshot(
    val screen: GameScreen = GameScreen.HOME,
    val modal: ActiveModal = ActiveModal.NONE,
    val rupees: Double = 500.0,
    val lifetimeRevenue: Double = 500.0,
    val gems: Int = 25,
    val founderEquity: Int = 0,
    val ipoCount: Int = 0,
    val activeZoneId: Int = 0,
    val unlockedZoneIds: Set<Int> = setOf(0),
    val ownedVehicleIds: Set<Int> = setOf(0),
    val equippedVehicleId: Int = 0,
    val playerX: Float = -0.2f,
    val playerZ: Float = 1.6f,
    val playerYawDeg: Float = 180f,
    val playerMoving: Boolean = false,
    val carriedItems: Int = 0,
    val carryCapacity: Int = 4,
    val brewProgress: Float = 0f,
    val customersServed: Int = 0,
    val incomePerSec: Double = 0.0,
    val boost2xTimer: Float = 0f,
    val speedBoostTimer: Float = 0f,
    val riskEvent: RiskEventType = RiskEventType.NONE,
    val riskEventTimer: Float = 0f,
    val bgmEnabled: Boolean = true,
    val sfxEnabled: Boolean = true,
    val loginDayClaimed: Int = 0,
    val dealCursor: Float = 0.5f,
    val dealDirection: Float = 1f,
    val dealStake: Double = 500.0,
    val pads: List<FloorPadState> = emptyList(),
    val customers: List<CustomerAgent> = emptyList(),
    val cashStacks: List<CashStackNode> = emptyList(),
    val toasts: List<FloatingToast> = emptyList()
)

object BharatCatalog {
    val zones: List<ZoneSpec> = listOf(
        ZoneSpec(
            id = 0,
            name = "Chai Tapri",
            city = "Mumbai",
            productName = "Masala Chai",
            unlockCost = 0.0,
            baseOrderValue = 65.0,
            bgmAsset = "audio/bgm/bgm_stage1_tapri.ogg",
            groundColorHex = 0xFFE3C499,
            accentColorHex = 0xFFFF6B00,
            heroModel = "models/zones/tapri/bamboo_canopy.glb",
            brewModel = "models/zones/tapri/brass_samovar_kettle.glb",
            counterModel = "models/zones/tapri/clay_kulhad_stack.glb",
            decorModelA = "models/zones/tapri/plastic_stool.glb",
            decorModelB = "models/zones/tapri/snack_jar.glb"
        ),
        ZoneSpec(
            id = 1,
            name = "Kirana Supermart",
            city = "Jaipur",
            productName = "Ration Basket",
            unlockCost = 4500.0,
            baseOrderValue = 220.0,
            bgmAsset = "audio/bgm/bgm_stage2_kirana.ogg",
            groundColorHex = 0xFFEAD2AE,
            accentColorHex = 0xFF138808,
            heroModel = "models/zones/kirana/kirana_counter.glb",
            brewModel = "models/zones/kirana/spice_shelf.glb",
            counterModel = "models/zones/kirana/brass_scale.glb",
            decorModelA = "models/zones/kirana/rice_dal_sacks.glb",
            decorModelB = "models/zones/kirana/delivery_scooter.glb"
        ),
        ZoneSpec(
            id = 2,
            name = "Surat Textile Hub",
            city = "Surat",
            productName = "Silk Saree Bale",
            unlockCost = 28000.0,
            baseOrderValue = 950.0,
            bgmAsset = "audio/bgm/bgm_stage3_surat.ogg",
            groundColorHex = 0xFFE8D5BA,
            accentColorHex = 0xFFD4380D,
            heroModel = "models/zones/surat/textile_arch.glb",
            brewModel = "models/zones/surat/jacquard_loom.glb",
            counterModel = "models/zones/surat/silk_rolls.glb",
            decorModelA = "models/zones/surat/shipping_crate.glb",
            decorModelB = "models/zones/surat/silk_rolls.glb"
        ),
        ZoneSpec(
            id = 3,
            name = "Bengaluru Tech Park",
            city = "Bengaluru",
            productName = "Cloud SaaS Pod",
            unlockCost = 140000.0,
            baseOrderValue = 4200.0,
            bgmAsset = "audio/bgm/bgm_stage4_bengaluru.ogg",
            groundColorHex = 0xFFDCE4EC,
            accentColorHex = 0xFF0052CC,
            heroModel = "models/zones/bengaluru/tech_tower_facade.glb",
            brewModel = "models/zones/bengaluru/server_rack.glb",
            counterModel = "models/zones/bengaluru/coffee_kiosk.glb",
            decorModelA = "models/zones/bengaluru/helipad_ring.glb",
            decorModelB = "models/zones/bengaluru/server_rack.glb"
        ),
        ZoneSpec(
            id = 4,
            name = "Dalal Street IPO",
            city = "Mumbai",
            productName = "Blue-Chip Share",
            unlockCost = 650000.0,
            baseOrderValue = 18000.0,
            bgmAsset = "audio/bgm/bgm_festival_surge.ogg",
            groundColorHex = 0xFFEDE1C8,
            accentColorHex = 0xFFD99B00,
            heroModel = "models/zones/ipo/ipo_rotunda.glb",
            brewModel = "models/zones/ipo/ipo_bell.glb",
            counterModel = "models/zones/ipo/led_ticker.glb",
            decorModelA = "models/zones/ipo/bull_statue.glb",
            decorModelB = "models/zones/ipo/led_ticker.glb"
        )
    )

    val vehicles: List<VehicleSpec> = listOf(
        VehicleSpec(0, "Atlas Cycle", 0.0, 0.0f, 0.0, "models/vehicles/garage_01_cycle.glb", "audio/sfx/sfx_veh_cycle_bell.ogg"),
        VehicleSpec(1, "Bajaj Auto-Rickshaw", 2500.0, 0.7f, 0.15, "models/vehicles/garage_02_auto_rickshaw.glb", "audio/sfx/sfx_veh_auto_horn.ogg"),
        VehicleSpec(2, "Royal Bullet 350", 18000.0, 1.3f, 0.35, "models/vehicles/garage_03_bullet_bike.glb", "audio/sfx/sfx_veh_bullet_rev.ogg"),
        VehicleSpec(3, "Executive SUV", 120000.0, 1.9f, 0.75, "models/vehicles/garage_04_executive_suv.glb", "audio/sfx/sfx_veh_suv_lock.ogg"),
        VehicleSpec(4, "Corporate Chopper", 750000.0, 2.6f, 1.50, "models/vehicles/garage_05_helicopter.glb", "audio/sfx/sfx_veh_heli_blades.ogg")
    )

    val loginRewards: List<Pair<String, Double>> = listOf(
        "Day 1" to 500.0,
        "Day 2" to 1200.0,
        "Day 3" to 3000.0,
        "Day 4" to 6500.0,
        "Day 5" to 15000.0,
        "Day 6" to 40000.0,
        "Day 7" to 100000.0
    )

    fun createPadsForZone(zoneId: Int): List<FloorPadState> {
        val scale = when (zoneId) {
            0 -> 1.0
            1 -> 7.0
            2 -> 38.0
            3 -> 180.0
            else -> 800.0
        }
        val zone = zones[zoneId.coerceIn(0, zones.lastIndex)]
        return listOf(
            FloorPadState(
                id = "z${zoneId}_seating",
                label = "Stools & Decor",
                category = PadCategory.SEATING,
                cost = floor(220.0 * scale),
                x = -4.2f,
                z = 2.6f,
                modelAsset = zone.decorModelA
            ),
            FloorPadState(
                id = "z${zoneId}_equipment",
                label = "Upgrade Kettle",
                category = PadCategory.EQUIPMENT,
                cost = floor(380.0 * scale),
                x = -4.2f,
                z = -1.8f,
                modelAsset = zone.decorModelB
            ),
            FloorPadState(
                id = "z${zoneId}_chai_master",
                label = "Hire Chai Master",
                category = PadCategory.STAFF_CHAI_MASTER,
                cost = floor(650.0 * scale),
                x = 4.2f,
                z = -2.2f,
                modelAsset = "models/characters/staff_chai_master.glb"
            ),
            FloorPadState(
                id = "z${zoneId}_cashier",
                label = "Hire Cashier",
                category = PadCategory.STAFF_CASHIER,
                cost = floor(1100.0 * scale),
                x = 4.2f,
                z = 0.6f,
                modelAsset = "models/characters/staff_cashier.glb"
            ),
            FloorPadState(
                id = "z${zoneId}_delivery",
                label = "Hire Delivery Rider",
                category = PadCategory.STAFF_DELIVERY,
                cost = floor(1850.0 * scale),
                x = 4.2f,
                z = 3.2f,
                modelAsset = "models/characters/staff_delivery_rider.glb"
            ),
            FloorPadState(
                id = "z${zoneId}_manager",
                label = "Hire Manager",
                category = PadCategory.STAFF_MANAGER,
                cost = floor(3200.0 * scale),
                x = 0.0f,
                z = -4.6f,
                modelAsset = "models/characters/staff_manager.glb"
            )
        )
    }
}

fun formatINR(amount: Double): String {
    val sign = if (amount < 0) "-" else ""
    val value = abs(amount)
    return when {
        value >= 1_00_00_000.0 -> "${sign}₹${"%.2f".format(value / 1_00_00_000.0)}Cr"
        value >= 1_00_000.0 -> "${sign}₹${"%.2f".format(value / 1_00_000.0)}L"
        value >= 1_000.0 -> "${sign}₹${"%.1f".format(value / 1_000.0)}K"
        else -> "${sign}₹${floor(value).toLong()}"
    }
}
