import { createContext, useContext, type ReactNode } from 'react';
import type { Design, Device } from '@/hooks/useEditorDraft';

const DeviceContext = createContext<Device>('ios');
// eslint-disable-next-line react-refresh/only-export-components
export const useDevice = () => useContext(DeviceContext);

export function StudioCanvas({ design, children }: { design: Design; children: ReactNode }) {
  const colors = { default:'', none:'', graphite:'#25262b', silver:'#c5c7cc', blue:'#213655' };
  const framed = !!colors[design.frame];
  const fill = {default:'', transparent:'', dusk:'linear-gradient(135deg,#312e81,#a78bfa)', ice:'linear-gradient(135deg,#a5f3fc,#dbeafe)', peach:'linear-gradient(135deg,#fed7aa,#fbcfe8)', custom:design.color}[design.background];
  return <DeviceContext.Provider value={design.device}>
    <div data-canvas data-device={design.device} data-frame={design.frame} data-background={design.background}
      style={{background:fill, padding:fill ? 36 : design.background === 'transparent' ? 16 : 0, width:'max-content'}}>
      <div className="canvas-bezel" style={framed ? {
        border:'7px solid ' + colors[design.frame], borderRadius:design.device === 'desktop' ? 16 : design.device === 'ios' ? 44 : 32,
        background:'#101012', overflow:'hidden', padding:3,
      } : undefined}>{children}</div>
    </div>
  </DeviceContext.Provider>;
}
