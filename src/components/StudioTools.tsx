import { useState } from 'react';
import { Monitor, Smartphone, Palette, Check, Bell, Gauge, Layers, Pipette } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { StudioSelect } from './StudioSelect';
import type { Design, Device, Studio } from '@/hooks/useEditorDraft';

const frames = [
  { value:'default', label:'App default' }, { value:'none', label:'None' },
  { value:'graphite', label:'Graphite', color:'#363841' }, { value:'silver', label:'Silver', color:'#c5c7cc' },
  { value:'blue', label:'Midnight blue', color:'#213655' },
];
const devices = [
  { value:'ios', label:'iOS', icon:<Smartphone size={17}/> },
  { value:'android', label:'Android', icon:<Smartphone size={17}/> },
  { value:'desktop', label:'Desktop', icon:<Monitor size={17}/> },
];

export function StudioTools({ studio, chat, concept }: { studio: Studio; chat: boolean; concept: boolean }) {
  const [open, show] = useState(false);
  const { design, configure } = studio;
  return <>
    <div className="studio-tools flex items-center gap-2 border-b bg-white p-3">
      <div className="min-w-0 flex-1">
        <StudioSelect label="Preview device" value={design.device} options={devices}
          onChange={device => configure({device:device as Device})}/>
      </div>
      <Button variant="outline" className="h-10 gap-2 rounded-xl" aria-label="Customize design" onClick={() => show(true)}>
        <Palette size={17}/>Design
      </Button>
    </div>
    {concept && <p className="px-3 pt-2 text-xs text-slate-600">Android concept preview</p>}
    <Dialog open={open} onOpenChange={show}>
      <DialogContent className="studio-modal max-w-md" onOpenAutoFocus={e => e.preventDefault()}>
        <DialogTitle className="flex items-center gap-3"><span className="modal-icon"><Palette size={19}/></span>Design</DialogTitle>
        <DialogDescription className="sr-only">Choose a frame and background for your mockup.</DialogDescription>
        <div className="grid gap-2">
          <span className="field-title">Frame</span>
          <StudioSelect label="Frame" value={design.frame}
            options={frames.map(frame => ({...frame, icon:frame.color
              ? <span className="h-4 w-4 rounded-full border border-current/20" style={{background:frame.color}}/>
              : frame.value==='none' ? <Smartphone size={16}/> : <Layers size={16}/>}))}
            onChange={frame => configure({frame:frame as Design['frame']})}/>
        </div>
        <fieldset className="min-w-0">
          <legend className="field-title mb-2">Background</legend>
          <div className="grid grid-cols-3 gap-2">{(['default','transparent','dusk','ice','peach','custom'] as const).map(background =>
            <button key={background} aria-pressed={design.background===background} className="design-swatch"
              onClick={() => configure({background})}>
              <span style={{background:backdrop({...design,background})}}>
                {background==='custom' && <Pipette size={16}/>}
                {design.background===background && <Check className="swatch-check" size={17}/>}
              </span>{background}
            </button>)}</div>
        </fieldset>
        {design.background==='custom' && <label className="flex items-center gap-3 text-sm">
          <input aria-label="Background color" type="color" value={design.color} onChange={e=>configure({color:e.target.value})}/>
          {design.color.toUpperCase()}
        </label>}
        {chat && <div className="grid gap-4 border-t pt-4">
          <label className="field-title flex items-center gap-2"><Bell size={16}/>Incoming notifications
            <Switch className="ml-auto" aria-label="Incoming notifications" checked={design.notify} onCheckedChange={notify=>configure({notify})}/>
          </label>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="field-title flex items-center gap-2"><Gauge size={16}/>Playback speed</span>
            <div className="speed-picker" role="group" aria-label="Playback speed">
              {[0.5,1,1.5,2].map(speed=><button key={speed} aria-pressed={design.speed===speed}
                onClick={()=>configure({speed})}>{speed}×</button>)}
            </div>
          </div>
        </div>}
        <Button onClick={()=>show(false)}>Done</Button>
      </DialogContent>
    </Dialog>
  </>;
}

function backdrop(d: Design) {
  return {default:'#fff', transparent:'repeating-conic-gradient(#ddd 0 25%, white 0 50%) 0/16px 16px', dusk:'linear-gradient(135deg,#312e81,#a78bfa)', ice:'linear-gradient(135deg,#a5f3fc,#dbeafe)', peach:'linear-gradient(135deg,#fed7aa,#fbcfe8)',custom:d.color}[d.background];
}
