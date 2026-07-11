import * as THREE from 'three';
import { SCENE_BACKGROUND_COLOR } from '../three/constants.js';
import { createMeshStandardMaterial } from '../three/materials.js';
import { createWheel } from './Wheel.js';
import { createClay } from './clay/createClay.js';

/**
 * @typedef {Object} PotteryAssembly
 * @property {THREE.Group} group - Wheel and clay grouped for rotation
 * @property {import('../sculpting/ClaySculptState.js').ClaySculptState} claySculptState - Clay vertex handles
 */

/**
 * Creates the complete pottery assembly (wheel + clay) as a single rotatable group.
 * @returns {PotteryAssembly}
 */
export function createPotteryGroup() {
  const potteryGroup = new THREE.Group();
  potteryGroup.name = 'PotteryGroup';

  potteryGroup.add(createWheel());

  const { mesh: clayMesh, sculptState: claySculptState } = createClay();
  potteryGroup.add(clayMesh);

  return { group: potteryGroup, claySculptState };
}

/**
 * Creates a ground plane that receives shadows beneath the wheel.
 * @returns {THREE.Mesh}
 */
export function createGroundPlane() {
  const geometry = new THREE.PlaneGeometry(30, 30);
  const material = createMeshStandardMaterial({
    color: SCENE_BACKGROUND_COLOR,
    roughness: 0.9,
    metalness: 0.0,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.1;
  mesh.receiveShadow = true;
  mesh.name = 'GroundPlane';

  return mesh;
}
