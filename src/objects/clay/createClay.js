import * as THREE from 'three';
import { createMeshStandardMaterial } from '../../three/materials.js';
import { createClaySculptState } from '../../sculpting/ClaySculptState.js';
import { CLAY_POSITION_Y } from './ClayConstants.js';
import { createClayCylinderGeometry } from './ClayGeometry.js';

/**
 * @typedef {Object} ClayObject
 * @property {THREE.Mesh} mesh - Renderable clay mesh added to the scene graph
 * @property {import('../../sculpting/ClaySculptState.js').ClaySculptState} sculptState - Vertex editing handles
 */

/**
 * Creates the clay mesh and attaches sculpting-ready geometry references.
 *
 * @returns {ClayObject}
 */
export function createClay() {
  const geometry = createClayCylinderGeometry();
  const material = createMeshStandardMaterial({
    color: 0x8b4513,
    metalness: 0.0,
    roughness: 0.95,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, CLAY_POSITION_Y, 0);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = 'Clay';

  const sculptState = createClaySculptState(geometry);

  return { mesh, sculptState };
}
