/**
 * One-time import of sanity/seed/dataset.json into the Sanity project.
 *
 *   npx sanity exec sanity/seed/import.ts --with-user-token
 *
 * Uploads every image (local /public files and remote URLs) as a real Sanity
 * asset, rewrites the references, then createOrReplace's all documents. Safe to
 * re-run: document ids are fixed and images are de-duplicated by Sanity.
 *
 * WARNING: re-running overwrites edits made in the Studio to these documents.
 * Pass --only-missing to create documents that don't exist yet and leave
 * existing ones untouched.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

import { getCliClient } from "sanity/cli";

type Doc = Record<string, unknown> & { _id: string; _type: string };

const client = getCliClient({ apiVersion: "2025-02-19" });
const onlyMissing = process.argv.includes("--only-missing");

async function fileFor(src: string): Promise<{ data: Buffer; filename: string }> {
  if (/^https?:\/\//.test(src)) {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`Download failed (${res.status}): ${src}`);
    const name = new URL(src).pathname.split("/").pop() || "image";
    return { data: Buffer.from(await res.arrayBuffer()), filename: /\.\w+$/.test(name) ? name : `${name}.jpg` };
  }
  return { data: await readFile(path.join(process.cwd(), "public", src)), filename: path.basename(src) };
}

function swapRefs(value: unknown, map: Map<string, string>): unknown {
  if (Array.isArray(value)) return value.map((v) => swapRefs(v, map));
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (typeof obj._ref === "string" && map.has(obj._ref)) return { ...obj, _ref: map.get(obj._ref) };
    return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, swapRefs(v, map)]));
  }
  return value;
}

async function main() {
  const { projectId, dataset } = client.config();
  console.log(`Importing into ${projectId}/${dataset}${onlyMissing ? " (only missing documents)" : ""}`);

  const all = JSON.parse(await readFile(path.join(process.cwd(), "sanity/seed/dataset.json"), "utf8")) as Doc[];
  const seedAssets = all.filter((d) => d._type === "sanity.imageAsset");
  const docs = all.filter((d) => d._type !== "sanity.imageAsset");

  const assetMap = new Map<string, string>();
  for (const a of seedAssets) {
    const src = String(a.originalPath);
    const { data, filename } = await fileFor(src);
    const uploaded = await client.assets.upload("image", data, { filename });
    assetMap.set(a._id, uploaded._id);
    console.log(`  image  ${src} -> ${uploaded._id}`);
  }

  let skip = new Set<string>();
  if (onlyMissing) {
    const existing = await client.fetch<string[]>(`*[_id in $ids]._id`, { ids: docs.map((d) => d._id) });
    skip = new Set(existing);
  }

  const toWrite = docs.filter((d) => !skip.has(d._id)).map((d) => swapRefs(d, assetMap) as Doc);
  // One atomic transaction: programmes reference universities and degrees, and
  // Sanity rejects a reference to a document that doesn't exist yet — splitting
  // into batches could separate the two. ~70 documents is well within limits.
  const tx = client.transaction();
  for (const d of toWrite) tx.createOrReplace(d);
  await tx.commit({ visibility: "sync" });

  const byType = toWrite.reduce<Record<string, number>>((acc, d) => ({ ...acc, [d._type]: (acc[d._type] ?? 0) + 1 }), {});
  console.log(`Wrote ${toWrite.length} documents`, byType, skip.size ? `(skipped ${skip.size} existing)` : "");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
