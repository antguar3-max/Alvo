import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from '@/components/Button';
import { parseBarcode } from '@/domain/barcode';
import { startScan, type CameraProblem } from './camera';

const PROBLEMS: Record<CameraProblem, string> = {
  blocked:
    'Alvo isn’t allowed to use the camera. Allow it in your phone’s settings, or use a photo or the number below.',
  missing: 'No camera found. Use a photo or type the number below.',
  dark: 'The camera opened but sent no picture. Try again, or use a photo or the number below.',
};

/** Three ways to get a barcode: the live camera, a photo, or typing it. */
export function Scanner({ onCode }: { onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const photo = useRef<HTMLInputElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [problem, setProblem] = useState<CameraProblem | null>(null);
  const [message, setMessage] = useState('');
  const [typed, setTyped] = useState('');

  const found = useRef(onCode);
  useEffect(() => {
    found.current = onCode;
  });

  useEffect(() => {
    if (!video.current) return;
    return startScan(video.current, (code) => found.current(code), setProblem);
  }, [attempt]);

  async function readPhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setMessage('Reading the photo…');
    try {
      const { readCode } = await import('./reader');
      const code = await readCode(file);
      if (code) return onCode(code);
      setMessage('No barcode found in that photo. Get closer, with the whole barcode in focus.');
    } catch {
      setMessage('That photo couldn’t be read. Try another, or type the number.');
    }
    // Lets the same photo be picked again.
    input.value = '';
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const code = parseBarcode(typed);
    if (code) onCode(code);
    else
      setMessage(
        'That number isn’t a product barcode. Check each digit, including the small ones.',
      );
  }

  return (
    <>
      {problem ? (
        <section className="card stack" role="alert">
          <p>{PROBLEMS[problem]}</p>
          <div>
            <Button
              onClick={() => {
                setProblem(null);
                setAttempt(attempt + 1);
              }}
            >
              Try the camera again
            </Button>
          </div>
        </section>
      ) : (
        <div className="viewfinder">
          <video ref={video} autoPlay muted playsInline aria-label="Camera" />
          <i />
          <p>Fit the barcode inside the frame</p>
        </div>
      )}
      <Button className="wide" onClick={() => photo.current?.click()}>
        Use a photo instead
      </Button>
      <input
        ref={photo}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        aria-label="Photo of a barcode"
        onChange={readPhoto}
      />
      <form className="type-code" onSubmit={submit}>
        <label className="grow">
          Or type the number under the barcode
          <input
            inputMode="numeric"
            autoComplete="off"
            maxLength={20}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        </label>
        <Button type="submit">Look up</Button>
      </form>
      <p className="muted small scan-message" role="status">
        {message}
      </p>
    </>
  );
}
