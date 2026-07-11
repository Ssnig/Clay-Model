import * as THREE from 'three';

/**
 * Creates a MeshStandardMaterial with consistent defaults for pottery meshes.
 * @param {Object} options
 * @param {number} options.color - Hex color value
 * @param {number} options.metalness - Material metalness (0–1)
 * @param {number} options.roughness - Material roughness (0–1)
 * @returns {THREE.MeshStandardMaterial}
 */
export function createMeshStandardMaterial({ color, metalness, roughness }) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness,
  });
}
