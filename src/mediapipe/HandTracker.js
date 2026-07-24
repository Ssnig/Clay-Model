import {
    FilesetResolver,
    HandLandmarker
} from "@mediapipe/tasks-vision";

export class HandTracker {

    async init(video) {

        const vision =
            await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
            );

        this.detector =
            await HandLandmarker.createFromOptions(
                vision,
                {
                    baseOptions: {
                        modelAssetPath:
                        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
                    },

                    runningMode:"VIDEO",

                    numHands:1
                }
            );

        this.video = video;
    }

    detect() {

        if(!this.detector)
            return null;

        const result =
            this.detector.detectForVideo(
                this.video,
                performance.now()
            );

        if(result.landmarks.length===0)
            return null;

        return result.landmarks[0];
    }

}