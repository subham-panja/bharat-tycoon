import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';
import '../game/tycoon_state.dart';

/// Embedded offline HTTP asset server + WebView hosting the real Three.js .glb renderer
/// so Flutter + Flame renders every shared /assets/models/**/*.glb model inside the APK.
class GlbStageView extends StatefulWidget {
  final TycoonState state;
  const GlbStageView({super.key, required this.state});

  @override
  State<GlbStageView> createState() => _GlbStageViewState();
}

class _GlbStageViewState extends State<GlbStageView> {
  HttpServer? _server;
  WebViewController? _controller;
  bool _pageReady = false;
  bool _showLoader = true;
  Timer? _syncTimer;
  Timer? _fallbackTimer;

  @override
  void initState() {
    super.initState();
    _bootLocalServer();
    _syncTimer = Timer.periodic(const Duration(milliseconds: 50), (_) => _pushSnapshot());
    // Never leave player blocked on a spinner even on slow devices
    _fallbackTimer = Timer(const Duration(seconds: 3), () {
      if (mounted && _showLoader) {
        setState(() => _showLoader = false);
      }
    });
  }

  Future<void> _bootLocalServer() async {
    try {
      final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
      _server = server;
      server.listen((HttpRequest req) async {
        try {
          var reqPath = req.uri.path;
          if (reqPath == '/' || reqPath.isEmpty) {
            reqPath = '/assets/web3d/scene3d.html';
          }
          final assetKey = reqPath.startsWith('/assets/') ? reqPath.substring(1) : 'assets$reqPath';
          final data = await rootBundle.load(assetKey);
          final bytes = data.buffer.asUint8List();

          if (assetKey.endsWith('.html')) {
            req.response.headers.contentType = ContentType.html;
          } else if (assetKey.endsWith('.js') || assetKey.endsWith('.mjs')) {
            req.response.headers.contentType = ContentType('application', 'javascript', charset: 'utf-8');
          } else if (assetKey.endsWith('.glb')) {
            req.response.headers.contentType = ContentType('model', 'gltf-binary');
          } else if (assetKey.endsWith('.png')) {
            req.response.headers.contentType = ContentType('image', 'png');
          }
          req.response.headers.set('Access-Control-Allow-Origin', '*');
          req.response.add(bytes);
        } catch (_) {
          req.response.statusCode = HttpStatus.notFound;
        } finally {
          await req.response.close();
        }
      });

      final controller = WebViewController()
        ..setJavaScriptMode(JavaScriptMode.unrestricted)
        ..setBackgroundColor(const Color(0xFFF3CD9C))
        ..setNavigationDelegate(
          NavigationDelegate(
            onPageFinished: (_) {
              _pageReady = true;
              _pushSnapshot();
              if (mounted) {
                setState(() => _showLoader = false);
              }
            },
            onWebResourceError: (_) {
              if (mounted) {
                setState(() => _showLoader = false);
              }
            },
          ),
        )
        ..loadRequest(Uri.parse('http://127.0.0.1:${server.port}/assets/web3d/scene3d.html'));

      if (mounted) {
        setState(() => _controller = controller);
      }
    } catch (_) {
      if (mounted) {
        setState(() => _showLoader = false);
      }
    }
  }

  void _pushSnapshot() {
    final c = _controller;
    if (!_pageReady || c == null) return;
    final s = widget.state;
    final payload = jsonEncode({
      'phase': s.phase.name,
      'zoneId': s.activeZoneId,
      'vehicleId': s.equippedVehicleId,
      'playerX': s.playerX,
      'playerZ': s.playerY,
      'playerYaw': s.playerYawDeg,
      'playerMoving': s.playerMoving,
      'sprint': s.speedBoostTimer > 0,
      'brewProgress': s.brewProgress,
      'rupees': s.rupees,
      'carriedItems': s.carriedItems,
      'customersServed': s.customersServed,
      'riskEvent': s.riskEvent.name,
      'pads': s.currentPads
          .map((p) => {
                'id': p.id,
                'kind': p.kind.name,
                'x': p.x,
                'z': p.y,
                'paid': p.paid,
                'cost': p.cost,
                'unlocked': p.unlocked,
                'modelAsset': p.modelAsset,
              })
          .toList(),
      'customers': s.customers
          .map((cu) => {
                'id': cu.id,
                'x': cu.x,
                'z': cu.y,
                'yaw': cu.yawDeg,
                'isVip': cu.isVip,
                'walking': cu.isWalking,
                'served': cu.served,
                'patienceRatio': cu.maxPatience > 0 ? (cu.patience / cu.maxPatience).clamp(0.0, 1.0) : 1.0,
              })
          .toList(),
      'cashPiles': s.cashPiles
          .map((cp) => {
                'id': cp.id,
                'x': cp.x,
                'z': cp.y,
              })
          .toList(),
    });
    c.runJavaScript('if (window.syncTycoonState) window.syncTycoonState($payload);');
  }

  @override
  void dispose() {
    _syncTimer?.cancel();
    _fallbackTimer?.cancel();
    _server?.close(force: true);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final controller = _controller;
    return Stack(
      children: [
        if (controller == null)
          const ColoredBox(color: Color(0xFFF3CD9C))
        else
          IgnorePointer(child: WebViewWidget(controller: controller)),
        if (_showLoader)
          const Positioned.fill(
            child: IgnorePointer(
              child: ColoredBox(
                color: Color(0xFFF3CD9C),
                child: Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      CircularProgressIndicator(color: Color(0xFFFF6B00)),
                      SizedBox(height: 12),
                      Text(
                        'Opening Chai Tapri...',
                        style: TextStyle(
                          color: Color(0xFF4A250C),
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          decoration: TextDecoration.none,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
      ],
    );
  }
}
