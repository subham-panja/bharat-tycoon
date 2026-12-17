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

        // Ground courtyard slab + terracotta plaza curb + checkerboard stone accent tiles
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
        for (tx in -3..3) {
            for (tz in -2..2) {
                if ((tx + tz) and 1 == 1) {
                    childNodes += CubeNode(
                        engine = filamentEngine,
                        size = Size(2.1f, 0.015f, 2.1f),
                        center = Position(tx * 2.3f, 0.006f, tz * 2.3f - 0.5f),
                        materialInstance = materialLoader.createColorInstance(
                            color = Color(0.76f, 0.48f, 0.30f, 0.4f),
                            metallic = 0.0f,
                            roughness = 0.9f,
                            reflectance = 0.1f
                        )
                    )
                }
            }
        }
        // Terracotta courtyard curb
        childNodes += CubeNode(
            engine = filamentEngine,
            size = Size(18f, 0.22f, 0.4f),
            center = Position(0f, 0.09f, 5.8f),
            materialInstance = materialLoader.createColorInstance(
                color = Color(0.72f, 0.42f, 0.28f, 1f),
                metallic = 0.0f,
                roughness = 0.85f,
                reflectance = 0.12f
            )
        )

        // Foreground asphalt road strip + painted queue footprints lane
        childNodes += CubeNode(
            engine = filamentEngine,
            size = Size(18f, 0.28f, 3.2f),
            center = Position(0f, -0.12f, 7.6f),
            materialInstance = materialLoader.createColorInstance(
                color = Color(0.22f, 0.23f, 0.26f, 1f),
                metallic = 0.0f,
                roughness = 0.92f,
                reflectance = 0.1f
            )
        )
        for (qz in listOf(1.6f, 2.6f, 3.6f, 4.6f)) {
            childNodes += CubeNode(
                engine = filamentEngine,
                size = Size(1.1f, 0.02f, 0.55f),
                center = Position(0f, 0.018f, qz),
                materialInstance = materialLoader.createColorInstance(
                    color = Color(1f, 0.97f, 0.88f, 1f),
                    metallic = 0.0f,
                    roughness = 0.9f,
                    reflectance = 0.1f
                )
            )
        }

        // Surrounding Indian bazaar shophouses + balconies + marigold spheres
        for ((idx, bx) in listOf(-5.6f, 0f, 5.6f).withIndex()) {
            childNodes += CubeNode(
                engine = filamentEngine,
                size = Size(4.6f, 5.0f, 3.4f),
                center = Position(bx, 2.5f, -8.6f),
                materialInstance = materialLoader.createColorInstance(
                    color = if (idx % 2 == 0) Color(0.89f, 0.72f, 0.54f, 1f) else Color(0.84f, 0.64f, 0.45f, 1f),
                    metallic = 0.0f,
                    roughness = 0.85f,
                    reflectance = 0.12f
                )
            )
            childNodes += CubeNode(
                engine = filamentEngine,
                size = Size(3.8f, 0.22f, 1.2f),
                center = Position(bx, 2.25f, -6.5f),
                materialInstance = materialLoader.createColorInstance(
                    color = if (idx % 2 == 0) Color(0.06f, 0.46f, 0.56f, 1f) else Color(0.92f, 0.35f, 0.06f, 1f),
                    metallic = 0.0f,
                    roughness = 0.65f,
                    reflectance = 0.2f
                )
            )
            childNodes += CubeNode(
                engine = filamentEngine,
                size = Size(2.6f, 0.48f, 0.7f),
                center = Position(bx, 3.65f, -6.7f),
                materialInstance = materialLoader.createColorInstance(
                    color = Color(0.47f, 0.21f, 0.06f, 1f),
                    metallic = 0.0f,
                    roughness = 0.78f,
                    reflectance = 0.12f
                )
            )
        }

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

            // Sync carried kulhad stack above founder hands
            carriedCupNode?.let { c ->
                if (s.carriedItems > 0) {
                    c.position = Position(s.playerX, 1.35f, s.playerZ + 0.35f)
                    c.rotation = Rotation(0f, elapsedSec * 55f, 0f)
                } else {
                    c.position = Position(0f, -20f, 0f)
                }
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

            // Sync Floor Pads & animate hired staff GLBs (Serve / Idle)
            s.pads.forEachIndexed { idx, pad ->
                padRingNodes[pad.id]?.position = if (pad.unlocked) Position(pad.x, -20f, pad.z) else Position(pad.x, 0.02f, pad.z)
                val propNode = padPropNodes[pad.id]
                propNode?.position = if (pad.unlocked) Position(pad.x, 0f, pad.z) else Position(pad.x, -20f, pad.z)
                if (pad.unlocked && pad.category.name.startsWith("STAFF_")) {
                    val staffClip = if (pad.category.name == "STAFF_CHAI_MASTER" || pad.category.name == "STAFF_CASHIER") "Serve" else "Idle"
                    applyClip(propNode, staffClip, elapsedSec + idx * 0.5f)
                }
            }

            // Sync Risk Event props
            investorVanNode?.position = if (s.riskEvent == RiskEventType.INVESTOR_VAN) Position(-4.6f, 0f, 6.0f) else Position(-4.6f, -20f, 6.0f)
            festivalArchNode?.position = if (s.riskEvent == RiskEventType.FESTIVAL_SURGE) Position(3.6f, 0f, -3.5f) else Position(3.6f, -20f, -3.5f)
        }
    )
}
