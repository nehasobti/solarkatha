// demo-request: saves a "Book a demo" form from the public website. A
// database trigger then notifies the platform admins.
//
// POST { name, company, phone, city, team_size?, message?, consent: true, lang }
// → { ok: true } | { error: "invalid", field }
//
// Rate-limited per hashed IP and per day. Deployed with --no-verify-jwt.

import { createClient } from "npm:@supabase/supabase-js@2";

import { parseDemoRequest } from "../_shared/demo.ts";
import { handler, json, readJson, requireEnv } from "../_shared/http.ts";
import { clientHash } from "../_shared/track.ts";

const PER_IP_PER_HOUR = 5;
const PER_DAY_TOTAL = 200;

Deno.serve(handler(async (req) => {
  const body = await readJson(req);
  // Hidden field that only bots fill in; pretend it worked.
  if (body.website) return json({ ok: true });
  const parsed = parseDemoRequest(body);
  if ("invalid" in parsed) return json({ error: "invalid", field: parsed.invalid }, 400);

  const admin = createClient(
    requireEnv("SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false } },
  );
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const hash = await clientHash(ip, requireEnv("SUPABASE_URL"));
  const since = (ms: number) => new Date(Date.now() - ms).toISOString();
  const [{ count: mine }, { count: all }] = await Promise.all([
    admin.from("demo_requests").select("id", { count: "exact", head: true })
      .eq("client_hash", hash).gte("created_at", since(3_600_000)),
    admin.from("demo_requests").select("id", { count: "exact", head: true })
      .gte("created_at", since(86_400_000)),
  ]);
  if ((mine ?? 0) >= PER_IP_PER_HOUR || (all ?? 0) >= PER_DAY_TOTAL) {
    return json({ error: "rate_limited" }, 429);
  }

  const { error } = await admin.from("demo_requests").insert({
    ...parsed.ok,
    consent_at: new Date().toISOString(),
    client_hash: hash,
  });
  if (error) {
    console.error(error);
    return json({ error: "db_failed" }, 500);
  }
  return json({ ok: true });
}));
