package com.bharattycoon.chaitoipo.ui

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import com.bharattycoon.chaitoipo.game.TycoonEngine
import com.bharattycoon.chaitoipo.model.BharatCatalog
import com.bharattycoon.chaitoipo.model.GameScreen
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
import kotlin.math.sin

/**
 * Native Google Filament / SceneView 3D Viewport rendering all real .glb models
 * from the shared root /assets/models/ directory.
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
        intensity = 110_000f
        position = Position(6f, 14f, 8f)
        lookAt(Position(0f, 0f, 0f))
    }

    // Dynamic pooled GLB actor nodes synced every frame
    var founderNode by remember { mutableStateOf<ModelNode?>(null) }
    var carriedCupNode by remember { mutableStateOf<ModelNode?>(null) }
    var investorVanNode by remember { mutableStateOf<ModelNode?>(null) }
    var festivalArchNode by remember { mutableStateOf<ModelNode?>(null) }

    val customerPool = remember { mutableStateListOf<ModelNode>() }
    val vipPoolNode = remember { mutableStateOf<ModelNode?>(null) }
    val cashPool = remember { mutableStateListOf<ModelNode>() }
    val padRingNodes = remember { mutableStateMapOf<String, ModelNode>() }
    val padPropNodes = remember { mutableStateMapOf<String, ModelNode>() }

    // Rebuild static zone architecture whenever activeZoneId or equippedVehicleId changes
    val sceneKey = "${snapshot.activeZoneId}_${snapshot.equippedVehicleId}"
    val childNodes = rememberNodes { }

    LaunchedEffect(sceneKey) {
        childNodes.clear()
        customerPool.clear()
        cashPool.clear()
        padRingNodes.clear()
        padPropNodes.clear()

        fun safeModel(asset: String, targetUnits: Float, pos: Position, rotY: Float = 0f): ModelNode? {
            return try {
                ModelNode(
                    modelInstance = modelLoader.createModelInstance(assetFileLocation = asset),
                    scaleToUnits = targetUnits,
                    centerOrigin = Position(0f, -1f, 0f)
                ).apply {
                    position = pos
                    rotation = Rotation(0f, rotY, 0f)
                }
            } catch (_: Exception) {
                null
            }
        }

        // Ground courtyard slab
        val groundColor = Color(
            red = ((zone.groundColorHex shr 16) and 0xFF) / 255f,
            green = ((zone.groundColorHex shr 8) and 0xFF) / 255f,
            blue = (zone.groundColorHex and 0xFF) / 255f,
            alpha = 1f
        )
        childNodes += CubeNode(
            engine = filamentEngine,
            size = Size(18f, 0.25f, 18f),
            center = Position(0f, -0.125f, 0f),
            materialInstance = materialLoader.createColorInstance(
                color = groundColor,
                metallic = 0.0f,
                roughness = 0.88f,
                reflectance = 0.15f
            )
        )

        // Foreground asphalt road strip
        childNodes += CubeNode(
            engine = filamentEngine,
            size = Size(18f, 0.28f, 3.2f),
            center = Position(0f, -0.12f, 7.2f),
            materialInstance = materialLoader.createColorInstance(
                color = Color(0.22f, 0.23f, 0.26f, 1f),
                metallic = 0.0f,
                roughness = 0.92f,
                reflectance = 0.1f
            )
        )

        // Hero zone canopy/building, brew station, serving counter
        safeModel(zone.heroModel, 3.4f, Position(0f, 0f, -2.5f))?.let { childNodes += it }
        safeModel(zone.brewModel, 1.5f, Position(engineController.brewX, 0f, engineController.brewZ))?.let { childNodes += it }
        safeModel(zone.counterModel, 1.25f, Position(engineController.counterX, 0f, engineController.counterZ))?.let { childNodes += it }

        // Status Garage vehicle showcase
        safeModel(vehicle.modelAsset, 2.3f, Position(engineController.garageX, 0f, engineController.garageZ), 32f)?.let {
            childNodes += it
        }

        // Founder character + carried kulhad stack
        val founder = safeModel("models/characters/founder.glb", 1.75f, Position(snapshot.playerX, 0f, snapshot.playerZ))
        founderNode = founder
        founder?.let { childNodes += it }

        val carried = safeModel("models/zones/tapri/clay_kulhad_stack.glb", 0.55f, Position(0f, -20f, 0f))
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

        // Floor upgrade pads & their unlockable prop/staff GLBs
        snapshot.pads.forEach { pad ->
            safeModel("models/props/floor_upgrade_pad.glb", 1.55f, Position(pad.x, 0.02f, pad.z))?.let { ring ->
                padRingNodes[pad.id] = ring
                childNodes += ring
            }
            safeModel(pad.modelAsset, 1.65f, Position(pad.x, -20f, pad.z))?.let { prop ->
                padPropNodes[pad.id] = prop
                childNodes += prop
            }
        }
    }

    var lastFrameNanos by remember { mutableLongStateOf(0L) }
    var elapsedSec by remember { mutableFloatStateOf(0f) }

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

            // Sync Founder transform + walk bob
            founderNode?.let { f ->
                val isMoving = kotlin.math.hypot(engineController.joyX, engineController.joyY) > 0.1f && s.screen == GameScreen.PLAYING
                val bobY = if (isMoving) kotlin.math.abs(sin(elapsedSec * 12f)) * 0.14f else 0f
                f.position = Position(s.playerX, bobY, s.playerZ)
                f.rotation = Rotation(0f, s.playerYawDeg, 0f)
            }

            // Sync carried kulhad stack above founder hands
            carriedCupNode?.let { c ->
                if (s.carriedItems > 0) {
                    c.position = Position(s.playerX, 1.35f, s.playerZ + 0.35f)
                    c.rotation = Rotation(0f, elapsedSec * 55f, 0f)
                } else {
                    c.position = Position(0f, -20f, 0f)
                }
            }

            // Smooth isometric follow camera (subtle orbit on Home screen)
            if (s.screen == GameScreen.HOME) {
                val orbitX = sin(elapsedSec * 0.35f) * 3.0f
                cameraNode.position = Position(orbitX, 10.5f, 11.5f)
                cameraNode.lookAt(Position(0f, 0.6f, -0.5f))
            } else {
                cameraNode.position = Position(s.playerX * 0.55f, 11.2f, s.playerZ * 0.45f + 11.2f)
                cameraNode.lookAt(Position(s.playerX * 0.55f, 0.4f, s.playerZ * 0.45f))
            }

            // Sync Customer Pool
            var normalIdx = 0
            var vipUsed = false
            for (agent in s.customers) {
                if (agent.isVip && !vipUsed) {
                    vipPoolNode.value?.apply {
                        position = Position(agent.x, 0f, agent.z)
                        rotation = Rotation(0f, if (agent.leaving) 180f else 0f, 0f)
                    }
                    vipUsed = true
                } else if (normalIdx < customerPool.size) {
                    customerPool[normalIdx].apply {
                        position = Position(agent.x, 0f, agent.z)
                        rotation = Rotation(0f, if (agent.leaving) 180f else 0f, 0f)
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

            // Sync Floor Pads (show pad ring while locked, show unlocked prop/staff when bought)
            s.pads.forEach { pad ->
                padRingNodes[pad.id]?.position = if (pad.unlocked) Position(pad.x, -20f, pad.z) else Position(pad.x, 0.02f, pad.z)
                padPropNodes[pad.id]?.position = if (pad.unlocked) Position(pad.x, 0f, pad.z) else Position(pad.x, -20f, pad.z)
            }

            // Sync Risk Event props
            investorVanNode?.position = if (s.riskEvent == RiskEventType.INVESTOR_VAN) Position(-4.6f, 0f, 6.0f) else Position(-4.6f, -20f, 6.0f)
            festivalArchNode?.position = if (s.riskEvent == RiskEventType.FESTIVAL_SURGE) Position(3.6f, 0f, -3.5f) else Position(3.6f, -20f, -3.5f)
        }
    )
}
