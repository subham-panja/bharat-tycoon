import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

interface CachedGlb {
  template: THREE.Group;
  clips: THREE.AnimationClip[];
}

import { ProceduralPose } from './vfxMath';

export interface GlbAnimator {
  mixer: THREE.AnimationMixer;
  actions: Map<string, THREE.AnimationAction>;
  currentName: string | null;
  play: (name: string, fadeSec?: number) => void;
  update: (dt: number) => void;
  applyProcedural: (pose: ProceduralPose, blend?: number) => void;
}

const loader = new GLTFLoader();
const templateCache = new Map<string, Promise<CachedGlb>>();

/**
 * Loads a real .glb asset once, caches its normalized template + embedded glTF animations,
 * and returns a skeleton-safe clone (via SkeletonUtils.clone) ready for AnimationMixer.
 */
export async function loadNormalizedGlb(
  url: string,
  targetHeight: number,
  options?: { castShadow?: boolean; receiveShadow?: boolean },
): Promise<THREE.Group> {
  let promise = templateCache.get(url);
  if (!promise) {
    promise = new Promise<CachedGlb>((resolve, reject) => {
      loader.load(
        url,
        (gltf) => {
          const root = gltf.scene;
          root.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const normalized = new THREE.Group();
          const h = size.y > 0.001 ? size.y : 1;
          const unitScale = 1 / h;
          root.scale.setScalar(unitScale);
          root.position.set(
            -center.x * unitScale,
            -box.min.y * unitScale,
            -center.z * unitScale,
          );
          root.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
              if ('frustumCulled' in obj) {
                obj.frustumCulled = false;
              }
              if (obj.material && !Array.isArray(obj.material)) {
                const mat = obj.material as THREE.MeshStandardMaterial;
                if ('envMapIntensity' in mat) {
                  mat.envMapIntensity = 0.85;
                }
              }
            }
          });
          normalized.add(root);
          resolve({ template: normalized, clips: gltf.animations ?? [] });
        },
        undefined,
        (err) => reject(err),
      );
    });
    templateCache.set(url, promise);
  }

  const { template, clips } = await promise;
  const clone = SkeletonUtils.clone(template) as THREE.Group;
  clone.scale.setScalar(targetHeight);
  clone.userData.clips = clips;
  if (options) {
    clone.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (options.castShadow !== undefined) obj.castShadow = options.castShadow;
        if (options.receiveShadow !== undefined) obj.receiveShadow = options.receiveShadow;
      }
    });
  }
  return clone;
}

export function createGlbAnimator(group: THREE.Group, initialClip = 'Idle'): GlbAnimator | null {
  const clips = (group.userData.clips as THREE.AnimationClip[] | undefined) ?? [];
  if (clips.length === 0) return null;

  const mixer = new THREE.AnimationMixer(group);
  const actions = new Map<string, THREE.AnimationAction>();
  for (const clip of clips) {
    const action = mixer.clipAction(clip);
    actions.set(clip.name, action);
  }

  const bones: Record<string, THREE.Bone> = {};
  group.traverse((obj) => {
    if ((obj as THREE.Bone).isBone) {
      bones[obj.name] = obj as THREE.Bone;
    }
  });

  let lastPose: ProceduralPose | null = null;
  let lastBlend = 0;

  const revertPose = () => {
    if (!lastPose || lastBlend <= 0) return;
    const b = lastBlend;
    const p = lastPose;
    if (bones.Spine) {
      bones.Spine.rotation.x -= p.spineX * b;
      bones.Spine.rotation.y -= p.spineY * b;
      bones.Spine.rotation.z -= p.spineZ * b;
    }
    if (bones.Head) {
      bones.Head.rotation.x -= p.headX * b;
      bones.Head.rotation.y -= p.headY * b;
    }
    if (bones.Arm_L) {
      bones.Arm_L.rotation.x -= p.armLX * b;
      bones.Arm_L.rotation.z -= p.armLZ * b;
    }
    if (bones.Forearm_L) {
      bones.Forearm_L.rotation.x -= p.forearmLX * b;
    }
    if (bones.Arm_R) {
      bones.Arm_R.rotation.x -= p.armRX * b;
      bones.Arm_R.rotation.z -= p.armRZ * b;
    }
    if (bones.Forearm_R) {
      bones.Forearm_R.rotation.x -= p.forearmRX * b;
    }
    lastPose = null;
  };

  const controller: GlbAnimator = {
    mixer,
    actions,
    currentName: null,
    play(name: string, fadeSec = 0.16) {
      const next = actions.get(name) ?? actions.values().next().value;
      if (!next) return;
      const nextName = next.getClip().name;
      if (controller.currentName === nextName) return;
      const prev = controller.currentName ? actions.get(controller.currentName) : undefined;
      next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      if (prev && prev !== next) {
        prev.crossFadeTo(next, fadeSec, false);
      }
      controller.currentName = nextName;
    },
    update(dt: number) {
      revertPose();
      mixer.update(dt);
    },
    applyProcedural(pose: ProceduralPose, blend = 1) {
      if (blend <= 0) return;
      if (bones.Spine) {
        bones.Spine.rotation.x += pose.spineX * blend;
        bones.Spine.rotation.y += pose.spineY * blend;
        bones.Spine.rotation.z += pose.spineZ * blend;
      }
      if (bones.Head) {
        bones.Head.rotation.x += pose.headX * blend;
        bones.Head.rotation.y += pose.headY * blend;
      }
      if (bones.Arm_L) {
        bones.Arm_L.rotation.x += pose.armLX * blend;
        bones.Arm_L.rotation.z += pose.armLZ * blend;
      }
      if (bones.Forearm_L) {
        bones.Forearm_L.rotation.x += pose.forearmLX * blend;
      }
      if (bones.Arm_R) {
        bones.Arm_R.rotation.x += pose.armRX * blend;
        bones.Arm_R.rotation.z += pose.armRZ * blend;
      }
      if (bones.Forearm_R) {
        bones.Forearm_R.rotation.x += pose.forearmRX * blend;
      }
      lastPose = pose;
      lastBlend = blend;
    },
  };

  controller.play(initialClip, 0);
  return controller;
}
