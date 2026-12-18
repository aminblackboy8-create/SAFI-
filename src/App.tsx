import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Settings2, CloudSun, Check, ArrowUpRight, Github, Youtube, Mail, CalendarDays, Sparkles, Pin, MoreHorizontal } from 'lucide-react';


const quickLinks = [
  { name: 'GitHub', url: 'https://github.com', icon: Github },
  { name: 'YouTube', url: 'https://youtube.com', icon: Youtube },
  { name: 'Gmail', url: 'https://mail.google.com', icon: Mail },
  { name: 'Calendar', url: 'https://calendar.google.com', icon: CalendarDays },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(timer); }, []);
  return <div className="clock-wrap"><div className="clock">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</div><div className="date">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div></div>;
}
export default function App() {
  const [query, setQuery] = useState('');
  const [tasks, setTasks] = useState<string[]>(['Plan my day', 'Take a proper break']);
  const [taskInput, setTaskInput] = useState('');
  const [done, setDone] = useState<number[]>([]);
  const [name, setName] = useState('there');
  const [editingName, setEditingName] = useState(false);
  const [dark, setDark] = useState(true);
  const [focus, setFocus] = useState(false);
  const dayProgress = useMemo(() => Math.round((done.length / Math.max(tasks.length, 1)) * 100), [done, tasks]);
  const submitSearch = (e: React.FormEvent) => { e.preventDefault(); if (query.trim()) window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`; };
  const addTask = (e: React.FormEvent) => { e.preventDefault(); if (taskInput.trim()) { setTasks([...tasks, taskInput.trim()]); setTaskInput(''); } };
  return <main className={dark ? 'app dark' : 'app light'}>
    <div className="topbar"><div className="brand"><span className="brand-mark">S</span><span>SAFIZADE</span></div><div className="top-actions"><button className="icon-btn" onClick={() => setFocus(!focus)} title="Focus mode"><Sparkles size={17}/></button><button className="icon-btn" onClick={() => setDark(!dark)} title="Toggle theme"><Settings2 size={17}/></button><div className="avatar">S</div></div></div>
    <section className={`hero ${focus ? 'focused' : ''}`}>
      <div className="ambient-label"><span className="live-dot"/> YOUR PERSONAL SPACE</div>
      <Clock />
      <div className="greeting">{greeting()}, <span>{name}</span><button className="tiny-edit" onClick={() => setEditingName(!editingName)} title="Edit greeting">✎</button></div>
      {editingName && <input className="name-edit" value={name} onChange={e => setName(e.target.value)} onBlur={() => setEditingName(false)} autoFocus placeholder="Your name" />}
      <p className="hero-sub">A little space to think, plan, and get things done.</p>
      <form className="search" onSubmit={submitSearch}><Search size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search the web or type a URL..."/><kbd>↵</kbd></form>
      <div className="search-hint">SEARCH WITH <button onClick={() => window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`}>GOOGLE <ArrowUpRight size={12}/></button></div>
      {!focus && <div className="links">{quickLinks.map(({name, url, icon: Icon}) => <a className="link-tile" href={url} key={name}><span className="link-icon"><Icon size={18}/></span><span>{name}</span><ArrowUpRight className="link-arrow" size={13}/></a>)}<button className="link-tile add-link"><span className="link-icon"><Plus size={18}/></span><span>Add shortcut</span></button></div>}
    </section>
    {!focus && <section className="widgets"><article className="widget weather"><div className="widget-head"><span>WEATHER</span><MoreHorizontal size={17}/></div><div className="weather-main"><CloudSun size={45} strokeWidth={1.4}/><div><strong>--°</strong><span>Set your location</span></div></div><div className="weather-foot">Weather integration coming soon</div></article>
      <article className="widget tasks"><div className="widget-head"><span>DAILY TASKS</span><span className="task-count">{done.length}/{tasks.length} DONE</span></div><div className="progress"><span style={{width: `${dayProgress}%`}}/></div><div className="task-list">{tasks.map((task, i) => <button className={`task-row ${done.includes(i) ? 'completed' : ''}`} key={`${task}-${i}`} onClick={() => setDone(done.includes(i) ? done.filter(x => x !== i) : [...done, i])}><span className="check-circle">{done.includes(i) && <Check size={12}/>}</span><span>{task}</span></button>)}</div><form className="add-task" onSubmit={addTask}><Plus size={15}/><input value={taskInput} onChange={e => setTaskInput(e.target.value)} placeholder="Add a task..."/></form></article>
      <article className="widget note"><div className="widget-head"><span>QUICK NOTE</span><Pin size={16}/></div><textarea placeholder="Capture a thought before it slips away..."/><div className="note-footer">SAVED LOCALLY · PRIVATE BY DESIGN</div></article>
    </section>}
    <footer><span>SAFIZADE <span className="footer-dot">·</span> YOUR SPACE, YOUR PACE</span><span className="footer-right">MADE FOR A CLEARER DAY <Sparkles size={12}/></span></footer>
  </main>;
}
