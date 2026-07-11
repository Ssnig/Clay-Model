import * as THREE from 'three';
import {
  CLAY_RADIUS,
  CLAY_HEIGHT,
  CLAY_RADIAL_SEGMENTS,
  CLAY_HEIGHT_SEGMENTS,
} from './ClayConstants.js';

/**
 * Creates the clay cylinder BufferGeometry used for rendering and sculpting.
 * Vertex positions live in `geometry.attributes.position` and can be edited in place.
 *
 * @returns {THREE.CylinderGeometry}
 */
export function createClayCylinderGeometry() {
  const geometry = new THREE.CylinderGeometry(
    CLAY_RADIUS,
    CLAY_RADIUS,
    CLAY_HEIGHT,
    CLAY_RADIAL_SEGMENTS,
    CLAY_HEIGHT_SEGMENTS,
  );

  return geometry;
}
