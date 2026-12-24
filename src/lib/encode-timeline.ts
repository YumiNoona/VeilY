import { BufferTarget, CanvasSource, Output, WebMOutputFormat, canEncodeVideo } from 'mediabunny';

interface Timeline {
    canvas: HTMLCanvasElement;
    durationMs: number;
    fps: number;
    bitrate: number;
    paint: (elapsedMs: number) => void;
    sampleLive?: () => Promise<void>;
    progress?: (fraction: number) => void;
}

// Feed the encoder one timestamped sample at a time. A slower encoder takes
// longer to export, but never skips the end of a conversation.
export async function encodeTimeline({ canvas, durationMs, fps, bitrate, paint, sampleLive, progress }: Timeline) {
    const { width, height } = canvas;
    if (!await canEncodeVideo('vp8', { width, height, bitrate })) return null;

    const target = new BufferTarget();
    const output = new Output({ target, format: new WebMOutputFormat() });
    const source = new CanvasSource(canvas, { codec: 'vp8', bitrate, latencyMode: 'quality' });
    output.addVideoTrack(source);
    const frames = Math.ceil(durationMs * fps / 1000);
    const step = durationMs / frames;
    try {
        await output.start();
        const start = performance.now();
        for (let i = 0; i < frames; i++) {
            if (sampleLive && i > 0) {
                // Live UI can change while a DOM snapshot is pending. Place
                // that snapshot on its nearest tick, capped at the last one.
                const wait = start + i * step - performance.now();
                if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
                await sampleLive();
                const tick = Math.round((performance.now() - start) / step);
                i = Math.max(i, Math.min(frames - 1, tick));
            }
            paint(i * step);
            await source.add(i * step / 1000, step / 1000);
            progress?.(0.98 * (i + 1) / frames);
        }
        await output.finalize();
        if (!target.buffer?.byteLength) throw new Error('Empty WebM output');
        return new Blob([target.buffer], { type: 'video/webm' });
    } finally {
        if (output.state === 'started') await output.cancel();
    }
}
