import { createScene } from './Scene.js';
import { createCamera } from './Camera.js';
import { createRenderer } from './Renderer.js';
import { createControls } from './Controls.js';
import { createLights } from './Lights.js';
import { createPotteryGroup, createGroundPlane } from '../objects/PotteryGroup.js';

/**
 * Builds the complete Three.js scene graph and returns handles needed at runtime.
 * Child meshes disable matrixAutoUpdate because they are static relative to the
 * rotating pottery group, reducing per-frame matrix recalculation overhead.
 *
 * @param {HTMLCanvasElement} canvas
 * @returns {{ scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer, controls: import('three/examples/jsm/controls/OrbitControls').OrbitControls, potteryGroup: THREE.Group, claySculptState: import('../sculpting/ClaySculptState.js').ClaySculptState }}
 */
export function initializeScene(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  const scene = createScene();
  const camera = createCamera(width, height);
  const renderer = createRenderer(canvas, width, height);
  const controls = createControls(camera, canvas);

  createLights(scene);

  const { group: potteryGroup, claySculptState } = createPotteryGroup();
  scene.add(potteryGroup);
  scene.add(createGroundPlane());

  // Pre-compile shaders to avoid a visible hitch on the first rendered frame
  renderer.compile(scene, camera);

  potteryGroup.traverse((child) => {
    if (child !== potteryGroup && child.isMesh) {
      child.matrixAutoUpdate = false;
      child.updateMatrix();
    }
  });

  return { scene, camera, renderer, controls, potteryGroup, claySculptState };
}
