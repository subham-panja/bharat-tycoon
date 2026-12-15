import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const templateCache = new Map<string, Promise<THREE.Group>>();

/**
 * Loads a real .glb asset once, caches its normalized template (scaled to targetHeight,
 * bottom-center resting flush on Y=0), and returns an independent clone ready to place in the scene.
 */
export async function loadNormalizedGlb(
  url: string,
  targetHeight: number,
  options?: { castShadow?: boolean; receiveShadow?: boolean },
): Promise<THREE.Group> {
  let promise = templateCache.get(url);
  if (!promise) {
    promise = new Promise<THREE.Group>((resolve, reject) => {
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
              if (obj.material && !Array.isArray(obj.material)) {
                const mat = obj.material as THREE.MeshStandardMaterial;
                if ('envMapIntensity' in mat) {
                  mat.envMapIntensity = 0.85;
                }
              }
            }
          });
          normalized.add(root);
          resolve(normalized);
        },
        undefined,
        (err) => reject(err),
      );
    });
    templateCache.set(url, promise);
  }

  const template = await promise;
  const clone = template.clone(true);
  clone.scale.setScalar(targetHeight);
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
