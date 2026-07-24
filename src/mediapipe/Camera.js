export async function createCamera() {

    const video = document.createElement("video");

    video.autoplay = true;
    video.playsInline = true;

    const stream = await navigator.mediaDevices.getUserMedia({
        video: {
            width: 1280,
            height: 720
        }
    });

    video.srcObject = stream;

    await video.play();

    return {
        video,
        stream
    };
}