export type Role = 'Мирный' | 'Шериф' | 'Мафия' | 'Дон';
export type Player = { id: string; nickname: string; active: boolean };
export type Entry = { playerId: string; seat: number; role: Role | ''; base: number; extra: number; extraPlus?: number; extraMinus?: number };
export type Game = { id: string; seasonId: string; date: string; entries: Entry[]; winner: 'red' | 'black' | 'draw'; firstKilled: string | null; bestMove: number[]; comment: string };
export type Standing = { playerId: string; games: number; wins: number; specialWins: number; firstDeaths: number; base: number; extra: number; compensation: number; total: number; ci: number; place: number };
export type Season = { id: string; name: string; openedAt: string; closedAt: string | null; members: string[]; snapshot?: Standing[] };
export type ClubState = { demo: boolean; players: Player[]; seasons: Season[]; games: Game[]; audit: { id: string; date: string; text: string }[] };
export type Action = { type: 'addPlayer'; nickname: string; seasonId: string } | { type: 'addMembers'; seasonId: string; playerIds: string[] } | { type: 'saveGame'; game: Game } | { type: 'closeSeason' | 'reopenSeason'; seasonId: string } | { type: 'createSeason'; name: string } | { type: 'startClean'; name: string } | { type: 'renamePlayer'; playerId: string; nickname: string } | { type: 'deletePlayer'; playerId: string } | { type: 'deleteGame'; gameId: string };
export const roles: Role[] = ['Мирный', 'Шериф', 'Мафия', 'Дон'];
export const roleLimits: Record<Role, number> = { 'Мирный': 6, 'Шериф': 1, 'Мафия': 2, 'Дон': 1 };
export function availableRoles(entries: Entry[], seat: number): Role[] {
  const current = entries.find(e => e.seat === seat)?.role;
  return roles.filter(role => role === current || entries.filter(e => e.seat !== seat && e.role === role).length < roleLimits[role]);
}
export const isRed = (role: Role | '') => role === 'Мирный' || role === 'Шериф';
export function automaticBase(winner: Game['winner'], role: Entry['role']): number {
  return role && winner !== 'draw' && isRed(role) === (winner === 'red') ? 1 : 0;
}
export const round = (n: number) => Math.round((n + Number.EPSILON) * 10000) / 10000;
export const normalize = (s: string) => s.trim().replace(/\s+/g, ' ');
// Legacy protocols store only a signed net extra. Preserve those values by sign.
export function extraParts(entry: Entry) {
  return { plus: entry.extraPlus ?? Math.max(0, entry.extra), minus: entry.extraMinus ?? Math.max(0, -entry.extra) };
}
export function seasonExtraTotals(state: ClubState, seasonId: string) {
  const totals = new Map<string, { plus: number; minus: number }>();
  for (const game of state.games) {
    if (game.seasonId !== seasonId) continue;
    for (const entry of game.entries) {
      const previous = totals.get(entry.playerId) || { plus: 0, minus: 0 };
      const parts = extraParts(entry);
      totals.set(entry.playerId, { plus: round(previous.plus + parts.plus), minus: round(previous.minus + parts.minus) });
    }
  }
  return totals;
}
export const nominationCategories = [
  { id: 'black', title: 'Лучший чёрный', role: 'Мафия', description: 'Допы+ на карте мафии' },
  { id: 'red', title: 'Лучший красный', role: 'Мирный', description: 'Допы+ на мирной карте' },
  { id: 'don', title: 'Лучший дон', role: 'Дон', description: 'Допы+ на карте дона' },
  { id: 'sheriff', title: 'Лучший шериф', role: 'Шериф', description: 'Допы+ на карте шерифа' },
  { id: 'mvp', title: 'MVP', role: null, description: 'Допы+ на всех ролях' },
] as const;
export function nominations(state: ClubState, seasonId: string) {
  const games = state.games.filter(g => g.seasonId === seasonId);
  return nominationCategories.map(category => {
    const sums = new Map<string, number>();
    for (const game of games) for (const entry of game.entries) {
      if (category.role && entry.role !== category.role) continue;
      const plus = extraParts(entry).plus;
      if (plus > 0) sums.set(entry.playerId, round((sums.get(entry.playerId) || 0) + plus));
    }
    const rows = [...sums].map(([playerId, points]) => ({ playerId, points, place: 0 }))
      .sort((a, b) => b.points - a.points || a.playerId.localeCompare(b.playerId));
    rows.forEach((row, i) => { row.place = i && row.points === rows[i - 1].points ? rows[i - 1].place : i + 1; });
    return { ...category, rows };
  });
}
export function ciValue(games: number, deaths: number) { return Math.min(0.4, deaths * 0.4 / Math.max(4, Math.round(0.4 * games))); }
export function compensation(game: Game, ci: number, playerId: string) {
  const e = game.entries.find(e => e.playerId === playerId);
  if (!e || game.firstKilled !== playerId || !isRed(e.role) || game.winner === 'draw') return 0;
  const hit = game.bestMove.some(seat => game.entries.some(e => e.seat === seat && !isRed(e.role)));
  return hit ? ci * (game.winner === 'red' ? 0.5 : 1) : 0;
}
export function standings(state: ClubState, seasonId: string, live = false): Standing[] {
  const season = state.seasons.find(s => s.id === seasonId);
  if (!season) return [];
  if (season.closedAt && season.snapshot && !live) return season.snapshot;
  const games = state.games.filter(g => g.seasonId === seasonId);
  const result = season.members.map(playerId => {
    const played = games.filter(g => g.entries.some(e => e.playerId === playerId));
    let wins = 0, specialWins = 0, firstDeaths = 0, base = 0, extra = 0;
    for (const g of played) {
      const e = g.entries.find(e => e.playerId === playerId)!;
      const win = g.winner !== 'draw' && (isRed(e.role) === (g.winner === 'red'));
      wins += +win;
      specialWins += +(win && (e.role === 'Дон' || e.role === 'Шериф'));
      firstDeaths += +(g.firstKilled === playerId && isRed(e.role));
      base += e.base; extra += e.extra;
    }
    const ci = ciValue(played.length, firstDeaths);
    const comp = played.reduce((sum, g) => sum + compensation(g, ci, playerId), 0);
    return { playerId, games: played.length, wins, specialWins, firstDeaths, base: round(base), extra: round(extra), compensation: round(comp), ci: round(ci), total: round(base + extra + comp), place: 0 };
  });
  const compare = (a: Standing, b: Standing) => b.total - a.total || b.extra - a.extra || b.wins - a.wins || b.specialWins - a.specialWins || b.firstDeaths - a.firstDeaths;
  result.sort(compare);
  result.forEach((s, i) => { s.place = i && compare(s, result[i - 1]) === 0 ? result[i - 1].place : i + 1; });
  return result;
}
function ensure(value: unknown, message: string): asserts value { if (!value) throw new Error(message); }
function name(value: string) { ensure(typeof value === 'string', 'Укажите название'); const n = normalize(value); ensure(n.length >= 2 && n.length <= 40, 'Название должно содержать от 2 до 40 символов'); return n; }
function openSeason(state: ClubState, id: string) { const s = state.seasons.find(s => s.id === id); ensure(s, 'Сезон не найден'); ensure(!s.closedAt, 'Сезон закрыт. Сначала откройте его для исправлений.'); return s; }
export function validateGame(state: ClubState, g: Game) {
  openSeason(state, g.seasonId);
  ensure(typeof g.id === 'string' && g.id.length > 0 && g.id.length < 100, 'Некорректный ID игры');
  ensure(/^\d{4}-\d{2}-\d{2}$/.test(g.date) && !Number.isNaN(Date.parse(g.date)) && new Date(g.date).toISOString().slice(0, 10) === g.date, 'Укажите дату игры');
  ensure(['red', 'black', 'draw'].includes(g.winner), 'Укажите результат игры');
  ensure(Array.isArray(g.entries) && g.entries.length === 10, 'В партии должно быть 10 игроков');
  ensure(new Set(g.entries.map(e => e.playerId)).size === 10, 'Игрок не может занимать два места');
  ensure(new Set(g.entries.map(e => e.seat)).size === 10 && g.entries.every(e => Number.isInteger(e.seat) && e.seat >= 1 && e.seat <= 10), 'Проверьте рассадку');
  for (const e of g.entries) {
    ensure(state.players.some(p => p.id === e.playerId), 'Выберите игроков из списка клуба');
    ensure(state.players.some(p => p.id === e.playerId && p.active) || state.games.some(old => old.id === g.id && old.entries.some(entry => entry.playerId === e.playerId)), 'Удалённого игрока нельзя добавить в новую игру');
    ensure(roles.some(role => role === e.role), 'Укажите роль каждого игрока');
    if (e.extraPlus !== undefined || e.extraMinus !== undefined) {
      for (const value of [e.extraPlus, e.extraMinus]) {
        ensure(typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100, 'Допы+ и Допы− вводятся числами от 0 до 100');
        ensure(Math.abs(value * 100 - Math.round(value * 100)) < 0.00001, 'Для допов используйте не более двух знаков после запятой');
      }
      ensure(Math.abs(e.extra - round(e.extraPlus! - e.extraMinus!)) < 0.00001, 'Сумма допов должна равняться Допы+ минус Допы−');
    }

    ensure(Number.isFinite(e.base) && Number.isFinite(e.extra) && Math.abs(e.base) <= 100 && Math.abs(e.extra) <= 100, 'Баллы должны быть числами от −100 до 100');
    ensure(Math.abs(e.base * 100 - Math.round(e.base * 100)) < 0.00001 && Math.abs(e.extra * 100 - Math.round(e.extra * 100)) < 0.00001, 'Для ручных баллов используйте не более двух знаков после запятой');
  }
  ensure(g.entries.filter(e => e.role === 'Мирный').length === 6 && g.entries.filter(e => e.role === 'Шериф').length === 1 && g.entries.filter(e => e.role === 'Мафия').length === 2 && g.entries.filter(e => e.role === 'Дон').length === 1, 'Нужны 6 мирных, 1 шериф, 2 мафии и 1 дон');
  ensure(g.firstKilled === null || g.entries.some(e => e.playerId === g.firstKilled), 'Выберите первого убитого из состава игры');
  ensure(Array.isArray(g.bestMove) && g.bestMove.length <= 3 && new Set(g.bestMove).size === g.bestMove.length && g.bestMove.every(n => Number.isInteger(n) && n >= 1 && n <= 10), 'Лучший ход — до трёх разных мест от 1 до 10');
  const killedSeat = g.entries.find(e => e.playerId === g.firstKilled)?.seat;
  ensure(!g.bestMove.includes(killedSeat ?? 0), 'В лучшем ходе нельзя указать собственное место');
  ensure(g.firstKilled || g.bestMove.length === 0, 'Укажите первого убитого или очистите лучший ход');
  ensure(typeof g.comment === 'string' && g.comment.length <= 2000, 'Комментарий — не более 2000 символов');
  const old = state.games.find(x => x.id === g.id); ensure(!old || old.seasonId === g.seasonId, 'Нельзя перенести игру в другой сезон');
}
export function applyAction(input: ClubState, action: Action, now = new Date().toISOString()): ClubState {
  let state: ClubState = structuredClone(input);
  let event = '';
  if (action.type === 'addPlayer') {
    openSeason(state, action.seasonId); const nickname = name(action.nickname);
    ensure(!state.players.some(p => normalize(p.nickname).toLocaleLowerCase('ru') === nickname.toLocaleLowerCase('ru')), 'Игрок с таким никнеймом уже существует');
    const id = crypto.randomUUID(); state.players.push({ id, nickname, active: true }); event = `Добавлен игрок ${nickname}`;
  } else if (action.type === 'renamePlayer') {
    const p = state.players.find(p => p.id === action.playerId); ensure(p, 'Игрок не найден');
    const nickname = name(action.nickname);
    ensure(!state.players.some(x => x.id !== p.id && normalize(x.nickname).toLocaleLowerCase('ru') === nickname.toLocaleLowerCase('ru')), 'Игрок с таким никнеймом уже существует');
    event = `Никнейм ${p.nickname} изменён на ${nickname}`; p.nickname = nickname;
  } else if (action.type === 'deletePlayer') {
    const p = state.players.find(p => p.id === action.playerId); ensure(p && p.active, 'Игрок не найден');
    p.active = false; event = `Удалён игрок ${p.nickname} из списка клуба`;
  } else if (action.type === 'addMembers') {
    const s = openSeason(state, action.seasonId);
    ensure(Array.isArray(action.playerIds) && action.playerIds.every(id => state.players.some(p => p.id === id && p.active)), 'Игрок не найден');
    s.members = [...new Set([...s.members, ...action.playerIds])]; event = `Обновлён состав сезона «${s.name}»`;
  } else if (action.type === 'saveGame') {
    validateGame(state, action.game); const i = state.games.findIndex(g => g.id === action.game.id);
    const game = { ...action.game, entries: action.game.entries.map(e => { const parts = extraParts(e); return { ...e, extraPlus: parts.plus, extraMinus: parts.minus, extra: round(parts.plus - parts.minus) }; }) };
    if (i < 0) state.games.push(game); else state.games[i] = game;
    const season = openSeason(state, action.game.seasonId);
    season.members = [...new Set([...season.members, ...action.game.entries.map(e => e.playerId)])];
    event = i < 0 ? 'Сохранён протокол игры' : 'Исправлен протокол игры';
  } else if (action.type === 'deleteGame') {
    const game = state.games.find(g => g.id === action.gameId); ensure(game, 'Игра не найдена');
    const season = openSeason(state, game.seasonId);
    state.games = state.games.filter(g => g.id !== game.id);
    const removedPlayers = new Set(game.entries.map(e => e.playerId));
    const remainingPlayers = new Set(state.games.filter(g => g.seasonId === season.id).flatMap(g => g.entries.map(e => e.playerId)));
    season.members = season.members.filter(id => !removedPlayers.has(id) || remainingPlayers.has(id));
    event = `Удалён протокол игры от ${game.date} из сезона «${season.name}»`;
  } else if (action.type === 'closeSeason') {
    const s = openSeason(state, action.seasonId); ensure(state.games.some(g => g.seasonId === s.id), 'Добавьте хотя бы одну игру перед закрытием сезона');
    s.snapshot = standings(state, s.id, true); s.closedAt = now; event = `Завершён сезон «${s.name}», результаты зафиксированы`;
  } else if (action.type === 'reopenSeason') {
    ensure(!state.seasons.some(s => !s.closedAt), 'Сначала завершите текущий сезон');
    const s = state.seasons.find(s => s.id === action.seasonId); ensure(s && s.closedAt, 'Закрытый сезон не найден');
    s.closedAt = null; delete s.snapshot; event = `Сезон «${s.name}» открыт для исправлений`;
  } else if (action.type === 'createSeason') {
    ensure(!state.seasons.some(s => !s.closedAt), 'Сначала завершите текущий сезон');
    const title = name(action.name); ensure(!state.seasons.some(s => s.name.toLowerCase() === title.toLowerCase()), 'Сезон с таким названием уже есть');
    state.seasons.push({ id: crypto.randomUUID(), name: title, openedAt: now, closedAt: null, members: [] }); event = `Открыт сезон «${title}»`;
  } else if (action.type === 'startClean') {
    ensure(state.demo, 'Демонстрационные данные уже удалены');
    state = { demo: false, players: [], games: [], audit: [], seasons: [{ id: crypto.randomUUID(), name: name(action.name), openedAt: now, closedAt: null, members: [] }] }; event = 'Создан первый сезон клуба';
  } else { throw new Error('Неизвестное действие'); }
  state.audit.unshift({ id: crypto.randomUUID(), date: now, text: event });
  return state;
}
export function demoState(): ClubState {
  const names = ['Фантом', 'Лиса', 'Профессор', 'Тень', 'Вишня', 'Космос', 'Север', 'Марта', 'Джаз', 'Тихий', 'Искра', 'Май', 'Шторм', 'Соня', 'Честер', 'Рысь', 'Ник', 'Алиса'];
  const players = names.map((nickname, i) => ({ id: `p${i}`, nickname, active: true }));
  const s: Season = { id: 'demo-season', name: 'Первый сезон', openedAt: '2026-11-05T16:00:00Z', closedAt: null, members: players.map(p => p.id) };
  const games: Game[] = Array.from({ length: 12 }, (_, j) => {
    const winner = j % 3 === 0 ? 'black' : 'red';
    const r: Role[] = ['Мирный', 'Мирный', 'Шериф', 'Мафия', 'Мирный', 'Дон', 'Мирный', 'Мафия', 'Мирный', 'Мирный'];
    const entries = Array.from({ length: 10 }, (_, k) => ({ playerId: players[(k + j * 2) % players.length].id, seat: k + 1, role: r[k], base: (isRed(r[k]) === (winner === 'red') ? 1 : 0), extra: round(((k * 7 + j * 3) % 8 === 0 ? -0.2 : ((k + j) % 4) * 0.1)) }));
    return { id: `demo-game-${j}`, seasonId: s.id, date: `2026-${j < 9 ? '11' : '12'}-${String(j < 9 ? 5 + Math.floor(j / 3) * 7 : 3).padStart(2, '0')}`, entries, winner, firstKilled: entries[(j % 2) * 2].playerId, bestMove: [4, 6, 9], comment: 'Демонстрационный протокол' };
  });
  return { demo: true, players, seasons: [s], games, audit: [] };
}
