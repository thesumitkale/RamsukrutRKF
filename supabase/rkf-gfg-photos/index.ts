// Games for Good photo finder.
// Public: match (a 128-number face print made on the guest's phone; the selfie itself never leaves the phone), browse, count.
// Desk (passcode): sign upload URLs, add a photo with its face prints, list, remove, restore.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const PASSCODE = "gfg1205";
const BUCKET = "gfg-photos";
const MAX_DIST = 0.5;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-desk-code",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const isPrint = (v: unknown): v is number[] =>
  Array.isArray(v) && v.length === 128 && v.every((n) => typeof n === "number" && Number.isFinite(n) && Math.abs(n) < 10);
const vec = (v: number[]) => "[" + v.map((n) => n.toFixed(6)).join(",") + "]";
const clean = (s: unknown, n = 120) => String(s ?? "").replace(/[^\w .\-()]/g, "").slice(0, n);
const DAYS = ["badminton", "cricket"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  let body: Record<string, unknown> = {};
  try { const t = await req.text(); if (t) body = JSON.parse(t); } catch { return json({ ok: false, error: "bad_json" }, 400); }
  const action = String(body.action || "");
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const cols = "id, created_at, day, path, thumb, width, height, faces";

  // ---------- public ----------
  if (action === "match") {
    const prints = Array.isArray(body.prints) ? body.prints.slice(0, 3) : [body.print];
    if (!prints.length || !prints.every(isPrint)) return json({ ok: false, error: "bad_print" }, 400);
    const best = new Map<string, number>();
    for (const p of prints as number[][]) {
      const { data, error } = await db.rpc("rkf_gfg_match", { q: vec(p), max_dist: MAX_DIST, lim: 300 });
      if (error) return json({ ok: false, error: "match_failed" }, 500);
      for (const r of data || []) best.set(r.photo_id, Math.min(best.get(r.photo_id) ?? 9, r.dist));
    }
    const ids = [...best.keys()];
    if (!ids.length) return json({ ok: true, photos: [] });
    const { data: rows, error } = await db.from("rkf_gfg_photos").select(cols).in("id", ids).is("removed_at", null);
    if (error) return json({ ok: false, error: "read_failed" }, 500);
    const photos = (rows || []).map((r) => ({ ...r, dist: best.get(r.id) })).sort((a, b) => a.dist! - b.dist!);
    return json({ ok: true, photos });
  }
  if (action === "browse") {
    const day = DAYS.includes(String(body.day)) ? String(body.day) : "";
    const from = Math.max(0, Number(body.offset) || 0);
    let q = db.from("rkf_gfg_photos").select(cols, { count: "exact" }).is("removed_at", null).order("created_at", { ascending: true }).range(from, from + 59);
    if (day) q = q.eq("day", day);
    const { data, count, error } = await q;
    if (error) return json({ ok: false, error: "read_failed" }, 500);
    return json({ ok: true, photos: data || [], total: count || 0 });
  }
  if (action === "count") {
    const { count } = await db.from("rkf_gfg_photos").select("id", { count: "exact", head: true }).is("removed_at", null);
    return json({ ok: true, total: count || 0, google: !!Deno.env.get("GEMINI_API_KEY") });
  }

  // ---------- uploads: the desk (passcode) or anyone from /gfgupload (marked as guest) ----------
  const desk = (req.headers.get("x-desk-code") || "") === PASSCODE;
  const UPLOADS = ["sign", "add", "detect"];
  if (!desk && !UPLOADS.includes(action)) return json({ ok: false, error: "bad_code" }, 401);
  if (!desk && action === "sign") {
    // Guard storage: at most 1,500 guest photos in any 24 hours.
    const since = new Date(Date.now() - 86_400_000).toISOString();
    const { count } = await db.from("rkf_gfg_photos").select("id", { count: "exact", head: true }).eq("source", "guest").gte("created_at", since);
    if ((count || 0) >= 1500) return json({ ok: false, error: "guest_limit" }, 429);
  }

  if (action === "check") return json({ ok: true, google: !!Deno.env.get("GEMINI_API_KEY") });

  // Google (Gemini) finds the faces. The phone or laptop then makes a face print for each box.
  if (action === "detect") {
    const key = Deno.env.get("GEMINI_API_KEY");
    if (!key) return json({ ok: false, error: "no_google_key" }, 503);
    const img = String(body.image || "");
    if (!img || img.length > 4_000_000) return json({ ok: false, error: "bad_image" }, 400);
    const model = Deno.env.get("GEMINI_MODEL") || "gemini-3.5-flash";
    const prompt = "Find every human face in this photo, including small, side-on and partly hidden faces. " +
      "Return JSON only: a list of objects with box_2d as [ymin, xmin, ymax, xmax] normalised to 0-1000. Tight boxes around each face (forehead to chin).";
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ inline_data: { mime_type: "image/jpeg", data: img } }, { text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0 },
        }),
      });
      if (r.status === 429 || r.status >= 500) { await new Promise((ok) => setTimeout(ok, 1500 * (attempt + 1))); continue; }
      if (!r.ok) return json({ ok: false, error: "google_" + r.status }, 502);
      try {
        const d = await r.json();
        const text = d?.candidates?.[0]?.content?.parts?.find((p: any) => p.text)?.text || "[]";
        const raw = JSON.parse(text);
        const boxes = (Array.isArray(raw) ? raw : raw.faces || []).map((f: any) => f.box_2d || f)
          .filter((b: any) => Array.isArray(b) && b.length === 4 && b.every((n: any) => Number.isFinite(+n)))
          .map((b: number[]) => b.map((n) => Math.max(0, Math.min(1000, Math.round(+n)))))
          .filter((b: number[]) => b[2] > b[0] && b[3] > b[1]).slice(0, 80);
        return json({ ok: true, boxes });
      } catch { return json({ ok: false, error: "google_parse" }, 502); }
    }
    return json({ ok: false, error: "google_busy" }, 503);
  }

  if (action === "sign") {
    const hash = clean(body.hash, 64);
    const day = DAYS.includes(String(body.day)) ? String(body.day) : "";
    if (hash.length < 20 || !day) return json({ ok: false, error: "bad_request" }, 400);
    const { data: dup } = await db.from("rkf_gfg_photos").select("id").eq("file_hash", hash).is("removed_at", null).maybeSingle();
    if (dup) return json({ ok: true, dup: true });
    const base = `${day}/${hash.slice(0, 24)}`;
    const a = await db.storage.from(BUCKET).createSignedUploadUrl(base + ".jpg", { upsert: true });
    const b = await db.storage.from(BUCKET).createSignedUploadUrl(base + "-t.jpg", { upsert: true });
    if (a.error || b.error) return json({ ok: false, error: "sign_failed" }, 500);
    return json({ ok: true, path: base + ".jpg", thumb: base + "-t.jpg", full: a.data.signedUrl, small: b.data.signedUrl });
  }

  if (action === "add") {
    const hash = clean(body.hash, 64);
    const day = DAYS.includes(String(body.day)) ? String(body.day) : "";
    const path = String(body.path || ""), thumb = String(body.thumb || "");
    const okPath = (p: string) => new RegExp(`^${day}/[\\w-]{20,24}(-t)?\\.jpg$`).test(p);
    const faces = Array.isArray(body.faces) ? body.faces.slice(0, 80) : [];
    if (!day || !okPath(path) || !okPath(thumb) || !faces.every((f: any) => isPrint(f?.print))) return json({ ok: false, error: "bad_request" }, 400);
    const { data: photo, error } = await db.from("rkf_gfg_photos").insert({
      day, path, thumb, file_hash: hash, faces: faces.length,
      width: Number(body.width) || null, height: Number(body.height) || null,
      original_name: clean(body.name), source: desk ? (clean(body.source, 20) || "upload") : "guest",
    }).select("id").single();
    if (error) return json({ ok: false, error: error.code === "23505" ? "duplicate" : "insert_failed" }, 409);
    if (faces.length) {
      const { error: fe } = await db.from("rkf_gfg_faces").insert(
        faces.map((f: any) => ({ photo_id: photo.id, box: f.box ?? null, embedding: vec(f.print) })),
      );
      if (fe) { await db.from("rkf_gfg_photos").delete().eq("id", photo.id); return json({ ok: false, error: "faces_failed" }, 500); }
    }
    return json({ ok: true, id: photo.id });
  }

  if (action === "list") {
    const all: unknown[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from("rkf_gfg_photos").select(cols + ", removed_at, original_name, source").order("created_at", { ascending: false }).range(from, from + 999);
      if (error) return json({ ok: false, error: "read_failed" }, 500);
      all.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    return json({ ok: true, photos: all });
  }

  if (action === "remove" || action === "restore") {
    const id = String(body.id || "");
    const { error } = await db.from("rkf_gfg_photos").update({ removed_at: action === "remove" ? new Date().toISOString() : null }).eq("id", id);
    if (error) return json({ ok: false, error: "update_failed" }, 409);
    return json({ ok: true });
  }

  // For take-down requests: deletes the files and the face prints for good.
  if (action === "delete") {
    const ids = (Array.isArray(body.ids) ? body.ids : [body.id]).map(String).filter(Boolean).slice(0, 200);
    if (!ids.length) return json({ ok: false, error: "bad_request" }, 400);
    const { data: rows } = await db.from("rkf_gfg_photos").select("id, path, thumb").in("id", ids);
    const paths = (rows || []).flatMap((r) => [r.path, r.thumb]);
    if (paths.length) await db.storage.from(BUCKET).remove(paths);
    const { error } = await db.from("rkf_gfg_photos").delete().in("id", ids);
    if (error) return json({ ok: false, error: "delete_failed" }, 500);
    return json({ ok: true, deleted: (rows || []).length });
  }

  return json({ ok: false, error: "unknown_action" }, 400);
});
