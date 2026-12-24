export const getVideoFormat = () => {
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported ||
        typeof HTMLCanvasElement.prototype.captureStream !== 'function') return null;
    // Prefer the lower-cost VP8 encoder for real-time screen capture on busy devices.
    const mimeType = ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm', 'video/mp4']
        .find(type => MediaRecorder.isTypeSupported(type));
    if (!mimeType) return null;
    return { mimeType, extension: mimeType === 'video/mp4' ? 'mp4' : 'webm' };
};

export interface ExportOptions {
    scale?: number;
    targetLongEdge?: number | null;
    filename?: string;
    format?: 'png' | 'jpg';
    captureMode?: 'viewport' | 'full';
}

export interface VideoExportOptions {
    scale?: number;
    filename?: string;
    durationMs?: number;
    fps?: number;
    autoScroll?: boolean;
    onProgress?: (progress: number) => void;
}

type CaptureMode = NonNullable<ExportOptions['captureMode']>;

const nextPaint = () => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
});

const findChatScroller = (element: HTMLElement): HTMLElement | null => {
    const explicitScroller = element.querySelector<HTMLElement>('[data-chat-scroll]');
    if (explicitScroller) return explicitScroller;

    const message = element.querySelector<HTMLElement>('[data-chat-message]');
    let candidate = message?.parentElement ?? null;
    while (candidate && candidate !== element) {
        const overflowY = window.getComputedStyle(candidate).overflowY;
        if (overflowY === 'auto' || overflowY === 'scroll') return candidate;
        candidate = candidate.parentElement;
    }
    return null;
};

const waitForAssets = async (element: HTMLElement) => {
    const pending = Array.from(element.querySelectorAll('img')).filter(image => !image.complete);
    let timer: number | undefined;
    try {
        await Promise.race([
            Promise.all([document.fonts?.ready, ...pending.map(image => image.decode().catch(() => undefined))]),
            new Promise<never>((_, reject) => {
                timer = window.setTimeout(() => reject(new Error('Images took too long to load. Check your connection and retry.')), 12000);
            }),
        ]);
        if (Array.from(element.querySelectorAll('img')).some(image => image.src && !image.naturalWidth)) {
            throw new Error('An image failed to load. Replace it or check your connection before exporting.');
        }
        await nextPaint();
    } finally {
        clearTimeout(timer);
    }
};

const prepareFullConversationClone = async (element: HTMLElement) => {
    const sourceRect = element.getBoundingClientRect();
    const sourceWidth = Math.max(element.offsetWidth || Math.ceil(sourceRect.width), 1);
    const sourceHeight = Math.max(element.offsetHeight || Math.ceil(sourceRect.height), 1);
    const sourceScroller = findChatScroller(element);
    const overflowHeight = sourceScroller ? Math.max(0, sourceScroller.scrollHeight - sourceScroller.clientHeight) : 0;
    const exportHeight = sourceHeight + overflowHeight;
    const host = document.createElement('div');
    const clone = element.cloneNode(true) as HTMLElement;

    Object.assign(host.style, {
        position: 'absolute',
        left: '-100000px',
        top: '0',
        width: `${sourceWidth}px`,
        height: `${exportHeight}px`,
        overflow: 'visible',
        pointerEvents: 'none',
    });
    Object.assign(clone.style, {
        width: `${sourceWidth}px`,
        maxWidth: 'none',
        height: `${exportHeight}px`,
        minHeight: '0',
        maxHeight: `${exportHeight}px`,
        margin: '0',
        transform: 'none',
        transition: 'none',
    });

    host.appendChild(clone);
    document.body.appendChild(host);

    const inner = clone.querySelector<HTMLElement>('[data-export-root]');
    if (inner) inner.style.height = (element.querySelector<HTMLElement>('[data-export-root]')!.offsetHeight + overflowHeight) + 'px';
    const scroller = findChatScroller(clone);
    if (scroller && sourceScroller) {
        scroller.scrollTop = 0;
        Object.assign(scroller.style, {
            height: `${sourceScroller.scrollHeight}px`,
            minHeight: `${sourceScroller.scrollHeight}px`,
            maxHeight: `${sourceScroller.scrollHeight}px`,
            overflow: 'visible',
            overflowY: 'visible',
            flex: 'none',
        });

    }

    try {
        await waitForAssets(clone);
        return { clone, host, width: sourceWidth, height: exportHeight };
    } catch (error) {
        host.remove();
        throw error;
    }
};

const getSafeCanvasScale = (width: number, height: number, requestedScale: number) => {
    const maxDimension = 32760;
    const maxArea = 16_000_000;
    return Math.min(
        requestedScale,
        maxDimension / width,
        maxDimension / height,
        Math.sqrt(maxArea / (width * height)),
    );
};

const captureElement = async (
    element: HTMLElement,
    scale: number,
    captureMode: CaptureMode = 'viewport',
    targetLongEdge?: number | null,
    backgroundColor: string | null = null,
) => {
    if (!element.isConnected || !element.offsetWidth || !element.offsetHeight) {
        throw new Error('Preview unavailable. Open the preview and retry.');
    }
    const [{ domToCanvas }] = await Promise.all([import('modern-screenshot'), waitForAssets(element)]);
    element = element.closest<HTMLElement>('[data-canvas]') ?? element;
    let captureTarget = element;
    let cleanup: (() => void) | undefined;
    const sourceRect = element.getBoundingClientRect();
    let width = Math.max(element.offsetWidth || Math.ceil(sourceRect.width), 1);
    let height = Math.max(element.offsetHeight || Math.ceil(sourceRect.height), 1);

    if (captureMode === 'full' && findChatScroller(element)) {
        const { clone, host, width: cloneWidth, height: cloneHeight } = await prepareFullConversationClone(element);
        captureTarget = clone;
        cleanup = () => host.remove();
        width = cloneWidth;
        height = cloneHeight;
    }

    // Measure after expanding the conversation. Keep text at least native size on very long threads.
    const requestedScale = targetLongEdge ? Math.max(1, targetLongEdge / Math.max(width, height)) : scale;
    const safeScale = getSafeCanvasScale(width, height, requestedScale);

    try {
        // SVG foreignObject serialization loses ::placeholder styling. Paint
        // read-only composer hints as text in the export clone only.
        const hints = new Map<string, string>();
        for (const input of captureTarget.querySelectorAll<HTMLInputElement>('input[readonly][placeholder]')) {
            if (!input.value) hints.set(input.placeholder, getComputedStyle(input, '::placeholder').color);
        }
        return await domToCanvas(captureTarget, {
            scale: safeScale,
            width,
            height,
            backgroundColor,
            timeout: 15000,
            maximumCanvasSize: 32760,
            filter: (node) => !(node instanceof HTMLElement && node.hasAttribute('data-html2canvas-ignore')),
            features: { restoreScrollPosition: true },
            onCloneEachNode: (node) => {
                if (node instanceof HTMLElement) {
                    node.style.animationPlayState = 'paused';
                    node.style.transition = 'none';
                    node.style.caretColor = 'transparent';
                    if (node instanceof HTMLInputElement && node.readOnly && !node.value) {
                        const color = hints.get(node.placeholder);
                        if (color) {
                            node.setAttribute('value', node.placeholder);
                            node.style.color = color;
                            node.style.webkitTextFillColor = color;
                        }
                    }
                    // The exported subtree is detached from the app's theme provider.
                    // Preserve the theme on the capture root so Tailwind dark variants
                    // inside previews render exactly as they do on screen.
                    if (node.dataset.exportTheme === 'dark') node.classList.add('dark');
                }
            },
        });
    } finally {
        cleanup?.();
    }
};

const isTauri = () =>
    typeof window !== 'undefined' && typeof window.__TAURI_INTERNALS__ !== 'undefined';

export const saveBlob = async (blob: Blob, filename: string): Promise<boolean> => {
    const notify = () => window.dispatchEvent(new Event("veily:download"));
    if (isTauri()) {
        const [{ save }, { writeFile }] = await Promise.all([
            import('@tauri-apps/plugin-dialog'),
            import('@tauri-apps/plugin-fs'),
        ]);
        const extension = filename.split('.').pop()?.toLowerCase() || 'png';
        const path = await save({
            defaultPath: filename,
            filters: [{
                name: extension === 'zip' ? 'ZIP archive' : extension === 'mp4' ? 'MP4 video' : extension === 'webm' ? 'WebM video' : extension === 'jpg' ? 'JPEG image' : 'PNG image',
                extensions: [extension],
            }],
        });

        if (!path) return false;
        await writeFile(path, new Uint8Array(await blob.arrayBuffer()));
        notify();
        return true;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = filename;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
    notify();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    return true;
};

/**
 * Common utility to export a DOM element as an image using the browser's
 * SVG foreign-object renderer so text layout matches the live preview.
 * @param element The HTML element to capture.
 * @param options Export configuration (scale, filename, format).
 */
export const exportAsImage = async (
    element: HTMLElement,
    options: ExportOptions = {}
): Promise<boolean> => {
    const { 
        scale = 2, 
        filename = `mockup-${Date.now()}.png`,
        format = 'png',
        captureMode = 'viewport',
    } = options;

    const canvas = await captureElement(element, scale, captureMode, options.targetLongEdge);
    return saveBlob(await encodeImage(canvas, format), filename);
};

const encodeImage = async (canvas: HTMLCanvasElement, format: 'png' | 'jpg' = 'png') => {
    try {
        const blob = await new Promise<Blob | null>(resolve =>
            canvas.toBlob(resolve, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.9)
        );
        if (!blob?.size) throw new Error('Image encoding failed. Try Standard quality.');
        return blob;
    } finally {
        canvas.width = canvas.height = 0;
    }
};

/**
 * Copy an element capture to clipboard.
 */
export const copyToClipboard = async (
    element: HTMLElement,
    scale: number = 2,
    captureMode: CaptureMode = 'viewport',
): Promise<boolean> => {
    try {
        if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
            throw new Error('Copying images is not supported by this browser.');
        }
        // WebKit requires the write itself to start during the click gesture.
        const png = captureElement(element, scale, captureMode).then(canvas => encodeImage(canvas));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
        return true;
    } catch (error) {
        console.error('Failed to copy to clipboard:', error);
        return false;
    }
};

/** Record the active preview with the best supported browser encoder. */
// Render a scrolling conversation once. Only move the message viewport, so the
// status bar, desktop sidebar, composer and frame remain stationary.
async function prepareScrollLayer(element: HTMLElement, scroller: HTMLElement, distance: number,
    scale: number, output: HTMLCanvasElement, matte: string) {
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    // Keep the extra bitmap below 8 MP. Long/4K recordings fall back to live capture.
    if (width * (height + distance) * scale ** 2 > 8_000_000 || (height + distance) * scale > 16384) return;
    const source = await captureElement(element, scale, 'full', null, matte);
    const bounds = element.getBoundingClientRect();
    const rect = scroller.getBoundingClientRect();
    const x = (rect.left - bounds.left) / bounds.width;
    const y = (rect.top - bounds.top) / bounds.height;
    const w = rect.width / bounds.width;
    const h = rect.height / bounds.height;
    const sourceHeight = source.height * height / (height + distance);
    const dx = Math.round(x * output.width);
    const dy = Math.round(y * output.height);
    const dw = Math.round(w * output.width);
    const dh = Math.round(h * output.height);
    return {
        paint(context: CanvasRenderingContext2D, progress: number) {
            context.clearRect(dx, dy, dw, dh);
            context.drawImage(source, x * source.width, y * sourceHeight + progress * (source.height - sourceHeight),
                w * source.width, h * sourceHeight, dx, dy, dw, dh);
        },
        release() { source.width = source.height = 0; },
    };
}

export const exportAsVideo = async (element: HTMLElement, options: VideoExportOptions = {}) => {
    const { scale = 1.5, durationMs = 6000, fps = 30, autoScroll, onProgress } = options;
    const format = getVideoFormat();
    if (!format) throw new Error('Video recording is unavailable in this browser.');
    const scroller = autoScroll ? findChatScroller(element) : null;
    const staticPreview = element.matches('[data-static-preview]') || !!element.querySelector('[data-static-preview]');
    const originalScrollTop = scroller?.scrollTop ?? 0;
    const output = document.createElement('canvas');
    let stream: MediaStream | undefined;
    let recorder: MediaRecorder | undefined;
    let layer: Awaited<ReturnType<typeof prepareScrollLayer>>;
    const scrollDistance = scroller ? scroller.scrollHeight - scroller.clientHeight : 0;
    try {
        if (scroller) scroller.scrollTop = 0;
        // Video encoders discard alpha. Composite transparent regions against
        // the mockup theme, independent of the surrounding editor theme.
        const dark = element.matches('[data-export-theme="dark"]') || element.querySelector('[data-export-theme="dark"]');
        const matte = dark ? '#09090b' : '#ffffff';
        const captureFrame = () => captureElement(element, scale, 'viewport', null, matte);
        const first = await captureFrame();
        // H.264 requires even dimensions.
        output.width = first.width + first.width % 2;
        output.height = first.height + first.height % 2;
        const context = output.getContext('2d');
        if (!context) throw new Error('Could not create the video canvas.');
        const draw = (frame: HTMLCanvasElement) => {
            context.clearRect(0, 0, output.width, output.height);
            context.drawImage(frame, 0, 0, output.width, output.height);
            frame.width = frame.height = 0;
        };
        if (scroller && scrollDistance) {
            layer = await prepareScrollLayer(element, scroller, scrollDistance, scale, output, matte);
        }
        const pixels = output.width * output.height;
        // Sending identical frames at full rate can starve the encoder on mobile.
        const frameRate = Math.min(fps, staticPreview ? 8 : pixels >= 8_000_000 ? 15 : 30);
        const bitrate = pixels >= 8_000_000 ? 24_000_000 : pixels >= 2_000_000 ? 12_000_000 : 6_000_000;
        const hold = Math.min(700, durationMs * 0.22);
        const lead = Math.min(350, durationMs * 0.1);
        const scrollProgress = (elapsed: number) =>
            Math.max(0, Math.min(1, (elapsed - lead) / (durationMs - lead - hold)));
        const name = (options.filename || 'mockup-' + Date.now()).replace(/\.(webm|mp4)$/i, '');
        // Very large scrolls use real-time capture to avoid another full bitmap.
        const sampleLive = !staticPreview && !autoScroll;
        if ((!scrollDistance || layer) && format.extension === 'webm' && typeof VideoEncoder !== 'undefined') {
            let video: Blob | null = null;
            try {
                const { encodeTimeline } = await import('./encode-timeline');
                context.drawImage(first, 0, 0, output.width, output.height);
                video = await encodeTimeline({
                    canvas: output, durationMs, fps: layer || sampleLive ? frameRate : 4, bitrate,
                    sampleLive: sampleLive ? async () => draw(await captureFrame()) : undefined,
                    paint: elapsed => layer?.paint(context, scrollProgress(elapsed)),
                    progress: onProgress,
                });
            } catch (error) {
                // A device can advertise WebCodecs but reject this size or run out of encoder slots.
                console.warn('Using real-time recording for this preview.', error);
                onProgress?.(0);
            }
            if (video) {
                first.width = first.height = 0;
                onProgress?.(1);
                return await saveBlob(video, name + '.webm');
            }
        }

        stream = output.captureStream(frameRate);
        recorder = new MediaRecorder(stream, {
            mimeType: format.mimeType,
            videoBitsPerSecond: bitrate,
        });
        const chunks: Blob[] = [];
        let failed = false;
        recorder.ondataavailable = event => {
            if (event.data.size) chunks.push(event.data);
        };
        const recording = recorder;
        const stopped = new Promise<void>(resolve => {
            recording.onstop = () => resolve();
            recording.onerror = () => { failed = true; resolve(); };
        });
        recorder.start(500);
        draw(first);
        const start = performance.now();
        let reachedEnd = !scrollDistance;
        let finish = durationMs;
        while (!failed && (performance.now() - start < finish || !reachedEnd)) {
            const elapsed = performance.now() - start;
            const progress = scrollProgress(elapsed);
            if (scroller && progress && !reachedEnd) {
                if (layer) layer.paint(context, progress);
                else {
                    scroller.scrollTop = scrollDistance * progress;
                    draw(await captureFrame());
                }
                if (progress === 1) {
                    reachedEnd = true;
                    // Allow the encoder to receive the last frame even after a slow render.
                    finish = Math.max(durationMs, performance.now() - start + hold);
                }
            } else if (reachedEnd && layer) {
                layer.paint(context, 1);
            } else if (!autoScroll && !staticPreview) {
                draw(await captureFrame());
            } else {
                context.drawImage(output, 0, 0);
            }
            onProgress?.(Math.min(0.98, elapsed / durationMs));
            const interval = 1000 / frameRate;
            const remaining = finish - (performance.now() - start);
            // Leave room for a final sample without filling the queue during the still tail.
            const delay = reachedEnd && autoScroll ? Math.max(interval, Math.min(125, remaining - interval)) : interval;
            await new Promise(resolve => window.setTimeout(resolve, delay));
        }
        // Canvas capture is asynchronous. Submit the final paint, then let the
        // encoder drain without advancing the scene or adding more frames.
        if (!failed && recorder.state === 'recording') {
            context.drawImage(output, 0, 0);
            await new Promise(resolve => window.setTimeout(resolve, 350));
        }
        if (recorder.state !== 'inactive') recorder.stop();
        await stopped;
        if (failed || !chunks.length) throw new Error('Video encoding failed. Try Standard quality or a different browser.');
        const video = new Blob(chunks, { type: format.mimeType.split(';')[0] });
        onProgress?.(1);
        return await saveBlob(video, name + '.' + format.extension);
    } finally {
        if (recorder && recorder.state !== 'inactive') recorder.stop();
        stream?.getTracks().forEach(track => track.stop());
        layer?.release();
        output.width = output.height = 0;
        if (scroller) scroller.scrollTop = originalScrollTop;
    }
};


// Encode one canvas at a time. PNG files are already compressed.
export async function exportImageSet(element: HTMLElement, name: string, mode: CaptureMode, progress: (fraction: number) => void) {
    const { zipSync } = await import('fflate');
    const files: Record<string, Uint8Array> = {};
    for (const [label, edge] of [['standard', null], ['hd', 1920], ['4k', 3840]] as const) {
        const canvas = await captureElement(element, 1, mode, edge);
        const blob = await encodeImage(canvas);
        files[name + '-' + label + '.png'] = new Uint8Array(await blob.arrayBuffer());
        progress(Object.keys(files).length / 3);
    }
    const zip = zipSync(files, { level: 0 });
    return saveBlob(new Blob([zip.buffer as ArrayBuffer], { type: 'application/zip' }), name + '.zip');
}
