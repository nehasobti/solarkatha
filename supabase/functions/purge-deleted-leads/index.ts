// purge-deleted-leads: permanently deletes leads 30 days after they were
// deleted, with their files and records. Called daily by pg_cron with
// `x-cron-secret`. Deployed with --no-verify-jwt. Secret: CRON_SECRET.

import { createClient } from "npm:@supabase/supabase-js@2";

import { corsHeaders, json, requireEnv } from "../_shared/http.ts";
import { type DueLead, purgeLead } from "../_shared/purge.ts";
import { safeEqual } from "../_shared/push.ts";

const PER_RUN = 50;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (!safeEqual(Deno.env.get("CRON_SECRET") ?? "", req.headers.get("x-cron-secret") ?? "")) {
    return json({ error: "unauthorized" }, 401);
  }

  const admin = createClient(
    requireEnv("SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false } },
  );
  const remove = async (bucket: string, paths: string[]) => {
    const { error } = await admin.storage.from(bucket).remove(paths);
    if (error) throw error;
  };

  const { data, error } = await admin.rpc("leads_due_for_purge", { p_limit: PER_RUN });
  if (error) {
    console.error(error);
    return json({ error: "db_failed" }, 500);
  }

  let purged = 0;
  let failed = 0;
  for (const lead of (data ?? []) as DueLead[]) {
    try {
      const done = await purgeLead(lead, {
        listFolder: async (folder) => {
          const { data, error } = await admin.storage.from("documents").list(folder, { limit: 1000 });
          if (error) throw error;
          return (data ?? []).map((f) => f.name);
        },
        removePhotos: (paths) => remove("site-photos", paths),
        removeDocuments: (paths) => remove("documents", paths),
        purgeRecords: async (id) => {
          const { data, error } = await admin.rpc("purge_lead", { p_lead_id: id });
          if (error) throw error;
          return data !== null;
        },
      });
      if (done) purged++;
    } catch (e) {
      // Tried again tomorrow.
      failed++;
      console.error("purge", lead.lead_id, e);
    }
  }
  return json({ ok: failed === 0, purged, failed });
});
