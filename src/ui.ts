import { useSyncExternalStore } from 'react';
export interface Toast { id: number; msg: string; sub?: string; kind: 'ok' | 'level' | 'info' }
let list: Toast[] = []; let n = 0; const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export function toast(msg: string, kind: Toast['kind'] = 'info', sub?: string) {
  const t = { id: ++n, msg, kind, sub }; list = [...list.slice(-2), t]; emit();
  setTimeout(() => { list = list.filter((x) => x.id !== t.id); emit(); }, 3600);
}
export const useToasts = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => list);
