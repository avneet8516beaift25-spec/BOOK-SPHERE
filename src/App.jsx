import { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Routes, Route, Navigate, Link, NavLink, Outlet, useParams, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import catalog from './data/catalog.js';
 
/* Book Sphere: everything in one file, grouped by section.
   Sections: 1 lib  2 hooks  3 context  4 components  5 pages  6 App (routes) */
 
 
/* ================= 1. LIB ================= */
 
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const localBook = (b, s, bk, i) => ({
  id: `${b.id}:${s.id}:${i}`, title: bk.title, author: bk.author, edition: bk.edition, call: bk.call,
  desc: bk.desc, total: bk.total, base: bk.available, loc: `${b.short} · ${s.name}`, year: 0
});
const olBook = w => {
  const h = hash('ol' + w.key), total = 2 + (h % 5);
  return {
    id: 'ol:' + w.key, title: w.title, author: w.authors?.map(a => a.name).join(', ') || 'Unknown author',
    edition: w.first_publish_year ? `First published ${w.first_publish_year}` : 'Edition unknown',
    year: w.first_publish_year || 0, call: 'OL · ' + w.key.replace('/works/', ''),
    desc: 'Catalogued live via Open Library. Use the link for the full listing.',
    total, base: h % (total + 1), loc: 'Open Library', olKey: w.key
  };
};
function searchCatalog(catalog, q) {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const out = [];
  catalog.forEach(b => b.subjects.forEach(su => su.books.forEach((bk, i) => {
    if (bk.title.toLowerCase().includes(s) || bk.author.toLowerCase().includes(s)) out.push(localBook(b, su, bk, i));
  })));
  return out;
}
const categories = ['engineering','computer_science','statistics','nursing','architecture','mathematics','medicine','business','physics','chemistry','psychology','law','economics','literature']
  .map(slug => ({ slug, label: slug.replace('_', ' ').replace(/^\w/, c => c.toUpperCase()) }));
 
const newSalt = () => Array.from(crypto.getRandomValues(new Uint8Array(12))).map(b => b.toString(16).padStart(2, '0')).join('');
export async function hashPassword(pw, salt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}
const normRoll = r => r.trim().toUpperCase();
function validate(roll, pw, pw2) {
  if (roll.length < 3) return 'Enter a valid roll number.';
  if (pw.length < 6) return 'Password must be at least 6 characters.';
  if (pw2 !== undefined && pw !== pw2) return 'Passwords do not match.';
  return '';
}
 
 
/* ================= 2. HOOKS ================= */
 
function useLocalStorage(key, initial) {
  const [v, setV] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage blocked */ } }, [key, v]);
  return [v, setV];
}
 
function useDebounce(value, ms = 400) {
  const [d, setD] = useState(value);
  useEffect(() => { const t = setTimeout(() => setD(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return d;
}
 
function useFetch(url) {
  const [s, setS] = useState({ data: null, loading: !!url, error: null });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!url) { setS({ data: null, loading: false, error: null }); return; }
    const ac = new AbortController();
    setS(x => ({ ...x, loading: true, error: null }));
    fetch(url, { signal: ac.signal })
      .then(r => { if (!r.ok) throw new Error('Request failed'); return r.json(); })
      .then(data => setS({ data, loading: false, error: null }))
      .catch(e => { if (e.name !== 'AbortError') setS({ data: null, loading: false, error: e.message }); });
    return () => ac.abort();
  }, [url, n]);
  return { ...s, retry: () => setN(x => x + 1) };
}
 
 
/* ================= 3. CONTEXT (global state) ================= */
 
const Ctx = createContext(null);
const useApp = () => useContext(Ctx);
const HOLD = (Number(import.meta.env.VITE_RESERVATION_HOLD_HOURS) || 24) * 3600000;
const EMPTY = { favs: [], history: [] };
 
function AppProvider({ children }) {
  const [users, setUsers] = useLocalStorage('bs_users', {});
  const [session, setSession] = useLocalStorage('bs_session', null);
  const [data, setData] = useLocalStorage('bs_data', {});
  const [reservations, setRes] = useLocalStorage('bs_res', []);
  const [toasts, setToasts] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [modalBook, setModalBook] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
 
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  const active = useMemo(() => reservations.filter(r => r.expiresAt > now), [reservations, now]);
  const mine = session ? data[session] || EMPTY : EMPTY;
  const myReservations = useMemo(
    () => active.filter(r => r.roll === session).sort((a, b) => b.reservedAt - a.reservedAt), [active, session]);
 
  const toast = useCallback((msg, type = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);
  const patch = fn => setData(d => ({ ...d, [session]: fn(d[session] || EMPTY) }));
  const available = book => Math.max(0, book.base - active.filter(r => r.book.id === book.id).length);
  const requireAuth = () => { if (session) return true; setModalBook(null); setAuthOpen(true); return false; };
 
  async function register(rollRaw, pw, pw2) {
    const roll = normRoll(rollRaw), err = validate(roll, pw, pw2);
    if (err) return { ok: false, error: err };
    if (users[roll]) return { ok: false, error: 'This roll number already has an account. Sign in instead.' };
    const salt = newSalt();
    setUsers(u => ({ ...u, [roll]: { salt, hash: '' } }));
    const hash = await hashPassword(pw, salt);
    setUsers(u => ({ ...u, [roll]: { salt, hash } }));
    setSession(roll); toast(`Account created. Signed in as ${roll}`);
    return { ok: true };
  }
  async function signIn(rollRaw, pw) {
    const roll = normRoll(rollRaw), u = users[roll];
    if (!u) return { ok: false, error: 'No account for this roll number. Create one first.' };
    if (await hashPassword(pw, u.salt) !== u.hash) return { ok: false, error: 'Incorrect password.' };
    setSession(roll); toast(`Welcome back, ${roll}`);
    return { ok: true };
  }
  async function resetPassword(rollRaw, pw, pw2) {
    const roll = normRoll(rollRaw), err = validate(roll, pw, pw2);
    if (err) return { ok: false, error: err };
    if (!users[roll]) return { ok: false, error: 'No account for this roll number.' };
    const salt = newSalt(), hash = await hashPassword(pw, salt);
    setUsers(u => ({ ...u, [roll]: { salt, hash } }));
    toast('Password reset. Sign in with the new one.');
    return { ok: true };
  }
  const signOut = () => { setSession(null); toast('Signed out'); };
 
  const isFav = id => mine.favs.some(f => f.id === id);
  function toggleFav(book) {
    if (!requireAuth()) return;
    const had = isFav(book.id);
    patch(m => ({ ...m, favs: had ? m.favs.filter(f => f.id !== book.id) : [...m.favs, book] }));
    toast(had ? 'Removed from favourites' : 'Saved to favourites');
  }
  function recordSearch(query) {
    const q = query.trim();
    if (!session || !q) return;
    patch(m => ({ ...m, history: [{ query: q, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
      ...m.history.filter(h => h.query.toLowerCase() !== q.toLowerCase())].slice(0, 15) }));
  }
  const clearHistory = () => patch(m => ({ ...m, history: [] }));
 
  function reserve(book) {
    if (!requireAuth()) return;
    if (available(book) <= 0) return toast('No copies available', 'err');
    if (myReservations.some(r => r.book.id === book.id)) return toast('You already reserved this book', 'err');
    const t = Date.now();
    setRes(r => [...r, { id: `${t}-${Math.random().toString(36).slice(2, 7)}`, roll: session, book, reservedAt: t, expiresAt: t + HOLD }]);
    toast('Reserved. Pick it up before the deadline.');
  }
  const cancelReservation = id => { setRes(r => r.filter(x => x.id !== id)); toast('Reservation cancelled'); };
 
  const value = { session, register, signIn, resetPassword, signOut, favs: mine.favs, history: mine.history, isFav, toggleFav,
    recordSearch, clearHistory, reserve, cancelReservation, myReservations, available, toast, toasts,
    modalBook, openBook: setModalBook, closeBook: () => setModalBook(null), authOpen, setAuthOpen, now };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
 
 
/* ================= 4. COMPONENTS ================= */
 
function Field({ label, id, ...props }) {
  return (<div className="field"><label htmlFor={id}>{label}</label><input id={id} {...props} /></div>);
}
 
function BookRow({ book }) {
  const { openBook, available } = useApp();
  const n = available(book);
  return (
    <button className="search-result-card" onClick={() => openBook(book)}>
      <div className="sr-main">
        <div className="srloc">{book.loc}</div>
        <h3>{book.title}</h3>
        <div className="srauthor">{book.author}</div>
      </div>
      <span className={`sravail ${n ? 'yes' : 'no'}`}>{n ? `${n} of ${book.total} available` : 'All copies checked out'}</span>
    </button>
  );
}
 
function Toasts() {
  const { toasts } = useApp();
  return (<div className="toasts" aria-live="polite">{toasts.map(t => <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>)}</div>);
}
 
function ProtectedRoute() {
  const { session, setAuthOpen } = useApp();
  useEffect(() => { if (!session) setAuthOpen(true); }, [session, setAuthOpen]);
  return session ? <Outlet /> : <Navigate to="/" replace />;
}
 
const labels = { branches: 'Branches', category: 'Browse', account: 'My account' };
function Topbar() {
  const { session, signOut, setAuthOpen, myReservations, favs } = useApp();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const parts = useLocation().pathname.split('/').filter(Boolean);
  const go = p => { setOpen(false); nav(p); };
  return (
    <header className="topbar">
      <Link to="/" className="brand"><span className="mark">BS</span> Book Sphere</Link>
      <div className="topbar-right">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          {parts.map((p, i) => (<span key={i} style={{ display: 'contents' }}><span className="sep">/</span>
            {i === parts.length - 1 ? <span className="current" aria-current="page">{labels[p] || p.toUpperCase()}</span>
              : <Link to={'/' + parts.slice(0, i + 1).join('/')}>{labels[p] || p.toUpperCase()}</Link>}</span>))}
        </nav>
        <div className="account-area">
          {!session ? <button className="signin-btn" onClick={() => setAuthOpen(true)}>Sign In</button> : (<>
            <button className={`account-btn ${open ? 'open' : ''}`} aria-expanded={open} onClick={() => setOpen(o => !o)}>
              <span className="avatar">★</span><span className="acct-label">My {session}</span>
            </button>
            <div className={`account-dropdown ${open ? 'open' : ''}`}>
              <button className="account-dropdown-item" onClick={() => go('/account/reservations')}>My Reservations{myReservations.length > 0 && <span className="dd-count">{myReservations.length}</span>}</button>
              <button className="account-dropdown-item" onClick={() => go('/account/favourites')}>Favourites{favs.length > 0 && <span className="dd-count">{favs.length}</span>}</button>
              <button className="account-dropdown-item" onClick={() => go('/account/history')}>Search History</button>
              <button className="account-dropdown-item signout" onClick={() => { setOpen(false); signOut(); nav('/'); }}>Sign Out</button>
            </div></>)}
        </div>
      </div>
    </header>
  );
}
 
function BookModal() {
  const { modalBook: b, closeBook, available, reserve, toggleFav, isFav, myReservations } = useApp();
  const ref = useRef(null);
  useEffect(() => {
    if (!b) return;
    ref.current?.focus();
    const esc = e => e.key === 'Escape' && closeBook();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [b, closeBook]);
  if (!b) return null;
  const n = available(b), has = myReservations.some(r => r.book.id === b.id);
  return (
    <div className="overlay open" onClick={e => e.target === e.currentTarget && closeBook()}>
      <div className="book-card" role="dialog" aria-modal="true" aria-labelledby="bk-title">
        <div className="bc-top">
          <div><div className="call">Call No. {b.call}</div><h2 id="bk-title">{b.title}</h2><div className="author">{b.author}</div></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className={`fav-star-btn ${isFav(b.id) ? 'active' : ''}`} aria-pressed={isFav(b.id)} aria-label="Toggle favourite" onClick={() => toggleFav(b)}>★</button>
            <button ref={ref} className="close-btn" aria-label="Close" onClick={closeBook}>✕</button>
          </div>
        </div>
        <div className="bc-body">
          <div className="bc-meta"><span><b>Edition</b> — {b.edition}</span><span><b>Total copies</b> — {b.total}</span><span><b>On shelf now</b> — {n}</span></div>
          <p className="bc-desc">{b.desc}</p>
          {b.olKey && <p className="bc-desc"><a href={`https://openlibrary.org${b.olKey}`} target="_blank" rel="noopener noreferrer">View on Open Library ↗</a></p>}
          <div className={`stamp ${n ? 'avail' : 'gone'}`}>{n ? `${n} of ${b.total} available` : 'All copies checked out'}</div>
          <div className="reserve-row">
            <button className="reserve-btn" disabled={!n || has} onClick={() => reserve(b)}>{has ? 'Already reserved' : 'Reserve this copy'}</button>
            {!n && <span className="confirm-msg" style={{ color: 'var(--gone)' }}>Join the waitlist at the circulation desk.</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
 
const titles = { signin: 'Sign In', create: 'Create Account', forgot: 'Reset Password' };
function AuthModal() {
  const { authOpen, setAuthOpen, signIn, register, resetPassword } = useApp();
  const [mode, setMode] = useState('signin');
  const [f, setF] = useState({ roll: '', pw: '', pw2: '' });
  const [error, setError] = useState('');
  if (!authOpen) return null;
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const close = () => { setAuthOpen(false); setMode('signin'); setError(''); setF({ roll: '', pw: '', pw2: '' }); };
  const switchTo = m => { setMode(m); setError(''); };
  async function submit(e) {
    e.preventDefault();
    const r = mode === 'signin' ? await signIn(f.roll, f.pw) : mode === 'create' ? await register(f.roll, f.pw, f.pw2) : await resetPassword(f.roll, f.pw, f.pw2);
    if (!r.ok) return setError(r.error);
    if (mode === 'forgot') { switchTo('signin'); setF({ ...f, pw: '', pw2: '' }); } else close();
  }
  return (
    <div className="overlay open" onClick={e => e.target === e.currentTarget && close()}>
      <div className="signin-card" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <div className="bc-top"><h2 id="auth-title">{titles[mode]}</h2><button className="close-btn" aria-label="Close" onClick={close}>✕</button></div>
        <div className="signin-body">
          <form onSubmit={submit} noValidate>
            <Field id="roll" label="Roll Number" value={f.roll} onChange={set('roll')} placeholder="e.g. 21CSE0142" autoComplete="username" autoFocus />
            <Field id="pw" label={mode === 'forgot' ? 'New Password' : 'Password'} type="password" value={f.pw} onChange={set('pw')} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} />
            {mode !== 'signin' && <Field id="pw2" label="Confirm Password" type="password" value={f.pw2} onChange={set('pw2')} autoComplete="new-password" />}
            {error && <div className="signin-error" role="alert">{error}</div>}
            <button type="submit" className="signin-submit">{titles[mode]}</button>
          </form>
          <div className="auth-links">
            {mode !== 'signin' && <button type="button" onClick={() => switchTo('signin')}>Back to sign in</button>}
            {mode === 'signin' && <><button type="button" onClick={() => switchTo('forgot')}>Forgot password?</button><button type="button" onClick={() => switchTo('create')}>Create account</button></>}
          </div>
          <p className="signin-note">You can browse without signing in. Reserving and favourites need an account.</p>
        </div>
      </div>
    </div>
  );
}
 
 
/* ================= 5. PAGES ================= */
 
function Home() {
  return (
    <section className="hero">
      <div className="hero-inner"><div className="hero-text">
        <div className="eyebrow">University Library</div>
        <h1>Find your next <em>textbook</em>,<br />branch by branch.</h1>
        <p className="lede">Pick your department, then your subject, then reserve a copy on the spot.</p>
        <Link to="/branches" className="cta">Enter the Catalog →</Link>
      </div></div>
    </section>
  );
}
 
function NotFound() {
  return (<div className="section"><div className="section-head"><h2>Page not found</h2><p>That address isn’t in the catalog.</p></div><Link to="/" className="back-arrow">← Back to home</Link></div>);
}
 
function Branches() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const dq = useDebounce(q.trim(), 400);
  const { recordSearch } = useApp();
  const inputRef = useRef(null);
  const local = useMemo(() => searchCatalog(catalog, dq), [dq]);
  const url = dq ? `https://openlibrary.org/search.json?q=${encodeURIComponent(dq)}&fields=title,author_name,first_publish_year,key,edition_count&limit=12` : null;
  const { data, loading, error, retry } = useFetch(url);
  useEffect(() => { setParams(dq ? { q: dq } : {}, { replace: true }); }, [dq]); // keep ?q= in the URL
  useEffect(() => { if (dq.length > 2) recordSearch(dq); }, [dq]);
  const docs = data?.docs || [];
  return (
    <div className="section">
      <div className="section-head"><h2>Which branch are you visiting today?</h2><p>Search by title or author, or pick a branch below.</p></div>
      <div className="search-wrap"><div className="search-box">
        <input ref={inputRef} type="search" aria-label="Search books" placeholder="Search for a book by title or author…" value={q} onChange={e => setQ(e.target.value)} />
        {q && <button className="search-clear show" aria-label="Clear search" onClick={() => { setQ(''); inputRef.current.focus(); }}>✕</button>}
      </div></div>
      {dq ? (<>
        <div className="search-results" aria-live="polite">
          {local.length ? local.map(b => <BookRow key={b.id} book={b} />) : <div className="search-empty">No books in our physical catalog match “{dq}”.</div>}
        </div>
        <div className="external-section">
          <div className="external-heading"><span className="ol-dot" />More from Open Library</div>
          {loading && <div className="external-loading" role="status">Searching Open Library…</div>}
          {error && <div className="external-loading">Couldn’t reach Open Library. <button className="clear-history-btn" onClick={retry}>Retry</button></div>}
          {!loading && !error && !docs.length && <div className="external-loading">No matches on Open Library either.</div>}
          <div className="search-results">{docs.map(d => (
            <a key={d.key} className="external-result-card" href={`https://openlibrary.org${d.key}`} target="_blank" rel="noopener noreferrer">
              <div className="sr-main"><div className="srloc">{d.first_publish_year ? `First published ${d.first_publish_year}` : 'Year unknown'}</div>
                <h3>{d.title}</h3><div className="srauthor">{d.author_name?.join(', ') || 'Unknown author'}</div></div>
              <span className="ol-link">View ↗</span></a>))}</div>
        </div>
      </>) : (<>
        <div className="card-list">{catalog.map(b => (
          <Link key={b.id} to={`/branches/${b.id}`} className="index-card"><div className="num">{b.short}</div><h3>{b.name}</h3><p>{b.blurb}</p>
            <span className="count">{b.subjects.length} subjects</span></Link>))}</div>
        <div className="category-browse"><div className="category-heading"><span className="live-dot" />Or browse a whole subject, live from Open Library</div>
          <div className="category-grid">{categories.map(c => <Link key={c.slug} className="category-tile" to={`/category/${c.slug}`}>{c.label}</Link>)}</div></div>
      </>)}
    </div>
  );
}
 
function Subjects() {
  const { branchId } = useParams();
  const b = catalog.find(x => x.id === branchId);
  if (!b) return <NotFound />;
  return (
    <div className="section">
      <div className="section-head"><Link to="/branches" className="back-arrow">← Back</Link><h2>{b.name}</h2><p>{b.blurb} Choose a subject.</p></div>
      <div className="card-list">{b.subjects.map(s => (
        <Link key={s.id} to={`/branches/${b.id}/${s.id}`} className="index-card"><h3>{s.name}</h3><p>{s.blurb}</p><span className="count">{s.books.length} titles on shelf</span></Link>))}</div>
    </div>
  );
}
 
const colors = ['#3f5b45', '#7c2d2d', '#4a4a75', '#8a6a2e', '#2f4d5e', '#6b3f5e'];
function Books() {
  const { branchId, subjectId } = useParams();
  const { openBook, available } = useApp();
  const b = catalog.find(x => x.id === branchId), s = b?.subjects.find(x => x.id === subjectId);
  if (!s) return <NotFound />;
  return (
    <div className="section">
      <div className="section-head"><Link to={`/branches/${b.id}`} className="back-arrow">← Back</Link><h2>{s.name}</h2><p>Select a spine to see copies and reserve one.</p></div>
      <div className="shelf">{s.books.map((bk, i) => { const book = localBook(b, s, bk, i); return (
        <button key={book.id} className="spine" style={{ background: colors[i % colors.length] }} onClick={() => openBook(book)}>
          <span className="spine-title">{bk.title}</span><span className="spine-avail">{available(book)}/{bk.total}</span></button>); })}</div>
    </div>
  );
}
 
const PAGE = 20;
function CategoryRoute() { const { slug } = useParams(); return <Category key={slug} slug={slug} />; }
function Category({ slug }) {
  const [offset, setOffset] = useState(0);
  const [works, setWorks] = useState([]);
  const [sort, setSort] = useState('default');
  const [onlyAvail, setOnlyAvail] = useState(false);
  const { available } = useApp();
  const { data, loading, error, retry } = useFetch(`https://openlibrary.org/subjects/${encodeURIComponent(slug)}.json?limit=${PAGE}&offset=${offset}`);
  useEffect(() => { if (data) setWorks(w => (offset === 0 ? data.works : [...w, ...data.works])); }, [data]);
  const books = useMemo(() => {
    let list = works.map(olBook);
    if (onlyAvail) list = list.filter(b => available(b) > 0);
    if (sort === 'title') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'year') list = [...list].sort((a, b) => b.year - a.year);
    return list;
  }, [works, sort, onlyAvail, available]);
  const label = categories.find(c => c.slug === slug)?.label || slug;
  return (
    <div className="section">
      <div className="section-head"><Link to="/branches" className="back-arrow">← Back</Link><h2>{label}</h2><p>Real titles from Open Library’s public catalog.</p></div>
      <div className="toolbar">
        <label>Sort <select value={sort} onChange={e => setSort(e.target.value)}><option value="default">Default</option><option value="title">Title A–Z</option><option value="year">Newest first</option></select></label>
        <label><input type="checkbox" checked={onlyAvail} onChange={e => setOnlyAvail(e.target.checked)} /> Available only</label>
      </div>
      {error && <div className="search-empty">Couldn’t reach Open Library. <button className="clear-history-btn" onClick={retry}>Retry</button></div>}
      <div className="search-results">{books.map(b => <BookRow key={b.id} book={b} />)}</div>
      {loading && <div className="external-loading" role="status">Loading…</div>}
      {!loading && !error && data?.works?.length === PAGE && <button className="clear-history-btn" onClick={() => setOffset(o => o + PAGE)}>Load more</button>}
      {!loading && !error && !books.length && <div className="search-empty">No books to show.</div>}
    </div>
  );
}
 
const tabs = [['reservations', 'Reservations'], ['favourites', 'Favourites'], ['history', 'Search history']];
const fmt = t => new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function Account() {
  const { tab } = useParams();
  const nav = useNavigate();
  const { myReservations, cancelReservation, favs, history, clearHistory, now } = useApp();
  if (!tabs.some(t => t[0] === tab)) return <Navigate to="/account/reservations" replace />;
  return (
    <div className="section">
      <div className="section-head"><h2>My account</h2></div>
      <div className="tabs" role="tablist">{tabs.map(([k, l]) => <NavLink key={k} to={`/account/${k}`} role="tab" className="tab">{l}</NavLink>)}</div>
      {tab === 'reservations' && (myReservations.length ? <div className="search-results">{myReservations.map(r => (
        <div key={r.id} className="search-result-card res-card"><div className="sr-main"><div className="srloc">{r.book.loc} · {r.book.call}</div><h3>{r.book.title}</h3>
          <div className="srauthor">{r.book.author}</div>
          <div className="res-meta">Reserved {fmt(r.reservedAt)}<br />Pick up by {fmt(r.expiresAt)} · {Math.max(0, Math.floor((r.expiresAt - now) / 3600000))}h left</div></div>
          <button className="res-cancel-btn" onClick={() => cancelReservation(r.id)}>Cancel</button></div>))}</div>
        : <p className="empty-note">No reservations yet. Open a book and press “Reserve this copy”.</p>)}
      {tab === 'favourites' && (favs.length ? <div className="search-results">{favs.map(b => <BookRow key={b.id} book={b} />)}</div>
        : <p className="empty-note">No favourites yet. Open a book and tap the star.</p>)}
      {tab === 'history' && (history.length ? (<><div className="history-list">{history.map(h => (
        <button key={h.query} className="history-row" onClick={() => nav(`/branches?q=${encodeURIComponent(h.query)}`)}><span className="hq">{h.query}</span><span className="htime">{h.time}</span></button>))}</div>
        <button className="clear-history-btn" onClick={clearHistory}>Clear history</button></>)
        : <p className="empty-note">No searches yet.</p>)}
    </div>
  );
}
 
 
/* ================= 6. APP (routes) ================= */
export default function App() {
  return (
    <div className="app">
      <Topbar />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/branches" element={<Branches />} />
          <Route path="/branches/:branchId" element={<Subjects />} />
          <Route path="/branches/:branchId/:subjectId" element={<Books />} />
          <Route path="/category/:slug" element={<CategoryRoute />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/account" element={<Navigate to="/account/reservations" replace />} />
            <Route path="/account/:tab" element={<Account />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer>Prototype catalog interface · reservations are stored in this browser only</footer>
      <BookModal /><AuthModal /><Toasts />
    </div>
  );
}
export { AppProvider, searchCatalog, olBook, hash, validate };
 