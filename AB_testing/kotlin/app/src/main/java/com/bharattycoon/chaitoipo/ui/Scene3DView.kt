package com.bharattycoon.chaitoipo.ui

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import com.bharattycoon.chaitoipo.game.TycoonEngine
import com.bharattycoon.chaitoipo.model.BharatCatalog
import com.bharattycoon.chaitoipo.model.GameScreen
import com.bharattycoon.chaitoipo.model.PadCategory
import com.bharattycoon.chaitoipo.model.RiskEventType
import io.github.sceneview.Scene
import io.github.sceneview.math.Position
import io.github.sceneview.math.Rotation
import io.github.sceneview.math.Size
import io.github.sceneview.node.CubeNode
import io.github.sceneview.node.ModelNode
import io.github.sceneview.node.Node
import io.github.sceneview.rememberCameraNode
import io.github.sceneview.rememberEngine
import io.github.sceneview.rememberMainLightNode
import io.github.sceneview.rememberMaterialLoader
import io.github.sceneview.rememberModelLoader
import io.github.sceneview.rememberNodes
import kotlin.math.cos
import kotlin.math.sin

/**
 * Native Google Filament / SceneView 3D Viewport rendering all real .glb models
 * from the shared root /assets/models/ directory with stage-specific architecture & animations.
 */
@Composable
fun BharatScene3DView(
    engineController: TycoonEngine,
    modifier: Modifier = Modifier
) {
    val snapshot = engineController.state
    val zone = BharatCatalog.zones[snapshot.activeZoneId]
    val vehicle = BharatCatalog.vehicles[snapshot.equippedVehicleId]

    val filamentEngine = rememberEngine()
    val modelLoader = rememberModelLoader(filamentEngine)
    val materialLoader = rememberMaterialLoader(filamentEngine)

    val cameraNode = rememberCameraNode(filamentEngine) {
        position = Position(0f, 11.5f, 12.0f)
        lookAt(Position(0f, 0.5f, 0.5f))
    }

    val mainLight = rememberMainLightNode(filamentEngine) {
        intensity = 115_000f
        position = Position(6f, 14f, 8f)
        lookAt(Position(0f, 0f, 0f))
    }

    // Dynamic pooled GLB & animated accent nodes synced every frame
    var founderNode by remember { mutableStateOf<ModelNode?>(null) }
    var carriedCupNode by remember { mutableStateOf<ModelNode?>(null) }
    var investorVanNode by remember { mutableStateOf<ModelNode?>(null) }
    var festivalArchNode by remember { mutableStateOf<ModelNode?>(null) }
    var heliRotorNode by remember { mutableStateOf<CubeNode?>(null) }
    var loomWheelNode by remember { mutableStateOf<CubeNode?>(null) }
    var ipoBellNode by remember { mutableStateOf<ModelNode?>(null) }

    val customerPool = remember { mutableStateListOf<ModelNode>() }
    val vipPoolNode = remember { mutableStateOf<ModelNode?>(null) }
    val cashPool = remember { mutableStateListOf<ModelNode>() }
    val steamPuffs = remember { mutableStateListOf<CubeNode>() }
    val serverLedNodes = remember { mutableStateListOf<CubeNode>() }
    val tickerPulseNodes = remember { mutableStateListOf<CubeNode>() }
    val padRingNodes = remember { mutableStateMapOf<String, ModelNode>() }
    val padPropNodes = remember { mutableStateMapOf<String, ModelNode>() }
    val padBeaconNodes = remember { mutableStateMapOf<String, CubeNode>() }

    // Rebuild static zone architecture whenever activeZoneId or equippedVehicleId changes
    val sceneKey = "${snapshot.activeZoneId}_${snapshot.equippedVehicleId}"
    val childNodes = rememberNodes { }

    LaunchedEffect(sceneKey) {
        childNodes.clear()
        customerPool.clear()
        cashPool.clear()
        steamPuffs.clear()
        serverLedNodes.clear()
        tickerPulseNodes.clear()
        padRingNodes.clear()
        padPropNodes.clear()
        padBeaconNodes.clear()
        heliRotorNode = null
        loomWheelNode = null
        ipoBellNode = null

        fun safeModel(asset: String, targetUnits: Float, pos: Position, rotY: Float = 0f): ModelNode? {
            return try {
                ModelNode(
                    modelInstance = modelLoader.createModelInstance(assetFileLocation = asset),
                    scaleToUnits = targetUnits,
                    autoAnimate = false,
                    centerOrigin = Position(0f, -1f, 0f)
                ).apply {
                    position = pos
                    rotation = Rotation(0f, rotY, 0f)
                }
            } catch (_: Exception) {
                null
            }
        }

        fun colorBox(
            size: Size,
            center: Position,
            color: Color,
            metallic: Float = 0f,
            roughness: Float = 0.85f,
            rotY: Float = 0f
        ): CubeNode {
            return CubeNode(
                engine = filamentEngine,
                size = size,
                center = Position(0f, 0f, 0f),
                materialInstance = materialLoader.createColorInstance(
                    color = color,
                    metallic = metallic,
                    roughness = roughness,
                    reflectance = if (metallic > 0.4f) 0.7f else 0.14f
                )
            ).apply {
                position = center
                if (rotY != 0f) rotation = Rotation(0f, rotY, 0f)
            }
        }

        // Ground courtyard slab + patterned tiles per stage
        val groundColor = Color(
            red = ((zone.groundColorHex shr 16) and 0xFF) / 255f,
            green = ((zone.groundColorHex shr 8) and 0xFF) / 255f,
            blue = (zone.groundColorHex and 0xFF) / 255f,
            alpha = 1f
        )
        childNodes += colorBox(Size(18f, 0.25f, 18f), Position(0f, -0.125f, 0f), groundColor, roughness = 0.88f)

        val tileAccent = when (zone.id) {
            0 -> Color(0.76f, 0.48f, 0.30f, 0.45f)
            1 -> Color(0.08f, 0.45f, 0.56f, 0.26f)
            2 -> Color(0.84f, 0.58f, 0.36f, 0.35f)
            3 -> Color(0.86f, 0.92f, 0.95f, 0.65f)
            else -> Color(0.95f, 0.92f, 0.84f, 0.65f)
        }
        for (tx in -3..3) {
            for (tz in -2..2) {
                if ((tx + tz) and 1 == 1) {
                    childNodes += colorBox(
                        Size(2.1f, 0.015f, 2.1f),
                        Position(tx * 2.3f, 0.006f, tz * 2.3f - 0.5f),
                        tileAccent,
                        roughness = 0.88f
                    )
                }
            }
        }

        // Terracotta / Marble courtyard curb + foreground asphalt street + queue lane footprints
        val curbColor = if (zone.id >= 3) Color(0.55f, 0.62f, 0.69f) else Color(0.72f, 0.42f, 0.28f)
        childNodes += colorBox(Size(18f, 0.22f, 0.4f), Position(0f, 0.09f, 5.8f), curbColor)
        childNodes += colorBox(Size(18f, 0.28f, 3.2f), Position(0f, -0.12f, 7.6f), Color(0.20f, 0.22f, 0.25f), roughness = 0.92f)
        for (qz in listOf(1.4f, 2.8f, 4.2f, 5.6f)) {
            childNodes += colorBox(Size(1.0f, 0.02f, 0.5f), Position(0f, 0.018f, qz), Color(1f, 0.96f, 0.84f))
        }

        // Surrounding Indian streetscape backdrop buildings
        for ((idx, bx) in listOf(-6.2f, 6.2f).withIndex()) {
            val wallColor = if (zone.id >= 3) Color(0.75f, 0.82f, 0.88f) else if (idx == 0) Color(0.89f, 0.72f, 0.54f) else Color(0.84f, 0.64f, 0.45f)
            childNodes += colorBox(Size(4.4f, 4.8f, 3.2f), Position(bx, 2.4f, -8.5f), wallColor)
            childNodes += colorBox(
                Size(3.6f, 0.22f, 1.1f),
                Position(bx, 2.25f, -6.5f),
                if (idx == 0) Color(0.06f, 0.46f, 0.56f) else Color(0.92f, 0.35f, 0.06f)
            )
        }

        // Stage-specific cutaway architecture & props matching GDD + concept art
        when (zone.id) {
            0 -> {
                // Stage 1: Roadside Chai Tapri — bamboo canopy, timber counter, saffron-cream awning, glowing hearth
                safeModel(zone.heroModel, 3.6f, Position(0f, 0f, -3.1f))?.let { childNodes += it }
                safeModel(zone.brewModel, 1.15f, Position(engineController.brewX, 0.95f, engineController.brewZ))?.let { childNodes += it }
                childNodes += colorBox(Size(1.25f, 0.95f, 1.0f), Position(engineController.brewX, 0.475f, engineController.brewZ), Color(0.45f, 0.23f, 0.11f))
                safeModel(zone.counterModel, 1.15f, Position(engineController.counterX, 0.85f, engineController.counterZ))?.let { childNodes += it }
                childNodes += colorBox(Size(3.2f, 0.88f, 1.1f), Position(0f, 0.44f, -2.5f), Color(0.48f, 0.25f, 0.12f))
                // Striped Tapri awning slats
                for (si in -3..3) {
                    childNodes += colorBox(
                        Size(0.55f, 0.12f, 1.45f),
                        Position(si * 0.6f, 2.78f, -2.3f),
                        if (si and 1 == 0) Color(0.95f, 0.44f, 0.08f) else Color(1f, 0.95f, 0.84f)
                    )
                }
                safeModel(zone.decorModelA, 0.7f, Position(-3.0f, 0f, 0.6f))?.let { childNodes += it }
                safeModel(zone.decorModelB, 0.6f, Position(1.3f, 0.88f, -2.4f))?.let { childNodes += it }
            }
            1 -> {
                // Stage 2: Bazaar Kirana Store — turquoise-cream cutaway, wide back wall, striped canopy, scooter parked outside
                childNodes += colorBox(Size(7.4f, 3.3f, 0.35f), Position(0f, 1.65f, -5.2f), Color(0.98f, 0.94f, 0.84f))
                childNodes += colorBox(Size(0.35f, 3.1f, 3.2f), Position(-4.6f, 1.55f, -3.7f), Color(0.08f, 0.56f, 0.64f))
                childNodes += colorBox(Size(0.35f, 3.1f, 3.2f), Position(4.6f, 1.55f, -3.7f), Color(0.08f, 0.56f, 0.64f))
                for (si in -4..4) {
                    childNodes += colorBox(
                        Size(0.75f, 0.16f, 1.5f),
                        Position(si * 0.82f, 3.15f, -1.7f),
                        if (si and 1 == 0) Color(0.08f, 0.56f, 0.64f) else Color(0.96f, 0.48f, 0.12f)
                    )
                }
                safeModel(zone.heroModel, 3.2f, Position(0f, 0f, -2.8f))?.let { childNodes += it }
                safeModel(zone.brewModel, 1.45f, Position(engineController.brewX, 0f, engineController.brewZ))?.let { childNodes += it }
                safeModel(zone.counterModel, 0.95f, Position(engineController.counterX, 0.88f, engineController.counterZ))?.let { childNodes += it }
                safeModel(zone.decorModelA, 1.3f, Position(2.5f, 0f, -3.2f))?.let { childNodes += it }
                safeModel(zone.decorModelB, 1.65f, Position(6.0f, 0f, 4.0f), -42f)?.let { childNodes += it }
            }
            2 -> {
                // Stage 3: Surat Textile & Silk Hub — sandstone columns, textile arch, spinning loom flywheel, silk rolls
                childNodes += colorBox(Size(11.6f, 3.9f, 0.4f), Position(0f, 1.95f, -5.8f), Color(0.92f, 0.78f, 0.61f))
                for (cx in listOf(-5.2f, -2.4f, 2.4f, 5.2f)) {
                    childNodes += colorBox(Size(0.45f, 3.8f, 0.45f), Position(cx, 1.9f, -4.4f), Color(0.84f, 0.56f, 0.34f))
                }
                safeModel(zone.heroModel, 3.8f, Position(0f, 0f, -4.5f))?.let { childNodes += it }
                safeModel(zone.brewModel, 1.65f, Position(engineController.brewX, 0f, engineController.brewZ))?.let { childNodes += it }
                val wheel = colorBox(Size(0.55f, 0.55f, 0.14f), Position(engineController.brewX + 0.65f, 1.1f, engineController.brewZ), Color(0.96f, 0.72f, 0.18f), metallic = 0.75f, roughness = 0.25f)
                loomWheelNode = wheel
                childNodes += wheel
                safeModel(zone.counterModel, 1.45f, Position(2.5f, 0f, -2.4f))?.let { childNodes += it }
                childNodes += colorBox(Size(2.2f, 0.85f, 1.0f), Position(engineController.counterX, 0.425f, engineController.counterZ), Color(0.68f, 0.12f, 0.38f))
            }
            3 -> {
                // Stage 4: Bengaluru Tech Park — glass skyscraper atrium, blinking server cluster, coffee kiosk, EV parking bay
                childNodes += colorBox(Size(11.8f, 4.4f, 0.4f), Position(0f, 2.2f, -5.8f), Color(0.14f, 0.32f, 0.48f), metallic = 0.45f, roughness = 0.2f)
                childNodes += colorBox(Size(11.4f, 0.22f, 1.5f), Position(0f, 3.55f, -4.7f), Color(0.06f, 0.72f, 0.92f), metallic = 0.5f, roughness = 0.2f)
                safeModel(zone.heroModel, 4.1f, Position(0f, 0f, -4.6f))?.let { childNodes += it }
                safeModel(zone.brewModel, 1.6f, Position(engineController.brewX, 0f, engineController.brewZ))?.let { childNodes += it }
                safeModel(zone.counterModel, 1.5f, Position(2.5f, 0f, -2.3f))?.let { childNodes += it }
                childNodes += colorBox(Size(2.2f, 0.88f, 1.0f), Position(engineController.counterX, 0.44f, engineController.counterZ), Color(0.92f, 0.96f, 0.99f))
                // Blinking emerald/cyan LED strips on server rack
                for (li in 0 until 4) {
                    val led = colorBox(
                        Size(0.32f, 0.10f, 0.08f),
                        Position(engineController.brewX - 0.18f + (li % 2) * 0.36f, 0.75f + (li / 2) * 0.45f, engineController.brewZ + 0.65f),
                        if (li % 2 == 0) Color(0xFF22C55E) else Color(0xFF38BDF8)
                    )
                    serverLedNodes += led
                    childNodes += led
                }
                // EV Parking bay on right edge
                safeModel("models/vehicles/garage_04_executive_suv.glb", 2.0f, Position(5.6f, 0f, 3.2f), -90f)?.let { childNodes += it }
            }
            else -> {
                // Stage 5: Dalal Street IPO Plaza — classical columns, velvet crimson carpet, gold stanchions, swaying bell dais, LED ticker
                childNodes += colorBox(Size(12.2f, 4.4f, 0.4f), Position(0f, 2.2f, -5.8f), Color(0.92f, 0.86f, 0.76f))
                for (cx in listOf(-5.2f, -3.2f, 3.2f, 5.2f)) {
                    childNodes += colorBox(Size(0.55f, 4.1f, 0.55f), Position(cx, 2.05f, -4.6f), Color(0.96f, 0.93f, 0.86f))
                }
                // Velvet red carpet + gold stanchions
                childNodes += colorBox(Size(1.15f, 0.03f, 7.6f), Position(0f, 0.02f, 1.5f), Color(0.72f, 0.08f, 0.14f))
                for (sz in listOf(0.5f, 2.2f, 3.9f, 5.4f)) {
                    for (sx in listOf(-0.85f, 0.85f)) {
                        childNodes += colorBox(Size(0.14f, 0.82f, 0.14f), Position(sx, 0.41f, sz), Color(0.92f, 0.72f, 0.18f), metallic = 0.8f, roughness = 0.25f)
                    }
                }
                safeModel(zone.heroModel, 4.1f, Position(0f, 0f, -4.7f))?.let { childNodes += it }
                // Dais & swaying bronze IPO Bell
                childNodes += colorBox(Size(1.8f, 0.35f, 1.2f), Position(0f, 0.175f, -2.5f), Color(0.86f, 0.79f, 0.68f))
                val bell = safeModel(zone.brewModel, 1.35f, Position(0f, 0.35f, -2.5f))
                ipoBellNode = bell
                bell?.let { childNodes += it }
                safeModel(zone.decorModelA, 1.6f, Position(-5.6f, 0f, 1.0f), 45f)?.let { childNodes += it }
                // Scrolling LED Stock Ticker frame + pulsing green bars
                childNodes += colorBox(Size(7.2f, 0.82f, 0.22f), Position(0f, 3.85f, -4.3f), Color(0.06f, 0.09f, 0.14f))
                for (ti in -4..4) {
                    val pulse = colorBox(
                        Size(0.52f, 0.42f, 0.06f),
                        Position(ti * 0.74f, 3.85f, -4.16f),
                        if (ti and 1 == 0) Color(0xFF22C55E) else Color(0xFFFACC15)
                    )
                    tickerPulseNodes += pulse
                    childNodes += pulse
                }
            }
        }

        // Animated Steam Puffs over brew station
        for (si in 0 until 3) {
            val puff = colorBox(
                Size(0.26f, 0.26f, 0.26f),
                Position(engineController.brewX, 1.4f + si * 0.45f, engineController.brewZ),
                Color(0.98f, 0.99f, 1f, 0.78f)
            )
            steamPuffs += puff
            childNodes += puff
        }

        // Status Garage vehicle showcase + Helicopter animated spinning rotor blades for Tier 5
        safeModel(vehicle.modelAsset, 2.3f, Position(engineController.garageX, 0f, engineController.garageZ), 32f)?.let {
            childNodes += it
        }
        if (vehicle.id == 4) {
            val rotor = colorBox(
                Size(2.6f, 0.06f, 0.18f),
                Position(engineController.garageX, 1.95f, engineController.garageZ),
                Color(0.18f, 0.22f, 0.28f),
                metallic = 0.7f,
                roughness = 0.3f
            )
            heliRotorNode = rotor
            childNodes += rotor
        }

        // Founder character + carried item stack
        val founder = safeModel("models/characters/founder.glb", 1.75f, Position(snapshot.playerX, 0f, snapshot.playerZ))
        founderNode = founder
        founder?.let { childNodes += it }

        val carried = safeModel(zone.counterModel, 0.55f, Position(0f, -20f, 0f))
        carriedCupNode = carried
        carried?.let { childNodes += it }

        // Pre-warm customer pool (4 normal + 1 VIP)
        repeat(4) {
            safeModel("models/characters/customer_base.glb", 1.7f, Position(0f, -20f, 0f))?.let { node ->
                customerPool += node
                childNodes += node
            }
        }
        val vip = safeModel("models/characters/vip_politician.glb", 1.85f, Position(0f, -20f, 0f))
        vipPoolNode.value = vip
        vip?.let { childNodes += it }

        // Pre-warm cash stacks pool (6 stacks)
        repeat(6) {
            safeModel("models/props/cash_stack_inr.glb", 0.65f, Position(0f, -20f, 0f))?.let { node ->
                cashPool += node
                childNodes += node
            }
        }

        // Risk Event props (Investor Van + Diwali Festival Arch)
        val van = safeModel("models/props/investor_van.glb", 2.8f, Position(-4.8f, -20f, 6.2f), 90f)
        investorVanNode = van
        van?.let { childNodes += it }

        val diwali = safeModel("models/props/festival_diwali_kit.glb", 2.6f, Position(3.6f, -20f, -3.5f))
        festivalArchNode = diwali
        diwali?.let { childNodes += it }

        // Floor upgrade pads, floating beacons & unlockable prop/staff GLBs
        snapshot.pads.forEach { pad ->
            safeModel("models/props/floor_upgrade_pad.glb", 1.55f, Position(pad.x, 0.02f, pad.z))?.let { ring ->
                padRingNodes[pad.id] = ring
                childNodes += ring
            }
            val beaconColor = if (pad.category == PadCategory.NEXT_ZONE || pad.category == PadCategory.IPO_BELL) {
                Color(0xFFFACC15)
            } else {
                Color(0xFF22C55E)
            }
            val beacon = colorBox(Size(0.28f, 0.28f, 0.28f), Position(pad.x, 0.95f, pad.z), beaconColor, metallic = 0.35f, roughness = 0.2f)
            padBeaconNodes[pad.id] = beacon
            childNodes += beacon

            safeModel(pad.modelAsset, 1.65f, Position(pad.x, -20f, pad.z))?.let { prop ->
                padPropNodes[pad.id] = prop
                childNodes += prop
            }
        }
    }

    var lastFrameNanos by remember { mutableLongStateOf(0L) }
    var elapsedSec by remember { mutableFloatStateOf(0f) }
    var lastServedCount by remember { mutableIntStateOf(0) }
    var founderServeAnimTimer by remember { mutableFloatStateOf(0f) }

    fun applyClip(node: ModelNode?, clipName: String, timeSec: Float) {
        val anim = node?.modelInstance?.animator ?: return
        val count = anim.animationCount
        if (count <= 0) return
        var targetIdx = 0
        for (i in 0 until count) {
            if (anim.getAnimationName(i).equals(clipName, ignoreCase = true)) {
                targetIdx = i
                break
            }
        }
        val dur = anim.getAnimationDuration(targetIdx)
        val t = if (dur > 0.001f) (timeSec % dur) else 0f
        anim.applyAnimation(targetIdx, t)
        anim.updateBoneMatrices()
    }

    Scene(
        modifier = modifier.fillMaxSize(),
        engine = filamentEngine,
        modelLoader = modelLoader,
        materialLoader = materialLoader,
        mainLightNode = mainLight,
        cameraNode = cameraNode,
        childNodes = childNodes,
        onFrame = { frameTimeNanos ->
            val dt = if (lastFrameNanos == 0L) 0.016f else ((frameTimeNanos - lastFrameNanos) / 1_000_000_000f).coerceIn(0.001f, 0.05f)
            lastFrameNanos = frameTimeNanos
            elapsedSec += dt

            engineController.tick(dt)
            val s = engineController.state
            if (s.customersServed > lastServedCount) {
                founderServeAnimTimer = 0.55f
            }
            lastServedCount = s.customersServed
            if (founderServeAnimTimer > 0f) {
                founderServeAnimTimer = (founderServeAnimTimer - dt).coerceAtLeast(0f)
            }

            // Sync Founder using real embedded skeletal GLB animations
            founderNode?.let { f ->
                val isMoving = s.playerMoving && s.screen == GameScreen.PLAYING
                f.position = Position(s.playerX, 0f, s.playerZ)
                f.rotation = Rotation(0f, s.playerYawDeg, 0f)
                val clip = when {
                    isMoving -> "Walk"
                    founderServeAnimTimer > 0f -> "Serve"
                    else -> "Idle"
                }
                applyClip(f, clip, elapsedSec * if (isMoving) 1.15f else 1.0f)
            }

            // Sync carried stage item stack above founder hands
            carriedCupNode?.let { c ->
                if (s.carriedItems > 0) {
                    val rad = Math.toRadians(s.playerYawDeg.toDouble())
                    c.position = Position(
                        s.playerX + sin(rad).toFloat() * 0.36f,
                        1.32f + sin(elapsedSec * 7f) * 0.04f,
                        s.playerZ + cos(rad).toFloat() * 0.36f
                    )
                    c.rotation = Rotation(0f, elapsedSec * 55f, 0f)
                } else {
                    c.position = Position(0f, -20f, 0f)
                }
            }

            // Ambient steam puffs rising over brew station
            steamPuffs.forEachIndexed { idx, puff ->
                val phase = (elapsedSec * 0.85f + idx * 0.33f) % 1f
                puff.position = Position(
                    engineController.brewX + sin(elapsedSec * 2.4f + idx) * 0.14f,
                    1.35f + phase * 1.15f,
                    engineController.brewZ + cos(elapsedSec * 2f + idx) * 0.10f
                )
                puff.rotation = Rotation(elapsedSec * 30f, elapsedSec * 45f, 0f)
            }

            // Stage-specific animations: helicopter rotor, Surat flywheel, Bengaluru LEDs, IPO bell & ticker
            heliRotorNode?.rotation = Rotation(0f, elapsedSec * 620f, 0f)
            loomWheelNode?.rotation = Rotation(0f, 0f, elapsedSec * 210f)
            ipoBellNode?.rotation = Rotation(0f, 0f, sin(elapsedSec * 2.6f) * 10f)
            serverLedNodes.forEachIndexed { idx, led ->
                val on = ((elapsedSec * 4f + idx * 0.7f).toInt() % 2) == 0
                led.position = Position(
                    engineController.brewX - 0.18f + (idx % 2) * 0.36f,
                    0.75f + (idx / 2) * 0.45f,
                    if (on) engineController.brewZ + 0.66f else -20f
                )
            }
            tickerPulseNodes.forEachIndexed { idx, cell ->
                val wave = ((elapsedSec * 5f).toInt() + idx) % 4 != 0
                cell.position = Position((idx - 4) * 0.74f, 3.85f, if (wave) -4.16f else -20f)
            }

            // Cozy street-level 3/4 vista on Home screen + smooth isometric gameplay follow
            if (s.screen == GameScreen.HOME) {
                cameraNode.position = Position(4.8f, 5.2f, 8.2f)
                cameraNode.lookAt(Position(-0.2f, 1.2f, -1.2f))
            } else {
                cameraNode.position = Position(s.playerX * 0.55f + 2.5f, 10.4f, s.playerZ * 0.45f + 10.4f)
                cameraNode.lookAt(Position(s.playerX * 0.55f, 0.4f, s.playerZ * 0.45f))
            }

            // Sync Customer Pool with embedded glTF skeletal Walk / Idle / Celebrate animations
            var normalIdx = 0
            var vipUsed = false
            for (agent in s.customers) {
                val clip = when {
                    agent.served && agent.leaving -> "Celebrate"
                    agent.isWalking -> "Walk"
                    else -> "Idle"
                }
                val clipTime = elapsedSec + agent.id * 0.37f
                if (agent.isVip && !vipUsed) {
                    vipPoolNode.value?.let { node ->
                        node.position = Position(agent.x, 0f, agent.z)
                        node.rotation = Rotation(0f, agent.yawDeg, 0f)
                        applyClip(node, clip, clipTime)
                    }
                    vipUsed = true
                } else if (normalIdx < customerPool.size) {
                    customerPool[normalIdx].let { node ->
                        node.position = Position(agent.x, 0f, agent.z)
                        node.rotation = Rotation(0f, agent.yawDeg, 0f)
                        applyClip(node, clip, clipTime)
                    }
                    normalIdx++
                }
            }
            for (i in normalIdx until customerPool.size) {
                customerPool[i].position = Position(0f, -20f, 0f)
            }
            if (!vipUsed) {
                vipPoolNode.value?.position = Position(0f, -20f, 0f)
            }

            // Sync Cash Stacks
            s.cashStacks.forEachIndexed { idx, stack ->
                if (idx < cashPool.size) {
                    cashPool[idx].apply {
                        position = Position(stack.x, 0.08f + sin(elapsedSec * 4f + idx) * 0.05f, stack.z)
                        rotation = Rotation(0f, elapsedSec * 45f, 0f)
                    }
                }
            }
            for (i in s.cashStacks.size until cashPool.size) {
                cashPool[i].position = Position(0f, -20f, 0f)
            }

            // Sync Floor Pads, floating beacons & animate hired staff GLBs (Serve / Idle)
            s.pads.forEachIndexed { idx, pad ->
                padRingNodes[pad.id]?.position = if (pad.unlocked) Position(pad.x, -20f, pad.z) else Position(pad.x, 0.02f, pad.z)
                padBeaconNodes[pad.id]?.apply {
                    position = if (pad.unlocked) Position(pad.x, -20f, pad.z) else Position(pad.x, 0.92f + sin(elapsedSec * 4f + idx) * 0.14f, pad.z)
                    rotation = Rotation(45f, elapsedSec * 90f, 45f)
                }
                val propNode = padPropNodes[pad.id]
                val showProp = pad.unlocked && pad.category != PadCategory.NEXT_ZONE && pad.category != PadCategory.IPO_BELL
                propNode?.position = if (showProp) Position(pad.x, 0f, pad.z) else Position(pad.x, -20f, pad.z)
                if (showProp && pad.category.name.startsWith("STAFF_")) {
                    val staffClip = if (pad.category == PadCategory.STAFF_CHAI_MASTER || pad.category == PadCategory.STAFF_CASHIER) "Serve" else "Idle"
                    applyClip(propNode, staffClip, elapsedSec + idx * 0.5f)
                }
            }

            // Sync Risk Event props
            investorVanNode?.position = if (s.riskEvent == RiskEventType.INVESTOR_VAN) Position(-4.6f, 0f, 6.0f) else Position(-4.6f, -20f, 6.0f)
            festivalArchNode?.position = if (s.riskEvent == RiskEventType.FESTIVAL_SURGE) Position(3.6f, 0f, -3.5f) else Position(3.6f, -20f, -3.5f)
        }
    )
}

