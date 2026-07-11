import * as THREE from 'three';

/**
 * Creates and adds scene lighting (ambient, key, and fill directional lights).
 * @param {THREE.Scene} scene - The scene to add lights to
 * @returns {{ ambientLight: THREE.AmbientLight, directionalLight: THREE.DirectionalLight, fillLight: THREE.DirectionalLight }}
 */
export function createLights(scene) {
  // Soft ambient light for fill illumination
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);
  
  // Main directional light - acts as key light
  const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5);
  directionalLight.position.set(8, 15, 10); // Higher angle for better shadows
  directionalLight.castShadow = true;
  
  // Enhanced shadow settings for soft, high-quality shadows
  directionalLight.shadow.mapSize.width = 2048;
  directionalLight.shadow.mapSize.height = 2048;
  directionalLight.shadow.camera.near = 0.5;
  directionalLight.shadow.camera.far = 50;
  directionalLight.shadow.camera.left = -15;
  directionalLight.shadow.camera.right = 15;
  directionalLight.shadow.camera.top = 15;
  directionalLight.shadow.camera.bottom = -15;
  directionalLight.shadow.bias = -0.0001; // Reduce shadow acne
  directionalLight.shadow.normalBias = 0.02; // Improve shadow quality on curved surfaces
  directionalLight.shadow.radius = 4; // Soft shadow edge blur
  
  // Add subtle color tint to directional light
  directionalLight.color.setHSL(0.1, 0.2, 0.95);
  
  scene.add(directionalLight);
  
  // Add fill light for better illumination
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.8);
  fillLight.position.set(-10, 5, -5);
  fillLight.color.setHSL(0.6, 0.2, 0.9);
  scene.add(fillLight);
  
  return { ambientLight, directionalLight, fillLight };
}
