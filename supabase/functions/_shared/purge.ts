// Which Storage files belong to a deleted lead (no network).

export interface DueLead {
  lead_id: string;
  company_id: string;
  photo_ids: string[];
  proposal_ids: string[];
}

/** Photos are stored as .jpg, roof layouts as .png; a missing file is ignored. */
export function photoPaths(lead: DueLead): string[] {
  return lead.photo_ids.flatMap((id) => [
    `company/${lead.company_id}/lead-photos/${id}.jpg`,
    `company/${lead.company_id}/lead-photos/${id}.png`,
  ]);
}

/** Folder holding every PDF version of a proposal. */
export function proposalFolders(lead: DueLead): string[] {
  return lead.proposal_ids.map((id) => `company/${lead.company_id}/proposals/${id}`);
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

export interface PurgeDeps {
  listFolder(folder: string): Promise<string[]>;
  removePhotos(paths: string[]): Promise<void>;
  removeDocuments(paths: string[]): Promise<void>;
  /** Deletes the records; false when the lead is no longer due. */
  purgeRecords(leadId: string): Promise<boolean>;
}

/**
 * Files first, then records. If a file can't be deleted this throws before
 * the records go, so the next run still knows which files to delete.
 */
export async function purgeLead(lead: DueLead, deps: PurgeDeps): Promise<boolean> {
  for (const paths of chunk(photoPaths(lead), 100)) await deps.removePhotos(paths);
  for (const folder of proposalFolders(lead)) {
    const names = await deps.listFolder(folder);
    if (names.length) await deps.removeDocuments(names.map((n) => `${folder}/${n}`));
  }
  return await deps.purgeRecords(lead.lead_id);
}
