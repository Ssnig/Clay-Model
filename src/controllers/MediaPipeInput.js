export class MediaPipeInput {

    constructor(interaction){

        this.interaction=interaction;

        this.lastPinch=false;

    }

    update(data){

        const nx=data.x*2-1;
        const ny=-(data.y*2-1);

        this.interaction.pointerMove(nx,ny);

        if(data.pinch&&!this.lastPinch){

            this.interaction.pointerDown();

        }

        if(!data.pinch&&this.lastPinch){

            this.interaction.pointerUp();

        }

        this.lastPinch=data.pinch;

    }

}