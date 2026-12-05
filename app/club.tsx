'use client';
import { useEffect, useRef, useState, useId, type ReactNode, type FormEvent, type MouseEvent } from 'react';
import {
  Trophy, Layers3, Users, Flag, Plus, Search, ChevronDown, X, Check,
  Crown, Info, Trash2, SlidersHorizontal, ThumbsUp, ThumbsDown, Minus, RotateCcw,
  CheckCheck, Pencil, CircleCheck, History, CalendarDays, ChevronLeft,
} from 'lucide-react';
import { standings, compensation, extraParts, seasonExtraTotals, nominations, automaticBase, round, isRed, roles, availableRoles, roleLimits, type ClubState, type Action, type Game, type Entry, type Player, type Role } from '../lib/club';
import {
  activeSeason, defaultRoute, clubHref, filterGames, gameIndex, groupGameDays,
  nicknameKey, parseClubRoute, roleHistory, winnerLabels,
  type ClubRoute, type ClubView, type IndexedGame,
} from '../lib/club-view';
import './club-navigation.css';

const fmt = (n: number) => n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 3 });
const date = (d: string) => new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
const fullDate = (d: string) => new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Moscow' });
const nav = [
  { id: 'rating', label: 'Рейтинг', Icon: Trophy },
  { id: 'games', label: 'Игры', Icon: Layers3 },
  { id: 'players', label: 'Игроки', Icon: Users },
  { id: 'seasons', label: 'Сезоны', Icon: Flag },
] as const;
const pct = (wins: number, games: number) => games ? Math.round(wins / games * 100) + '%' : '—';
const defaults = { query: '', winner: '', day: '' };
type ReadEntry = (id: string) => string;

function Dialog({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null); const titleId = useId();
  useEffect(() => { const dialog = ref.current; dialog?.showModal(); return () => { dialog?.close(); }; }, []);
  return <dialog ref={ref} aria-labelledby={titleId} className={wide ? 'modal wide' : 'modal'} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose(); } }}><div className="modal-head"><h2 id={titleId}>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Закрыть"><X size={21}/></button></div>{children}</dialog>;
}
function PlayerPicker({ players, value, used, onChange, seat, groupName }: { players: Player[]; value: string; used: string[]; onChange: (id: string) => void; seat: number; groupName: string }) {
  const [query, setQuery] = useState('');
  const details = useRef<HTMLDetailsElement>(null);
  const p = players.find(p => p.id === value);
  const options = players.filter(p => !used.includes(p.id) && nicknameKey(p.nickname).includes(nicknameKey(query)));
  useEffect(() => {
    const closeOutside = (event: Event) => {
      if (details.current?.open && event.target instanceof Node && !details.current.contains(event.target)) details.current.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, []);
  return <details className="player-picker" name={groupName} ref={details}
    onToggle={() => { if (!details.current?.open) setQuery(''); }}
    onKeyDown={event => {
      if (event.key === 'Escape' && details.current?.open) {
        event.preventDefault(); event.stopPropagation(); details.current.open = false;
        details.current.querySelector('summary')?.focus();
      }
    }}>
    <summary aria-label={`Игрок на месте ${seat}`}>{p ? p.nickname : 'Выберите игрока'}<ChevronDown size={14}/></summary>
    <div className="picker-pop">
      <label className="search small"><Search size={16}/><input aria-label={`Поиск игрока для места ${seat}`} value={query} onChange={e => setQuery(e.target.value)} placeholder="Поиск по никнейму"/></label>
      <div className="picker-list">{options.map(p => <button key={p.id} type="button" onClick={() => {
        onChange(p.id); setQuery(''); if (details.current) details.current.open = false;
      }}>{p.nickname}{p.id === value && <Check size={15}/>}</button>)}
      {!options.length && <p className="muted">{query ? 'Игрок не найден' : 'Нет свободных игроков'}</p>}</div>
    </div>
  </details>;
}

function Header({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <header className="section-title">
    <div><h1>{title}<span aria-hidden="true">.</span></h1>{description && <p>{description}</p>}</div>
    {children && <div className="section-actions">{children}</div>}
  </header>;
}

function Result({ winner }: { winner: Game['winner'] }) {
  const Icon = winner === 'red' ? ThumbsUp : winner === 'black' ? ThumbsDown : Minus;
  return <span className={'result-pill ' + winner}><Icon size={15}/>{winnerLabels[winner]}</span>;
}

function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="compact-empty"><h2>{title}</h2>{children}</div>;
}

function RoleIcon({ role }: { role: Entry['role'] }) {
  if (!role) return null;
  return <span className={'seat-role role-icon ' + (isRed(role) ? 'red-role' : 'black-role')} role="img" aria-label={role} title={role}>
    {role === 'Мирный' ? <ThumbsUp size={17} aria-hidden="true"/> : role === 'Мафия' ? <ThumbsDown size={17} aria-hidden="true"/> :
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {role === 'Дон' ? <><rect x="6" y="3" width="12" height="8" rx="2"/><path d="M9 6h6M6 8C1 14 4 22 12 22s11-8 6-14M8 11c-2 4-1 8 4 8s6-4 4-8"/></> : <><path d="m12 3 3 4.5h4.8L17 12l2.8 4.5H15L12 21l-3-4.5H4.2L7 12 4.2 7.5H9Z M14.7 12a2.7 2.7 0 1 0-5.4 0 2.7 2.7 0 1 0 5.4 0Z" fill="currentColor" fillRule="evenodd" stroke="none"/>{[[12,3],[19.8,7.5],[19.8,16.5],[12,21],[4.2,16.5],[4.2,7.5]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.5" fill="currentColor" stroke="none"/>)}</>}
      </svg>}
  </span>;
}

function GameResultCard({ item, seasonId, nick, playerCi, onDelete, busy }: { item: IndexedGame; seasonId: string; nick: ReadEntry; playerCi: (id: string) => number; onDelete?: () => void; busy: boolean }) {
  const { game, number } = item;
  return <article className="panel game-result-card" aria-labelledby={`game-card-${game.id}`}>
    <header className="game-result-header">
      <h3 id={`game-card-${game.id}`}><a href={clubHref({ view: 'games', seasonId, itemId: game.id })}>Игра №{number}</a></h3>
      <div className="game-card-actions"><Result winner={game.winner}/>{onDelete && <button className="icon-btn delete-game" type="button" disabled={busy} onClick={onDelete} aria-label={`Удалить игру №${number}`} title="Удалить игру"><Trash2 size={16}/></button>}</div>
    </header>
    <table className="game-result-table" aria-label={`Игроки и баллы игры №${number}`}>
      <thead><tr><th scope="col">Место</th><th scope="col">Игрок</th><th scope="col">Баллы</th></tr></thead>
      <tbody>{game.entries.slice().sort((a, b) => a.seat - b.seat).map(entry => {
        const total = entry.base + entry.extra + compensation(game, playerCi(entry.playerId), entry.playerId);
        return <tr key={entry.playerId}>
          <td className="game-result-seat">{entry.seat}</td>
          <td><div className="game-result-identity"><RoleIcon role={entry.role}/><a className="game-result-player" href={clubHref({ view: 'players', seasonId, itemId: entry.playerId })}>{nick(entry.playerId)}</a></div></td>
          <td className="score">{fmt(total)}</td>
        </tr>;
      })}</tbody>
    </table>
  </article>;
}

export default function Club() {
  const [state, setState] = useState<ClubState | null>(null);
  const [revision, setRevision] = useState(0);
  const [route, setRoute] = useState<ClubRoute>(defaultRoute);
  const [ratingQuery, setRatingQuery] = useState('');
  const [minGames, setMinGames] = useState(0);
  const [details, setDetails] = useState(false);
  const [ratingLimit, setRatingLimit] = useState(25);
  const [gameFilters, setGameFilters] = useState(defaults);
  const [gameLimit, setGameLimit] = useState(24);
  const [playerQuery, setPlayerQuery] = useState('');
  const [playerScope, setPlayerScope] = useState('all');
  const [playerLimit, setPlayerLimit] = useState(25);
  const [role, setRole] = useState<Role | ''>('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState<string | null>(null);
  const [modalSeasonId, setModalSeasonId] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [nickname, setNickname] = useState('');
  const [seasonName, setSeasonName] = useState('');
  const [editingPlayer, setEditingPlayer] = useState<string | null>(null);
  const [inlinePlayer, setInlinePlayer] = useState(false);

  useEffect(() => {
    const read = () => setRoute(parseClubRoute(window.location.hash));
    read();
    window.addEventListener('hashchange', read);
    window.addEventListener('popstate', read);
    const abort = new AbortController();
    fetch('/api/club', { signal: abort.signal }).then(async r => {
      const d = await r.json() as { state: ClubState; revision: number; error?: string };
      if (!r.ok) throw new Error(d.error || 'Не удалось загрузить данные');
      setState(d.state); setRevision(d.revision);
    }).catch(e => { if (e.name !== 'AbortError') setError(e.message); });
    return () => {
      abort.abort();
      window.removeEventListener('hashchange', read);
      window.removeEventListener('popstate', read);
    };
  }, []);
  useEffect(() => {
    if (!state) return;
    const label = nav.find(n => n.id === route.view)?.label;
    document.title = `${label} · Т-Мафия`;
  }, [route.view, state]);
  useEffect(() => { window.scrollTo(0, 0); setRole(''); }, [route.view, route.itemId, route.seasonId]);
  useEffect(() => { if (toast) { const id = setTimeout(() => setToast(''), 3500); return () => clearTimeout(id); } }, [toast]);

  function go(next: ClubRoute) {
    const href = clubHref(next);
    if (window.location.hash === href) return;
    history.pushState(null, '', href);
    setRoute(next);
  }
  async function act(action: Action, message: string, close = true) {
    setBusy(true); setError('');
    try {
      const r = await fetch('/api/club', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, revision }) });
      const d = await r.json() as { state: ClubState; revision: number; error?: string };
      if (!r.ok) throw new Error(d.error || 'Не удалось сохранить данные');
      setState(d.state); setRevision(d.revision);
      if (action.type === 'startClean') go({ view: 'rating', seasonId: d.state.seasons.at(-1)!.id });
      if (action.type === 'createSeason') go({ view: 'seasons', seasonId: d.state.seasons.at(-1)!.id });
      if (close) { setModal(null); setModalSeasonId(null); setGame(null); }
      setToast(message); return true;
    } catch (e) { setError(e instanceof Error ? e.message : 'Ошибка сохранения'); return false; }
    finally { setBusy(false); }
  }
  if (!state) return <div className="loading"><span className="brand-mark">Т</span><h1>Т-Мафия</h1><p role={error ? 'alert' : 'status'}>{error || 'Загружаем клуб…'}</p>{error && <button className="btn primary" onClick={() => location.reload()}>Повторить загрузку</button>}</div>;

  const tab = route.view;
  const season = activeSeason(state, route);
  const closed = !!season.closedAt;
  const ranking = standings(state, season.id);
  const extraTotals = seasonExtraTotals(state, season.id);
  const scores = new Map(ranking.map(row => [row.playerId, row]));
  const games = state.games.filter(g => g.seasonId === season.id);
  const index = gameIndex(games);
  const days = [...new Set(index.map(({ game }) => game.date))];
  const roster = new Map(state.players.map(p => [p.id, p]));
  const members = new Set(season.members);
  const nick = (id: string) => roster.get(id)?.nickname || 'Игрок';
  const playerHref = (id: string) => clubHref({ view: 'players', itemId: id, seasonId: season.id });
  const gameHref = (id: string) => clubHref({ view: 'games', itemId: id, seasonId: season.id });
  const sectionHref = (view: ClubView) => clubHref({ view, seasonId: season.id });
  const currentGame = tab === 'games' && route.itemId ? index.find(item => item.game.id === route.itemId) : undefined;
  const currentPlayer = tab === 'players' && route.itemId ? roster.get(route.itemId) : undefined;
  const filtered = ranking.filter(r => nicknameKey(nick(r.playerId)).includes(nicknameKey(ratingQuery)) && r.games >= minGames);
  const selectedDay = days.includes(gameFilters.day) ? gameFilters.day : '';
  const visibleGames = filterGames(index, { ...gameFilters, day: selectedDay }, nick);
  const visiblePlayers = state.players.filter(p => p.active && nicknameKey(p.nickname).includes(nicknameKey(playerQuery)) && (playerScope === 'all' || members.has(p.id) === (playerScope === 'in')))
    .sort((a, b) => a.nickname.localeCompare(b.nickname, 'ru', { sensitivity: 'base' }));
  const navClick = (event: MouseEvent<HTMLAnchorElement>, next: ClubRoute) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault(); go(next);
  };
  const navLink = ({ id, label, Icon }: (typeof nav)[number]) =>
    <a key={id} href={sectionHref(id)} aria-label={label} aria-current={tab === id ? 'location' : undefined}
      title={label} className={'nav-link ' + (tab === id ? 'active' : '')} onClick={e => navClick(e, { view: id, seasonId: season.id })}><Icon size={20}/><span>{label}</span></a>;

  function newGame() {
    setError(''); setInlinePlayer(false);
    setGame({ id: crypto.randomUUID(), seasonId: season.id, date: today(), entries: Array.from({ length: 10 }, (_, i) => ({ playerId: '', seat: i + 1, role: '', base: 0, extra: 0, extraPlus: 0, extraMinus: 0 })), winner: 'red', firstKilled: null, bestMove: [], comment: '' });
  }
  const newPlayer = () => { setNickname(''); setEditingPlayer(null); setError(''); setModal('player'); };
  const renamePlayer = (p: Player) => { setNickname(p.nickname); setEditingPlayer(p.id); setError(''); setModal('player'); };
  const openSeasonModal = (id: string, kind: string) => { setModalSeasonId(id); setError(''); setModal(kind); };
  const openEditor = (g: Game) => { setError(''); setInlinePlayer(false); setGame(structuredClone(g)); };
  async function deleteGame(item: IndexedGame) {
    if (!window.confirm(`Удалить игру №${item.number}? Её баллы будут исключены, рейтинг и номинации сезона пересчитаются.`)) return;
    if (await act({ type: 'deleteGame', gameId: item.game.id }, 'Игра удалена. Рейтинг пересчитан.')) go({ view: 'games', seasonId: item.game.seasonId });
  }
  function updateGameFilters(values: Partial<typeof defaults>) { setGameFilters(previous => ({ ...previous, ...values })); setGameLimit(24); }
  function changeSeason(id: string) {
    setRatingLimit(25); setGameLimit(24); setPlayerLimit(25);
    setGameFilters(f => ({ ...f, day: '' }));
    go({ view: tab, seasonId: id, itemId: tab === 'players' ? route.itemId : undefined });
  }

  return <div className="app-shell club-v2">
    <a className="skip-link" href="#club-content" onClick={e => { e.preventDefault(); document.getElementById('club-content')?.focus(); }}>К содержанию</a>
    <aside className="sidebar">
      <a href={sectionHref('rating')} className="brand" aria-label="Т-Мафия: рейтинг"><span className="brand-mark">Т</span><span>МАФИЯ<small>КЛУБ Т-БАНКА</small></span></a>
      <div className="side-label">КЛУБ</div>
      <nav className="club-nav" aria-label="Разделы клуба">{nav.map(navLink)}</nav>
    </aside>
    <div className="workspace">
      <main id="club-content" tabIndex={-1}>
        {tab !== 'seasons' && <div className="season-line club-context">
          <label className="context-select"><Flag size={16}/><span>Сезон</span><select aria-label="Выбор сезона" value={season.id} onChange={e => changeSeason(e.target.value)}>{state.seasons.slice().reverse().map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <span className={'badge ' + (closed ? 'neutral' : 'yellow')}>{closed ? <CheckCheck size={14}/> : <span className="status-dot"/>}{closed ? 'Завершён' : 'Открыт'}</span>
        </div>}
        {tab === 'rating' && <>
          <Header title="Рейтинг сезона"/>
          <div className="overview-strip" aria-label="Сводка сезона">
            <span><Users size={17}/><b>{members.size}</b> игроков</span>
            <a href={sectionHref('games')}><Layers3 size={17}/><b>{games.length}</b> партий</a>
            <span><CalendarDays size={17}/><b>{days.length}</b> игровых дат</span>
            {index[0] && <a className="overview-last" href={gameHref(index[0].game.id)}>Последняя игра<span>{date(index[0].game.date)} · №{index[0].number}</span></a>}
          </div>
          <section className="panel data-panel">
            <div className="data-toolbar">
              <label className="search"><Search size={18}/><input value={ratingQuery} onChange={e => { setRatingQuery(e.target.value); setRatingLimit(25); }} placeholder="Поиск по нику" aria-label="Поиск по нику в рейтинге"/></label>
              <select aria-label="Минимум игр" value={minGames} onChange={e => { setMinGames(+e.target.value); setRatingLimit(25); }}><option value="0">Любое число игр</option><option value="3">От 3 игр</option><option value="5">От 5 игр</option><option value="10">От 10 игр</option></select>
              <button className="btn secondary toolbar-end" onClick={() => setDetails(v => !v)} aria-pressed={details}><SlidersHorizontal size={16}/>{details ? 'Свернуть баллы' : 'Разбивка баллов'}</button>
            </div>
            {filtered.length ? <div className="table-scroll"><table className={'rating-v2 data-table ' + (details ? 'expanded' : '')} aria-label="Таблица рейтинга">
              <thead><tr><th scope="col">Место</th><th scope="col">Игрок</th><th scope="col" className="num">Игры</th><th scope="col" className="num rating-wins">Победы</th>{details && <><th scope="col" className="num">Основные</th><th scope="col" className="num">Допы+</th><th scope="col" className="num">Допы−</th><th scope="col" className="num">Ci</th></>}<th scope="col" className="num">Баллы</th></tr></thead>
              <tbody>{filtered.slice(0, ratingLimit).map(row => <tr key={row.playerId} className={row.place === 1 && row.games ? 'rating-leader' : ''}>
                <td><span className={'place p' + row.place}>{row.place === 1 && row.games > 0 ? <Crown size={16} aria-label="1"/> : row.place}</span></td>
                <td><a className="player-link" href={playerHref(row.playerId)}><span>{nick(row.playerId)}</span></a></td>
                <td className="num">{row.games}</td><td className="num rating-wins">{pct(row.wins, row.games)}{row.games > 0 && <small className="subcell">{row.wins} из {row.games}</small>}</td>
                {details && <><td className="num">{fmt(row.base)}</td><td className="num positive">{fmt(extraTotals.get(row.playerId)?.plus || 0)}</td><td className="num negative">{fmt(-(extraTotals.get(row.playerId)?.minus || 0))}</td><td className="num muted">{fmt(row.compensation)}</td></>}
                <td className="num score">{fmt(row.total)}</td>
              </tr>)}</tbody>
            </table></div> : <Empty title={ranking.length ? 'Нет игроков по этим фильтрам' : 'В сезоне пока нет игроков'}>{ranking.length ? <button className="text-btn" onClick={() => { setRatingQuery(''); setMinGames(0); setRatingLimit(25); }}>Сбросить фильтры</button> : <a className="text-btn" href={sectionHref('players')}>Перейти к игрокам</a>}</Empty>}
            <div className="data-footer"><span role="status">{filtered.length ? `Показано ${Math.min(ratingLimit, filtered.length)} из ${filtered.length}` : 'Показано 0'}</span>
              {filtered.length > ratingLimit && <button className="btn secondary" onClick={() => setRatingLimit(n => n + 25)}>Показать ещё</button>}
              </div>
          </section>
        </>}

        {tab === 'rating' && <section className="nominations-section" aria-labelledby="nominations-title">
          <div className="nominations-heading"><h2 id="nominations-title">Номинации сезона</h2></div>
          <div className="panel"><table className="data-table nominations-table" aria-label="Лидеры номинаций сезона">
            <thead><tr><th scope="col">Категория</th><th scope="col">Игрок</th><th scope="col" className="num">Баллы</th></tr></thead>
            <tbody>{nominations(state, season.id).map(category => {
              const leaders = category.rows.filter(row => row.place === 1);
              return <tr key={category.id}>
                <th scope="row">{category.title}</th>
                <td>{leaders.length ? <span className="nomination-leaders">{leaders.map((row, i) => <span key={row.playerId}>{i > 0 && ', '}<a href={playerHref(row.playerId)}>{nick(row.playerId)}</a></span>)}</span> : <span className="muted">Пока нет лидера</span>}</td>
                <td className="num score">{leaders.length ? fmt(leaders[0].points) : '—'}</td>
              </tr>;
            })}</tbody>
          </table></div>
        </section>}

        {tab === 'games' && !route.itemId && <>
          <Header title="История игр" description="Найдите партию по дате, участнику или номеру.">
            <button className="btn primary" disabled={closed} onClick={newGame}><Plus size={18}/>Внести результат</button>
          </Header>
          <section className="games-archive"><div className="panel data-toolbar">
            <label className="search"><Search size={18}/><input aria-label="Поиск игры" placeholder="Ник игрока или № игры" value={gameFilters.query} onChange={e => updateGameFilters({ query: e.target.value })}/></label>
            <select aria-label="Дата игры" value={selectedDay} onChange={e => updateGameFilters({ day: e.target.value })}><option value="">Любая дата</option>{days.map(day => <option key={day} value={day}>{fullDate(day)}</option>)}</select>
            <select aria-label="Исход игры" value={gameFilters.winner} onChange={e => updateGameFilters({ winner: e.target.value })}><option value="">Любой исход</option>{Object.entries(winnerLabels).map(([v, title]) => <option value={v} key={v}>{title}</option>)}</select>
          </div>
          {groupGameDays(visibleGames.slice(0, gameLimit)).map(({ day, items }) => <section key={day} className="day-group">
            <h2><CalendarDays size={16}/><time dateTime={day}>{fullDate(day)}</time></h2>
            <div className="game-results-grid">{items.map(item => <GameResultCard key={item.game.id} item={item} seasonId={season.id} nick={nick} playerCi={id => scores.get(id)?.ci || 0} busy={busy} onDelete={closed ? undefined : () => deleteGame(item)}/>)}</div>
          </section>)}
          {!visibleGames.length && <Empty title={games.length ? 'Игры не найдены' : 'В сезоне пока нет игр'}>{games.length ? <button className="text-btn" onClick={() => { setGameFilters(defaults); setGameLimit(24); }}>Сбросить фильтры</button> : !closed && <button className="text-btn" onClick={newGame}>Внести первую игру</button>}</Empty>}
          <div className="data-footer"><span role="status">Показано {Math.min(visibleGames.length, gameLimit)} из {visibleGames.length}</span>{visibleGames.length > gameLimit && <button className="btn secondary" onClick={() => setGameLimit(n => n + 24)}>Показать ещё</button>}</div></section>
        </>}

        {tab === 'games' && route.itemId && (currentGame ? <>
          <a className="back-link" href={sectionHref('games')}><ChevronLeft size={17}/>К истории игр</a>
          <Header title={`Протокол игры №${currentGame.number}`} description={fullDate(currentGame.game.date)}>
            {!closed && <><button className="btn secondary delete-game" disabled={busy} onClick={() => deleteGame(currentGame)}><Trash2 size={16}/>Удалить игру</button><button className="btn secondary" disabled={busy} onClick={() => openEditor(currentGame.game)}><Pencil size={16}/>Редактировать</button></>}
          </Header>
          <div className="overview-strip protocol-summary">
            <Result winner={currentGame.game.winner}/>
            <span>Первый убитый: {currentGame.game.firstKilled ? <a className="inline-link" href={playerHref(currentGame.game.firstKilled)}>{nick(currentGame.game.firstKilled)}</a> : <b>нет</b>}</span>
            <span>Лучший ход: <b>{currentGame.game.bestMove.length ? currentGame.game.bestMove.map(n => '№' + n).join(', ') : '—'}</b></span>
          </div>
          <section className="panel data-panel">
            <div className="detail-panel-head"><h2>Состав и баллы</h2>{closed && <span className="badge neutral">Финальный протокол</span>}</div>
            <div className="table-scroll"><table className="data-table protocol-table" aria-label="Состав и баллы партии"><thead>
              <tr><th scope="col">Место</th><th scope="col">Игрок</th><th scope="col">Роль</th><th scope="col" className="num">Основные</th><th scope="col" className="num">Допы+</th><th scope="col" className="num">Допы−</th><th scope="col" className="num">Ci</th><th scope="col" className="num">Баллы</th></tr>
            </thead><tbody>{currentGame.game.entries.slice().sort((a, b) => a.seat - b.seat).map(e => {
              const c = compensation(currentGame.game, scores.get(e.playerId)?.ci || 0, e.playerId);
              return <tr key={e.playerId}><td>{e.seat}</td><td><a className="player-link" href={playerHref(e.playerId)}><span>{nick(e.playerId)}</span></a></td>
                <td><span className={'seat-role ' + (!e.role ? '' : isRed(e.role) ? 'red-role' : 'black-role')}>{e.role}</span></td>
                <td className="num">{fmt(e.base)}</td><td className="num positive">{fmt(extraParts(e).plus)}</td><td className="num negative">{fmt(-extraParts(e).minus)}</td><td className="num">{fmt(c)}</td><td className="num score">{fmt(e.base + e.extra + c)}</td></tr>;
            })}</tbody></table></div>
            <div className="data-footer"><span>{closed ? 'Сезон завершён' : 'Ci может измениться по итогам сезона'}</span></div>
          </section>
          {currentGame.game.comment && <section className="panel protocol-comment"><h2>Комментарий к протоколу</h2><p>{currentGame.game.comment}</p></section>}
        </> : <section className="panel"><Empty title="Протокол не найден"><a className="text-btn" href={sectionHref('games')}>Вернуться в историю игр</a></Empty></section>)}

        {tab === 'players' && !route.itemId && <>
          <Header title="Игроки клуба" description="Никнеймы игроков и участие в выбранном сезоне.">
            
            <button className="btn primary" disabled={closed} onClick={newPlayer}><Plus size={18}/>Новый игрок</button>
          </Header>
          <section className="panel data-panel">
            <div className="data-toolbar">
              <label className="search"><Search size={18}/><input placeholder="Поиск по нику" aria-label="Поиск в справочнике" value={playerQuery} onChange={e => { setPlayerQuery(e.target.value); setPlayerLimit(25); }}/></label>
              <select aria-label="Участие в сезоне" value={playerScope} onChange={e => { setPlayerScope(e.target.value); setPlayerLimit(25); }}><option value="all">Весь клуб</option><option value="in">В этом сезоне</option><option value="out">Вне сезона</option></select>
            </div>
            {visiblePlayers.length > 0 && <div className="table-scroll"><table className="data-table roster-table" aria-label="Справочник игроков"><thead><tr><th scope="col">Игрок</th><th scope="col">Участие</th><th scope="col"><span className="sr-only">Действия</span></th></tr></thead><tbody>
              {visiblePlayers.slice(0, playerLimit).map(p => { const inSeason = members.has(p.id); return <tr key={p.id}><td><a href={playerHref(p.id)} className="player-link"><span>{p.nickname}</span></a></td><td><span className={'badge ' + (inSeason ? 'yellow' : 'neutral')}>{inSeason ? 'В сезоне' : 'Вне сезона'}</span></td><td><button className="icon-btn" onClick={() => renamePlayer(p)} aria-label={`Редактировать игрока ${p.nickname}`} title="Редактировать игрока"><Pencil size={16}/></button></td></tr>; })}
            </tbody></table></div>}
            {!visiblePlayers.length && <Empty title={state.players.length ? 'Игроки не найдены' : 'Справочник пока пуст'}>{state.players.length ? <button className="text-btn" onClick={() => { setPlayerQuery(''); setPlayerScope('all'); setPlayerLimit(25); }}>Сбросить фильтры</button> : !closed && <button className="text-btn" onClick={newPlayer}>Добавить первого игрока</button>}</Empty>}
            <div className="data-footer"><span role="status">Показано {Math.min(visiblePlayers.length, playerLimit)} из {visiblePlayers.length}</span>{visiblePlayers.length > playerLimit && <button className="btn secondary" onClick={() => setPlayerLimit(n => n + 25)}>Показать ещё</button>}</div>
          </section>
        </>}

        {tab === 'players' && route.itemId && (currentPlayer ? (() => {
          const r = scores.get(currentPlayer.id);
          const played = roleHistory(index, currentPlayer.id, role);
          return <>
            <a className="back-link" href={sectionHref('players')}><ChevronLeft size={17}/>К игрокам клуба</a>
            <div className="profile-title"><Header title={currentPlayer.nickname} description={r ? `${r.place}-е место в выбранном сезоне` : 'Не участвует в выбранном сезоне'}>

              {currentPlayer.active && <button className="btn secondary" onClick={() => renamePlayer(currentPlayer)}><Pencil size={16}/>Редактировать игрока</button>}
            </Header></div>
            {r && <><div className="overview-strip profile-overview">
              <span><b>{r.games}</b> игр</span><span><b>{r.wins}</b> побед · {pct(r.wins, r.games)}</span><span><b className="score">{fmt(r.total)}</b> баллов</span>
            </div><details className="panel points-details"><summary>Из чего сложились баллы<ChevronDown size={16}/></summary><dl><div><dt>Основные</dt><dd>{fmt(r.base)}</dd></div><div><dt>Дополнительные</dt><dd>{fmt(r.extra)}</dd></div><div><dt>Сумма компенсаций</dt><dd>{fmt(r.compensation)}</dd></div><div><dt>Коэффициент Ci</dt><dd>{fmt(r.ci)}</dd></div></dl></details></>}
            <section className="panel player-history data-panel">
              <div className="detail-panel-head"><h2>Игры игрока</h2><select aria-label="Роль игрока" value={role} onChange={e => setRole(e.target.value as Role | '')}><option value="">Все роли</option>{roles.map(value => <option key={value}>{value}</option>)}</select></div>
              {played.length ? <div className="table-scroll"><table className="data-table profile-table" aria-label="История игр игрока"><thead><tr><th scope="col">Игра</th><th scope="col">Роль</th><th scope="col">Исход</th><th scope="col" className="num">Баллы</th></tr></thead>
              <tbody>{played.map(item => <tr key={item.game.id}><td><a className="player-link history-link" href={gameHref(item.game.id)}>Игра №{item.number}<small>{date(item.game.date)}</small></a></td><td>{item.entry.role}</td><td><Result winner={item.game.winner}/></td><td className="num score">{fmt(item.entry.base + item.entry.extra + compensation(item.game, r?.ci || 0, currentPlayer.id))}</td></tr>)}</tbody></table></div> : <Empty title={role ? 'В этой роли игр не найдено' : 'В этом сезоне игр пока нет'}>{role && <button className="text-btn" onClick={() => setRole('')}>Показать все роли</button>}</Empty>}
            </section>
          </>;
        })() : <section className="panel"><Empty title="Игрок не найден"><a className="text-btn" href={sectionHref('players')}>К игрокам клуба</a></Empty></section>)}
        {tab === 'seasons' && <><Header title="Сезоны клуба" description="Управляйте сезонами. Завершённые сезоны сохраняют итоговый рейтинг."><button className="btn primary" disabled={state.seasons.some(s => !s.closedAt)} onClick={() => { setSeasonName(''); setModal('newSeason'); }}><Plus size={18}/>Новый сезон</button></Header><div className="seasons-list">{state.seasons.slice().reverse().map(s => { const r = standings(state, s.id); return <section className="panel season-wide" key={s.id}><div className="season-wide-icon"><Flag size={27}/></div><div className="season-wide-main"><span className={'badge ' + (s.closedAt ? 'neutral' : 'yellow')}>{s.closedAt ? 'Завершён · финальный рейтинг' : 'Сезон открыт'}</span><h2>{s.name}</h2><p>С {date(s.openedAt)} {s.closedAt ? `по ${date(s.closedAt)}` : '· без даты окончания'}</p><div className="season-wide-stats"><span><b>{s.members.length}</b> игроков</span><span><b>{state.games.filter(g => g.seasonId === s.id).length}</b> игр</span>{r[0]?.games > 0 && <span><Crown size={15}/>{nick(r[0].playerId)}</span>}</div></div><div className="season-wide-actions"><button className="btn secondary" onClick={() => { go({ view: 'rating', seasonId: s.id }); }}>Смотреть рейтинг</button><button className="text-btn" disabled={busy || (!!s.closedAt && state.seasons.some(x => !x.closedAt))} onClick={() => { openSeasonModal(s.id, s.closedAt ? 'reopen' : 'closeSeason'); }}>{s.closedAt ? 'Открыть для исправлений' : 'Завершить сезон'}</button></div></section>; })}</div><div className="panel journal"><div className="section-head"><div><h2>Журнал изменений</h2><p>Действия администратора и исправления протоколов</p></div><History size={22}/></div>{state.audit.length ? state.audit.slice(0, 20).map(a => <div className="audit-row" key={a.id}><CircleCheck size={16}/><span>{a.text}</span><time>{date(a.date)}</time></div>) : <p className="muted pad">Новые действия появятся здесь.</p>}</div></>}
      </main>
    </div>
    {toast && <div className="toast" role="status"><CircleCheck size={18}/>{toast}</div>}
    {error && !modal && !game && <div className="error-toast" role="alert">{error}<button className="icon-btn" onClick={() => setError('')} aria-label="Закрыть ошибку"><X size={16}/></button></div>}
    {modal && (() => { const season = state.seasons.find(s => s.id === modalSeasonId) ?? activeSeason(state, route); const games = state.games.filter(g => g.seasonId === season.id); const members = season.members; const ranking = standings(state, season.id); return <Dialog title={modal === 'player' ? editingPlayer ? 'Редактировать игрока' : 'Новый игрок' : modal === 'members' ? 'Добавить игроков в сезон' : modal === 'closeSeason' ? 'Финал сезона' : modal === 'reopen' ? 'Открыть сезон для исправлений?' : modal === 'clean' ? 'Начать историю своего клуба' : 'Новый сезон'} onClose={() => { if (!busy) { setModal(null); setModalSeasonId(null); setError(''); } }} wide={modal === 'closeSeason'}>
      {error && <div className="form-error" role="alert">{error}</div>}
      {modal === 'player' && <form onSubmit={async e => { e.preventDefault(); await act(editingPlayer ? { type: 'renamePlayer', playerId: editingPlayer, nickname } : { type: 'addPlayer', seasonId: season.id, nickname }, editingPlayer ? 'Никнейм обновлён' : 'Игрок добавлен в справочник клуба'); }}><p className="modal-description">{editingPlayer ? 'История и результаты сохранятся за игроком.' : 'Игрок появится в справочнике клуба. В сезон он попадёт после сохранения первой партии с его участием.'}</p><label className="field">Никнейм<input autoFocus required minLength={2} maxLength={40} placeholder="Например, Фантом" value={nickname} onChange={e => setNickname(e.target.value)}/></label><div className="modal-actions">{editingPlayer && <button type="button" className="btn secondary delete-player" disabled={busy} onClick={async () => { if (!window.confirm('Удалить игрока из списка клуба? История игр и результаты сохранятся.')) return; if (await act({ type: 'deletePlayer', playerId: editingPlayer }, 'Игрок удалён из списка клуба')) go({ view: 'players', seasonId: season.id }); }}><Trash2 size={16}/>Удалить игрока</button>}<button type="button" className="btn secondary" disabled={busy} onClick={() => setModal(null)}>Отмена</button><button className="btn primary" disabled={busy}>{busy ? 'Сохраняем…' : editingPlayer ? 'Сохранить' : 'Добавить игрока'}</button></div></form>}

      {(modal === 'clean' || modal === 'newSeason') && <form onSubmit={e => { e.preventDefault(); act(modal === 'clean' ? { type: 'startClean', name: seasonName } : { type: 'createSeason', name: seasonName }, 'Сезон открыт'); }}><p className="modal-description">{modal === 'clean' ? 'Демо-игроки и партии будут удалены из локальной базы. Вы начнёте с пустого справочника и нового сезона.' : 'Сезон создаётся без участников. Игроки будут добавляться автоматически при сохранении игр. История клуба сохранится.'}</p><label className="field">Название сезона<input required minLength={2} maxLength={40} autoFocus value={seasonName} onChange={e => setSeasonName(e.target.value)} placeholder="Например, Первый сезон"/></label><div className="modal-actions"><button className="btn secondary" type="button" onClick={() => setModal(null)}>Отмена</button><button className="btn primary" disabled={busy}>Открыть сезон</button></div></form>}
      {modal === 'closeSeason' && <><p className="modal-description">Проверьте результаты «{season.name}». Компенсация рассчитана по всем {games.length} играм сезона. После завершения протоколы будут защищены от изменений.</p><div className="final-summary"><span>{members.length}<small>игроков</small></span><span>{games.length}<small>партий</small></span><span>{fmt(ranking.reduce((n, r) => n + r.compensation, 0))}<small>компенсация Ci</small></span></div><div className="table-scroll final-table"><table><thead><tr><th>Место</th><th>Игрок</th><th>Основные</th><th>Допы+</th><th>Допы−</th><th>Ci</th><th>Итого</th></tr></thead><tbody>{ranking.map(r => <tr key={r.playerId}><td>{r.place}</td><td>{nick(r.playerId)}</td><td>{fmt(r.base)}</td><td>{fmt(r.extra)}</td><td>{fmt(r.compensation)}</td><td className="score">{fmt(r.total)}</td></tr>)}</tbody></table></div><p className="hint"><Info size={16}/>Несохранённый протокол нужно сохранить до завершения сезона.</p><div className="modal-actions"><button className="btn secondary" onClick={() => setModal(null)}>Вернуться к проверке</button><button className="btn primary" disabled={busy || !games.length} onClick={() => act({ type: 'closeSeason', seasonId: season.id }, 'Сезон завершён. Финальный рейтинг сохранён.')}><CheckCheck size={17}/>Завершить и зафиксировать</button></div></>}
      {modal === 'reopen' && <><p className="modal-description">Финальный рейтинг станет предварительным. После исправлений завершите сезон заново — сайт пересчитает все очки. Действие появится в журнале.</p><div className="modal-actions"><button className="btn secondary" onClick={() => setModal(null)}>Отмена</button><button className="btn primary" disabled={busy} onClick={() => act({ type: 'reopenSeason', seasonId: season.id }, 'Сезон открыт для исправлений')}><RotateCcw size={17}/>Открыть сезон</button></div></>}
    </Dialog>; })()}
    {game && <GameDialog game={game} state={state} busy={busy} error={error} seasonClosed={!!state.seasons.find(s => s.id === game.seasonId)?.closedAt} setGame={setGame} onClose={() => { if (!busy) { setGame(null); setError(''); } }} onSave={async () => { if (await act({ type: 'saveGame', game }, 'Результат сохранён. Рейтинг пересчитан.')) go({ view: 'games', itemId: game.id, seasonId: game.seasonId }); }} inlinePlayer={inlinePlayer} setInlinePlayer={setInlinePlayer} nickname={nickname} setNickname={setNickname} onAddPlayer={async () => { const ok = await act({ type: 'addPlayer', seasonId: game.seasonId, nickname }, 'Игрок добавлен', false); if (ok) { setInlinePlayer(false); setNickname(''); } }}/>} 
  </div>;
}

function GameDialog({ game, state, busy, error, seasonClosed, setGame, onClose, onSave, inlinePlayer, setInlinePlayer, nickname, setNickname, onAddPlayer }: { game: Game; state: ClubState; busy: boolean; error: string; seasonClosed: boolean; setGame: (game: Game | null) => void; onClose: () => void; onSave: () => void; inlinePlayer: boolean; setInlinePlayer: (v: boolean) => void; nickname: string; setNickname: (v: string) => void; onAddPlayer: () => Promise<void> }) {
  const season = state.seasons.find(s => s.id === game.seasonId)!; const available = state.players.filter(p => p.active || game.entries.some(e => e.playerId === p.id)); const exists = state.games.some(g => g.id === game.id);
  const patch = (entry: Entry, values: Partial<Entry>) => {
    const removedFirst = values.playerId !== undefined && values.playerId !== entry.playerId && entry.playerId === game.firstKilled;
    setGame({ ...game, ...(removedFirst ? { firstKilled: null, bestMove: [] } : {}), entries: game.entries.map(e => e.seat === entry.seat ? { ...e, ...values, ...(values.role !== undefined ? { base: automaticBase(game.winner, values.role) } : {}) } : e) });
  };
  const counts = roles.map(role => ({ role, n: game.entries.filter(e => e.role === role).length, required: roleLimits[role] }));
  const ready = game.entries.every(e => e.playerId) && counts.every(c => c.n === c.required);
  const proposed = { ...state, seasons: state.seasons.map(s => s.id === game.seasonId ? { ...s, members: [...new Set([...s.members, ...game.entries.map(e => e.playerId).filter(Boolean)])] } : s), games: [...state.games.filter(g => g.id !== game.id), game] };
  const rank = standings(proposed, game.seasonId, true);
  const killed = game.entries.find(e => e.playerId === game.firstKilled); const ci = rank.find(r => r.playerId === game.firstKilled)?.ci || 0;
  const comp = killed ? compensation(game, ci, killed.playerId) : 0;
  const [localError, setLocalError] = useState('');
  const pickerGroup = useId();
  function dismiss() {
    const original = state.games.find(g => g.id === game.id);
    const changed = original ? JSON.stringify(original) !== JSON.stringify(game)
      : game.date !== today() || game.winner !== 'red' || !!game.comment || game.entries.some(e => e.playerId || e.role !== '' || e.base !== 0 || e.extra !== 0 || extraParts(e).plus !== 0 || extraParts(e).minus !== 0);
    if (!busy && (seasonClosed || !changed || window.confirm('Закрыть несохранённый протокол? Введённые данные будут потеряны.'))) onClose();
  }
  return <Dialog wide title={seasonClosed ? 'Протокол игры' : exists ? 'Редактировать результат' : 'Результат игры'} onClose={dismiss}><form onSubmit={(e: FormEvent) => { e.preventDefault(); if (!ready) { setLocalError('Выберите 10 разных игроков и проверьте состав ролей.'); return; } onSave(); }}><div className="game-form-intro"><span className="badge neutral">{season.name}</span></div>{(error || localError) && <div className="form-error" role="alert">{error || localError}</div>}<fieldset disabled={seasonClosed || busy}><div className="form-top"><label className="field">Дата игры<input type="date" required value={game.date} onChange={e => setGame({ ...game, date: e.target.value })}/></label><div className="field"><span>Результат игры</span><div className="winner-switch">{([{ id: 'red', text: 'Победа города', Icon: ThumbsUp }, { id: 'black', text: 'Победа мафии', Icon: ThumbsDown }, { id: 'draw', text: 'Ничья', Icon: Minus }] as const).map(w => <button type="button" key={w.id} aria-pressed={game.winner === w.id} className={game.winner === w.id ? 'chosen ' + w.id : ''} onClick={() => setGame({ ...game, winner: w.id, entries: game.entries.map(entry => ({ ...entry, base: automaticBase(w.id, entry.role) })) })}><w.Icon size={16}/>{w.text}</button>)}</div></div></div><div className="form-section-title"><h3>Состав и баллы</h3><button className="text-btn" type="button" onClick={() => { setInlinePlayer(!inlinePlayer); setNickname(''); }}><Plus size={15}/>Новый игрок</button></div>{inlinePlayer && <div className="inline-player"><input placeholder="Никнейм нового игрока" aria-label="Никнейм нового игрока" minLength={2} maxLength={40} value={nickname} onChange={e => setNickname(e.target.value)}/><button type="button" className="btn secondary" disabled={nickname.trim().length < 2} onClick={onAddPlayer}>Добавить в клуб</button></div>}<div className="role-counts">{counts.map(c => <span className={c.n === c.required ? 'correct' : ''} key={c.role}>{c.role} {c.n}/{c.required}</span>)}</div><div className="form-table-scroll"><table className="form-table"><thead><tr><th>Место</th><th>Игрок</th><th>Роль</th><th>Основные</th><th>Допы+</th><th>Допы−</th><th>Ci</th><th>Итого</th></tr></thead><tbody>{game.entries.map(e => { const c = compensation(game, rank.find(r => r.playerId === e.playerId)?.ci || 0, e.playerId); return <tr key={e.seat}><td><span className="seat">{e.seat}</span></td><td><PlayerPicker groupName={pickerGroup} seat={e.seat} players={available} value={e.playerId} used={game.entries.filter(x => x.seat !== e.seat).map(e => e.playerId)} onChange={id => { patch(e, { playerId: id }); setLocalError(''); }}/></td><td><select className={'role-select ' + (!e.role ? '' : isRed(e.role) ? 'red-role' : 'black-role')} required aria-label={`Роль на месте ${e.seat}`} value={e.role} onChange={v => { patch(e, { role: v.target.value as Role }); setLocalError(''); }}><option value="">Выберите роль</option>{availableRoles(game.entries, e.seat).map(r => <option key={r}>{r}</option>)}</select></td><td><input aria-label={`Основные баллы на месте ${e.seat}`} type="number" step="0.01" min="-100" max="100" value={Number.isNaN(e.base) ? '' : e.base} onChange={v => patch(e, { base: v.target.value === '' ? NaN : +v.target.value })}/></td><td><input aria-label={`Допы+ на месте ${e.seat}`} type="number" required step="0.01" min="0" max="100" value={Number.isNaN(extraParts(e).plus) ? '' : extraParts(e).plus} onChange={v => { const plus = v.target.value === '' ? NaN : +v.target.value; const minus = extraParts(e).minus; patch(e, { extraPlus: plus, extraMinus: minus, extra: round(plus - minus) }); }}/></td><td><input aria-label={`Допы− на месте ${e.seat}`} type="number" required step="0.01" min="0" max="100" value={Number.isNaN(extraParts(e).minus) ? '' : extraParts(e).minus} onChange={v => { const minus = v.target.value === '' ? NaN : +v.target.value; const plus = extraParts(e).plus; patch(e, { extraPlus: plus, extraMinus: minus, extra: round(plus - minus) }); }}/></td><td className="muted">{fmt(c)}</td><td className="score">{fmt((e.base || 0) + (e.extra || 0) + c)}</td></tr>; })}</tbody></table></div><div className="comp-form"><div><h3>Первая ночь и лучший ход</h3><p>Для автоматической компенсации Ci</p></div><div className="comp-fields"><label className="field">Первый убитый<select value={game.firstKilled || ''} onChange={e => setGame({ ...game, firstKilled: e.target.value || null, bestMove: [] })}><option value="">Никого / промах</option>{game.entries.filter(e => e.playerId).map(e => <option key={e.seat} value={e.playerId}>№{e.seat} · {available.find(p => p.id === e.playerId)?.nickname}</option>)}</select></label><div className="field"><span>Лучший ход · до 3 мест</span><div className="best-move">{Array.from({ length: 10 }, (_, i) => i + 1).map(n => <button key={n} type="button" disabled={!game.firstKilled || n === killed?.seat || (!game.bestMove.includes(n) && game.bestMove.length === 3)} aria-pressed={game.bestMove.includes(n)} className={game.bestMove.includes(n) ? 'selected' : ''} onClick={() => setGame({ ...game, bestMove: game.bestMove.includes(n) ? game.bestMove.filter(x => x !== n) : [...game.bestMove, n] })}>{n}</button>)}</div></div></div><div className="comp-preview"><Info size={16}/><span>{game.firstKilled ? `Компенсация за эту игру: ${fmt(comp)}. Коэффициент Ci: ${fmt(ci)}.` : 'Выберите первого убитого, если он был.'}</span></div></div><label className="field comment-field">Комментарий к протоколу <span className="muted">необязательно</span><textarea rows={2} maxLength={2000} placeholder="Заметки ведущего, причины дополнительных баллов…" value={game.comment} onChange={e => setGame({ ...game, comment: e.target.value })}/></label></fieldset><div className="modal-actions sticky-actions"><span className="muted form-status">{seasonClosed ? 'Сезон завершён' : ready ? 'Состав заполнен' : `${game.entries.filter(e => e.playerId).length} из 10 игроков выбрано`}</span><button type="button" className="btn secondary" onClick={dismiss}>{seasonClosed ? 'Закрыть' : 'Отмена'}</button>{!seasonClosed && <button className="btn primary" disabled={busy}>{busy ? 'Сохраняем…' : 'Сохранить результат'}</button>}</div></form></Dialog>;
}
