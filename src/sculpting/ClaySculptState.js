/**
 * Holds live references to clay geometry data for vertex-level sculpting.
 * Sculpting tools should mutate `positions` in place, then call `syncGeometry()`.
 */

/**
 * @typedef {Object} ClaySculptState
 * @property {THREE.BufferGeometry} geometry - Clay cylinder geometry instance
 * @property {THREE.BufferAttribute} positionAttribute - Position buffer attribute
 * @property {Float32Array} positions - Writable vertex position array (x, y, z per vertex)
 * @property {number} vertexCount - Total number of vertices
 * @property {THREE.BufferAttribute | null} indexAttribute - Face index buffer (null if non-indexed)
 * @property {TypedArray | null} indices - Face index array for indexed geometries
 * @property {() => void} syncGeometry - Pushes CPU vertex edits to the GPU
 */

/**
 * Wraps a clay geometry with direct references to its editable vertex buffers.
 *
 * @param {THREE.BufferGeometry} geometry
 * @returns {ClaySculptState}
 */
export function createClaySculptState(geometry) {
  const positionAttribute = geometry.getAttribute('position');
  const indexAttribute = geometry.getIndex();

  /** Uploads position changes and refreshes derived geometry data after sculpting. */
  const syncGeometry = () => {
    positionAttribute.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  };

  return {
    geometry,
    positionAttribute,
    positions: positionAttribute.array,
    vertexCount: positionAttribute.count,
    indexAttribute,
    indices: indexAttribute?.array ?? null,
    syncGeometry,
  };
}
