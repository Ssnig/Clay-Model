import { useRef, useEffect } from "react";

import { createScene } from "../three/Scene.js";
import { createCamera, updateCameraAspect } from "../three/Camera.js";
import { createRenderer, updateRendererSize } from "../three/Renderer.js";
import { createLights } from "../three/Lights.js";
import {
    createControls,
    updateControls,
    disposeControls
} from "../three/Controls.js";

import {
    createPotteryGroup,
    createGroundPlane
} from "../objects/PotteryGroup.js";

import { InteractionController } from "../three/Interaction.js";

import { HandTracker } from "../mediapipe/HandTracker.js";
import { GestureRecognizer } from "../mediapipe/GestureRecognizer.js";
import { MediaPipeInput } from "../controllers/MediaPipeInput.js";


const PotteryScene = () => {

    const canvasRef = useRef(null);

    const animationFrameId =
        useRef(null);

    const lastTimeRef =
        useRef(0);



    useEffect(() => {


        let mounted = true;

        let stream = null;

        let scene = null;
        let threeCamera = null;
        let renderer = null;
        let controls = null;

        let potteryGroup = null;

        let interactionController = null;


        let tracker = null;
        let recognizer = null;
        let mpInput = null;



        const resize = () => {

            if (!threeCamera || !renderer)
                return;


            const width =
                canvasRef.current.clientWidth;


            const height =
                canvasRef.current.clientHeight;


            updateCameraAspect(
                threeCamera,
                width,
                height
            );


            updateRendererSize(
                renderer,
                width,
                height
            );

        };



        const animate = (time = 0) => {


            if (!mounted)
                return;


            animationFrameId.current =
                requestAnimationFrame(
                    animate
                );



            if(lastTimeRef.current === 0){

                lastTimeRef.current = time;

            }



            const delta =
                (time - lastTimeRef.current) / 1000;


            lastTimeRef.current = time;



            if(controls){

                updateControls(
                    controls
                );

            }



            if(interactionController){

                interactionController.update();

            }



            // =========================
            // MEDIAPIPE
            // =========================

            if(
                tracker &&
                recognizer &&
                mpInput
            ){

                const hand =
                    tracker.detect();



                if(hand){

                    const gesture =
                        recognizer.recognize(
                            hand
                        );


                    mpInput.update(
                        gesture
                    );

                }

            }



            if(potteryGroup){

                potteryGroup.rotation.y +=
                    delta;

            }



            renderer.render(
                scene,
                threeCamera
            );

        };




        const init = async () => {


            const canvas =
                canvasRef.current;


            if(!canvas)
                return;



            // =========================
            // THREE
            // =========================


            scene =
                createScene();



            threeCamera =
                createCamera(
                    canvas.clientWidth,
                    canvas.clientHeight
                );



            renderer =
                createRenderer(
                    canvas,
                    canvas.clientWidth,
                    canvas.clientHeight
                );



            controls =
                createControls(
                    threeCamera,
                    canvas
                );



            createLights(
                scene
            );



            const pottery =
                createPotteryGroup();



            potteryGroup =
                pottery.group;



            scene.add(
                potteryGroup
            );



            scene.add(
                createGroundPlane()
            );




            // =========================
            // CLAY
            // =========================


            let clayObject = null;



            potteryGroup.traverse(
                child => {

                    if(
                        child.name === "Clay"
                    ){

                        clayObject = child;

                    }

                }
            );



            // =========================
            // INTERACTION
            // =========================


            interactionController =
                new InteractionController(
                    threeCamera,
                    canvas,
                    scene,
                    controls
                );



            if(clayObject){


                interactionController.setTargetObject(
                    clayObject
                );


                const top =
                    clayObject.position.clone();


                top.y += 1.1;



                const bottom =
                    clayObject.position.clone();


                bottom.y -= 1.1;



                interactionController
                    .createTransformHandles(
                        top,
                        bottom
                    );

            }



            // =========================
            // WEBCAM
            // =========================


            const video =
                document.createElement(
                    "video"
                );


            video.autoplay = true;

            video.playsInline = true;

            video.muted = true;



            stream =
                await navigator
                .mediaDevices
                .getUserMedia({

                    video:true

                });



            video.srcObject =
                stream;



            await video.play();




            // =========================
            // MEDIAPIPE
            // =========================


            tracker =
                new HandTracker();



            await tracker.init(
                video
            );



            recognizer =
                new GestureRecognizer();



            mpInput =
                new MediaPipeInput(
                    interactionController
                );



            resize();



            window.addEventListener(
                "resize",
                resize
            );



            animate();

        };



        init();



        return () => {


            mounted = false;



            window.removeEventListener(
                "resize",
                resize
            );



            if(animationFrameId.current){

                cancelAnimationFrame(
                    animationFrameId.current
                );

            }



            if(controls){

                disposeControls(
                    controls
                );

            }



            if(interactionController){

                interactionController.dispose();

            }



            if(renderer){

                renderer.dispose();

            }



            if(stream){

                stream
                .getTracks()
                .forEach(
                    track =>
                    track.stop()
                );

            }

        };


    }, []);



    return (

        <canvas
            ref={canvasRef}
            className="w-full h-full block"
            style={{
                backgroundColor:"#808080"
            }}
        />

    );

};


export default PotteryScene;