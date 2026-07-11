import * as THREE from 'three';

/**
 * Creates and configures a perspective camera
 * @param {number} width - Viewport width
 * @param {number} height - Viewport height
 * @returns {THREE.PerspectiveCamera} The configured camera
 */
export function createCamera(width, height) {
  const aspect = width / height;
  const camera = new THREE.PerspectiveCamera(45, aspect, 0.5, 50);
  // Elevated angle gives a clear view of the wheel and clay
  camera.position.set(6, 6, 10);
  camera.lookAt(0, 0, 0);
  
  return camera;
}

/**
 * Updates camera aspect ratio on window resize
 * @param {THREE.PerspectiveCamera} camera - The camera to update
 * @param {number} width - New viewport width
 * @param {number} height - New viewport height
 */
export function updateCameraAspect(camera, width, height) {
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}