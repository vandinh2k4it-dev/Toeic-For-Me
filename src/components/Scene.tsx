import type { ReactNode } from 'react';

const SKIN = ['#f1c9a5', '#d9a47c', '#b57b55'];
function Person({ x, y = 180, skin = 0, shirt = '#2f6f8f', pants = '#3b3f4a', hair = '#2b2118', long = false, seated = false, arms }: { x: number; y?: number; skin?: number; shirt?: string; pants?: string; hair?: string; long?: boolean; seated?: boolean; arms?: ReactNode }) {
  const top = y - (seated ? 110 : 128);
  return (
    <g>
      {!seated && <><rect x={x - 14} y={y - 44} width="12" height="44" rx="4" fill={pants} /><rect x={x + 2} y={y - 44} width="12" height="44" rx="4" fill={pants} /></>}
      <rect x={x - 17} y={top + 28} width="34" height="52" rx="10" fill={shirt} />
      {long && <rect x={x - 17} y={top + 6} width="34" height="40" rx="12" fill={hair} />}
      <circle cx={x} cy={top + 16} r="15" fill={SKIN[skin]} />
      <path d={`M${x - 15} ${top + 14}a15 15 0 0 1 30 0c-6-6-22-6-30 0z`} fill={hair} />
      {arms}
    </g>
  );
}
const Arm = ({ d, c = '#2f6f8f' }: { d: string; c?: string }) => <path d={d} stroke={c} strokeWidth="9" strokeLinecap="round" fill="none" />;
const Hand = ({ x, y, s = 0 }: { x: number; y: number; s?: number }) => <circle cx={x} cy={y} r="5.5" fill={SKIN[s]} />;
const Floor = ({ y = 170, c = "#d8cfbd" }: { y?: number | string; c?: string }) => <rect x="0" y={y} width="320" height={200 - +y} fill={c} />;

const scenes: Record<string, ReactNode> = {
  typing: (
    <>
      <rect width="320" height="200" fill="#e9eef0" /><rect x="230" y="20" width="60" height="70" fill="#bcd7e6" stroke="#9ab" /><Floor y="176" />
      <rect x="40" y="120" width="240" height="10" rx="3" fill="#8a6a4a" /><rect x="52" y="130" width="8" height="46" fill="#6e5238" /><rect x="260" y="130" width="8" height="46" fill="#6e5238" />
      <rect x="62" y="104" width="12" height="76" rx="5" fill="#555" opacity=".35" />
      <Person x={95} seated long skin={1} shirt="#b5536a" hair="#3a2417" arms={<><Arm c="#b5536a" d="M100 106 L128 118 L150 112" /><Hand x={152} y={112} s={1} /></>} />
      <rect x="122" y="116" width="76" height="5" rx="2" fill="#555" /><polygon points="130,116 190,116 186,78 134,78" fill="#2d3640" /><rect x="138" y="84" width="44" height="26" fill="#9fd0ea" />
      <rect x="226" y="104" width="14" height="16" rx="3" fill="#f3f3f3" stroke="#999" /><path d="M240 108q9 0 9 6t-9 6" stroke="#999" fill="none" strokeWidth="3" />
    </>
  ),
  cart: (
    <>
      <rect width="320" height="200" fill="#e7e3da" /><Floor y="168" c="#bdb6a8" />
      {[0, 1, 2].map((i) => <g key={i}><rect x={190 + i * 0} y={30 + i * 44} width="120" height="4" fill="#556" /><rect x={196 + i * 14} y={8 + i * 44} width="26" height="22" fill="#c69b62" stroke="#9a7440" /><rect x={236 + i * 8} y={12 + i * 44} width="30" height="18" fill="#d4ac74" stroke="#9a7440" /></g>)}
      <Person x={90} shirt="#3d7c4f" pants="#2e3440" skin={2} hair="#1f1a14" arms={<><Arm c="#3d7c4f" d="M96 98 L132 106 L150 108" /><Hand x={151} y={108} s={2} /></>} />
      <rect x="150" y="116" width="120" height="8" rx="2" fill="#6b7280" /><rect x="152" y="104" width="4" height="14" fill="#6b7280" />
      <circle cx="170" cy="134" r="9" fill="#2b2b2b" /><circle cx="252" cy="134" r="9" fill="#2b2b2b" />
      <rect x="162" y="84" width="40" height="32" fill="#c69b62" stroke="#9a7440" /><rect x="206" y="92" width="36" height="24" fill="#d4ac74" stroke="#9a7440" /><rect x="176" y="62" width="30" height="22" fill="#d4ac74" stroke="#9a7440" />
    </>
  ),
  handshake: (
    <>
      <rect width="320" height="200" fill="#eef0f2" /><rect x="30" y="24" width="70" height="90" fill="#cfe3ee" stroke="#9ab" /><Floor y="176" c="#cfc6b4" />
      <rect x="240" y="100" width="60" height="6" fill="#8a6a4a" /><rect x="248" y="106" width="5" height="70" fill="#6e5238" />
      <Person x={118} shirt="#2f4a7a" pants="#2b2f3a" skin={0} arms={<><Arm c="#2f4a7a" d="M126 98 L150 108 L162 106" /><Hand x={164} y={106} /></>} />
      <Person x={206} shirt="#9a4b3c" pants="#33303a" skin={1} long hair="#2a1d14" arms={<><Arm c="#9a4b3c" d="M198 98 L176 108 L164 106" /><Hand x={163} y={106} s={1} /></>} />
    </>
  ),
  watering: (
    <>
      <rect width="320" height="200" fill="#f1efe6" /><Floor y="176" c="#d8cfbd" />
      <rect x="200" y="132" width="90" height="8" fill="#8a6a4a" /><rect x="206" y="140" width="6" height="36" fill="#6e5238" /><rect x="278" y="140" width="6" height="36" fill="#6e5238" />
      {[222, 262].map((cx) => <g key={cx}><path d={`M${cx - 14} 102 h28 l-4 30 h-20z`} fill="#b86a43" /><ellipse cx={cx - 8} cy="92" rx="9" ry="16" fill="#4c9a58" transform={`rotate(-25 ${cx - 8} 92)`} /><ellipse cx={cx + 8} cy="90" rx="9" ry="17" fill="#3f8a4d" transform={`rotate(25 ${cx + 8} 90)`} /><ellipse cx={cx} cy="84" rx="8" ry="18" fill="#58ad63" /></g>)}
      <Person x={110} shirt="#d09a2f" pants="#3b4252" skin={0} long hair="#6a3d1e" arms={<><Arm c="#d09a2f" d="M118 98 L140 94 L156 88" /><Hand x={157} y={87} /></>} />
      <path d="M150 90h24v18h-24z" fill="#5c8aa5" transform="rotate(18 160 98)" /><path d="M172 94l24 -8" stroke="#5c8aa5" strokeWidth="4" strokeLinecap="round" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${198 + i * 4} ${90 + i * 8} v8`} stroke="#58a6d6" strokeWidth="2" strokeLinecap="round" />)}
    </>
  ),
  meetingroom: (
    <>
      <rect width="320" height="200" fill="#eceff1" /><Floor y="150" c="#cdbfa6" />
      <rect x="90" y="16" width="140" height="62" fill="#fff" stroke="#9aa" strokeWidth="3" /><path d="M104 34h60M104 48h90M104 62h44" stroke="#4a6fa5" strokeWidth="3" strokeLinecap="round" />
      <rect x="60" y="116" width="200" height="14" rx="4" fill="#8a6a4a" /><rect x="76" y="130" width="8" height="30" fill="#6e5238" /><rect x="236" y="130" width="8" height="30" fill="#6e5238" />
      {[84, 140, 196].map((x) => <g key={x}><rect x={x} y="92" width="38" height="20" rx="6" fill="#3b5b7a" /><rect x={x + 4} y="112" width="4" height="26" fill="#333" /><rect x={x + 30} y="112" width="4" height="26" fill="#333" /></g>)}
      {[70, 252].map((x) => <g key={x}><rect x={x} y="100" width="20" height="38" rx="6" fill="#3b5b7a" /><rect x={x + 3} y="138" width="4" height="22" fill="#333" /></g>)}
    </>
  ),
  bicycles: (
    <>
      <rect width="320" height="200" fill="#e8ecef" /><rect x="0" y="24" width="320" height="70" fill="#c9b8a4" /><rect x="40" y="40" width="40" height="30" fill="#aac" /><rect x="140" y="40" width="40" height="30" fill="#aac" /><rect x="240" y="40" width="40" height="30" fill="#aac" /><Floor y="150" c="#b7bcc2" />
      {[10, 70, 130, 190, 250, 310].map((x) => <rect key={x} x={x} y="96" width="6" height="58" fill="#6b7280" />)}<rect x="0" y="108" width="320" height="5" fill="#6b7280" /><rect x="0" y="134" width="320" height="5" fill="#6b7280" />
      {[50, 140, 230].map((x, i) => <g key={x} stroke={['#c0392b', '#2c7a7b', '#d69e2e'][i]} strokeWidth="4" fill="none" strokeLinecap="round"><circle cx={x} cy="170" r="17" stroke="#333" /><circle cx={x + 48} cy="170" r="17" stroke="#333" /><path d={`M${x} 170 L${x + 20} 148 L${x + 48} 170 M${x + 20} 148 L${x + 36} 148 M${x + 10} 148 L${x + 24} 148`} /></g>)}
    </>
  ),
};
export default function Scene({ name }: { name: string }) {
  return <svg className="scene" viewBox="0 0 320 200" role="img" aria-label="Hình minh họa cho câu hỏi Part 1">{scenes[name] ?? null}</svg>;
}
