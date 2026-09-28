/**
 * Fees from "JUL-26 UPDATED FEE STRCUTURE (H RAJ).xlsx" — the GENERAL (non-loan)
 * fee table. This file is only used to seed Sanity; after import, fees are
 * edited in the Studio (Fees by university).
 *
 * Amounts in whole rupees. `annual` is the sheet's yearly instalment; where the
 * sheet has no yearly figure (MUJ) it is left out rather than derived.
 */

export interface SeedFeeRow {
  name: string;
  level?: "ug" | "pg" | "integrated" | "other";
  total: number;
  oneTime?: number;
  semester?: number;
  annual?: number;
}

export interface SeedFees {
  feeLabel?: string;
  total: number;
  semester?: number;
  semesters: number;
  annual?: number;
  oneTime?: number;
  registration?: number;
  examPerSemester?: number;
  variants?: SeedFeeRow[];
}

const AMITY = { registration: 0 };
const MUJ = { registration: 500 };
const SMU = { registration: 500 };
const UU = { registration: 0, examPerSemester: 2500 };

const row = (name: string, total: number, oneTime?: number, semester?: number, annual?: number, level?: SeedFeeRow["level"]): SeedFeeRow => ({
  name, total, oneTime, semester, annual, level,
});

/** Keyed by course slug. */
export const FEES: Record<string, SeedFees> = {
  // ── Amity (retail price / one-time / semester / yearly) ──
  "mba-amity-university": {
    ...AMITY, feeLabel: "Online MBA", total: 225000, oneTime: 207000, semester: 56300, semesters: 4, annual: 106880,
    variants: [
      row("Online MBA (Dual Specialization)", 329000, 302680, 82300, 156280),
      row("Online MBA (International Finance – ACCA)", 329000, 302680, 82300, 156280),
      row("Online MBA (Hospital & Healthcare Management)", 329000, 302680, 82300, 156280),
    ],
  },
  "online-mca-amity-university": {
    ...AMITY, feeLabel: "Online MCA", total: 199000, oneTime: 183080, semester: 49800, semesters: 4, annual: 94530,
    variants: [row("Online MCA (Cyber Security / Software Engg / ML & AI / FinTech / AR-VR)", 275000, 253000, 68800, 130630)],
  },
  "online-bba-amity-university": {
    ...AMITY, feeLabel: "BBA (Bachelor of Business Admin)", total: 199000, oneTime: 175120, semester: 33200, semesters: 6, annual: 63020,
    variants: [
      row("BBA (HCLTech Data Analytics)", 250000, 220000, 41700, 79170),
      row("BBA (KPMG Business Analytics)", 230000, 202400, 38400, 72840),
    ],
  },
  "online-bca-amity-university": {
    ...AMITY, feeLabel: "BCA (Computer Applications)", total: 175000, oneTime: 154000, semester: 29200, semesters: 6, annual: 55420,
    variants: [
      row("BCA (HCLTech / TCS iON specialisations)", 250000, 220000, 41700, 79170),
      row("BCA (KPMG Applied Data Engineering)", 230000, 202400, 38400, 72840),
      row("BCA (FinTech & AI)", 275000, 242000, 45900, 87090),
    ],
  },
  "online-bcom-amity-university": {
    ...AMITY, feeLabel: "B.Com (Bachelor of Commerce)", total: 115000, oneTime: 101200, semester: 19200, semesters: 6, annual: 36420,
    variants: [
      row("B.Com (Honours)", 175000, 154000, 29200, 55420),
      row("B.Com (ACCA – International Finance & Accounting)", 275000, 242000, 45900, 87090),
    ],
  },
  "online-mcom-amity-university": {
    ...AMITY, feeLabel: "Online M.Com (Financial Management)", total: 150000, oneTime: 138000, semester: 37500, semesters: 4, annual: 71250,
  },
  "online-ba-amity-university": {
    ...AMITY, feeLabel: "BA (Bachelor of Arts)", total: 115000, oneTime: 101200, semester: 19200, semesters: 6, annual: 36420,
  },
  "online-ma-amity-university": {
    ...AMITY, feeLabel: "Online MA (Public Policy & Governance)", total: 150000, oneTime: 138000, semester: 37500, semesters: 4, annual: 71250,
    variants: [row("Online MA (Journalism & Mass Communication)", 190000, 174800, 47500, 90250)],
  },

  // ── Manipal University Jaipur (course fee / semester fee) ──
  "online-mba-manipal-university-jaipur": { ...MUJ, total: 180000, semester: 45000, semesters: 4 },
  "online-bca-manipal-university-jaipur": { ...MUJ, total: 139500, semester: 23250, semesters: 6 },
  "online-bba-manipal-university-jaipur": { ...MUJ, total: 139500, semester: 23250, semesters: 6 },
  "online-bcom-manipal-university-jaipur": { ...MUJ, total: 99000, semester: 16500, semesters: 6 },
  "online-mca-manipal-university-jaipur": { ...MUJ, total: 158000, semester: 39500, semesters: 4 },
  "online-mcom-manipal-university-jaipur": { ...MUJ, total: 108000, semester: 27000, semesters: 4 },
  "online-ma-manipal-university-jaipur": { ...MUJ, feeLabel: "MA (J&MC)", total: 140000, semester: 35000, semesters: 4 },

  // ── Sikkim Manipal University (semester / annual / total) ──
  "online-mba-sikkim-manipal-university": { ...SMU, total: 120000, semester: 30000, semesters: 4, annual: 60000 },
  "online-mca-sikkim-manipal-university": { ...SMU, total: 110000, semester: 27500, semesters: 4, annual: 55000 },
  "online-ba-sikkim-manipal-university": { ...SMU, total: 75000, semester: 12500, semesters: 6, annual: 25000 },
  "online-bcom-sikkim-manipal-university": { ...SMU, total: 75000, semester: 12500, semesters: 6, annual: 25000 },
  "online-ma-sikkim-manipal-university": {
    ...SMU, feeLabel: "MA (English / Sociology / Political Science)", total: 75000, semester: 18750, semesters: 4, annual: 37500,
  },

  // ── Uttaranchal University (total / semester / annual / one-time) ──
  "online-ba-uttaranchal-university": { ...UU, total: 72000, semester: 10200, semesters: 6, annual: 18400, oneTime: 55200 },
  "online-bba-uttaranchal-university": { ...UU, total: 120000, semester: 17000, semesters: 6, annual: 32000, oneTime: 96000 },
  "online-bca-uttaranchal-university": { ...UU, total: 120000, semester: 17000, semesters: 6, annual: 32000, oneTime: 96000 },
  "online-mba-uttaranchal-university": { ...UU, total: 140000, semester: 24500, semesters: 4, annual: 47000, oneTime: 94000 },
  "online-mca-uttaranchal-university": { ...UU, total: 120000, semester: 24000, semesters: 4, annual: 46000, oneTime: 92000 },
};

/** Fee-table rows for programmes without their own course page. Keyed by university slug. */
export const EXTRA_ROWS: Record<string, SeedFeeRow[]> = {
  "amity-university": [
    row("BA (Hindi Medium)", 90000, 90000, undefined, 30000, "ug"),
    row("BA (Journalism & Mass Communication)", 190000, 167200, 31700, 60170, "ug"),
    row("B.Com (Hindi Medium)", 90000, 90000, undefined, 30000, "ug"),
    row("Online M.Sc (Data Science)", 275000, 253000, 68800, 130630, "pg"),
    row("BBA + MBA", 402800, 370570, 67200, 127560, "integrated"),
    row("B.Com + MBA", 323000, 297160, 53900, 102290, "integrated"),
    row("BCA + MCA", 355300, 326870, 59300, 112510, "integrated"),
  ],
  "sikkim-manipal-university": [row("Online M.Com", 75000, undefined, 18750, 37500, "pg")],
};

export const FEE_NOTES: Record<string, string> = {
  "amity-university": "General fee, July 2026 session. No registration or exam fee.",
  "manipal-university-jaipur": "Registration fee: ₹500. No separate exam fee.",
  "sikkim-manipal-university": "Registration fee: ₹500. No separate exam fee.",
  "uttaranchal-university": "No registration fee. Exam fee: ₹2,500 per semester.",
};
