import { updateCameraAspect } from './Camera.js';
import { updateRendererSize } from './Renderer.js';

/**
 * Keeps the camera projection and renderer drawing buffer in sync with the canvas size.
 * @param {THREE.PerspectiveCamera} camera
 * @param {THREE.WebGLRenderer} renderer
 * @param {number} width
 * @param {number} height
 */
export function syncViewportSize(camera, renderer, width, height) {
  updateCameraAspect(camera, width, height);
  updateRendererSize(renderer, width, height);
}

/**
 * Listens for window resize events and updates the Three.js viewport accordingly.
 * @param {HTMLCanvasElement} canvas
 * @param {THREE.PerspectiveCamera} camera
 * @param {THREE.WebGLRenderer} renderer
 * @returns {() => void} Cleanup function that removes the resize listener
 */
export function bindViewportResize(canvas, camera, renderer) {
  const handleResize = () => {
    syncViewportSize(camera, renderer, canvas.clientWidth, canvas.clientHeight);
  };

  window.addEventListener('resize', handleResize);
  handleResize();

  return () => {
    window.removeEventListener('resize', handleResize);
  };
}
