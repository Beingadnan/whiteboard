/**
 * One-off content patch (2026-09-30): label the Noida head office, add the
 * Kanpur office, and make the contact-page map heading per-office.
 *
 *   npx sanity exec sanity/seed/add-kanpur-office.ts --with-user-token
 *
 * Safe to re-run: the Kanpur office is only appended if not already present.
 */
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2025-02-19" });

const KANPUR = {
  _type: "office",
  _key: "kanpur",
  label: "Kanpur office",
  street: "Building No. 12/279, Ground Floor, Gandhi Nagar, Shukla Ganj",
  locality: "Kanpur",
  region: "Uttar Pradesh",
  country: "IN",
  mapQuery: "12/279 Gandhi Nagar, Shuklaganj, Uttar Pradesh",
};

async function main() {
  const has = await client.fetch<boolean>(`count(*[_id == "siteSettings"][0].otherOffices[_key == "kanpur"]) > 0`);
  const settings = client.patch("siteSettings").set({ "address.label": "Noida office" }).setIfMissing({ otherOffices: [] });
  await client
    .transaction()
    .patch(has ? settings : settings.append("otherOffices", [KANPUR]))
    .patch(
      client
        .patch("contactPage")
        .set({ "channels.officeTitle": "Our offices", "map.heading": "Visit our {office}" })
    )
    .commit({ visibility: "sync" });
  const now = await client.fetch(`*[_id == "siteSettings"][0]{address, otherOffices}`);
  console.log(JSON.stringify(now, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
