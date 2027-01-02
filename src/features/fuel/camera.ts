export type CameraProblem = 'blocked' | 'missing' | 'dark';

const READ_EVERY_MS = 120;
/** Installed iPhone apps can open the camera and never get a picture. */
const PICTURE_TIMEOUT_MS = 6000;
const MAX_WIDTH = 1280;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function problemFrom(error: unknown): CameraProblem {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'blocked';
  return name === 'NotReadableError' || name === 'AbortError' ? 'dark' : 'missing';
}

/**
 * Shows the back camera in `video` and reports the first barcode it sees twice in a row.
 * Returns a function that turns the camera off.
 */
export function startScan(
  video: HTMLVideoElement,
  onCode: (code: string) => void,
  onProblem: (problem: CameraProblem) => void,
): () => void {
  let stopped = false;
  let stream: MediaStream | undefined;

  function stop() {
    stopped = true;
    stream?.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
  }

  async function run() {
    if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', 'NotFoundError');
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
    });
    // The screen may have closed while the permission question was up.
    if (stopped) return stop();
    video.srcObject = stream;
    // Not awaited: with a dead camera this never settles.
    video.play().catch(() => {});

    const { readCode } = await import('./reader');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    let lastPicture = Date.now();
    let previous: string | null = null;
    while (!stopped) {
      const hasPicture =
        video.videoWidth > 0 && video.readyState >= 2 && !stream.getVideoTracks()[0]?.muted;
      if (hasPicture && context) {
        lastPicture = Date.now();
        const scale = Math.min(1, MAX_WIDTH / video.videoWidth);
        canvas.width = video.videoWidth * scale;
        canvas.height = video.videoHeight * scale;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const code = await readCode(context.getImageData(0, 0, canvas.width, canvas.height));
        if (stopped) return;
        if (code && code === previous) {
          stop();
          return onCode(code);
        }
        previous = code;
      } else if (document.hidden) {
        lastPicture = Date.now();
      } else if (Date.now() - lastPicture > PICTURE_TIMEOUT_MS) {
        stop();
        return onProblem('dark');
      }
      await wait(READ_EVERY_MS);
    }
  }

  run().catch((error: unknown) => {
    if (stopped) return;
    stop();
    onProblem(problemFrom(error));
  });
  return stop;
}
