import { useCallback, useLayoutEffect, useState, type SetStateAction } from 'react';

export type Device = 'ios' | 'android' | 'desktop';
export type Design = {
  device: Device;
  frame: 'default' | 'graphite' | 'silver' | 'blue' | 'none';
  background: 'default' | 'transparent' | 'dusk' | 'ice' | 'peach' | 'custom';
  color: string;
  notify: boolean;
  speed: number;
};
type Scene<T> = { data: T; design: Design };
type History<T> = { now: Scene<T>; past: Scene<T>[]; future: Scene<T>[] };
const cache = new Map<string, History<unknown>>();

export function createEditorDraft<T>(key: string) {
  return function useDraft(initial: T | (() => T)) {
    return useEditorDraft(key, initial);
  };
}

export function useEditorDraft<T>(key: string, initial: T | (() => T)) {
  const [history, update] = useState<History<T>>(() => {
    const cached = cache.get(key) as History<T> | undefined;
    if (cached) return cached;
    const desktop = ['aiChatState','GroupCall','Email'].includes(key) && window.innerWidth >= 768;
    const design: Design = { device: desktop ? 'desktop' : 'ios', frame: 'default', background: 'default', color: '#e1eafb', notify: false, speed: 1 };
    const data = typeof initial === 'function' ? (initial as () => T)() : initial;
    return { now: { design, data }, past: [], future: [] };
  });
  const { now, past, future } = history;
  // Preserve workspace edits across route changes only until this tab reloads.
  useLayoutEffect(() => { cache.set(key, history); }, [key, history]);

  const commit = useCallback((change: (current: Scene<T>) => Scene<T>) => {
    update(h => {
      const next = change(h.now);
      if (h.now === next) return h;
      return { now: next, past: [...h.past.slice(-49), h.now], future: [] };
    });
  }, []);
  const setData = useCallback((value: SetStateAction<T>) => commit(scene => {
    const data = typeof value === 'function' ? (value as (s: T) => T)(scene.data) : value;
    return data === scene.data ? scene : { ...scene, data };
  }), [commit]);
  const configure = useCallback((changes: Partial<Design>) => commit(scene => ({
    ...scene, design: { ...scene.design, ...changes },
  })), [commit]);
  const undo = useCallback(() => update(h => !h.past.length ? h : ({
    now: h.past[h.past.length - 1], past: h.past.slice(0,-1), future: [h.now, ...h.future],
  })), []);
  const redo = useCallback(() => update(h => !h.future.length ? h : ({
    now: h.future[0], past: [...h.past, h.now], future: h.future.slice(1),
  })), []);
  const studio = {
    design: now.design, configure, undo, redo, canUndo: !!past.length, canRedo: !!future.length,
  };
  return [now.data, setData, studio] as const;
}
export type Studio = ReturnType<typeof useEditorDraft>[2];
