import '@fontsource-variable/roboto';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/manrope';
import '../studio.css';
import { StudioTools } from './StudioTools';
import { StudioCanvas } from './StudioCanvas';
import type { Studio } from '@/hooks/useEditorDraft';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Eye, SlidersHorizontal } from 'lucide-react';
import { PreviewControls, type PreviewControlsProps } from './PreviewControls';
import { cn } from '@/lib/utils';

type WorkspaceProps = PreviewControlsProps & {
  studio: Studio;
  concept?: boolean;
  sidebar: ReactNode;
  children: ReactNode;
};

export function EditorWorkspace({ sidebar, children, studio, concept, ...controls }: WorkspaceProps) {
  const [editing, setEditing] = useState(false);
  const [fullscreen, expand] = useState(false);
  const toggleFullscreen = () => {
    setZoom(null);
    if (fullscreen) {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      expand(false);
    } else {
      expand(true);
      // Keep a full-window canvas on mobile browsers without the Fullscreen API.
      if (document.fullscreenEnabled) void document.documentElement.requestFullscreen().catch(() => {});
    }
  };
  const { undo, redo } = studio;
  useEffect(() => {
    const changed = () => { if (!document.fullscreenElement) expand(false); };
    const shortcut = (e: KeyboardEvent) => {
      if (e.defaultPrevented || (e.target as HTMLElement)?.closest?.('input,textarea,[contenteditable],[role=dialog]')) return;
      if (e.key === 'Escape') expand(false);
      if (!(e.metaKey || e.ctrlKey) || !['y','z'].includes(e.key.toLowerCase())) return;
      e.preventDefault();
      if (e.shiftKey || e.key.toLowerCase() === 'y') redo();
      else undo();
    };
    window.addEventListener('keydown', shortcut);
    document.addEventListener('fullscreenchange', changed);
    return () => {
      window.removeEventListener('keydown', shortcut);
      document.removeEventListener('fullscreenchange', changed);
    };
  }, [undo, redo]);
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0, fit: 100 });

  useLayoutEffect(() => {
    const pane = viewport.current!;
    const preview = content.current!;
    const measure = () => {
      const width = preview.offsetWidth;
      const height = preview.offsetHeight;
      if (!width || !height || !pane.clientWidth) return;
      const fit = Math.max(1, Math.floor(100 * Math.min(
        1, (pane.clientWidth - 24) / width, (pane.clientHeight - 24) / height,
      )));
      setSize(prev => prev.width === width && prev.height === height && prev.fit === fit
        ? prev : { width, height, fit });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(pane);
    observer.observe(preview);
    return () => observer.disconnect();
  }, []);

  const scale = (zoom ?? size.fit) / 100;

  return (
    <div className="editor-workspace flex h-full min-h-0 flex-col md:flex-row" data-editing={editing}>
      <div className="flex shrink-0 justify-center border-b bg-white px-3 py-1.5 md:hidden">
        <div className="grid w-full max-w-sm grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          {([['Edit', SlidersHorizontal], ['Preview', Eye]] as const).map(([label, Icon]) => {
            const active = editing === (label === 'Edit');
            return (
              <button key={label} type="button" aria-pressed={active}
                onClick={() => setEditing(label === 'Edit')}
                className={cn('flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors',
                  active ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600')}>
                <Icon size={16} /> {label}
              </button>
            );
          })}
        </div>
      </div>
      <aside className="flex min-h-0 w-full shrink-0 flex-col overflow-y-auto border-slate-200 bg-slate-50 md:w-[344px] md:border-r lg:w-[380px] xl:w-[404px]">
        <StudioTools studio={studio} chat={!!controls.onToggleAnimation} concept={Boolean(concept)}/>
        {sidebar}
      </aside>
      <section aria-label="Mockup preview" data-expanded={fullscreen} className="preview-panel flex min-h-0 min-w-0 flex-1 items-stretch">
        <div ref={viewport} className="preview-stage min-h-0 flex-1 overflow-auto overscroll-contain">
          {/* Only scale the surrounding canvas. The capture root always uses native pixels. */}
          <div className="flex min-h-full w-max min-w-full p-3">
            <div className="preview-frame relative m-auto shrink-0 overflow-clip" style={{
              width: Math.ceil(size.width * scale), height: Math.ceil(size.height * scale),
            }}>
              <div ref={content} className="absolute left-0 top-0 grid w-max origin-top-left"
                style={{ transform: 'scale(' + scale + ')' }}>
                <StudioCanvas design={studio.design}>{children}</StudioCanvas>
              </div>
            </div>
          </div>
        </div>
        <PreviewControls {...controls} zoom={zoom ?? size.fit} onZoomChange={setZoom} studio={studio} fullscreen={fullscreen} toggleFullscreen={toggleFullscreen} />
      </section>
    </div>
  );
}
