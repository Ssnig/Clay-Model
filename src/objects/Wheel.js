import * as THREE from 'three';
import { createMeshStandardMaterial } from '../three/materials.js';

/**
 * Creates the wheel base (thicker wooden cylinder)
 * @returns {THREE.Mesh} The wheel base mesh
 */
export function createWheelBase() {
  const geometry = new THREE.CylinderGeometry(1.5, 1.5, 0.5, 16);
  const material = createMeshStandardMaterial({
    color: 0x8b7355, // Dark brown wood-like color
    metalness: 0.0, // Non-metallic wood
    roughness: 0.85, // Rough wood texture
  });
  
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0.25, 0); // Half of height
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = 'WheelBase';
  
  return mesh;
}

/**
 * Creates the spinning wheel plate (thin metallic disk)
 * @returns {THREE.Mesh} The wheel plate mesh
 */
export function createWheelPlate() {
  const geometry = new THREE.CylinderGeometry(1.2, 1.2, 0.1, 32);
  const material = createMeshStandardMaterial({
    color: 0xcccccc, // Metallic gray
    metalness: 0.8, // Highly metallic
    roughness: 0.25, // Smooth polished surface
  });
  
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0.55, 0); // Base height + plate height/2
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = 'WheelPlate';
  
  return mesh;
}

/**
 * Creates the center indicator (red marker)
 * @returns {THREE.Mesh} The center indicator mesh
 */
export function createCenterIndicator() {
  const geometry = new THREE.CylinderGeometry(0.05, 0.05, 0.15, 8);
  const material = createMeshStandardMaterial({
    color: 0xff4444, // Red center indicator
    metalness: 0.3,
    roughness: 0.6
  });
  
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0.625, 0); // Top of plate + half height
  mesh.name = 'CenterIndicator';
  
  return mesh;
}

/**
 * Creates the complete wheel assembly
 * @returns {THREE.Group} The wheel group containing base, plate, and indicator
 */
export function createWheel() {
  const wheelGroup = new THREE.Group();
  wheelGroup.name = 'Wheel';
  
  wheelGroup.add(createWheelBase());
  wheelGroup.add(createWheelPlate());
  wheelGroup.add(createCenterIndicator());
  
  return wheelGroup;
}
