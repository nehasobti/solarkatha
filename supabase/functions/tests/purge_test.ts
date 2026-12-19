import { assertEquals, assertRejects } from "jsr:@std/assert@1";

import { type DueLead, type PurgeDeps, purgeLead } from "../_shared/purge.ts";

const lead: DueLead = {
  lead_id: "L1",
  company_id: "C1",
  photo_ids: ["P1"],
  proposal_ids: ["R1", "R2"],
};

function deps(log: string[], over: Partial<PurgeDeps> = {}): PurgeDeps {
  return {
    listFolder: (f) => Promise.resolve(f.endsWith("R1") ? ["v1.pdf", "v2.pdf"] : []),
    removePhotos: (p) => Promise.resolve(void log.push(`photos ${p.join(" ")}`)),
    removeDocuments: (p) => Promise.resolve(void log.push(`docs ${p.join(" ")}`)),
    purgeRecords: (id) => Promise.resolve((log.push(`records ${id}`), true)),
    ...over,
  };
}

Deno.test("purge removes photos, every PDF version, then the records", async () => {
  const log: string[] = [];
  assertEquals(await purgeLead(lead, deps(log)), true);
  assertEquals(log, [
    "photos company/C1/lead-photos/P1.jpg company/C1/lead-photos/P1.png",
    "docs company/C1/proposals/R1/v1.pdf company/C1/proposals/R1/v2.pdf",
    "records L1",
  ]);
});

Deno.test("purge keeps the records when a file can't be deleted", async () => {
  const log: string[] = [];
  await assertRejects(() =>
    purgeLead(lead, deps(log, { removeDocuments: () => Promise.reject(new Error("storage")) }))
  );
  assertEquals(log.some((l) => l.startsWith("records")), false);
});
