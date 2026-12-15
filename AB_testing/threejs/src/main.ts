import './styles.css';
import { BharatTycoonWorld } from './game/world';
import { GameHudController } from './ui/hud';

const mountEl = document.getElementById('canvas-mount')!;
const labelsEl = document.getElementById('world-labels')!;
const hudRoot = document.getElementById('hud-root')!;

let hud: GameHudController;

const world = new BharatTycoonWorld(mountEl, labelsEl, {
  onHudUpdate: (snap) => {
    if (hud) hud.update(snap);
  },
  onOpenDealModal: (offer) => {
    if (hud) hud.openDealModal(offer);
  },
  onOpenIpoModal: () => {
    if (hud) hud.openIpoModal();
  },
});

hud = new GameHudController(hudRoot, world);

const params = new URLSearchParams(window.location.search);
if (params.get('autostart') === '1') {
  world.setPhase('playing');
}

// Expose read-only inspection handle for verification without cluttering UI
(window as unknown as Record<string, unknown>).__BHARAT_WORLD__ = world;
