package com.bharattycoon.chaitoipo.model

import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.sqrt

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
    STAFF_MANAGER,
    NEXT_ZONE,
    IPO_BELL
}

data class ColliderBox(
    val id: String,
    val minX: Float,
    val maxX: Float,
    val minZ: Float,
    val maxZ: Float
)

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
    val passiveBonus: Double,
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
    val carryCapacity: Int = 6,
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
    val dealStake: Double = 1500.0,
    val pads: List<FloorPadState> = emptyList(),
    val customers: List<CustomerAgent> = emptyList(),
    val cashStacks: List<CashStackNode> = emptyList(),
    val toasts: List<FloatingToast> = emptyList()
)

object BharatCatalog {
    val zones: List<ZoneSpec> = listOf(
        ZoneSpec(
            id = 0,
            name = "Roadside Chai Tapri",
            city = "Mumbai",
            productName = "Cutting Chai",
            unlockCost = 0.0,
            baseOrderValue = 35.0,
            bgmAsset = "audio/bgm/bgm_stage1_tapri.ogg",
            groundColorHex = 0xFFE3BF94,
            accentColorHex = 0xFFFF7A1A,
            heroModel = "models/zones/tapri/bamboo_canopy.glb",
            brewModel = "models/zones/tapri/brass_samovar_kettle.glb",
            counterModel = "models/zones/tapri/clay_kulhad_stack.glb",
            decorModelA = "models/zones/tapri/plastic_stool.glb",
            decorModelB = "models/zones/tapri/snack_jar.glb"
        ),
        ZoneSpec(
            id = 1,
            name = "Bazaar Kirana Store",
            city = "Jaipur",
            productName = "Masala Pack",
            unlockCost = 5_000.0,
            baseOrderValue = 180.0,
            bgmAsset = "audio/bgm/bgm_stage2_kirana.ogg",
            groundColorHex = 0xFFEAD4AE,
            accentColorHex = 0xFF0E7490,
            heroModel = "models/zones/kirana/kirana_counter.glb",
            brewModel = "models/zones/kirana/spice_shelf.glb",
            counterModel = "models/zones/kirana/brass_scale.glb",
            decorModelA = "models/zones/kirana/rice_dal_sacks.glb",
            decorModelB = "models/zones/kirana/delivery_scooter.glb"
        ),
        ZoneSpec(
            id = 2,
            name = "Surat Textile & Silk Hub",
            city = "Surat",
            productName = "Silk Roll",
            unlockCost = 75_000.0,
            baseOrderValue = 1_450.0,
            bgmAsset = "audio/bgm/bgm_stage3_surat.ogg",
            groundColorHex = 0xFFEDD4B2,
            accentColorHex = 0xFFB81D68,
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
            productName = "Cloud Pitch",
            unlockCost = 1_500_000.0,
            baseOrderValue = 18_000.0,
            bgmAsset = "audio/bgm/bgm_stage4_bengaluru.ogg",
            groundColorHex = 0xFFD0E2E5,
            accentColorHex = 0xFF0284C7,
            heroModel = "models/zones/bengaluru/tech_tower_facade.glb",
            brewModel = "models/zones/bengaluru/server_rack.glb",
            counterModel = "models/zones/bengaluru/coffee_kiosk.glb",
            decorModelA = "models/zones/bengaluru/helipad_ring.glb",
            decorModelB = "models/zones/bengaluru/server_rack.glb"
        ),
        ZoneSpec(
            id = 4,
            name = "Dalal Street IPO Plaza",
            city = "Mumbai",
            productName = "IPO Share",
            unlockCost = 100_000_000.0,
            baseOrderValue = 120_000.0,
            bgmAsset = "audio/bgm/bgm_stage4_bengaluru.ogg",
            groundColorHex = 0xFFE7DFD0,
            accentColorHex = 0xFFEAB308,
            heroModel = "models/zones/ipo/ipo_rotunda.glb",
            brewModel = "models/zones/ipo/ipo_bell.glb",
            counterModel = "models/zones/ipo/led_ticker.glb",
            decorModelA = "models/zones/ipo/bull_statue.glb",
            decorModelB = "models/zones/ipo/led_ticker.glb"
        )
    )

    val vehicles: List<VehicleSpec> = listOf(
        VehicleSpec(0, "Hero Cycle", 1_500.0, 0.3f, 0.05, "models/vehicles/garage_01_cycle.glb", "audio/sfx/sfx_veh_cycle_bell.ogg"),
        VehicleSpec(1, "Auto-Rickshaw", 7_500.0, 0.7f, 0.12, "models/vehicles/garage_02_auto_rickshaw.glb", "audio/sfx/sfx_veh_auto_horn.ogg"),
        VehicleSpec(2, "Royal Bullet Bike", 25_000.0, 1.3f, 0.25, "models/vehicles/garage_03_bullet_bike.glb", "audio/sfx/sfx_veh_bullet_rev.ogg"),
        VehicleSpec(3, "Executive SUV", 100_000.0, 1.9f, 0.50, "models/vehicles/garage_04_executive_suv.glb", "audio/sfx/sfx_veh_suv_lock.ogg"),
        VehicleSpec(4, "Tycoon Helicopter", 500_000.0, 2.6f, 1.25, "models/vehicles/garage_05_helicopter.glb", "audio/sfx/sfx_veh_heli_blades.ogg")
    )

    val loginRewards: List<Pair<String, Double>> = listOf(
        "Day 1" to 5_000.0,
        "Day 2" to 0.0,
        "Day 3" to 12_000.0,
        "Day 4" to 25_000.0,
        "Day 5" to 0.0,
        "Day 6" to 60_000.0,
        "Day 7" to 150_000.0
    )

    fun createPadsForZone(zoneId: Int): List<FloorPadState> {
        return when (zoneId) {
            0 -> listOf(
                FloorPadState("tapri_kettle_2", "Brass Boiler Lv.2", PadCategory.EQUIPMENT, 250.0, x = -4.2f, z = -0.4f, passiveBonus = 18.0, modelAsset = "models/zones/tapri/brass_samovar_kettle.glb"),
                FloorPadState("tapri_seating_stools", "Plastic Stools & Parle-G", PadCategory.SEATING, 450.0, x = -4.2f, z = 2.1f, passiveBonus = 32.0, modelAsset = "models/zones/tapri/plastic_stool.glb"),
                FloorPadState("tapri_staff_master", "Hire Chai Master", PadCategory.STAFF_CHAI_MASTER, 600.0, x = 4.2f, z = -0.4f, passiveBonus = 45.0, modelAsset = "models/characters/staff_chai_master.glb"),
                FloorPadState("tapri_bun_maska", "Bun Maska & Cashier", PadCategory.STAFF_CASHIER, 1_800.0, x = 4.2f, z = 2.0f, passiveBonus = 110.0, modelAsset = "models/characters/staff_cashier.glb"),
                FloorPadState("tapri_delivery_rider", "Delivery Rider", PadCategory.STAFF_DELIVERY, 2_800.0, x = 4.2f, z = 4.3f, passiveBonus = 160.0, modelAsset = "models/characters/staff_delivery_rider.glb"),
                FloorPadState("tapri_zone_gate", "Unlock Kirana Store", PadCategory.NEXT_ZONE, 5_000.0, x = -2.2f, z = 5.2f, passiveBonus = 0.0, modelAsset = "models/props/floor_upgrade_pad.glb")
            )
            1 -> listOf(
                FloorPadState("kirana_spice_aisle", "Masala & Dal Aisle", PadCategory.EQUIPMENT, 6_000.0, x = -4.2f, z = -0.4f, passiveBonus = 180.0, modelAsset = "models/zones/kirana/spice_shelf.glb"),
                FloorPadState("kirana_staff_cashier", "Hire Kirana Cashier", PadCategory.STAFF_CASHIER, 12_000.0, x = 4.2f, z = -0.4f, passiveBonus = 420.0, modelAsset = "models/characters/staff_cashier.glb"),
                FloorPadState("kirana_delivery_scooter", "10-Min Scooter Bay", PadCategory.STAFF_DELIVERY, 24_000.0, x = 4.2f, z = 2.1f, passiveBonus = 950.0, modelAsset = "models/characters/staff_delivery_rider.glb"),
                FloorPadState("kirana_cold_fridge", "Lassi & Cold Cooler", PadCategory.SEATING, 42_000.0, x = -4.2f, z = 2.1f, passiveBonus = 1_600.0, modelAsset = "models/zones/kirana/rice_dal_sacks.glb"),
                FloorPadState("kirana_zone_gate", "Unlock Surat Textile", PadCategory.NEXT_ZONE, 75_000.0, x = -2.2f, z = 5.2f, passiveBonus = 0.0, modelAsset = "models/props/floor_upgrade_pad.glb")
            )
            2 -> listOf(
                FloorPadState("surat_jacquard_loom", "Jacquard Power Loom", PadCategory.EQUIPMENT, 95_000.0, x = -4.2f, z = -0.4f, passiveBonus = 2_800.0, modelAsset = "models/zones/surat/jacquard_loom.glb"),
                FloorPadState("surat_export_dock", "Wholesale Export Dock", PadCategory.STAFF_DELIVERY, 220_000.0, x = 4.2f, z = 2.1f, passiveBonus = 7_200.0, modelAsset = "models/characters/staff_delivery_rider.glb"),
                FloorPadState("surat_floor_manager", "Hire Floor Manager", PadCategory.STAFF_MANAGER, 450_000.0, x = 4.2f, z = -0.4f, passiveBonus = 16_500.0, modelAsset = "models/characters/staff_manager.glb"),
                FloorPadState("surat_bridal_salon", "Royal Banarasi Showroom", PadCategory.SEATING, 900_000.0, x = -4.2f, z = 2.1f, passiveBonus = 34_000.0, modelAsset = "models/zones/surat/silk_rolls.glb"),
                FloorPadState("surat_zone_gate", "Unlock Bengaluru Tech", PadCategory.NEXT_ZONE, 1_500_000.0, x = -2.2f, z = 5.2f, passiveBonus = 0.0, modelAsset = "models/props/floor_upgrade_pad.glb")
            )
            3 -> listOf(
                FloorPadState("blr_server_rack", "Cloud Server Cluster", PadCategory.EQUIPMENT, 1_800_000.0, x = -4.2f, z = -0.4f, passiveBonus = 48_000.0, modelAsset = "models/zones/bengaluru/server_rack.glb"),
                FloorPadState("blr_hire_cto", "Hire Principal CTO", PadCategory.STAFF_MANAGER, 4_500_000.0, x = 4.2f, z = -0.4f, passiveBonus = 135_000.0, modelAsset = "models/characters/staff_manager.glb"),
                FloorPadState("blr_helipad_unlock", "Rooftop Helipad & Prep", PadCategory.STAFF_DELIVERY, 10_000_000.0, x = 4.2f, z = 2.1f, passiveBonus = 350_000.0, modelAsset = "models/characters/staff_delivery_rider.glb"),
                FloorPadState("blr_global_hq", "Global FinTech Wing", PadCategory.STAFF_CASHIER, 40_000_000.0, x = -4.2f, z = 2.1f, passiveBonus = 1_200_000.0, modelAsset = "models/characters/staff_cashier.glb"),
                FloorPadState("blr_ipo_gate", "Enter Dalal Street IPO", PadCategory.NEXT_ZONE, 100_000_000.0, x = -2.2f, z = 5.2f, passiveBonus = 0.0, modelAsset = "models/props/floor_upgrade_pad.glb")
            )
            else -> listOf(
                FloorPadState("ipo_ticker_upgrade", "Stock Exchange Ticker", PadCategory.EQUIPMENT, 25_000_000.0, x = -4.2f, z = -0.4f, passiveBonus = 1_800_000.0, modelAsset = "models/zones/ipo/led_ticker.glb"),
                FloorPadState("ipo_bull_plaza", "Bull Plaza & Red Carpet", PadCategory.SEATING, 50_000_000.0, x = -4.2f, z = 2.1f, passiveBonus = 3_500_000.0, modelAsset = "models/zones/ipo/bull_statue.glb"),
                FloorPadState("ipo_hire_director", "Hire Managing Director", PadCategory.STAFF_MANAGER, 80_000_000.0, x = 4.2f, z = -0.4f, passiveBonus = 6_500_000.0, modelAsset = "models/characters/staff_manager.glb"),
                FloorPadState("ipo_bell_launch", "Ring IPO Bell!", PadCategory.IPO_BELL, 10_000_000.0, x = -2.2f, z = 3.2f, passiveBonus = 0.0, modelAsset = "models/zones/ipo/ipo_bell.glb")
            )
        }
    }

    fun collidersForZone(zoneId: Int): List<ColliderBox> {
        val garage = ColliderBox("garage_bay", -6.5f, -4.4f, 3.0f, 5.2f)
        return when (zoneId) {
            0 -> listOf(
                garage,
                ColliderBox("tapri_counter", -2.9f, 2.7f, -4.2f, -2.0f),
                ColliderBox("tapri_stool_l", -3.4f, -2.6f, 0.2f, 1.0f)
            )
            1 -> listOf(
                garage,
                ColliderBox("kirana_counter", -3.4f, 3.4f, -5.6f, -2.0f),
                ColliderBox("kirana_scooter", 5.2f, 6.8f, 3.1f, 4.9f)
            )
            2 -> listOf(
                garage,
                ColliderBox("surat_arch", -5.8f, 5.8f, -6.2f, -3.6f),
                ColliderBox("surat_loom", -3.2f, -1.5f, -3.3f, -1.8f),
                ColliderBox("surat_rolls", 1.8f, 3.4f, -3.3f, -1.8f)
            )
            3 -> listOf(
                garage,
                ColliderBox("blr_tower", -6.0f, 6.0f, -6.4f, -3.6f),
                ColliderBox("blr_server", -3.2f, -1.5f, -3.3f, -1.8f),
                ColliderBox("blr_kiosk", 1.8f, 3.4f, -3.3f, -1.8f)
            )
            else -> listOf(
                garage,
                ColliderBox("ipo_rotunda", -6.2f, 6.2f, -6.4f, -3.6f),
                ColliderBox("ipo_bell_dais", -1.1f, 1.1f, -3.3f, -1.8f),
                ColliderBox("ipo_bull", -6.4f, -4.8f, 0.2f, 1.9f)
            )
        }
    }

    fun calculatePendingIpoEquity(lifetimeRevenue: Double): Int {
        if (lifetimeRevenue < 50_000.0) return 0
        return max(5, floor(sqrt(lifetimeRevenue / 25_000.0) * 5.0).toInt())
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
