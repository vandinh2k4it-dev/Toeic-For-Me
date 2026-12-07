import { useRoute } from './router';
import Home from './pages/Home';
import Vocab from './pages/Vocab';
import Learn from './pages/Learn';
import Session from './pages/Session';
import Test from './pages/Test';
import Listen from './pages/Listen';
import Stats from './pages/Stats';
import Settings from './pages/Settings';
import Icon from './components/Icon';
import { useProgress, streakOf } from './store';

const NAV = [['/', 'Hôm nay', 'home'], ['/vocab', 'Từ vựng', 'cards'], ['/learn', 'Luyện Part', 'book'], ['/listen', 'Đề nghe', 'speaker'], ['/test', 'Thi thử', 'timer'], ['/stats', 'Thống kê', 'chart']] as const;

export default function App() {
  const r = useRoute(); const p = useProgress(); const root = '/' + (r.parts[0] ?? '');
  const focus = ['session'].includes(r.parts[0]) || (r.parts[0] === 'listen' && r.query.get('run') === '1') || (r.parts[0] === 'learn' && (r.parts[1] === 'wrong' || r.parts[2] === 'drill')) || (r.parts[0] === 'vocab' && ['flash', 'quiz', 'type', 'dict'].includes(r.parts[1]));
  let page;
  switch (r.parts[0]) {
    case 'vocab': page = <Vocab parts={r.parts} />; break;
    case 'learn': page = <Learn parts={r.parts} query={r.query} />; break;
    case 'session': page = <Session />; break;
    case 'test': page = <Test />; break;
    case 'listen': page = <Listen query={r.query} />; break;
    case 'stats': page = <Stats />; break;
    case 'settings': page = <Settings />; break;
    default: page = <Home />;
  }
  return (
    <div className={`app ${focus ? 'focus' : ''}`}>
      <aside className="rail">
        <a className="brand" href="#/"><span className="logo">T</span><b>TOEIC Thông Minh</b></a>
        <nav aria-label="Điều hướng chính">{NAV.map(([to, l, ic]) => <a key={to} href={`#${to}`} className={root === to || (to === '/' && root === '/session') ? 'on' : ''} aria-current={root === to ? 'page' : undefined}><Icon n={ic} />{l}</a>)}</nav>
        <div className="rail-foot"><span className="streak"><Icon n="flame" s={18} /> {streakOf(p.log)} ngày</span><a href="#/settings" className={root === '/settings' ? 'on' : ''}><Icon n="gear" />Cài đặt</a></div>
      </aside>
      <main id="main" key={r.path + r.query.toString()}>{page}</main>
      <nav className="tabbar" aria-label="Điều hướng">{NAV.map(([to, l, ic]) => <a key={to} href={`#${to}`} className={root === to ? 'on' : ''}><Icon n={ic} s={22} /><span>{l}</span></a>)}</nav>
      <a className="gear-m" href="#/settings" aria-label="Cài đặt"><Icon n="gear" s={22} /></a>
    </div>
  );
}
