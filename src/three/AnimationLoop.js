import { updateControls } from './Controls.js';
import { POTTERY_ROTATION_SPEED } from './constants.js';

/**
 * Starts the render loop using the renderer's built-in animation loop.
 * Handles control damping updates and pottery wheel rotation each frame.
 *
 * @param {Object} params
 * @param {THREE.WebGLRenderer} params.renderer
 * @param {THREE.Scene} params.scene
 * @param {THREE.PerspectiveCamera} params.camera
 * @param {import('three/examples/jsm/controls/OrbitControls').OrbitControls} params.controls
 * @param {THREE.Group} params.potteryGroup - Rotating wheel + clay assembly
 * @returns {() => void} Function that stops the animation loop
 */
export function startAnimationLoop({ renderer, scene, camera, controls, potteryGroup }) {
  let lastTime = 0;

  renderer.setAnimationLoop((currentTime) => {
    if (lastTime === 0) {
      lastTime = currentTime;
    }

    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    // Damping requires per-frame control updates even when the camera is idle
    updateControls(controls);

    potteryGroup.rotation.y += deltaTime * POTTERY_ROTATION_SPEED;

    renderer.render(scene, camera);
  });

  return () => {
    renderer.setAnimationLoop(null);
  };
}
