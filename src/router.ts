import { useEffect, useState } from 'react';
export function useRoute() {
  const get = () => { const h = location.hash.replace(/^#/, '') || '/'; const [path, qs = ''] = h.split('?'); return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(qs) }; };
  const [r, set] = useState(get);
  useEffect(() => { const f = () => { set(get()); window.scrollTo(0, 0); }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  return r;
}
export const go = (to: string) => { location.hash = to; };
