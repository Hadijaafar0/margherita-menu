import { BACKEND } from "../config/backend";
import type { MenuContent } from "../data/menu";

/**
 * ─────────────────────────────────────────────────────────────
 *  Backend adapter — Supabase over plain REST (no SDK needed).
 *   • customers: public read of the published menu
 *   • admin: password sign-in (verified by Supabase), publish,
 *     image upload to Storage
 *  Without Supabase config → "local mode" on this device only.
 * ─────────────────────────────────────────────────────────────
 */

export const isCloudConfigured = () => BACKEND.supabaseUrl.trim() !== "" && BACKEND.supabaseKey.trim() !== "";

const base = () => BACKEND.supabaseUrl.trim().replace(/\/+$/, "");

/** publishable keys go on `apikey` only; legacy anon JWTs may also be the bearer */
function headers(token?: string, extra: Record<string, string> = {}): Record<string, string> {
  const key = BACKEND.supabaseKey.trim();
  const h: Record<string, string> = { apikey: key, ...extra };
  if (token) h.Authorization = `Bearer ${token}`;
  else if (!key.startsWith("sb_")) h.Authorization = `Bearer ${key}`;
  return h;
}

export class AuthError extends Error {}

export interface AdminSession {
  mode: "cloud" | "local";
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

const SESSION_KEY = "margherita-admin-session";

export function loadSession(): AdminSession | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null") as AdminSession | null;
    if (!s || (s.mode !== "cloud" && s.mode !== "local")) return null;
    if (s.mode === "local" && s.expiresAt < Date.now()) return null;
    if (s.mode === "cloud" && !isCloudConfigured()) return null;
    if (s.mode === "local" && isCloudConfigured()) return null;
    return s;
  } catch {
    return null;
  }
}

export function saveSession(s: AdminSession | null) {
  try {
    if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

/* ── customers: read the published menu ─────────────────────── */
export async function fetchPublished(): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(`${base()}/rest/v1/menu_content?id=eq.1&select=data`, {
      headers: headers(),
      cache: "no-store",
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`fetch ${res.status}`);
    const rows = await res.json();
    return Array.isArray(rows) && rows[0] ? rows[0].data : null;
  } finally {
    window.clearTimeout(timer);
  }
}

/* ── admin: sign in ─────────────────────────────────────────── */
async function pbkdf2Hex(password: string, saltHex: string, iterations: number): Promise<string> {
  const salt = new Uint8Array(saltHex.match(/../g)!.map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function signIn(password: string): Promise<AdminSession> {
  if (!isCloudConfigured()) {
    const hash = await pbkdf2Hex(password, BACKEND.localPasswordSalt, BACKEND.localPasswordIterations);
    if (hash !== BACKEND.localPasswordHash) throw new AuthError("wrong password");
    return { mode: "local", accessToken: "", refreshToken: "", expiresAt: Date.now() + 12 * 3600_000 };
  }
  const res = await fetch(`${base()}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: headers(undefined, { "Content-Type": "application/json" }),
    body: JSON.stringify({ email: BACKEND.adminEmail, password }),
  });
  if (res.status === 400 || res.status === 401 || res.status === 422) throw new AuthError("wrong password");
  if (!res.ok) throw new Error(`auth ${res.status}`);
  const j = await res.json();
  return {
    mode: "cloud",
    accessToken: j.access_token,
    refreshToken: j.refresh_token,
    expiresAt: Date.now() + (Number(j.expires_in) || 3600) * 1000,
  };
}

async function ensureFresh(s: AdminSession): Promise<AdminSession> {
  if (s.mode === "local" || s.expiresAt - Date.now() > 60_000) return s;
  const res = await fetch(`${base()}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: headers(undefined, { "Content-Type": "application/json" }),
    body: JSON.stringify({ refresh_token: s.refreshToken }),
  });
  if (!res.ok) throw new AuthError("session expired");
  const j = await res.json();
  const next: AdminSession = {
    ...s,
    accessToken: j.access_token,
    refreshToken: j.refresh_token,
    expiresAt: Date.now() + (Number(j.expires_in) || 3600) * 1000,
  };
  saveSession(next);
  return next;
}

/* ── admin: publish (customers see it on their next load / tab focus) ── */
export async function publishContent(content: MenuContent, session: AdminSession): Promise<AdminSession> {
  if (session.mode === "local") return session; // stored on this device by the content store
  const s = await ensureFresh(session);
  const res = await fetch(`${base()}/rest/v1/menu_content?on_conflict=id`, {
    method: "POST",
    headers: headers(s.accessToken, {
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify({ id: 1, data: content, updated_at: new Date().toISOString() }),
  });
  if (res.status === 401 || res.status === 403) throw new AuthError("not allowed");
  if (!res.ok) throw new Error(`publish ${res.status}: ${await res.text()}`);
  return s;
}

/* ── admin: images ─────────────────────────────────────────── */
async function loadBitmap(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file);
    } catch {
      /* fall back below (e.g. HEIC on some browsers) */
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unsupported image"));
    };
    img.src = url;
  });
}

/** Resize on the device before upload (fast menus, small storage). WebP when supported, else JPEG. */
export async function compressImage(file: Blob, maxSide: number, quality: number): Promise<Blob> {
  const bmp = await loadBitmap(file);
  const w0 = "naturalWidth" in bmp ? bmp.naturalWidth : bmp.width;
  const h0 = "naturalHeight" in bmp ? bmp.naturalHeight : bmp.height;
  const scale = Math.min(1, maxSide / Math.max(w0, h0));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w0 * scale));
  canvas.height = Math.max(1, Math.round(h0 * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const toBlob = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
  let blob = await toBlob("image/webp");
  if (!blob || blob.type !== "image/webp") blob = await toBlob("image/jpeg");
  if (!blob) throw new Error("compression failed");
  return blob;
}

const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

export async function uploadImage(file: File, session: AdminSession): Promise<{ url: string; session: AdminSession }> {
  if (session.mode === "local") {
    // local mode: small inline image saved with the menu on this device
    return { url: await blobToDataUrl(await compressImage(file, 720, 0.74)), session };
  }
  const s = await ensureFresh(session);
  const blob = await compressImage(file, 1400, 0.82);
  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  const path = `products/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const res = await fetch(`${base()}/storage/v1/object/${BACKEND.bucket}/${path}`, {
    method: "POST",
    headers: headers(s.accessToken, { "Content-Type": blob.type, "x-upsert": "true", "cache-control": "max-age=31536000" }),
    body: blob,
  });
  if (res.status === 401 || res.status === 403) throw new AuthError("upload not allowed");
  if (!res.ok) throw new Error(`upload ${res.status}`);
  return { url: `${base()}/storage/v1/object/public/${BACKEND.bucket}/${path}`, session: s };
}
