import { env } from 'cloudflare:workers';
import { applyAction, type ClubState } from '../../../lib/club';
import { initialSharedClub } from '../../../lib/initial-shared-club';
export const dynamic = 'force-dynamic';
const clubKey = 'tbank-shared-club';
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
export async function GET() {
  if (!env.DB) return json({ error: 'База данных недоступна' }, 503);
  const row = await env.DB.prepare('SELECT payload, revision FROM club_documents WHERE owner = ?').bind(clubKey).first<{ payload: string; revision: number }>();
  return json({ state: row ? JSON.parse(row.payload) : initialSharedClub(), revision: row?.revision ?? 0 });
}
export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'Недопустимый источник запроса' }, 403);
  if (!env.DB) return json({ error: 'База данных недоступна' }, 503);
  try {
    const body = await request.text(); if (body.length > 100000) return json({ error: 'Слишком большой запрос' }, 413);
    const { action, revision } = JSON.parse(body);
    const row = await env.DB.prepare('SELECT payload, revision FROM club_documents WHERE owner = ?').bind(clubKey).first<{ payload: string; revision: number }>();
    const currentRevision = row?.revision ?? 0;
    if (revision !== currentRevision) return json({ error: 'Данные изменились в другой вкладке. Обновите страницу и повторите действие.' }, 409);
    const state = applyAction(row ? JSON.parse(row.payload) as ClubState : initialSharedClub(), action);
    const result = await env.DB.prepare('INSERT INTO club_documents (owner, payload, revision) VALUES (?, ?, ?) ON CONFLICT(owner) DO UPDATE SET payload = excluded.payload, revision = excluded.revision WHERE club_documents.revision = ?').bind(clubKey, JSON.stringify(state), currentRevision + 1, currentRevision).run();
    if (!result.meta.changes) return json({ error: 'Данные изменились. Обновите страницу.' }, 409);
    return json({ state, revision: currentRevision + 1 });
  } catch (e) { return json({ error: e instanceof Error ? e.message : 'Не удалось сохранить данные' }, 400); }
}
