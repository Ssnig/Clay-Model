import { disposeControls } from './Controls.js';

/**
 * Disposes GPU resources held by a material, including any attached textures.
 * @param {THREE.Material | THREE.Material[]} material
 */
function disposeMaterial(material) {
  if (!material) return;

  if (Array.isArray(material)) {
    material.forEach(disposeMaterial);
    return;
  }

  for (const value of Object.values(material)) {
    if (value?.isTexture) {
      value.dispose();
    }
  }

  material.dispose();
}

/**
 * Walks an object tree and disposes every geometry and material found.
 * @param {THREE.Object3D} object
 */
export function disposeObject3D(object) {
  object.traverse((child) => {
    if (child.geometry) {
      child.geometry.dispose();
    }
    if (child.material) {
      disposeMaterial(child.material);
    }
  });
}

/**
 * Releases all Three.js resources created during scene initialization.
 * @param {Object} context
 * @param {THREE.Scene} context.scene
 * @param {THREE.WebGLRenderer} context.renderer
 * @param {import('three/examples/jsm/controls/OrbitControls').OrbitControls} context.controls
 */
export function disposeSceneContext({ scene, renderer, controls }) {
  if (controls) {
    disposeControls(controls);
  }

  if (scene) {
    disposeObject3D(scene);
    scene.clear();
  }

  if (renderer) {
    renderer.dispose();
  }
}
