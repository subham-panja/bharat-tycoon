import * as THREE from 'three';
import { computeParabolicArcPoint } from './vfxMath';

interface ShockwaveSlot {
  active: boolean;
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  dur: number;
  maxScale: number;
}

interface BurstSlot {
  active: boolean;
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vel: THREE.Vector3;
  age: number;
  dur: number;
  gravity: number;
  rotSpeed: number;
}

interface ArcSlot {
  active: boolean;
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  from: THREE.Vector3;
  to: THREE.Vector3;
  targetObj: THREE.Object3D | null;
  age: number;
  dur: number;
  arcH: number;
  spin: boolean;
}

interface BeamSlot {
  active: boolean;
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  dur: number;
}

interface PopTween {
  obj: THREE.Object3D;
  age: number;
  dur: number;
}

export class VfxPoolSystem {
  private root = new THREE.Group();
  private shockwaves: ShockwaveSlot[] = [];
  private bursts: BurstSlot[] = [];
  private arcs: ArcSlot[] = [];
  private beams: BeamSlot[] = [];
  private motes: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; base: THREE.Vector3; phase: number }> = [];
  private popTweens: PopTween[] = [];

  private shockwaveCursor = 0;
  private burstCursor = 0;
  private arcCursor = 0;
  private beamCursor = 0;

  constructor(scene: THREE.Scene) {
    scene.add(this.root);

    const ringGeo = new THREE.RingGeometry(0.42, 0.58, 28);
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#facc15',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      this.root.add(mesh);
      this.shockwaves.push({ active: false, mesh, mat, age: 0, dur: 0.5, maxScale: 3 });
    }

    const burstGeo = new THREE.SphereGeometry(0.095, 7, 6);
    for (let i = 0; i < 80; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(burstGeo, mat);
      mesh.visible = false;
      this.root.add(mesh);
      this.bursts.push({
        active: false,
        mesh,
        mat,
        vel: new THREE.Vector3(),
        age: 0,
        dur: 0.6,
        gravity: 9.8,
        rotSpeed: 6,
      });
    }

    const coinGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.055, 12);
    for (let i = 0; i < 28; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: '#facc15',
        emissive: '#d97706',
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.65,
      });
      const mesh = new THREE.Mesh(coinGeo, mat);
      mesh.visible = false;
      this.root.add(mesh);
      this.arcs.push({
        active: false,
        mesh,
        mat,
        from: new THREE.Vector3(),
        to: new THREE.Vector3(),
        targetObj: null,
        age: 0,
        dur: 0.36,
        arcH: 1.5,
        spin: true,
      });
    }

    const beamGeo = new THREE.CylinderGeometry(0.18, 0.68, 4.6, 16, 1, true);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#fde047',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(beamGeo, mat);
      mesh.visible = false;
      this.root.add(mesh);
      this.beams.push({ active: false, mesh, mat, age: 0, dur: 0.78 });
    }

    const moteGeo = new THREE.SphereGeometry(0.036, 6, 6);
    for (let i = 0; i < 22; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#fde68a' : '#fef3c7',
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(moteGeo, mat);
      const base = new THREE.Vector3(
        (Math.random() - 0.5) * 16.5,
        0.75 + Math.random() * 2.8,
        (Math.random() - 0.5) * 12.5,
      );
      mesh.position.copy(base);
      this.root.add(mesh);
      this.motes.push({ mesh, mat, base, phase: Math.random() * Math.PI * 2 });
    }
  }

  public clearTransient(): void {
    for (const s of this.shockwaves) {
      s.active = false;
      s.mesh.visible = false;
    }
    for (const b of this.bursts) {
      b.active = false;
      b.mesh.visible = false;
    }
    for (const a of this.arcs) {
      a.active = false;
      a.mesh.visible = false;
      a.targetObj = null;
    }
    for (const bm of this.beams) {
      bm.active = false;
      bm.mesh.visible = false;
    }
    this.popTweens.length = 0;
  }

  public spawnShockwave(x: number, z: number, colorHex: string, maxScale = 2.8, dur = 0.52): void {
    const slot = this.shockwaves[this.shockwaveCursor];
    this.shockwaveCursor = (this.shockwaveCursor + 1) % this.shockwaves.length;
    slot.active = true;
    slot.age = 0;
    slot.dur = dur;
    slot.maxScale = maxScale;
    slot.mat.color.set(colorHex);
    slot.mat.opacity = 0.88;
    slot.mesh.position.set(x, 0.06, z);
    slot.mesh.scale.setScalar(0.35);
    slot.mesh.visible = true;
  }

  public spawnBurst(
    x: number,
    y: number,
    z: number,
    palette: string[],
    count = 8,
    speed = 2.6,
    upward = 3.8,
    gravity = 10.5,
    dur = 0.64,
  ): void {
    for (let i = 0; i < count; i++) {
      const slot = this.bursts[this.burstCursor];
      this.burstCursor = (this.burstCursor + 1) % this.bursts.length;
      const angle = (i / Math.max(1, count)) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.65 + Math.random() * 0.6);
      slot.active = true;
      slot.age = 0;
      slot.dur = dur;
      slot.gravity = gravity;
      slot.rotSpeed = 6 + Math.random() * 6;
      slot.mat.color.set(palette[i % palette.length]);
      slot.mat.opacity = 0.95;
      slot.vel.set(Math.cos(angle) * spd, upward * (0.75 + Math.random() * 0.45), Math.sin(angle) * spd);
      slot.mesh.position.set(x, y, z);
      slot.mesh.scale.setScalar(1);
      slot.mesh.visible = true;
    }
  }

  public spawnArcStream(
    from: THREE.Vector3,
    to: THREE.Vector3,
    colorHex: string,
    count = 5,
    targetObj: THREE.Object3D | null = null,
    arcH = 1.55,
    dur = 0.38,
    spin = true,
  ): void {
    for (let i = 0; i < count; i++) {
      const slot = this.arcs[this.arcCursor];
      this.arcCursor = (this.arcCursor + 1) % this.arcs.length;
      slot.active = true;
      slot.age = -i * 0.032;
      slot.dur = dur;
      slot.arcH = arcH + (spin ? Math.random() * 0.45 : 0);
      slot.spin = spin;
      slot.targetObj = targetObj;
      slot.mat.color.set(colorHex);
      slot.mat.emissive.set(colorHex);
      slot.from.set(
        from.x + (count > 1 ? (Math.random() - 0.5) * 0.35 : 0),
        from.y,
        from.z + (count > 1 ? (Math.random() - 0.5) * 0.35 : 0),
      );
      slot.to.copy(to);
      slot.mesh.position.copy(slot.from);
      slot.mesh.scale.setScalar(spin ? 1 : 1.15);
      slot.mesh.visible = i === 0;
    }
  }

  public spawnUnlockBeam(x: number, z: number, colorHex = '#fde047'): void {
    const slot = this.beams[this.beamCursor];
    this.beamCursor = (this.beamCursor + 1) % this.beams.length;
    slot.active = true;
    slot.age = 0;
    slot.dur = 0.78;
    slot.mat.color.set(colorHex);
    slot.mat.opacity = 0.55;
    slot.mesh.position.set(x, 2.3, z);
    slot.mesh.scale.set(1, 1, 1);
    slot.mesh.visible = true;
  }

  public registerPopIn(obj: THREE.Object3D): void {
    obj.scale.setScalar(0.05);
    this.popTweens.push({ obj, age: 0, dur: 0.32 });
  }

  public update(dt: number, elapsedSec: number, festivalActive: boolean): void {
    for (const s of this.shockwaves) {
      if (!s.active) continue;
      s.age += dt;
      const p = s.age / s.dur;
      if (p >= 1) {
        s.active = false;
        s.mesh.visible = false;
      } else {
        const easeOut = 1 - Math.pow(1 - p, 2);
        s.mesh.scale.setScalar(0.35 + easeOut * s.maxScale);
        s.mat.opacity = (1 - p) * 0.85;
      }
    }

    for (const b of this.bursts) {
      if (!b.active) continue;
      b.age += dt;
      const p = b.age / b.dur;
      if (p >= 1) {
        b.active = false;
        b.mesh.visible = false;
      } else {
        b.vel.y -= b.gravity * dt;
        b.mesh.position.addScaledVector(b.vel, dt);
        if (b.mesh.position.y < 0.06) {
          b.mesh.position.y = 0.06;
          b.vel.y *= -0.35;
        }
        b.mesh.rotation.x += b.rotSpeed * dt;
        b.mesh.rotation.y += b.rotSpeed * dt;
        b.mesh.scale.setScalar(Math.max(0.06, 1 - p));
        b.mat.opacity = 1 - p * 0.85;
      }
    }

    for (const a of this.arcs) {
      if (!a.active) continue;
      a.age += dt;
      if (a.age < 0) continue;
      a.mesh.visible = true;
      const p = a.age / a.dur;
      if (p >= 1) {
        a.active = false;
        a.mesh.visible = false;
        a.targetObj = null;
      } else {
        const dstX = a.targetObj ? a.targetObj.position.x : a.to.x;
        const dstY = a.targetObj ? 1.2 : a.to.y;
        const dstZ = a.targetObj ? a.targetObj.position.z : a.to.z;
        const pt = computeParabolicArcPoint(a.from, { x: dstX, y: dstY, z: dstZ }, p, a.arcH);
        a.mesh.position.set(pt.x, pt.y, pt.z);
        if (a.spin) {
          a.mesh.rotation.y += dt * 14;
          a.mesh.rotation.x += dt * 6;
        }
      }
    }

    for (const bm of this.beams) {
      if (!bm.active) continue;
      bm.age += dt;
      const p = bm.age / bm.dur;
      if (p >= 1) {
        bm.active = false;
        bm.mesh.visible = false;
      } else {
        const w = 1.15 - p * 0.85;
        bm.mesh.scale.set(w, 1 + p * 0.6, w);
        bm.mat.opacity = (1 - p) * 0.56;
      }
    }

    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      const t = elapsedSec * 0.85 + m.phase;
      m.mesh.position.set(
        m.base.x + Math.sin(t) * 0.35,
        m.base.y + Math.sin(t * 1.4 + m.phase) * 0.26,
        m.base.z + Math.cos(t * 0.9) * 0.35,
      );
      if (festivalActive) {
        m.mat.color.set(i % 2 === 0 ? '#fb923c' : '#ec4899');
        m.mat.opacity = 0.58 + 0.32 * Math.sin(t * 2.4);
      } else {
        m.mat.color.set(i % 2 === 0 ? '#fde68a' : '#fef3c7');
        m.mat.opacity = 0.28 + 0.2 * Math.sin(t * 2.0);
      }
    }

    for (let i = this.popTweens.length - 1; i >= 0; i--) {
      const tw = this.popTweens[i];
      tw.age += dt;
      const p = Math.min(1, tw.age / tw.dur);
      const s = p < 0.65 ? (p / 0.65) * 1.18 : 1.18 - ((p - 0.65) / 0.35) * 0.18;
      tw.obj.scale.setScalar(Math.max(0.05, s));
      if (p >= 1) {
        tw.obj.scale.setScalar(1);
        this.popTweens.splice(i, 1);
      }
    }
  }
}
