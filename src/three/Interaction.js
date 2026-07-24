import * as THREE from 'three';

/**
 * Interaction controller for CAD-like editing tools
 * Handles hover detection, transform handle display, and handle selection
 */
export class InteractionController {
  constructor(camera, canvas, scene, controls) {
    this.camera = camera;
    this.canvas = canvas;
    this.scene = scene;
    this.controls = controls;
    
    // Raycaster for mouse interaction
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    
    // Target object (clay cylinder)
    this.targetObject = null;
    
    // Transform handles (top and bottom)
    this.topHandle = null;
    this.bottomHandle = null;
    this.activeHandle = 'top'; // 'top' or 'bottom'
    this.isHandleVisible = false;
    this.isHandleHovered = false;
    this.isHandleSelected = false;
    this.isDragging = false;
    
    // Dragging
    this.dragPlane = null;
    this.dragOffset = new THREE.Vector3();
    
    // Clay geometry manipulation
    this.clayMesh = null;
    this.clayOriginalHeight = 2.2;
    this.clayOriginalY = 1.7;
    this.clayMinHeight = 0.5; // Minimum height limit
    
    // Handle material colors
    this.handleNormalColor = 0x00ffff; // Cyan
    this.handleHoverColor = 0xffff00; // Yellow
    this.handleSelectedColor = 0xff00ff; // Magenta
    
    // Event handlers
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onMouseDown = this.onMouseDown.bind(this);
    this.onMouseUp = this.onMouseUp.bind(this);
    
    // Initialize
    this.init();
  }
  
  /**
   * Initialize the interaction controller
   */
  init() {
    // Add mouse event listeners
    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    this.canvas.addEventListener('mouseup', this.onMouseUp);
  }
  
  /**
   * Set the target object for hover detection
   * @param {THREE.Mesh} object - The clay cylinder mesh
   */
  setTargetObject(object) {
    this.targetObject = object;
    this.clayMesh = object;
  }
  
  /**
   * Create the transform handles (top and bottom)
   * @param {THREE.Vector3} topPosition - Position for the top handle
   * @param {THREE.Vector3} bottomPosition - Position for the bottom handle
   */
  createTransformHandles(topPosition, bottomPosition) {
    // Create handle geometry and material
    const geometry = new THREE.BoxGeometry(0.15, 0.15, 0.15);
    const material = new THREE.MeshStandardMaterial({
      color: 0x00ffff, // Cyan color
      emissive: 0x00ffff,
      emissiveIntensity: 0.3,
      metalness: 0.5,
      roughness: 0.3
    });
    
    // Create top handle
    this.topHandle = new THREE.Mesh(geometry, material.clone());
    this.topHandle.position.copy(topPosition);
    this.topHandle.visible = false; // Initially hidden
    this.topHandle.name = 'TopHandle';
    this.scene.add(this.topHandle);
    
    // Create bottom handle
    this.bottomHandle = new THREE.Mesh(geometry, material.clone());
    this.bottomHandle.position.copy(bottomPosition);
    this.bottomHandle.visible = false; // Initially hidden
    this.bottomHandle.name = 'BottomHandle';
    this.scene.add(this.bottomHandle);
    
    // Create invisible drag plane for Y-axis movement calculation
    const planeGeometry = new THREE.PlaneGeometry(100, 100);
    const planeMaterial = new THREE.MeshBasicMaterial({
      visible: false,
      side: THREE.DoubleSide
    });
    this.dragPlane = new THREE.Mesh(planeGeometry, planeMaterial);
    this.dragPlane.rotation.x = -Math.PI / 2; // Horizontal plane
    this.dragPlane.position.y = 1.7; // Position at clay center Y for better drag range
    this.scene.add(this.dragPlane);
  }
  
  /**
   * Toggle between top and bottom handles
   */
  toggleHandle() {
    this.activeHandle = this.activeHandle === 'top' ? 'bottom' : 'top';
    
    // Hide both handles first
    if (this.topHandle) this.topHandle.visible = false;
    if (this.bottomHandle) this.bottomHandle.visible = false;
    
    // Show the active handle if clay is hovered
    if (this.isHandleVisible) {
      const activeHandleMesh = this.activeHandle === 'top' ? this.topHandle : this.bottomHandle;
      if (activeHandleMesh) {
        activeHandleMesh.visible = true;
      }
    }
  }
  
  /**
   * Get the currently active handle mesh
   * @returns {THREE.Mesh} The active handle mesh
   */
  getActiveHandle() {
    return this.activeHandle === 'top' ? this.topHandle : this.bottomHandle;
  }
  
  /**
   * Update handle positions to stay attached to clay
   * @param {THREE.Vector3} topPosition - New position for top handle
   * @param {THREE.Vector3} bottomPosition - New position for bottom handle
   */
  updateHandlePositions(topPosition, bottomPosition) {
    if (this.topHandle) {
      this.topHandle.position.copy(topPosition);
    }
    if (this.bottomHandle) {
      this.bottomHandle.position.copy(bottomPosition);
    }
  }
  
  /**
   * Update clay geometry based on handle position
   * Stretches the cylinder while keeping the opposite end fixed
   * @param {THREE.Vector3} handlePosition - Current handle position
   */
  updateClayGeometry(handlePosition) {
    if (!this.clayMesh) return;
    
    const clayScale = this.clayMesh.scale.y;
    const currentHeight = this.clayOriginalHeight * clayScale;
    
    if (this.activeHandle === 'top') {
      // Dragging top handle - keep bottom fixed
      const clayBottomY = this.clayMesh.position.y - (currentHeight / 2);
      const newHeight = (handlePosition.y - clayBottomY) * 0.5;
      const clampedHeight = Math.max(newHeight, this.clayMinHeight);
      const newY = clayBottomY + (clampedHeight / 2);
      
      const scaleY = clampedHeight / this.clayOriginalHeight;
      this.clayMesh.scale.y = scaleY;
      this.clayMesh.position.y = newY;
      
      // Update top handle position
      if (this.topHandle) {
        this.topHandle.position.y = newY + (clampedHeight / 2);
      }
    } else {
      // Dragging bottom handle - keep top fixed
      const clayTopY = this.clayMesh.position.y + (currentHeight / 2);
      const newHeight = (clayTopY - handlePosition.y) * 0.5;
      const clampedHeight = Math.max(newHeight, this.clayMinHeight);
      const newY = clayTopY - (clampedHeight / 2);
      
      const scaleY = clampedHeight / this.clayOriginalHeight;
      this.clayMesh.scale.y = scaleY;
      this.clayMesh.position.y = newY;
      
      // Update bottom handle position
      if (this.bottomHandle) {
        this.bottomHandle.position.y = newY - (clampedHeight / 2);
      }
    }
    
    // Update drag plane position
    if (this.dragPlane) {
      this.dragPlane.position.y = this.clayMesh.position.y;
    }
  }
  
  /**
   * Show the active transform handle
   */
  showHandle() {
    const activeHandle = this.getActiveHandle();
    if (activeHandle && !this.isHandleVisible) {
      activeHandle.visible = true;
      this.isHandleVisible = true;
    }
  }
  
  /**
   * Hide the active transform handle
   */
  hideHandle() {
    const activeHandle = this.getActiveHandle();
    if (activeHandle && this.isHandleVisible) {
      activeHandle.visible = false;
      this.isHandleVisible = false;
      this.isHandleHovered = false;
    }
  }
  
  /**
   * Set handle color based on state
   * @param {number} color - Hex color value
   */
  setHandleColor(color) {
    const activeHandle = this.getActiveHandle();
    if (activeHandle) {
      activeHandle.material.color.setHex(color);
      activeHandle.material.emissive.setHex(color);
    }
  }
  
  /**
   * Select the active transform handle
   */
  selectHandle() {
    const activeHandle = this.getActiveHandle();
    if (activeHandle && !this.isHandleSelected) {
      this.isHandleSelected = true;
      this.setHandleColor(this.handleSelectedColor);
    }
  }
  
  /**
   * Deselect the active transform handle
   */
  deselectHandle() {
    const activeHandle = this.getActiveHandle();
    if (activeHandle && this.isHandleSelected) {
      this.isHandleSelected = false;
      this.setHandleColor(this.handleNormalColor);
    }
  }
  
  /**
   * Handle mouse move events for hover detection and dragging
   * @param {MouseEvent} event - Mouse event
   */
  // onMouseMove(event) {
  //   if (!this.targetObject || !this.topHandle || !this.bottomHandle) return;
    
  //   // Calculate mouse position in normalized device coordinates
  //   const rect = this.canvas.getBoundingClientRect();
  //   this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  //   this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
  //   // Update raycaster
  //   this.raycaster.setFromCamera(this.mouse, this.camera);
    
  //   const activeHandle = this.getActiveHandle();
    
  //   // Handle dragging
  //   if (this.isDragging && this.dragPlane && activeHandle) {
  //     // Raycast to drag plane to get world position
  //     const planeIntersects = this.raycaster.intersectObject(this.dragPlane);
      
  //     if (planeIntersects.length > 0) {
  //       // Get the intersection point
  //       const intersectionPoint = planeIntersects[0].point;
        
  //       // Apply offset to maintain handle position relative to click point
  //       const newPosition = intersectionPoint.clone().add(this.dragOffset);
        
  //       // Constrain to Y-axis only (ignore X and Z)
  //       newPosition.x = activeHandle.position.x;
  //       newPosition.z = activeHandle.position.z;
        
  //       // Update clay geometry based on new handle position
  //       this.updateClayGeometry(newPosition);
  //     }
      
  //     // Change cursor during drag
  //     this.canvas.style.cursor = 'grabbing';
  //     return;
  //   }
    
  //   // Check for intersection with target object (clay)
  //   const clayIntersects = this.raycaster.intersectObject(this.targetObject);
    
  //   // Check for intersection with active handle
  //   const handleIntersects = this.raycaster.intersectObject(activeHandle);
    
  //   // Handle hover state for clay (show/hide handle)
  //   if (clayIntersects.length > 0 && !this.isDragging) {
  //     this.showHandle();
  //   } else if (handleIntersects.length === 0 && !this.isDragging) {
  //     this.hideHandle();
  //   }
    
  //   // Handle hover state for transform handle (color change + cursor)
  //   if (this.isHandleVisible && handleIntersects.length > 0) {
  //     if (!this.isHandleHovered) {
  //       this.isHandleHovered = true;
  //       this.canvas.style.cursor = 'pointer';
  //       if (!this.isHandleSelected) {
  //         this.setHandleColor(this.handleHoverColor);
  //       }
  //     }
  //   } else {
  //     if (this.isHandleHovered) {
  //       this.isHandleHovered = false;
  //       this.canvas.style.cursor = 'default';
  //       if (!this.isHandleSelected) {
  //         this.setHandleColor(this.handleNormalColor);
  //       }
  //     }
  //   }
  // }
  onMouseMove(event) {

    const rect =
        this.canvas.getBoundingClientRect();

    const x =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

    const y =
        -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.pointerMove(x, y);
  }
  
  /**
   * Handle mouse down events for handle selection and drag start
   * @param {MouseEvent} event - Mouse event
   */
  // onMouseDown(event) {
  //   // Inside onMouseDown, before you start dragging:
  //   this.dragPlane.lookAt(this.camera.position);
  //   const activeHandle = this.getActiveHandle();
  //   if (!activeHandle || !this.isHandleVisible) return;
    
  //   // Calculate mouse position in normalized device coordinates
  //   const rect = this.canvas.getBoundingClientRect();
  //   this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  //   this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
  //   // Update raycaster
  //   this.raycaster.setFromCamera(this.mouse, this.camera);
    
  //   // Check for intersection with active handle
  //   const handleIntersects = this.raycaster.intersectObject(activeHandle);
    
  //   // Select handle if clicked
  //   if (handleIntersects.length > 0) {
  //     this.isDragging = true;
  //     this.selectHandle();
      
  //     // Calculate drag offset
  //     if (this.dragPlane) {
  //       // Update drag plane position to match handle
  //       this.dragPlane.position.y = activeHandle.position.y;
        
  //       // Raycast to drag plane to get intersection point
  //       const planeIntersects = this.raycaster.intersectObject(this.dragPlane);
        
  //       if (planeIntersects.length > 0) {
  //         // Calculate offset between intersection point and handle position
  //         const intersectionPoint = planeIntersects[0].point;
  //         this.dragOffset.subVectors(activeHandle.position, intersectionPoint);
  //       }
  //     }
      
  //     // Disable OrbitControls while dragging
  //     if (this.controls) {
  //       this.controls.enabled = false;
  //     }
  //   }
  // }
  onMouseDown(event) {

    const rect =
        this.canvas.getBoundingClientRect();

    this.mouse.x =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

    this.mouse.y =
        -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(
        this.mouse,
        this.camera
    );

    this.pointerDown();
  }
  
  /**
   * Handle mouse up events for handle deselection
   */
  // onMouseUp() {
  //   if (this.isDragging) {
  //     this.isDragging = false;
  //     this.deselectHandle();
  //     this.canvas.style.cursor = 'default';
  //     // Re-enable OrbitControls
  //     if (this.controls) {
  //       this.controls.enabled = true;
  //     }
  //   }
  // }
  onMouseUp() {
    this.pointerUp();
  }
  
  /**
   * Update the controller (call each frame)
   * Updates handle positions to follow clay if clay is moving
   * Does not update handle positions while dragging
   */
  update() {
    // Only update handle positions when not dragging
    if (this.clayMesh && this.topHandle && this.bottomHandle && !this.isDragging) {
      // Get current clay world position and scale
      const clayPosition = this.clayMesh.position.clone();
      const clayScale = this.clayMesh.scale.y;
      const currentHeight = this.clayOriginalHeight * clayScale;
      
      // Calculate top and bottom positions of the clay
      const topPosition = clayPosition.clone();
      topPosition.y += currentHeight / 2;
      
      const bottomPosition = clayPosition.clone();
      bottomPosition.y -= currentHeight / 2;
      
      // Update handle positions
      this.updateHandlePositions(topPosition, bottomPosition);
      
      // Update drag plane position to follow clay center
      if (this.dragPlane) {
        this.dragPlane.position.y = clayPosition.y;
      }
    }
  }
  
  /**
   * Dispose of the interaction controller
   * Removes event listeners and cleans up resources
   */
  dispose() {
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.canvas.removeEventListener('mouseup', this.onMouseUp);
    
    if (this.topHandle) {
      this.scene.remove(this.topHandle);
      this.topHandle.geometry.dispose();
      this.topHandle.material.dispose();
      this.topHandle = null;
    }
    
    if (this.bottomHandle) {
      this.scene.remove(this.bottomHandle);
      this.bottomHandle.geometry.dispose();
      this.bottomHandle.material.dispose();
      this.bottomHandle = null;
    }
    
    if (this.dragPlane) {
      this.scene.remove(this.dragPlane);
      this.dragPlane.geometry.dispose();
      this.dragPlane.material.dispose();
      this.dragPlane = null;
    }
    
    this.targetObject = null;
  }

  pointerMove(x, y) {
    if (!this.targetObject || !this.topHandle || !this.bottomHandle) return;

    this.mouse.set(x, y);
    this.raycaster.setFromCamera(this.mouse, this.camera);

    const activeHandle = this.getActiveHandle();

    // ---------- Drag ----------
    if (this.isDragging && this.dragPlane && activeHandle) {
        const planeIntersects = this.raycaster.intersectObject(this.dragPlane);

        if (planeIntersects.length > 0) {
            const intersectionPoint = planeIntersects[0].point;

            const newPosition = intersectionPoint.clone().add(this.dragOffset);

            newPosition.x = activeHandle.position.x;
            newPosition.z = activeHandle.position.z;

            this.updateClayGeometry(newPosition);
        }

        this.canvas.style.cursor = "grabbing";
        return;
    }

    // ---------- Hover ----------
    const clayIntersects =
        this.raycaster.intersectObject(this.targetObject);

    const handleIntersects =
        this.raycaster.intersectObject(activeHandle);

    if (clayIntersects.length > 0 && !this.isDragging)
        this.showHandle();
    else if (handleIntersects.length === 0 && !this.isDragging)
        this.hideHandle();

    if (this.isHandleVisible && handleIntersects.length > 0) {

        if (!this.isHandleHovered) {
            this.isHandleHovered = true;
            this.canvas.style.cursor = "pointer";

            if (!this.isHandleSelected)
                this.setHandleColor(this.handleHoverColor);
        }

    } else {

        if (this.isHandleHovered) {
            this.isHandleHovered = false;
            this.canvas.style.cursor = "default";

            if (!this.isHandleSelected)
                this.setHandleColor(this.handleNormalColor);
        }

    }
  }

  pointerDown() {
    this.dragPlane.lookAt(this.camera.position);

    const activeHandle = this.getActiveHandle();

    if (!activeHandle || !this.isHandleVisible)
        return;

    const handleIntersects =
        this.raycaster.intersectObject(activeHandle);

    if (handleIntersects.length === 0)
        return;

    this.isDragging = true;
    this.selectHandle();

    if (this.dragPlane) {

        this.dragPlane.position.y =
            activeHandle.position.y;

        const planeIntersects =
            this.raycaster.intersectObject(this.dragPlane);

        if (planeIntersects.length > 0) {

            const p = planeIntersects[0].point;

            this.dragOffset.subVectors(
                activeHandle.position,
                p
            );
        }
    }

    if (this.controls)
        this.controls.enabled = false;
  }

  pointerUp() {

    if (!this.isDragging)
        return;

    this.isDragging = false;

    this.deselectHandle();

    this.canvas.style.cursor = "default";

    if (this.controls)
        this.controls.enabled = true;
  }
}
