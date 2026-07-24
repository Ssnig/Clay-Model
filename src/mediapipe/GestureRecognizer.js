export class GestureRecognizer {

    recognize(hand){

        const thumb = hand[4];
        const index = hand[8];

        const dx = thumb.x-index.x;
        const dy = thumb.y-index.y;

        const distance =
            Math.sqrt(dx*dx+dy*dy);

        return {

            cursor:{
                x:index.x,
                y:index.y
            },

            pinch:distance<0.05

        };

    }

}