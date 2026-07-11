import { useRef, useEffect, useState } from 'react';
import { createScene } from '../three/Scene.js';
import { createCamera, updateCameraAspect } from '../three/Camera.js';
import { createRenderer, updateRendererSize } from '../three/Renderer.js';
import { createLights } from '../three/Lights.js';
import { createControls, updateControls, disposeControls } from '../three/Controls.js';
import { createPotteryGroup, createGroundPlane } from '../objects/PotteryGroup.js';
import { InteractionController } from '../three/Interaction.js';

/**
 * PotteryScene component - Main Three.js scene container
 * Renders a pottery wheel with clay using professional 3D setup
 */
const PotteryScene = () => {
  const canvasRef = useRef(null);
  const potteryGroupRef = useRef(null);
  const interactionControllerRef = useRef(null);
  const animationFrameId = useRef(null);
  const lastTimeRef = useRef(0);
  const [activeHandle, setActiveHandle] = useState('top');

  // Initialize Three.js scene
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create Three.js core objects
    const scene = createScene();
    const camera = createCamera(canvas.clientWidth, canvas.clientHeight);
    const renderer = createRenderer(canvas, canvas.clientWidth, canvas.clientHeight);
    const controls = createControls(camera, canvas);
    
    // Add professional lighting to the scene
    createLights(scene);
    
    // Create pottery assembly (wheel + clay)
    const { group: potteryGroup } = createPotteryGroup();
    scene.add(potteryGroup);
    
    // Add ground plane for shadow reception
    const groundPlane = createGroundPlane();
    scene.add(groundPlane);
    
    // Store reference for animation
    potteryGroupRef.current = potteryGroup;
    
    // Find the clay object in the pottery group
    let clayObject = null;
    potteryGroup.traverse((child) => {
      if (child.name === 'Clay') {
        clayObject = child;
      }
    });
    
    // Initialize interaction controller for CAD-like editing
    const interactionController = new InteractionController(camera, canvas, scene, controls);
    if (clayObject) {
      interactionController.setTargetObject(clayObject);
      // Create transform handles at top and bottom of clay
      const clayTopPosition = clayObject.position.clone();
      clayTopPosition.y += 1.1; // Half of clay height (2.2 / 2)
      
      const clayBottomPosition = clayObject.position.clone();
      clayBottomPosition.y -= 1.1; // Half of clay height (2.2 / 2)
      
      interactionController.createTransformHandles(clayTopPosition, clayBottomPosition);
    }
    interactionControllerRef.current = interactionController;
    
    // Animation loop - handles rendering and object animation
    const animate = (currentTime) => {
      // Initialize time tracking on first frame
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = currentTime;
      }
      
      // Calculate delta time in seconds for frame-rate independent animation
      const deltaTime = (currentTime - lastTimeRef.current) / 1000;
      lastTimeRef.current = currentTime;
      
      // Update controls for smooth damping effect
      updateControls(controls);
      
      // Update interaction controller (handle position tracking)
      if (interactionControllerRef.current) {
        interactionControllerRef.current.update();
      }
      
      // Animate pottery group with slow Y-axis rotation (1 radian per second)
      if (potteryGroupRef.current) {
        potteryGroupRef.current.rotation.y += deltaTime * 1.0;
      }
      
      // Render the scene
      renderer.render(scene, camera);
      
      // Request next frame
      animationFrameId.current = requestAnimationFrame(animate);
    };
    
    // Start animation loop
    animationFrameId.current = requestAnimationFrame(animate);
    
    // Handle window resize - update camera aspect and renderer size
    const handleResize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      
      updateCameraAspect(camera, width, height);
      updateRendererSize(renderer, width, height);
    };
    
    window.addEventListener('resize', handleResize);
    
    // Initial resize to ensure correct sizing
    handleResize();
    
    // Cleanup function - dispose all Three.js resources
    return () => {
      window.removeEventListener('resize', handleResize);
      
      // Cancel animation frame
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      
      // Dispose controls and remove event listeners
      if (controls) {
        disposeControls(controls);
      }
      
      // Dispose interaction controller
      if (interactionControllerRef.current) {
        interactionControllerRef.current.dispose();
        interactionControllerRef.current = null;
      }
      
      // Dispose renderer
      if (renderer) {
        renderer.dispose();
      }
      
      // Dispose all scene objects (geometries and materials)
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
    };
  }, []); // Empty dependency array - run once on mount

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full block"
      style={{ backgroundColor: '#808080' }}
    />
  );
};

export default PotteryScene;
