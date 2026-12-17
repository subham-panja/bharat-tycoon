package com.bharattycoon.chaitoipo.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.bharattycoon.chaitoipo.game.TycoonEngine
import com.bharattycoon.chaitoipo.model.BharatCatalog
import com.bharattycoon.chaitoipo.model.GameScreen
import com.bharattycoon.chaitoipo.model.PadCategory
import com.bharattycoon.chaitoipo.model.RiskEventType
import io.github.sceneview.Scene
import io.github.sceneview.math.Position
import io.github.sceneview.math.Rotation
import io.github.sceneview.math.Scale
import io.github.sceneview.math.Size
import io.github.sceneview.node.CubeNode
import io.github.sceneview.node.ModelNode
import io.github.sceneview.rememberCameraNode
import io.github.sceneview.rememberEngine
import io.github.sceneview.rememberMainLightNode
import io.github.sceneview.rememberMaterialLoader
import io.github.sceneview.rememberModelLoader
import io.github.sceneview.rememberNodes
import kotlinx.coroutines.yield
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin
import kotlin.math.sqrt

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
    val urgentPadPool = remember { mutableStateListOf<CubeNode>() }

    // Pre-allocated zero-GC VFX pools (no runtime asset/material allocations in onFrame)
    var brewHaloNode by remember { mutableStateOf<CubeNode?>(null) }
    var flyProductNode by remember { mutableStateOf<CubeNode?>(null) }
    var unlockBeamNode by remember { mutableStateOf<CubeNode?>(null) }
    var trafficAutoNode by remember { mutableStateOf<ModelNode?>(null) }
    var trafficScooterNode by remember { mutableStateOf<ModelNode?>(null) }
    val dustPool = remember { mutableStateListOf<CubeNode>() }
    val burstPool = remember { mutableStateListOf<CubeNode>() }
    val coinArcPool = remember { mutableStateListOf<CubeNode>() }
    val shockwavePool = remember { mutableStateListOf<CubeNode>() }
    val motePool = remember { mutableStateListOf<CubeNode>() }

    var sceneReady by remember { mutableStateOf(false) }

    // Rebuild static zone architecture whenever activeZoneId or equippedVehicleId changes
    val sceneKey = "${snapshot.activeZoneId}_${snapshot.equippedVehicleId}"
    val childNodes = rememberNodes { }

    LaunchedEffect(sceneKey) {
        sceneReady = false
        childNodes.clear()
        customerPool.clear()
        cashPool.clear()
        steamPuffs.clear()
        serverLedNodes.clear()
        tickerPulseNodes.clear()
        padRingNodes.clear()
        padPropNodes.clear()
        padBeaconNodes.clear()
        urgentPadPool.clear()
        dustPool.clear()
        burstPool.clear()
        coinArcPool.clear()
        shockwavePool.clear()
        motePool.clear()
        brewHaloNode = null
        flyProductNode = null
        unlockBeamNode = null
        trafficAutoNode = null
        trafficScooterNode = null
        heliRotorNode = null
        loomWheelNode = null
        ipoBellNode = null
        founderNode = null
        carriedCupNode = null
        investorVanNode = null
        festivalArchNode = null
        vipPoolNode.value = null
        yield()

        suspend fun safeModel(asset: String, targetUnits: Float, pos: Position, rotY: Float = 0f): ModelNode? {
            val node = try {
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
            yield()
            return node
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

        // Ground courtyard slab + patterned tiles per stage (solid opaque colors for clean Filament shading)
        val groundColor = Color(
            red = ((zone.groundColorHex shr 16) and 0xFF) / 255f,
            green = ((zone.groundColorHex shr 8) and 0xFF) / 255f,
            blue = (zone.groundColorHex and 0xFF) / 255f,
            alpha = 1f
        )
        childNodes += colorBox(Size(18f, 0.25f, 18f), Position(0f, -0.125f, 0f), groundColor, roughness = 0.88f)
        // Warm Indian sky dome plane behind streetscape so backdrop never clips dark
        childNodes += colorBox(
            Size(34f, 18f, 0.3f),
            Position(0f, 6f, -14.5f),
            if (zone.id == 3) Color(0.76f, 0.90f, 0.98f) else Color(0.96f, 0.83f, 0.64f),
            roughness = 0.95f
        )

        val tileAccent = when (zone.id) {
            0 -> Color(0.84f, 0.67f, 0.50f)
            1 -> Color(0.74f, 0.75f, 0.68f)
            2 -> Color(0.87f, 0.71f, 0.54f)
            3 -> Color(0.86f, 0.92f, 0.96f)
            else -> Color(0.96f, 0.92f, 0.84f)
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
                // Stage 1: Roadside Chai Tapri — bamboo canopy, U-counter, brick hearth + glowing ember, biscuit jars, marigold toran
                safeModel(zone.heroModel, 3.6f, Position(0f, 0f, -3.1f))?.let { childNodes += it }
                safeModel(zone.brewModel, 1.15f, Position(engineController.brewX, 0.95f, engineController.brewZ))?.let { childNodes += it }
                // Brick hearth & glowing charcoal ember
                childNodes += colorBox(Size(1.25f, 0.95f, 1.0f), Position(engineController.brewX, 0.475f, engineController.brewZ), Color(0.45f, 0.23f, 0.11f))
                childNodes += colorBox(Size(0.75f, 0.14f, 0.75f), Position(engineController.brewX, 0.96f, engineController.brewZ), Color(0.98f, 0.44f, 0.08f))
                safeModel(zone.counterModel, 1.15f, Position(engineController.counterX, 0.85f, engineController.counterZ))?.let { childNodes += it }
                childNodes += colorBox(Size(3.4f, 0.88f, 1.1f), Position(0f, 0.44f, -2.5f), Color(0.48f, 0.25f, 0.12f))
                // Colorful biscuit tins & chai jars on counter
                childNodes += colorBox(Size(0.24f, 0.34f, 0.24f), Position(-0.75f, 1.05f, -2.35f), Color(0.86f, 0.16f, 0.16f))
                childNodes += colorBox(Size(0.24f, 0.30f, 0.24f), Position(-0.42f, 1.03f, -2.35f), Color(0.96f, 0.72f, 0.12f))
                childNodes += colorBox(Size(0.24f, 0.32f, 0.24f), Position(0.85f, 1.04f, -2.35f), Color(0.10f, 0.62f, 0.30f))
                // Chalkboard A-frame ("CHAI ₹10") + terracotta potted planters
                childNodes += colorBox(Size(0.68f, 0.92f, 0.12f), Position(-3.4f, 0.48f, -1.3f), Color(0.11f, 0.17f, 0.14f), rotY = 22f)
                childNodes += colorBox(Size(0.55f, 0.42f, 0.55f), Position(2.6f, 0.21f, -2.0f), Color(0.74f, 0.36f, 0.20f))
                // Marigold toran garland cubes along canopy rim
                for (mi in -4..4) {
                    childNodes += colorBox(
                        Size(0.26f, 0.22f, 0.18f),
                        Position(mi * 0.48f, 2.52f, -1.75f),
                        if (mi and 1 == 0) Color(0.98f, 0.56f, 0.08f) else Color(0.99f, 0.82f, 0.14f)
                    )
                }
                safeModel(zone.decorModelA, 0.7f, Position(-3.0f, 0f, 0.6f))?.let { childNodes += it }
                safeModel(zone.decorModelB, 0.6f, Position(1.3f, 0.88f, -2.4f))?.let { childNodes += it }
            }
            1 -> {
                // Stage 2: Bazaar Kirana Store — turquoise-cream cutaway, stocked 3-tier interior spice shelves, snack sachet strips, striped canopy
                childNodes += colorBox(Size(9.2f, 3.3f, 0.35f), Position(0f, 1.65f, -5.2f), Color(0.98f, 0.94f, 0.84f))
                childNodes += colorBox(Size(0.35f, 3.1f, 3.2f), Position(-4.6f, 1.55f, -3.7f), Color(0.08f, 0.56f, 0.64f))
                childNodes += colorBox(Size(0.35f, 3.1f, 3.2f), Position(4.6f, 1.55f, -3.7f), Color(0.08f, 0.56f, 0.64f))
                // 3-tier stocked interior masala & jar shelf along back wall
                for (sy in listOf(0.85f, 1.55f, 2.25f)) {
                    childNodes += colorBox(Size(5.4f, 0.10f, 0.55f), Position(0f, sy, -4.82f), Color(0.48f, 0.25f, 0.12f))
                    for (ji in -3..3) {
                        val jcol = when ((ji + 10) % 3) {
                            0 -> Color(0.92f, 0.24f, 0.16f)
                            1 -> Color(0.96f, 0.76f, 0.12f)
                            else -> Color(0.10f, 0.64f, 0.34f)
                        }
                        childNodes += colorBox(Size(0.36f, 0.38f, 0.30f), Position(ji * 0.72f, sy + 0.24f, -4.82f), jcol)
                    }
                }
                // Striped awning + marigold garlands + hanging snack sachet strips
                for (si in -4..4) {
                    childNodes += colorBox(
                        Size(0.75f, 0.16f, 1.5f),
                        Position(si * 0.82f, 3.15f, -1.7f),
                        if (si and 1 == 0) Color(0.08f, 0.56f, 0.64f) else Color(0.96f, 0.48f, 0.12f)
                    )
                }
                for (px in listOf(-4.4f, 4.4f)) {
                    for (pi in 0 until 4) {
                        childNodes += colorBox(
                            Size(0.26f, 0.28f, 0.12f),
                            Position(px, 2.25f - pi * 0.34f, -2.05f),
                            if (pi and 1 == 0) Color(0.98f, 0.36f, 0.12f) else Color(0.99f, 0.84f, 0.14f)
                        )
                    }
                }
                safeModel(zone.heroModel, 3.2f, Position(0f, 0f, -2.8f))?.let { childNodes += it }
                safeModel(zone.brewModel, 1.45f, Position(engineController.brewX, 0f, engineController.brewZ))?.let { childNodes += it }
                safeModel(zone.counterModel, 0.95f, Position(engineController.counterX, 0.88f, engineController.counterZ))?.let { childNodes += it }
                safeModel(zone.decorModelA, 1.3f, Position(2.5f, 0f, -3.2f))?.let { childNodes += it }
                safeModel(zone.decorModelB, 1.65f, Position(6.0f, 0f, 4.0f), -42f)?.let { childNodes += it }
            }
            2 -> {
                // Stage 3: Surat Textile & Silk Hub — sandstone colonnade, silk banners, draped loom cloth, spinning flywheel, manager lamp
                childNodes += colorBox(Size(11.6f, 3.9f, 0.4f), Position(0f, 1.95f, -5.8f), Color(0.92f, 0.78f, 0.61f))
                for (cx in listOf(-5.2f, -2.4f, 2.4f, 5.2f)) {
                    childNodes += colorBox(Size(0.45f, 3.8f, 0.45f), Position(cx, 1.9f, -4.4f), Color(0.84f, 0.56f, 0.34f))
                }
                // Sandstone header architrave + magenta/gold silk banners
                childNodes += colorBox(Size(11.4f, 0.55f, 0.75f), Position(0f, 3.85f, -4.4f), Color(0.82f, 0.54f, 0.32f))
                childNodes += colorBox(Size(0.95f, 2.4f, 0.10f), Position(-3.8f, 2.4f, -4.3f), Color(0.76f, 0.12f, 0.38f))
                childNodes += colorBox(Size(0.95f, 2.4f, 0.10f), Position(3.8f, 2.4f, -4.3f), Color(0.94f, 0.62f, 0.10f))
                safeModel(zone.heroModel, 3.8f, Position(0f, 0f, -4.5f))?.let { childNodes += it }
                safeModel(zone.brewModel, 1.65f, Position(engineController.brewX, 0f, engineController.brewZ))?.let { childNodes += it }
                // Draped Banarasi magenta cloth & spinning gold flywheel
                childNodes += colorBox(Size(1.25f, 0.08f, 1.45f), Position(engineController.brewX, 1.05f, engineController.brewZ), Color(0.78f, 0.10f, 0.44f))
                val wheel = colorBox(Size(0.55f, 0.55f, 0.14f), Position(engineController.brewX + 0.65f, 1.1f, engineController.brewZ), Color(0.96f, 0.72f, 0.18f), metallic = 0.75f, roughness = 0.25f)
                loomWheelNode = wheel
                childNodes += wheel
                safeModel(zone.counterModel, 1.45f, Position(2.5f, 0f, -2.4f))?.let { childNodes += it }
                childNodes += colorBox(Size(2.2f, 0.85f, 1.0f), Position(engineController.counterX, 0.425f, engineController.counterZ), Color(0.68f, 0.12f, 0.38f))
                // Emerald banker's lamp + folded silk bolts on counter
                childNodes += colorBox(Size(0.28f, 0.26f, 0.22f), Position(engineController.counterX - 0.75f, 0.98f, engineController.counterZ), Color(0.08f, 0.66f, 0.36f))
                childNodes += colorBox(Size(0.45f, 0.18f, 0.32f), Position(engineController.counterX + 0.55f, 0.94f, engineController.counterZ), Color(0.96f, 0.76f, 0.16f))
            }
            3 -> {
                // Stage 4: Bengaluru Tech Park — 3-story cutaway steel/glass tower, rooftop solar panels, EV charger, helipad markings
                childNodes += colorBox(Size(11.8f, 4.4f, 0.4f), Position(0f, 2.2f, -5.8f), Color(0.14f, 0.32f, 0.48f), metallic = 0.45f, roughness = 0.2f)
                // Multi-tier cutaway floor slabs & cyan curtain mullions
                childNodes += colorBox(Size(11.4f, 0.22f, 1.8f), Position(0f, 1.85f, -4.9f), Color(0.84f, 0.90f, 0.95f))
                childNodes += colorBox(Size(11.4f, 0.22f, 1.5f), Position(0f, 3.55f, -4.7f), Color(0.06f, 0.72f, 0.92f), metallic = 0.5f, roughness = 0.2f)
                for (mx in listOf(-4.5f, -1.5f, 1.5f, 4.5f)) {
                    childNodes += colorBox(Size(0.18f, 4.4f, 0.35f), Position(mx, 2.2f, -5.4f), Color(0.58f, 0.74f, 0.86f), metallic = 0.5f, roughness = 0.3f)
                }
                // Rooftop solar panel array
                for (si in -2..0) {
                    childNodes += colorBox(Size(1.5f, 0.10f, 0.95f), Position(si * 1.9f - 1.2f, 4.65f, -5.1f), Color(0.08f, 0.22f, 0.46f), metallic = 0.6f, roughness = 0.2f)
                }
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
                // EV Parking bay + green EV charger pillar
                childNodes += colorBox(Size(0.35f, 1.45f, 0.35f), Position(6.8f, 0.72f, 2.6f), Color(0.12f, 0.78f, 0.44f))
                childNodes += colorBox(Size(0.28f, 0.22f, 0.38f), Position(6.8f, 1.25f, 2.62f), Color(0.35f, 0.96f, 0.72f))
                safeModel("models/vehicles/garage_04_executive_suv.glb", 2.0f, Position(5.6f, 0f, 3.2f), -90f)?.let { childNodes += it }
                // Painted 'H' helipad bay on right plaza
                childNodes += colorBox(Size(2.6f, 0.03f, 2.6f), Position(5.6f, 0.018f, -1.8f), Color(0.22f, 0.30f, 0.38f))
                childNodes += colorBox(Size(1.1f, 0.04f, 0.24f), Position(5.6f, 0.025f, -1.8f), Color(0.98f, 0.84f, 0.20f))
            }
            else -> {
                // Stage 5: Dalal Street IPO Plaza — classical columns, cyan heritage windows, velvet carpet + ropes, bell dais, unobstructed LED ticker
                childNodes += colorBox(Size(12.2f, 4.4f, 0.4f), Position(0f, 2.2f, -5.8f), Color(0.92f, 0.86f, 0.76f))
                for (wx in listOf(-4.2f, -1.8f, 1.8f, 4.2f)) {
                    childNodes += colorBox(Size(1.05f, 1.85f, 0.14f), Position(wx, 2.15f, -5.56f), Color(0.18f, 0.66f, 0.86f))
                }
                for (cx in listOf(-5.2f, -3.2f, 3.2f, 5.2f)) {
                    childNodes += colorBox(Size(0.55f, 4.1f, 0.55f), Position(cx, 2.05f, -4.6f), Color(0.96f, 0.93f, 0.86f))
                    childNodes += colorBox(Size(0.72f, 0.22f, 0.72f), Position(cx, 4.15f, -4.6f), Color(0.92f, 0.72f, 0.18f), metallic = 0.7f, roughness = 0.3f)
                }
                // Velvet red carpet + gold stanchions + crimson velvet drape bars
                childNodes += colorBox(Size(1.25f, 0.03f, 7.6f), Position(0f, 0.02f, 1.5f), Color(0.72f, 0.08f, 0.14f))
                val stanchionZ = listOf(0.5f, 2.2f, 3.9f, 5.4f)
                for (sz in stanchionZ) {
                    for (sx in listOf(-0.88f, 0.88f)) {
                        childNodes += colorBox(Size(0.14f, 0.82f, 0.14f), Position(sx, 0.41f, sz), Color(0.92f, 0.72f, 0.18f), metallic = 0.8f, roughness = 0.25f)
                    }
                }
                for (si in 0 until stanchionZ.size - 1) {
                    val midZ = (stanchionZ[si] + stanchionZ[si + 1]) * 0.5f
                    val span = stanchionZ[si + 1] - stanchionZ[si]
                    for (sx in listOf(-0.88f, 0.88f)) {
                        childNodes += colorBox(Size(0.08f, 0.08f, span), Position(sx, 0.68f, midZ), Color(0.78f, 0.08f, 0.16f))
                    }
                }
                safeModel(zone.heroModel, 4.1f, Position(0f, 0f, -4.7f))?.let { childNodes += it }
                // Crimson-trimmed Dais & swaying bronze IPO Bell
                childNodes += colorBox(Size(2.0f, 0.35f, 1.3f), Position(0f, 0.175f, -2.5f), Color(0.86f, 0.79f, 0.68f))
                childNodes += colorBox(Size(1.7f, 0.06f, 1.05f), Position(0f, 0.36f, -2.5f), Color(0.72f, 0.08f, 0.14f))
                val bell = safeModel(zone.brewModel, 1.35f, Position(0f, 0.38f, -2.5f))
                ipoBellNode = bell
                bell?.let { childNodes += it }
                safeModel(zone.decorModelA, 1.6f, Position(-5.6f, 0f, 1.0f), 45f)?.let { childNodes += it }
                // Heritage street lamp posts flanking plaza
                for (lx in listOf(-5.8f, 5.8f)) {
                    childNodes += colorBox(Size(0.16f, 2.8f, 0.16f), Position(lx, 1.4f, 4.0f), Color(0.15f, 0.18f, 0.22f))
                    childNodes += colorBox(Size(0.38f, 0.38f, 0.38f), Position(lx, 2.95f, 4.0f), Color(1.0f, 0.90f, 0.50f))
                }
                // Scrolling LED Stock Ticker frame shifted forward clear of rotunda dome
                childNodes += colorBox(Size(7.2f, 0.82f, 0.22f), Position(0f, 3.72f, -3.72f), Color(0.06f, 0.09f, 0.14f))
                for (ti in -4..4) {
                    val pulse = colorBox(
                        Size(0.52f, 0.42f, 0.06f),
                        Position(ti * 0.74f, 3.72f, -3.58f),
                        if (ti and 1 == 0) Color(0xFF22C55E) else Color(0xFFFACC15)
                    )
                    tickerPulseNodes += pulse
                    childNodes += pulse
                }
            }
        }

        // Animated Steam Puffs over brew station (opaque soft cream cubes)
        for (si in 0 until 3) {
            val puff = colorBox(
                Size(0.24f, 0.24f, 0.24f),
                Position(engineController.brewX, 1.4f + si * 0.45f, engineController.brewZ),
                Color(0.99f, 0.97f, 0.93f)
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

        // Pre-warm crimson urgency floor markers for waiting customers
        repeat(5) {
            val u = colorBox(Size(1.25f, 0.04f, 1.25f), Position(0f, -20f, 0f), Color(0xFFEF4444), roughness = 0.35f)
            urgentPadPool += u
            childNodes += u
        }

        // Brew progress indicator bar/pad around brew station
        val bHalo = colorBox(Size(1.55f, 0.06f, 1.55f), Position(engineController.brewX, -20f, engineController.brewZ), Color(0xFF4ADE80), roughness = 0.3f)
        brewHaloNode = bHalo
        childNodes += bHalo

        // Flying served product arc node
        val prodColor = when (zone.id) {
            0 -> Color(0xFFD97706)
            2 -> Color(0xFFEC4899)
            else -> Color(0xFF38BDF8)
        }
        val fProd = colorBox(Size(0.26f, 0.32f, 0.26f), Position(0f, -20f, 0f), prodColor, roughness = 0.35f)
        flyProductNode = fProd
        childNodes += fProd

        // Tall golden unlock light beam
        val beam = colorBox(Size(1.1f, 5.2f, 1.1f), Position(0f, -20f, 0f), Color(0xFFFDE047), metallic = 0.2f, roughness = 0.2f)
        unlockBeamNode = beam
        childNodes += beam

        // Pre-warm dust/sprint puffs, burst confetti, parabolic coins, shockwaves & sunlit motes
        repeat(14) { i ->
            val col = if (i % 3 == 0) Color(0xFF38BDF8) else if (i % 3 == 1) Color(0xFFFACC15) else Color(0xFFF5E2C4)
            val d = colorBox(Size(0.20f, 0.20f, 0.20f), Position(0f, -20f, 0f), col, roughness = 0.6f)
            dustPool += d
            childNodes += d
        }
        val burstCols = listOf(Color(0xFF4ADE80), Color(0xFFFACC15), Color(0xFFFF6B00), Color(0xFF38BDF8), Color(0xFFEC4899))
        repeat(24) { i ->
            val b = colorBox(Size(0.18f, 0.18f, 0.08f), Position(0f, -20f, 0f), burstCols[i % burstCols.size], roughness = 0.4f)
            burstPool += b
            childNodes += b
        }
        repeat(14) { i ->
            val c = colorBox(Size(0.22f, 0.08f, 0.22f), Position(0f, -20f, 0f), if (i % 3 == 0) Color(0xFF4ADE80) else Color(0xFFFACC15), metallic = 0.7f, roughness = 0.25f)
            coinArcPool += c
            childNodes += c
        }
        repeat(6) { i ->
            val s = colorBox(Size(1.2f, 0.045f, 1.2f), Position(0f, -20f, 0f), if (i % 2 == 0) Color(0xFF4ADE80) else Color(0xFFFACC15), roughness = 0.3f)
            shockwavePool += s
            childNodes += s
        }
        repeat(20) { i ->
            val m = colorBox(Size(0.08f, 0.08f, 0.08f), Position(0f, -20f, 0f), if (i % 2 == 0) Color(0xFFFDE68A) else Color(0xFFFEF3C7), roughness = 0.35f)
            motePool += m
            childNodes += m
        }

        // Foreground street traffic (Auto-Rickshaw & Delivery Scooter cruising past courtyard)
        safeModel("models/vehicles/garage_02_auto_rickshaw.glb", 1.75f, Position(-9f, 0f, 7.1f), 90f)?.let {
            trafficAutoNode = it
            childNodes += it
        }
        safeModel("models/zones/kirana/delivery_scooter.glb", 1.35f, Position(9f, 0f, 8.1f), -90f)?.let {
            trafficScooterNode = it
            childNodes += it
        }

        sceneReady = true
    }

    var lastFrameNanos by remember { mutableLongStateOf(0L) }
    var elapsedSec by remember { mutableFloatStateOf(0f) }
    var lastServedCount by remember { mutableIntStateOf(0) }
    var lastCarriedCount by remember { mutableIntStateOf(0) }
    var lastCashPileCount by remember { mutableIntStateOf(0) }
    var lastCashX by remember { mutableFloatStateOf(engineController.counterX + 1.6f) }
    var lastCashZ by remember { mutableFloatStateOf(engineController.counterZ + 1.0f) }
    var lastRupees by remember { mutableStateOf(500.0) }
    var founderServeAnimTimer by remember { mutableFloatStateOf(0f) }
    var playerSquashImpact by remember { mutableFloatStateOf(0f) }
    var strideStepAccum by remember { mutableFloatStateOf(0f) }
    var padCoinCooldown by remember { mutableFloatStateOf(0f) }
    var cameraTrauma by remember { mutableFloatStateOf(0f) }
    var flyTimer by remember { mutableFloatStateOf(-1f) }
    var flySx by remember { mutableFloatStateOf(0f) }
    var flySz by remember { mutableFloatStateOf(0f) }
    var flyTx by remember { mutableFloatStateOf(0f) }
    var flyTz by remember { mutableFloatStateOf(0f) }
    var beamTimer by remember { mutableFloatStateOf(-1f) }
    var beamX by remember { mutableFloatStateOf(0f) }
    var beamZ by remember { mutableFloatStateOf(0f) }

    val dustTimers = remember { FloatArray(14) { -1f } }
    val dustPos = remember { Array(14) { floatArrayOf(0f, 0f, 0f, 0f, 0f, 0f) } }
    var dustCursor by remember { mutableIntStateOf(0) }

    val burstTimers = remember { FloatArray(24) { -1f } }
    val burstState = remember { Array(24) { floatArrayOf(0f, 0f, 0f, 0f, 0f, 0f) } }
    var burstCursor by remember { mutableIntStateOf(0) }

    val coinTimers = remember { FloatArray(14) { -1f } }
    val coinState = remember { Array(14) { floatArrayOf(0f, 0f, 0f, 0f, 0f, 0f) } } // sx,sy,sz,tx,ty,tz
    var coinCursor by remember { mutableIntStateOf(0) }

    val shockTimers = remember { FloatArray(6) { -1f } }
    val shockPos = remember { Array(6) { floatArrayOf(0f, 0f, 2.2f) } }
    var shockCursor by remember { mutableIntStateOf(0) }

    val prevPadPaid = remember { mutableMapOf<String, Double>() }
    val prevPadUnlocked = remember { mutableMapOf<String, Boolean>() }
    val padPopTimers = remember { mutableMapOf<String, Float>() }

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

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFFF3CD9C))
    ) {
        Scene(
            modifier = Modifier.fillMaxSize(),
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
            val isSprint = s.speedBoostTimer > 0f
            padCoinCooldown = (padCoinCooldown - dt).coerceAtLeast(0f)
            cameraTrauma = (cameraTrauma - dt * 1.9f).coerceAtLeast(0f)

            fun emitShockwave(x: Float, z: Float, maxScale: Float = 2.2f) {
                val idx = shockCursor
                shockCursor = (shockCursor + 1) % shockTimers.size
                shockTimers[idx] = 0f
                shockPos[idx][0] = x
                shockPos[idx][1] = z
                shockPos[idx][2] = maxScale
            }

            fun emitBurst(x: Float, y: Float, z: Float, count: Int = 12) {
                val n = count.coerceAtMost(burstTimers.size)
                for (i in 0 until n) {
                    val idx = burstCursor
                    burstCursor = (burstCursor + 1) % burstTimers.size
                    burstTimers[idx] = 0f
                    val ang = (i.toFloat() / n) * (2f * PI.toFloat())
                    val spd = 1.8f + (i % 3) * 0.7f
                    burstState[idx][0] = x
                    burstState[idx][1] = y
                    burstState[idx][2] = z
                    burstState[idx][3] = cos(ang) * spd
                    burstState[idx][4] = 3.1f + (i % 4) * 0.55f
                    burstState[idx][5] = sin(ang) * spd
                }
            }

            fun emitCoins(sx: Float, sy: Float, sz: Float, tx: Float, ty: Float, tz: Float, count: Int = 4) {
                for (i in 0 until count) {
                    val idx = coinCursor
                    coinCursor = (coinCursor + 1) % coinTimers.size
                    coinTimers[idx] = -i * 0.04f
                    coinState[idx][0] = sx + ((i % 3) - 1) * 0.16f
                    coinState[idx][1] = sy
                    coinState[idx][2] = sz + ((i % 2) - 0.5f) * 0.16f
                    coinState[idx][3] = tx
                    coinState[idx][4] = ty
                    coinState[idx][5] = tz
                }
            }

            // Event triggers for Brew, Serve, Cash Pickup & Pad Drain / Unlock
            if (s.carriedItems > lastCarriedCount) {
                playerSquashImpact = 0.22f
                emitShockwave(engineController.brewX, engineController.brewZ, 1.75f)
                emitBurst(engineController.brewX, 1.0f, engineController.brewZ, 8)
            }
            lastCarriedCount = s.carriedItems

            if (s.customersServed > lastServedCount) {
                founderServeAnimTimer = 0.55f
                playerSquashImpact = -0.18f
                val targetCust = s.customers.firstOrNull { it.served } ?: s.customers.firstOrNull()
                val cx = targetCust?.x ?: 0f
                val cz = targetCust?.z ?: 1.2f
                flyTimer = 0f
                flySx = s.playerX
                flySz = s.playerZ
                flyTx = cx
                flyTz = cz
                emitShockwave(cx, cz, 2.0f)
                emitBurst(cx, 0.9f, cz, 12)
                cameraTrauma = (cameraTrauma + 0.25f).coerceAtMost(1f)
            }
            lastServedCount = s.customersServed

            if (s.cashStacks.size < lastCashPileCount && s.rupees > lastRupees) {
                playerSquashImpact = 0.22f
                emitCoins(lastCashX, 0.4f, lastCashZ, s.playerX, 1.05f, s.playerZ, 6)
                emitShockwave(lastCashX, lastCashZ, 2.0f)
                cameraTrauma = (cameraTrauma + 0.22f).coerceAtMost(1f)
            }
            s.cashStacks.firstOrNull()?.let { firstCash ->
                lastCashX = firstCash.x
                lastCashZ = firstCash.z
            }
            lastCashPileCount = s.cashStacks.size
            lastRupees = s.rupees

            if (founderServeAnimTimer > 0f) {
                founderServeAnimTimer = (founderServeAnimTimer - dt).coerceAtLeast(0f)
            }
            playerSquashImpact += (0f - playerSquashImpact) * (dt * 14f).coerceIn(0f, 1f)

            // Sync Founder using real embedded skeletal GLB animations + squash/stride lean
            founderNode?.let { f ->
                val isMoving = s.playerMoving && s.screen == GameScreen.PLAYING
                val strideY = if (isMoving) abs(sin(elapsedSec * if (isSprint) 16f else 11.5f)) * (if (isSprint) 0.08f else 0.045f) else 0f
                f.position = Position(s.playerX, strideY, s.playerZ)
                val pitch = if (isMoving) (if (isSprint) 9f else 4.5f) else 0f
                f.rotation = Rotation(pitch, s.playerYawDeg, 0f)
                val sy = (1f - playerSquashImpact).coerceIn(0.76f, 1.25f)
                val sxz = 1f / sqrt(sy)
                f.scale = Scale(sxz, sy, sxz)

                if (isMoving) {
                    strideStepAccum += dt * (if (isSprint) 7.5f else 4.6f)
                    if (strideStepAccum >= 1f) {
                        strideStepAccum = 0f
                        val di = dustCursor
                        dustCursor = (dustCursor + 1) % dustTimers.size
                        dustTimers[di] = 0f
                        dustPos[di][0] = s.playerX + sin(elapsedSec * 7f) * 0.18f
                        dustPos[di][1] = 0.08f
                        dustPos[di][2] = s.playerZ + cos(elapsedSec * 7f) * 0.18f
                        dustPos[di][3] = (if (isSprint) -0.4f else 0.15f)
                        dustPos[di][4] = 0.55f
                        dustPos[di][5] = 0f
                    }
                }

                val clip = when {
                    isMoving -> "Walk"
                    founderServeAnimTimer > 0f -> "Serve"
                    else -> "Idle"
                }
                applyClip(f, clip, elapsedSec * if (isMoving) (if (isSprint) 1.45f else 1.15f) else 1.0f)
            }

            // Radial Brew progress halo under Founder at brew station
            brewHaloNode?.let { halo ->
                if (s.brewProgress > 0.02f && s.carriedItems < s.carryCapacity) {
                    halo.position = Position(engineController.brewX, 0.045f, engineController.brewZ)
                    val sc = 0.45f + s.brewProgress * 0.78f
                    halo.scale = Scale(sc, 1f, sc)
                    halo.rotation = Rotation(0f, elapsedSec * 90f, 0f)
                } else {
                    halo.position = Position(engineController.brewX, -20f, engineController.brewZ)
                }
            }

            // Sync carried stage item stack above founder hands
            carriedCupNode?.let { c ->
                if (s.carriedItems > 0) {
                    val rad = Math.toRadians(s.playerYawDeg.toDouble())
                    c.position = Position(
                        s.playerX + sin(rad).toFloat() * 0.36f,
                        1.32f + sin(elapsedSec * 7f) * 0.045f,
                        s.playerZ + cos(rad).toFloat() * 0.36f
                    )
                    c.rotation = Rotation(0f, elapsedSec * 55f, 0f)
                    val carryScale = (0.85f + s.carriedItems * 0.07f).coerceAtMost(1.25f)
                    c.scale = Scale(carryScale, carryScale, carryScale)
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
                val ps = (1f - phase * 0.55f).coerceIn(0.35f, 1.15f)
                puff.scale = Scale(ps, ps, ps)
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
                cell.position = Position((idx - 4) * 0.74f, 3.72f, if (wave) -3.58f else -20f)
            }

            // Foreground Indian street traffic cruising smoothly across foreground road
            trafficAutoNode?.let { auto ->
                val ax = ((elapsedSec * 3.8f) % 24f) - 12f
                auto.position = Position(ax, abs(sin(elapsedSec * 16f)) * 0.025f, 7.1f)
            }
            trafficScooterNode?.let { scoot ->
                val sx = 12f - ((elapsedSec * 5.2f + 7f) % 24f)
                scoot.position = Position(sx, abs(sin(elapsedSec * 18f)) * 0.025f, 8.1f)
            }

            // Cozy street-level 3/4 vista on Home screen + smooth isometric gameplay follow + trauma shake
            if (s.screen == GameScreen.HOME) {
                cameraNode.position = Position(4.8f, 5.2f, 8.2f)
                cameraNode.lookAt(Position(-0.2f, 1.2f, -1.2f))
            } else {
                val shakeAmp = cameraTrauma * cameraTrauma * 0.32f
                val shX = if (shakeAmp > 0.002f) sin(elapsedSec * 47f) * shakeAmp else 0f
                val shY = if (shakeAmp > 0.002f) cos(elapsedSec * 53f) * shakeAmp else 0f
                cameraNode.position = Position(s.playerX * 0.55f + 2.5f + shX, 10.4f + shY, s.playerZ * 0.45f + 10.4f)
                cameraNode.lookAt(Position(s.playerX * 0.55f, 0.4f, s.playerZ * 0.45f))
            }

            // Sync Customer Pool with embedded glTF skeletal Walk / Idle / Celebrate + Celebrate Hop + Urgent Pad
            var normalIdx = 0
            var vipUsed = false
            var urgentIdx = 0
            for (agent in s.customers) {
                val clip = when {
                    agent.served && agent.leaving -> "Celebrate"
                    agent.isWalking -> "Walk"
                    else -> "Idle"
                }
                val clipTime = elapsedSec + agent.id * 0.37f
                val ratio = if (agent.maxPatience > 0f) agent.patience / agent.maxPatience else 1f
                val joyHop = if (agent.served && agent.leaving) abs(sin((elapsedSec + agent.id) * 9.5f)) * 0.22f
                else if (!agent.isWalking && !agent.served && ratio < 0.38f) abs(sin((elapsedSec + agent.id) * 11f)) * 0.06f
                else 0f

                if (!agent.isWalking && !agent.served && ratio < 0.38f && urgentIdx < urgentPadPool.size) {
                    urgentPadPool[urgentIdx].apply {
                        position = Position(agent.x, 0.03f, agent.z)
                        val p = 0.85f + sin(elapsedSec * 10f + agent.id) * 0.16f
                        scale = Scale(p, 1f, p)
                    }
                    urgentIdx++
                }

                if (agent.isVip && !vipUsed) {
                    vipPoolNode.value?.let { node ->
                        node.position = Position(agent.x, joyHop, agent.z)
                        node.rotation = Rotation(0f, agent.yawDeg, 0f)
                        applyClip(node, clip, clipTime)
                    }
                    vipUsed = true
                } else if (normalIdx < customerPool.size) {
                    customerPool[normalIdx].let { node ->
                        node.position = Position(agent.x, joyHop, agent.z)
                        node.rotation = Rotation(0f, agent.yawDeg, 0f)
                        applyClip(node, clip, clipTime)
                    }
                    normalIdx++
                }
            }
            for (i in normalIdx until customerPool.size) {
                customerPool[i].position = Position(0f, -20f, 0f)
            }
            for (i in urgentIdx until urgentPadPool.size) {
                urgentPadPool[i].position = Position(0f, -20f, 0f)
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

            // Sync Floor Pads, draining gold coins, unlock golden beam + spring pop-in & animated staff GLBs
            s.pads.forEachIndexed { idx, pad ->
                val oldPaid = prevPadPaid[pad.id] ?: pad.paid
                val oldUnlocked = prevPadUnlocked[pad.id] ?: pad.unlocked
                if (!pad.unlocked && pad.paid > oldPaid && padCoinCooldown <= 0f) {
                    padCoinCooldown = 0.09f
                    emitCoins(s.playerX, 1.0f, s.playerZ, pad.x, 0.2f, pad.z, 2)
                }
                if (!oldUnlocked && pad.unlocked) {
                    beamTimer = 0f
                    beamX = pad.x
                    beamZ = pad.z
                    padPopTimers[pad.id] = 0f
                    emitShockwave(pad.x, pad.z, 2.5f)
                    emitBurst(pad.x, 0.6f, pad.z, 20)
                    cameraTrauma = (cameraTrauma + 0.42f).coerceAtMost(1f)
                }
                prevPadPaid[pad.id] = pad.paid
                prevPadUnlocked[pad.id] = pad.unlocked

                val draining = !pad.unlocked && pad.paid > 0.0 && hypot(s.playerX - pad.x, s.playerZ - pad.z) < 2.2f
                padRingNodes[pad.id]?.position = if (pad.unlocked) Position(pad.x, -20f, pad.z) else Position(pad.x, 0.02f, pad.z)
                padBeaconNodes[pad.id]?.apply {
                    position = if (pad.unlocked) Position(pad.x, -20f, pad.z) else Position(pad.x, 0.92f + sin(elapsedSec * (if (draining) 9f else 4f) + idx) * 0.14f, pad.z)
                    rotation = Rotation(45f, elapsedSec * (if (draining) 260f else 90f), 45f)
                }
                val propNode = padPropNodes[pad.id]
                val showProp = pad.unlocked && pad.category != PadCategory.NEXT_ZONE && pad.category != PadCategory.IPO_BELL
                if (propNode != null) {
                    if (showProp) {
                        val pt = padPopTimers[pad.id]
                        if (pt != null) {
                            val nextT = pt + dt
                            if (nextT >= 0.44f) {
                                padPopTimers.remove(pad.id)
                                propNode.scale = Scale(1f, 1f, 1f)
                            } else {
                                padPopTimers[pad.id] = nextT
                                val u = nextT / 0.44f
                                val popS = if (u < 0.72f) (u / 0.72f) * 1.18f else 1.18f - ((u - 0.72f) / 0.28f) * 0.18f
                                propNode.scale = Scale(popS, popS, popS)
                            }
                        }
                        val staffBob = if (pad.category.name.startsWith("STAFF_")) abs(sin(elapsedSec * 4.2f + idx)) * 0.03f else 0f
                        propNode.position = Position(pad.x, staffBob, pad.z)
                        if (pad.category.name.startsWith("STAFF_")) {
                            val staffClip = if (pad.category == PadCategory.STAFF_CHAI_MASTER || pad.category == PadCategory.STAFF_CASHIER) "Serve" else "Idle"
                            applyClip(propNode, staffClip, elapsedSec + idx * 0.5f)
                        }
                    } else {
                        propNode.position = Position(pad.x, -20f, pad.z)
                    }
                }
            }

            // Step Pooled VFX Nodes (Zero allocations)
            flyProductNode?.let { fn ->
                if (flyTimer >= 0f) {
                    flyTimer += dt
                    val u = flyTimer / 0.36f
                    if (u >= 1f) {
                        flyTimer = -1f
                        fn.position = Position(0f, -20f, 0f)
                    } else {
                        fn.position = Position(
                            flySx + (flyTx - flySx) * u,
                            1.1f + sin(u * PI.toFloat()) * 1.2f,
                            flySz + (flyTz - flySz) * u
                        )
                        fn.rotation = Rotation(elapsedSec * 480f, elapsedSec * 620f, 0f)
                    }
                }
            }

            unlockBeamNode?.let { bm ->
                if (beamTimer >= 0f) {
                    beamTimer += dt
                    val u = beamTimer / 0.72f
                    if (u >= 1f) {
                        beamTimer = -1f
                        bm.position = Position(0f, -20f, 0f)
                    } else {
                        val w = 0.65f + u * 1.1f
                        bm.position = Position(beamX, 2.6f, beamZ)
                        bm.scale = Scale(w, 1f + (1f - u) * 0.3f, w)
                    }
                }
            }

            for (i in dustTimers.indices) {
                val t = dustTimers[i]
                if (t < 0f) continue
                val nextT = t + dt
                if (nextT >= 0.38f) {
                    dustTimers[i] = -1f
                    dustPool[i].position = Position(0f, -20f, 0f)
                } else {
                    dustTimers[i] = nextT
                    val u = nextT / 0.38f
                    val st = dustPos[i]
                    st[1] += st[4] * dt
                    dustPool[i].position = Position(st[0], st[1], st[2])
                    val sc = (1f - u * 0.65f).coerceAtLeast(0.1f)
                    dustPool[i].scale = Scale(sc, sc, sc)
                    dustPool[i].rotation = Rotation(elapsedSec * 180f, elapsedSec * 240f, 0f)
                }
            }

            for (i in burstTimers.indices) {
                val t = burstTimers[i]
                if (t < 0f) continue
                val nextT = t + dt
                if (nextT >= 0.75f) {
                    burstTimers[i] = -1f
                    burstPool[i].position = Position(0f, -20f, 0f)
                } else {
                    burstTimers[i] = nextT
                    val st = burstState[i]
                    st[4] -= 9.5f * dt
                    st[0] += st[3] * dt
                    st[1] += st[4] * dt
                    st[2] += st[5] * dt
                    if (st[1] < 0.06f) {
                        st[1] = 0.06f
                        st[4] *= -0.35f
                    }
                    val u = nextT / 0.75f
                    val sc = (1f - u * 0.7f).coerceAtLeast(0.1f)
                    burstPool[i].position = Position(st[0], st[1], st[2])
                    burstPool[i].scale = Scale(sc, sc, sc)
                    burstPool[i].rotation = Rotation(elapsedSec * 360f, elapsedSec * 420f, 0f)
                }
            }

            for (i in coinTimers.indices) {
                val t = coinTimers[i]
                if (t == -1f) continue
                val nextT = t + dt
                if (nextT < 0f) {
                    coinTimers[i] = nextT
                    continue
                }
                val u = nextT / 0.42f
                if (u >= 1f) {
                    coinTimers[i] = -1f
                    coinArcPool[i].position = Position(0f, -20f, 0f)
                } else {
                    coinTimers[i] = nextT
                    val st = coinState[i]
                    coinArcPool[i].position = Position(
                        st[0] + (st[3] - st[0]) * u,
                        st[1] + (st[4] - st[1]) * u + sin(u * PI.toFloat()) * 1.15f,
                        st[2] + (st[5] - st[2]) * u
                    )
                    coinArcPool[i].rotation = Rotation(90f, elapsedSec * 520f, 0f)
                }
            }

            for (i in shockTimers.indices) {
                val t = shockTimers[i]
                if (t < 0f) continue
                val nextT = t + dt
                val u = nextT / 0.46f
                if (u >= 1f) {
                    shockTimers[i] = -1f
                    shockwavePool[i].position = Position(0f, -20f, 0f)
                } else {
                    shockTimers[i] = nextT
                    val sc = 0.25f + (shockPos[i][2] - 0.25f) * (1f - (1f - u) * (1f - u))
                    shockwavePool[i].position = Position(shockPos[i][0], 0.04f, shockPos[i][1])
                    shockwavePool[i].scale = Scale(sc, 1f - u * 0.5f, sc)
                }
            }

            val fest = s.riskEvent == RiskEventType.FESTIVAL_SURGE
            motePool.forEachIndexed { idx, mote ->
                val phase = idx * 0.85f + elapsedSec * (0.75f + (idx % 3) * 0.25f)
                val bx = ((idx % 5) - 2) * 2.6f
                val bz = -3.8f + (idx / 5) * 2.2f
                mote.position = Position(bx + sin(phase) * 0.45f, 1.1f + sin(phase * 1.3f) * 0.35f, bz + cos(phase * 0.9f) * 0.45f)
                mote.rotation = Rotation(elapsedSec * 90f, elapsedSec * 120f, 0f)
                val sc = if (fest) 1.5f else 0.85f
                mote.scale = Scale(sc, sc, sc)
            }

            // Sync Risk Event props
            investorVanNode?.position = if (s.riskEvent == RiskEventType.INVESTOR_VAN) Position(-4.6f, 0f, 6.0f) else Position(-4.6f, -20f, 6.0f)
            festivalArchNode?.position = if (fest) Position(3.6f, 0f, -3.5f) else Position(3.6f, -20f, -3.5f)
        }
        )

        if (!sceneReady) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color(0xEE1A0F0A)),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    modifier = Modifier
                        .clip(RoundedCornerShape(18.dp))
                        .background(Color(0xFF1A243B))
                        .border(2.dp, Color(0xFFF4B400), RoundedCornerShape(18.dp))
                        .padding(horizontal = 24.dp, vertical = 18.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    CircularProgressIndicator(color = Color(0xFFFF6B00), strokeWidth = 3.5.dp)
                    Spacer(Modifier.height(12.dp))
                    Text(
                        text = "Opening ${zone.name}...",
                        color = Color(0xFFFFF8EC),
                        fontSize = 14.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                }
            }
        }
    }
}

