import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

/**
 * Creates and configures OrbitControls
 * @param {THREE.PerspectiveCamera} camera - The camera to control
 * @param {HTMLCanvasElement} canvas - The canvas element for event listeners
 * @returns {OrbitControls} The configured controls
 */
export function createControls(camera, canvas) {
  const controls = new OrbitControls(camera, canvas);
  
  // Damping gives smooth deceleration after the user stops dragging
  controls.enableDamping = true;
  controls.dampingFactor = 0.04;
  controls.rotateSpeed = 0.8;
  controls.zoomSpeed = 1.0;
  controls.panSpeed = 0.8;
  controls.screenSpacePanning = true; // Allow free panning
  controls.enableZoom = true;
  controls.enablePan = true;
  controls.enableRotate = true;
  
  // Reasonable zoom distances
  controls.minDistance = 2;
  controls.maxDistance = 80;
  
  // Rotation limits for better UX
  controls.minPolarAngle = 0; // Allow looking straight down
  controls.maxPolarAngle = Math.PI; // Allow looking straight up
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;
  
  // Add target position
  controls.target.set(0, 0, 0);
  
  return controls;
}

/**
 * Updates controls on each frame
 * @param {OrbitControls} controls - The controls to update
 */
export function updateControls(controls) {
  controls.update();
}

/**
 * Disposes of controls and removes event listeners
 * @param {OrbitControls} controls - The controls to dispose
 */
export function disposeControls(controls) {
  controls.dispose();
}