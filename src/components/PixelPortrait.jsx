import { useEffect, useRef, useState } from 'react';

const CELL = 5; // pixel size on screen
const PAD = 90; // room around the photo for flying pixels
const TRAVEL = 1300; // flight time of a single pixel
const SPREAD = 1700; // delay between the first and the last pixel
const REVEAL = 600; // crossfade from pixels to the real photo

const easeOutCubic = (t) => 1 - (1 - t) ** 3;

const buildPixels = (image, width, height) => {
  const cols = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);
  const sampler = document.createElement('canvas');
  sampler.width = cols;
  sampler.height = rows;
  const context = sampler.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, cols, rows);
  const { data } = context.getImageData(0, 0, cols, rows);

  return Array.from({ length: cols * rows }, (_, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const offset = index * 4;
    const angle = Math.random() * Math.PI * 2;
    const distance = 60 + Math.random() * 260;

    return {
      x: PAD + col * CELL,
      y: PAD + row * CELL,
      fromX: PAD + width / 2 + Math.cos(angle) * distance,
      fromY: PAD + height / 2 + Math.sin(angle) * distance * 1.2,
      swirl: (Math.random() - 0.5) * 90,
      // The photo builds from the bottom up, with some randomness.
      delay: SPREAD * (0.65 * (1 - row / rows) + 0.35 * Math.random()),
      color: `rgb(${data[offset]},${data[offset + 1]},${data[offset + 2]})`,
    };
  });
};

/** Photo that assembles itself from flying pixels. Click it to replay. */
const PixelPortrait = ({ src, alt, start = true, className = '' }) => {
  const imageRef = useRef(null);
  const canvasRef = useRef(null);
  const [run, setRun] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [revealed, setRevealed] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    // Covers images served from cache before React attaches onLoad.
    if (imageRef.current?.complete) setLoaded(true);
  }, []);

  useEffect(() => {
    if (!start || !loaded) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const image = imageRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const width = image.offsetWidth;
    const height = image.offsetHeight;

    if (!context || !width || !height || !image.naturalWidth) {
      setRevealed(true);
      return undefined;
    }

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = (width + PAD * 2) * ratio;
    canvas.height = (height + PAD * 2) * ratio;
    context.scale(ratio, ratio);

    const pixels = buildPixels(image, width, height);
    const assembled = TRAVEL + SPREAD;
    let startedAt = null;
    let isRevealing = false;
    let frame;

    const draw = (now) => {
      startedAt ??= now;
      const elapsed = now - startedAt;
      context.clearRect(0, 0, width + PAD * 2, height + PAD * 2);

      if (elapsed >= assembled && !isRevealing) {
        isRevealing = true;
        setRevealed(true);
      }
      if (elapsed >= assembled + REVEAL) return;

      const fade = Math.max(0, 1 - Math.max(0, elapsed - assembled) / REVEAL);

      pixels.forEach((pixel) => {
        const progress = Math.min(1, Math.max(0, (elapsed - pixel.delay) / TRAVEL));
        if (progress === 0) return;

        const eased = easeOutCubic(progress);
        const drift = Math.sin(progress * Math.PI) * pixel.swirl;
        const size = progress === 1 ? CELL + 0.4 : CELL * (0.35 + 0.65 * eased);

        context.globalAlpha = Math.min(1, progress * 3) * fade;
        context.fillStyle = pixel.color;
        context.fillRect(
          pixel.fromX + (pixel.x - pixel.fromX) * eased + drift,
          pixel.fromY + (pixel.y - pixel.fromY) * eased - drift,
          size,
          size,
        );
      });

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [start, loaded, run]);

  const replay = () => {
    if (!revealed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setRevealed(false);
    setRun((value) => value + 1);
  };

  return (
    <div className="relative" onClick={replay}>
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        width="800"
        height="1000"
        onLoad={() => setLoaded(true)}
        onError={() => setRevealed(true)}
        className={className}
        style={{
          opacity: revealed ? 1 : 0,
          transition: revealed ? `opacity ${REVEAL}ms ease-out` : 'none',
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-10 max-w-none"
        style={{
          left: -PAD,
          top: -PAD,
          width: `calc(100% + ${PAD * 2}px)`,
          height: `calc(100% + ${PAD * 2}px)`,
        }}
      />
    </div>
  );
};

export default PixelPortrait;
