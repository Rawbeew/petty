/* Petty — Nigeria: all 36 states + FCT. State layer of the Rights Engine.
 *
 * WHAT IS TRUE EVERYWHERE: the federal ladder verified in 2026-11-29 (NERC, NCC, CBN, FCCPC,
 * NAFDAC, SON, NESREA, NDPC) applies in every state and FCT. Those are federal agencies —
 * a state cannot opt out of the Nigerian Electricity Regulatory Commission. What DOES vary
 * by state: tenancy/recovery-of-premises law, waste & sanitation authorities, state courts
 * of first instance, state consumer commissions, state electricity markets (post-ESPRA
 * devolution) and state environmental overlays.
 *
 * DISCIPLINE: no state statute is quoted here unless it was read this session from a primary
 * source. Every state-specific entry below is status 'unverified' with explicit open
 * questions. An unverified entry is a to-do, never a right in a letter. Do not print notice
 * periods, fee schedules or authority names from here.
 */
import type { RightsEntry } from './rights';

export type NgZone = 'North Central' | 'North East' | 'North West' | 'South East' | 'South South' | 'South West';

export interface NgState {
  name: string;
  capital: string;
  zone: NgZone;
  /** true → user's IBEDC-franchise / Lagos-grid position: federal DisCo duties apply on top of state law */
  powerNote: string;
}

export const NG_STATES: NgState[] = [
  { name: 'Abia', capital: 'Umuahia', zone: 'South East', powerNote: 'Aba Power (indigenous, not DisCo-franchised) — NERC licensing applies; verify current franchise holder' },
  { name: 'Adamawa', capital: 'Yola', zone: 'North East', powerNote: 'YEDC franchise' },
  { name: 'Akwa Ibom', capital: 'Uyo', zone: 'South South', powerNote: 'Port Harcourt Electricity Plc (PHED) franchise' },
  { name: 'Anambra', capital: 'Awka', zone: 'South East', powerNote: 'Enugu Electricity Distribution Company (EEDC) franchise' },
  { name: 'Bauchi', capital: 'Bauchi', zone: 'North East', powerNote: 'JED Plc (Jos Electricity Distribution) franchise' },
  { name: 'Bayelsa', capital: 'Yenagoa', zone: 'South South', powerNote: 'Port Harcourt Electricity Plc franchise' },
  { name: 'Benue', capital: 'Makurdi', zone: 'North Central', powerNote: 'Coverage assignment has shifted across NERC map revisions — verify at your feeder' },
  { name: 'Borno', capital: 'Maiduguri', zone: 'North East', powerNote: 'YEDC franchise (Yola)' },
  { name: 'Cross River', capital: 'Calabar', zone: 'South South', powerNote: 'Port Harcourt Electricity Plc franchise' },
  { name: 'Delta', capital: 'Asaba', zone: 'South South', powerNote: 'Port Harcourt Electricity Plc franchise' },
  { name: 'Ebonyi', capital: 'Abakaliki', zone: 'South East', powerNote: 'Enugu Electricity Distribution Company (EEDC) franchise' },
  { name: 'Edo', capital: 'Benin City', zone: 'South South', powerNote: 'Port Harcourt Electricity Plc franchise (never: "Benin Electricity" — verify)' },
  { name: 'Ekiti', capital: 'Ado-Ekiti', zone: 'South West', powerNote: 'IBEDC franchise (Ibadan)' },
  { name: 'Enugu', capital: 'Enugu', zone: 'South East', powerNote: 'Enugu Electricity Distribution Company (EEDC) franchise' },
  { name: 'FCT — Abuja', capital: 'Abuja', zone: 'North Central', powerNote: 'Abuja Electricity Distribution Company (AEDC) franchise' },
  { name: 'Gombe', capital: 'Gombe', zone: 'North East', powerNote: 'JED Plc franchise (Jos)' },
  { name: 'Imo', capital: 'Owerri', zone: 'South East', powerNote: 'Enugu Electricity Distribution Company (EEDC) franchise' },
  { name: 'Jigawa', capital: 'Dutse', zone: 'North West', powerNote: 'Kano Electricity Distribution Company (KEDCO) franchise' },
  { name: 'Kaduna', capital: 'Kaduna', zone: 'North West', powerNote: 'Kaduna Electricity Distribution Company (KEDCO) — North region operator; verify load shedding schedule' },
  { name: 'Kano', capital: 'Kano', zone: 'North West', powerNote: 'Kano Electricity Distribution Company (KEDCO) franchise' },
  { name: 'Katsina', capital: 'Katsina', zone: 'North West', powerNote: 'Kano Electricity Distribution Company (KEDCO) franchise' },
  { name: 'Kebbi', capital: 'Birnin Kebbi', zone: 'North West', powerNote: 'Kano Electricity Distribution Company (KEDCO) franchise' },
  { name: 'Kogi', capital: 'Lokoja', zone: 'North Central', powerNote: 'AEDC franchise (Abuja)' },
  { name: 'Kwara', capital: 'Ilorin', zone: 'North Central', powerNote: 'IBEDC franchise (Ibadan)' },
  { name: 'Lagos', capital: 'Ikeja', zone: 'South West', powerNote: 'Ikeja Electric (IKEDC) for Lagos West/Island areas? — EKEDC vs IKEDC split BOTH operate inside Lagos State; state-level electricity market now layered post-ESPRA devolution — VERIFY your feeder' },
  { name: 'Nasarawa', capital: 'Lafia', zone: 'North Central', powerNote: 'AEDC franchise (Abuja)' },
  { name: 'Niger', capital: 'Minna', zone: 'North Central', powerNote: 'AEDC franchise (Abuja)' },
  { name: 'Ogun', capital: 'Abeokuta', zone: 'South West', powerNote: 'IBEDC franchise (Ibadan) — Egbin? no; verify feeder' },
  { name: 'Ondo', capital: 'Akure', zone: 'South West', powerNote: 'IBEDC franchise (Ibadan)' },
  { name: 'Osun', capital: 'Osogbo', zone: 'South West', powerNote: 'IBEDC franchise (Ibadan)' },
  { name: 'Oyo', capital: 'Ibadan', zone: 'South West', powerNote: 'IBEDC franchise (Ibadan) — SEE ng.ts ng.energy.ibedc-ibadan-ccu + ng.housing-tenancy.oyo-ibadan-eviction' },
  { name: 'Plateau', capital: 'Jos', zone: 'North Central', powerNote: 'JED Plc (Jos Electricity Distribution) franchise' },
  { name: 'Rivers', capital: 'Port Harcourt', zone: 'South South', powerNote: 'Port Harcourt Electricity Plc franchise' },
  { name: 'Sokoto', capital: 'Sokoto', zone: 'North West', powerNote: 'Kano Electricity Distribution Company (KEDCO) franchise' },
  { name: 'Taraba', capital: 'Jalingo', zone: 'North East', powerNote: 'YEDC franchise (Yola)' },
  { name: 'Yobe', capital: 'Damaturu', zone: 'North East', powerNote: 'YEDC franchise (Yola)' },
  { name: 'Zamfara', capital: 'Gusau', zone: 'North West', powerNote: 'Kano Electricity Distribution Company (KEDCO) franchise' },
];

export const NG_STATE_COUNT = NG_STATES.length; // must be 37 (36 states + FCT)

const STATE_OPEN_QUESTIONS = [
  'What is the governing tenancy / recovery-of-premises instrument in this state — a dedicated tenancy law, the Recovery of Premises Act as applied in the High Court Rules, or a bespoke state act? What section numbers?',
  'What written notice period for eviction applies to annual/quarterly/monthly tenancies — read from the statute, not from blogs?',
  'Which court has first-instance jurisdiction over recovery of premises and small money claims here (Magistrate vs High Court), and what are the filing fees and cure windows?',
  'What is the state/local waste & sanitation enforcement authority actually called here, where is its complaint desk, and does it accept written complaints with acknowledgements?',
  'Is there a state electricity regulatory commission operational post-ESPRA devolution (2024+), and does it accept consumer complaints? (Enugu-style state markets exist; verify locally.)',
  'Is there a state consumer-protection agency (cf. LASCOPA in Lagos) and does it accept individual complaints?',
  'Small claims procedure: does the High Court here operate the 2023-style Small Claims Practice Direction (N25m cap class), and what forms/fees apply?',
];

function stateId(name: string): string {
  return name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/(^-|-$)/g, '');
}

/** Builds the state-level entry set for one state — all deliberately UNVERIFIED. */
function buildStateEntries(state: NgState): RightsEntry[] {
  const sid = stateId(state.name);
  const j = `${state.name} State, Nigeria`;
  const FC = 'federal ladder applies — NERC/NCC/CBN/FCCPC/NAFDAC/SON/NDPC/NESREA are national; state adds a layer, never a substitute';
  return [
    {
      id: `ng.${sid}.housing-eviction`,
      market: 'NG', level: 'state', domain: 'housing_tenancy',
      jurisdiction: `${j} (state law governs; federal ladder: ${FC})`,
      title: 'Illegal eviction / deposit dispute (state law)',
      right: 'UNVERIFIED — the governing notice periods and first-instance forum for this state could not be read from a primary source this session. Do not print them in a letter until verified.',
      legalBasis: [],
      regulator: `${state.name} State court system (first instance for recovery of premises) + ${state.name} State Ministry of Justice (dispute mediation — desk name unverified)`,
      regulatorUrlStatus: 'unverified',
      channel: [
        'Step 1 — Written demand for the deposit / quit notice served PROPERLY (no self-help): demand letter to landlord/caretaker, keep proof + tenancy agreement + all receipts.',
        'Step 2 — Confirm THIS state’s first-instance forum (Magistrate/High Court) and file — or, where the landlord has filed for recovery, appear and defend.',
        `Step 3 — State justice-ministry mediation desk if one exists in ${state.name} (verify locally before directing users).`,
      ],
      evidence: [
        'Tenancy agreement (original / stamped copy)',
        'Payment receipts: rent, deposit, tenement rate, utility charges',
        'The quit notice (or absence of one), with delivery evidence',
        'Photos/videos of lockout, removed doors, cut utilities — dated',
        'Written communications with landlord/agent',
      ],
      remedies: [
        'Damages for unlawful eviction / recovery of deposit',
        'Injunction against self-help eviction (urgent court application)',
      ],
      escalation: [
        { name: 'Demand letter', how: 'Written, keep proof' },
        { name: `${state.name} State court of first instance`, how: 'Forum + fees UNVERIFIED for this state — verify at the High Court registry' },
      ],
      status: 'unverified',
      verifiedAt: null,
      note: `Open questions for ${state.name}:\n- ${STATE_OPEN_QUESTIONS.join('\n- ')}`,
    },
    {
      id: `ng.${sid}.public-services-lga-waste`,
      market: 'NG', level: 'local', domain: 'public_services',
      jurisdiction: `${j} — ${state.capital} and the ${state.name} LGAs (federal: ${FC})`,
      title: 'Waste, sanitation, market and local-permit disputes (LGA level)',
      right: 'UNVERIFIED — LGA complaint desks and state waste authorities are not verified for this state. Get names, addresses and opening hours locally before directing anyone.',
      legalBasis: [],
      regulator: `${state.name} LGAs (management of markets, sanitation, local permits) + ${state.name} State environment ministry/authority (name unverified)`,
      regulatorUrlStatus: 'unverified',
      channel: [
        'Step 1 — Your LGA secretariat: market/environmental desk; ask for the complaint book; keep the acknowledgement.',
        'Step 2 — State environment authority or your state representative’s constituency desk (names/addresses unverified).',
        'Step 3 — Federal fallback: FCCPC complaint (ng.consumer-contracts.fccpc-general) — federal agencies accept local complaints nationwide.',
      ],
      evidence: [
        'Permit/ticket numbers; receipts; photographs; names and dates',
        'Copies of prior complaints and the LGA’s response (or silence)',
      ],
      remedies: [
        'Enforcement action within the LGA (closures, compliance notices, fines)',
        'State-level remediation orders',
      ],
      escalation: [
        { name: 'Your LGA secretariat', how: 'Walk-in complaint book — get acknowledgement' },
        { name: 'State-level desk', how: 'Names unverified — confirm at the state HQ' },
        { name: 'FCCPC (federal)', how: 'complaints.fccpc.gov.ng (200 on 2026-11-29)', url: 'https://complaints.fccpc.gov.ng/' },
      ],
      status: 'unverified',
      verifiedAt: null,
      note: 'Power position for this state: ' + state.powerNote,
    },
    {
      id: `ng.${sid}.small-claims`,
      market: 'NG', level: 'state', domain: 'consumer_contracts',
      jurisdiction: `${j} — Small Claims track at the High Court (practice direction scope UNVERIFIED here)`,
      title: 'Money claim under the small-claims threshold (fast track)',
      right: 'UNVERIFIED — this state’s Small Claims practice direction (scope cap, fees, forms, hearing window) has not been read from a primary source this session.',
      legalBasis: [],
      regulator: `${state.name} State High Court — Small Claims division / fast-track list`,
      regulatorUrlStatus: 'unverified',
      channel: [
        'Step 1 — Demand letter to the debtor/seller (see ng.consumer-contracts.fccpc-general); quantify the claim precisely.',
        'Step 2 — File at the High Court small-claims list in this state; ask the registry for the current Small Claims Practice Direction and fee schedule — do not rely on this file.',
        'Step 3 — Serve properly; hearing date; enforce the judgment (garnishee/execution via the same court).',
      ],
      evidence: [
        'Contract/receipt; quantification worksheet; demand letter + proof of service',
        'Statements/account records; photos; correspondence',
      ],
      remedies: [
        'Judgment for the sum claimed + costs/interest at the court’s discretion',
        'Enforcement by execution/garnishee against the debtor',
      ],
      escalation: [
        { name: 'High Court registry', how: 'Confirm current Practice Direction there — UNVERIFIED here' },
      ],
      status: 'unverified',
      verifiedAt: null,
      note: 'FCCPC first is usually faster for substandard goods — use this track only when FCCPC/sector route fails.',
    },
  ];
}

export const NG_STATE_ENTRIES: RightsEntry[] = NG_STATES.flatMap(buildStateEntries);

/** Sanity: the registry must cover every state + FCT and each ships unverified, never guessed. */
export function assertNgStatesComplete(): void {
  if (NG_STATES.length !== 37) {
    throw new Error(`NG_STATES must contain 36 states + FCT = 37, got ${NG_STATES.length}`);
  }
  const verified = NG_STATE_ENTRIES.filter(e => e.verifiedAt !== null);
  if (verified.length !== 0) {
    throw new Error(`NG state layer must stay unverified until primary-verified; found: ${verified.map(e => e.id).join(', ')}`);
  }
}
