export class MediaPipeInput {

    constructor(interaction){

        this.interaction=interaction;

        this.lastPinch=false;

    }

    update(gesture){

        const x =
            gesture.cursor.x*2-1;

        const y =
           -(gesture.cursor.y*2-1);

        this.interaction.pointerMove(x,y);

        if(gesture.pinch && !this.lastPinch){

            this.interaction.pointerDown();

        }

        if(!gesture.pinch && this.lastPinch){

            this.interaction.pointerUp();

        }

        this.lastPinch=gesture.pinch;

    }

}