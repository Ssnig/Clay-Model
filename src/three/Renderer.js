import * as THREE from 'three';

/**
 * Creates and configures a WebGL renderer
 * @param {HTMLCanvasElement} canvas - The canvas element to render to
 * @param {number} width - Viewport width
 * @param {number} height - Viewport height
 * @returns {THREE.WebGLRenderer} The configured renderer
 */
export function createRenderer(canvas, width, height) {
  const renderer = new THREE.WebGLRenderer({ 
    canvas,
    antialias: true,
    alpha: false, // Disable alpha for better performance
    powerPreference: 'high-performance',
    precision: 'highp'
  });
  
  renderer.setSize(width, height);
  // Cap DPR to balance sharpness and GPU fill-rate on high-density displays
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  // Use physically correct light falloff (Three.js r152+ default)
  renderer.useLegacyLights = false;
  
  return renderer;
}

/**
 * Updates renderer size on window resize
 * @param {THREE.WebGLRenderer} renderer - The renderer to update
 * @param {number} width - New viewport width
 * @param {number} height - New viewport height
 */
export function updateRendererSize(renderer, width, height) {
  renderer.setSize(width, height);
}