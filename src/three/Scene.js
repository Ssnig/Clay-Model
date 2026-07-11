import * as THREE from 'three';
import { SCENE_BACKGROUND_COLOR } from './constants.js';

/**
 * Creates and configures the root Three.js scene.
 * @returns {THREE.Scene} The configured scene
 */
export function createScene() {
  const scene = new THREE.Scene();
  
  scene.background = new THREE.Color(SCENE_BACKGROUND_COLOR);
  
  // Fog matches the background so distant geometry fades naturally
  scene.fog = new THREE.Fog(SCENE_BACKGROUND_COLOR, 20, 100);
  
  // Enable scene-wide settings
  scene.environmentIntensity = 1.0;
  
  return scene;
}
