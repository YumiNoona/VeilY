import { Copy, Download, Maximize, Minimize, Minus, Play, Plus, Redo2, Scan, Square, Undo2, type LucideIcon } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Studio } from '@/hooks/useEditorDraft';
import type { DeviceView } from '@/types/chat';

export interface PreviewControlsProps {
  activeView: DeviceView;
  onDownload: () => void;
  onCopy?: () => void;
  isAnimating?: boolean;
  onToggleAnimation?: () => void;
}

function Tool({ icon: Icon, label, run, disabled, primary, pressed }: {
  icon: LucideIcon; label: string; run: () => void; disabled?: boolean; primary?: boolean; pressed?: boolean;
}) {
  return <Tooltip>
    <TooltipTrigger asChild>
      <button type="button" aria-label={label} aria-pressed={pressed} disabled={disabled} onClick={run} data-primary={primary}>
        <Icon size={18} strokeWidth={1.8}/>
      </button>
    </TooltipTrigger>
    <TooltipContent side="left">{label}</TooltipContent>
  </Tooltip>;
}

export function PreviewControls({ studio, zoom, onZoomChange, fullscreen, toggleFullscreen, isAnimating, onToggleAnimation, onCopy, onDownload }:
  PreviewControlsProps & { studio: Studio; zoom: number; onZoomChange: (zoom: number | null) => void; fullscreen: boolean; toggleFullscreen: () => void }) {
  return <div role="group" aria-label="Preview actions" className="action-rail">
    <Tool icon={Undo2} label="Undo" run={studio.undo} disabled={!studio.canUndo}/>
    <Tool icon={Redo2} label="Redo" run={studio.redo} disabled={!studio.canRedo}/>
    <hr/>
    <Tool icon={Plus} label="Zoom in" run={() => onZoomChange(Math.min(200,zoom+10))} disabled={zoom>=200}/>
    <button className="zoom-readout" title="Reset zoom to 100%" aria-label="Reset zoom to 100 percent" onClick={() => onZoomChange(100)}>{zoom}%</button>
    <Tool icon={Minus} label="Zoom out" run={() => onZoomChange(Math.max(1,zoom-10))} disabled={zoom<=1}/>
    <Tool icon={Scan} label="Fit preview" run={() => onZoomChange(null)}/>
    <Tool icon={fullscreen ? Minimize : Maximize} label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} run={toggleFullscreen}/>
    <hr/>
    {onToggleAnimation && <Tool icon={isAnimating ? Square : Play} label={isAnimating ? 'Stop preview animation' : 'Play preview animation'} run={onToggleAnimation} pressed={!!isAnimating}/>}
    {onCopy && <Tool icon={Copy} label="Copy preview image" run={onCopy}/>}
    <Tool icon={Download} label="Open export options" run={onDownload} primary/>
  </div>;
}
