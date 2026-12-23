import { useState } from 'react';
import { Monitor, Smartphone, Palette, ChevronDown } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import type { Design, Device, Studio } from '@/hooks/useEditorDraft';

export function StudioTools({ studio, chat, concept }: { studio: Studio; chat: boolean; concept: boolean }) {
  const [open, show] = useState(false);
  const { design, configure } = studio;
  const Icon = design.device === 'desktop' ? Monitor : Smartphone;
  return <>
    <div className="studio-tools flex items-center gap-2 border-b bg-white p-3">
      <label className="relative flex min-w-0 flex-1 items-center">
        <Icon className="pointer-events-none absolute left-3" size={17}/>
        <select aria-label="Preview device" value={design.device} onChange={e => configure({ device: e.target.value as Device })}
          className="h-10 w-full appearance-none rounded-xl border bg-slate-50 pl-10 pr-8 text-sm font-medium">
          <option value="ios">iOS</option><option value="android">Android</option><option value="desktop">Desktop</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 text-slate-500" size={16}/>
      </label>
      <Button variant="outline" className="h-10 gap-2 rounded-xl" aria-label="Customize design" onClick={() => show(true)}><Palette size={17}/>Design</Button>
    </div>
    {concept && <p className="px-3 pt-2 text-xs text-slate-600">Android concept preview</p>}
    <Dialog open={open} onOpenChange={show}>
      <DialogContent className="max-w-md">
          <DialogTitle>Design</DialogTitle>
          <DialogDescription>Frame and background settings apply to the exported mockup.</DialogDescription>
          <label className="text-sm font-semibold">Frame
            <select className="mt-1 block h-11 w-full rounded-lg border bg-white px-2" value={design.frame}
              onChange={e => configure({frame:e.target.value as Design['frame']})}>
              <option value="default">App default</option><option value="none">None</option>
              <option value="graphite">Graphite</option><option value="silver">Silver</option><option value="blue">Midnight blue</option>
            </select>
          </label>
          <div className="grid grid-cols-3 gap-2">{(['default','transparent','dusk','ice','peach','custom'] as const).map(background =>
            <button key={background} aria-pressed={design.background === background}
              className="rounded-xl border p-2 text-xs capitalize aria-pressed:border-blue-600 aria-pressed:bg-blue-50"
              onClick={() => configure({ background })}>
              <div className="mb-2 h-9 rounded-lg border" style={{background:backdrop({...design, background})}}/>{background}
            </button>)}</div>
          {design.background === 'custom' && <input aria-label="Background color" type="color" value={design.color} onChange={e => configure({color:e.target.value})}/>}
          {chat && <>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={design.notify} onChange={e => configure({notify:e.target.checked})}/>Incoming notifications during playback</label>
            <label className="flex items-center justify-between text-sm">Playback speed
              <select value={design.speed} className="rounded-lg border p-2" onChange={e => configure({speed:Number(e.target.value)})}>
                {[0.5,1,1.5,2].map(speed => <option key={speed} value={speed}>{speed}×</option>)}
              </select>
            </label>
          </>}
          <Button onClick={() => show(false)}>Done</Button>
      </DialogContent>
    </Dialog>
  </>;
}

function backdrop(d: Design) {
  return {default:'#fff', transparent:'repeating-conic-gradient(#ddd 0 25%, white 0 50%) 0/16px 16px', dusk:'linear-gradient(135deg,#312e81,#a78bfa)', ice:'linear-gradient(135deg,#a5f3fc,#dbeafe)', peach:'linear-gradient(135deg,#fed7aa,#fbcfe8)',custom:d.color}[d.background];
}
