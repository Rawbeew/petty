/* Petty — the worldwide resolver. (market, subdivision, issue) → ordered ladder.
 * Deterministic: no LLM, no network. Every step carries its own verification status —
 * unverified routes are LABELLED and still shown, because they usually still work
 * (a walk-in LGA desk exists even if Petty has not verified it yet).
 * Order: the business → sub-national (if any) → federal → court. */
import type { GovernmentLevel } from '../data/rights';
import { REGULATORS, type RegulatorEntry } from '../data/regulators';
import { NG_RIGHTS } from '../data/ng';
import { NG_STATES, NG_STATE_ENTRIES } from '../data/ngStates';
import { ISSUES, issueById, type Issue } from '../data/issues';
import { WORLD_COUNTRIES } from '../data/world';
import { US_STATES } from '../data/states';
import { PORTAL_GUIDES } from '../data/portalGuides';

export type RouteLevel = 'company' | GovernmentLevel | 'court';
export type RouteStrategy = 'letter' | 'portal-guide' | 'researching';
export type RouteStatus = 'documented' | 'portal-only' | 'partial' | 'unverified';

export interface RouteStep {
  order: number;
  level: RouteLevel;
  name: string;
  how: string;
  url?: string | undefined;
  status: RouteStatus;
  strategy: RouteStrategy;
  /** key into PORTAL_GUIDES, or absent when no guide exists yet */
  guideId?: string | undefined;
  note?: string | undefined;
}

export interface RightsPlan {
  market: string;
  marketName: string;
  division: string | null;
  issue: Issue;
  ladder: RouteStep[];
  generatedAt: string;
}

export interface Subdivision { code: string; name: string }

const AU_DIVISIONS: Subdivision[] = [
  { code: 'NSW', name: 'New South Wales' }, { code: 'VIC', name: 'Victoria' }, { code: 'QLD', name: 'Queensland' },
  { code: 'WA', name: 'Western Australia' }, { code: 'SA', name: 'South Australia' }, { code: 'TAS', name: 'Tasmania' },
  { code: 'ACT', name: 'Australian Capital Territory' }, { code: 'NT', name: 'Northern Territory' },
];
const CA_DIVISIONS: Subdivision[] = [
  { code: 'ON', name: 'Ontario' }, { code: 'QC', name: 'Québec' }, { code: 'BC', name: 'British Columbia' },
  { code: 'AB', name: 'Alberta' }, { code: 'MB', name: 'Manitoba' }, { code: 'SK', name: 'Saskatchewan' },
  { code: 'NS', name: 'Nova Scotia' }, { code: 'NB', name: 'New Brunswick' }, { code: 'NL', name: 'Newfoundland and Labrador' },
  { code: 'PE', name: 'Prince Edward Island' }, { code: 'NT', name: 'Northwest Territories' }, { code: 'NU', name: 'Nunavut' }, { code: 'YT', name: 'Yukon' },
];

export const SUBDIVISIONS: Record<string, Subdivision[]> = {
  NG: NG_STATES.map(s => ({ code: s.name, name: `${s.name}${s.name === 'FCT — Abuja' ? ' (FCT)' : ''}` })),
  US: US_STATES.map(s => ({ code: s.code, name: s.name })),
  AU: AU_DIVISIONS,
  CA: CA_DIVISIONS,
};

export const WORLD_FLAT: { code: string; name: string; continent: string; status: string }[] = [
  ...WORLD_COUNTRIES.map(c => ({ code: c.iso2, name: c.name, continent: c.continent, status: c.packStatus })),
].sort((a, b) => a.continent.localeCompare(b.continent) || a.name.localeCompare(b.name));

export function searchIssues(query: string): Issue[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return ISSUES_LIKE.filter(i =>
    i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q) || i.keywords.some(k => k.includes(q)),
  );
}
const ISSUES_LIKE = ISSUES;

const courtStep = (market: string, order: number): RouteStep => {
  const name =
    market === 'NG' ? 'Court — small claims / magistrate / High Court (recovery & money claims)'
    : market === 'US' ? 'Small claims court (your county/district) — or civil court above the cap'
    : market === 'GB' ? 'Money Claim Online (England & Wales) · Sheriff Court (Scotland)'
    : market === 'AU' ? 'State/territory tribunal — NCAT / VCAT / QCAT / SACAT / WA SAT'
    : market === 'CA' ? 'Small Claims Court (province) or CRT (BC) / civil court'
    : 'Small claims / magistrate or civil court';
  return {
    order, level: 'court', name,
    how: 'File after the regulator ladder fails or the debtor ignores your demand letter — the court is not an escalation of last resort you can “skip ahead” to cheaply. Verify filing fees, forms and caps at the registry before filing.',
    status: 'unverified', strategy: 'letter',
    note: 'Petty deliberately prints NO fee schedules or monetary caps for courts — they change and vary by registry. Ask the registry for the current practice direction; the form names are stable.',
  };
};

const companyStep = (order: number): RouteStep => ({
  order, level: 'company', name: 'The business you paid',
  how: 'Written complaint first — always. Name the contract, the date, what was promised, what happened, what you want, and 14 days to respond. Keep their reply (or silence — dated). This letter is Exhibit A everywhere else.',
  status: 'documented', strategy: 'letter',
});

const NG_GUIDE_BY_ENTRY: [RegExp, string][] = [
  [/^ng\.energy/, 'ng-nerc'], [/^ng\.telecom/, 'ng-ncc'], [/^ng\.banking/, 'ng-cbn-cpd'],
  [/^ng\.food-product/, 'ng-nafdac'], [/^ng\.standards/, 'ng-son'], [/^ng\.transport/, 'ng-ncaa'],
  [/^ng\.data-privacy/, 'ng-ndpc'], [/^ng\.environment/, 'ng-nesrea'], [/^ng\.consumer-contracts\.fccpc/, 'ng-fccpc'],
  [/^ng\.local/, 'ng-fccpc'], [/^ng\.employment/, 'ng-nicn'],
];
const ngGuideFor = (id: string): string | undefined => NG_GUIDE_BY_ENTRY.find(([re]) => re.test(id))?.[1];

const ngSteps = (issue: Issue, division: string | null, startOrder: number): RouteStep[] => {
  const steps: RouteStep[] = [];
  const c = { n: startOrder };
  const entries = NG_RIGHTS.filter(e => e.domain === issue.domain);
  // Documented federal ladder entries for this domain first
  for (const e of entries) {
    steps.push({
      order: c.n++, level: e.level, name: e.regulator, how: e.channel.join(' '),
      url: e.regulatorUrl, status: e.status, strategy: 'portal-guide',
      guideId: ngGuideFor(e.id) ?? 'global-generic', note: e.note,
    });
  }
  // Nigeria state layer: Oyo tenancy lane gets its own verified-looking but unverified entry
  if (issue.domain === 'housing_tenancy' && division?.startsWith('Oyo')) {
    const oyo = NG_RIGHTS.find(e => e.id === 'ng.housing-tenancy.oyo-ibadan-eviction');
    if (oyo) {
      steps.push({
        order: c.n++, level: 'state', name: oyo.regulator, how: oyo.channel.join(' '),
        url: oyo.regulatorUrl, status: oyo.status, strategy: 'letter', note: oyo.note,
      });
    }
  }
  // Lagos LASCOPA — corroborated 2026-10 channels for consumer/food matters
  if (division === 'Lagos' && (issue.domain === 'consumer_contracts' || issue.domain === 'food_product_safety')) {
    const lag = NG_STATES.find(s => s.name === 'Lagos');
    steps.push({
      order: c.n++, level: 'state', name: 'LASCOPA — Lagos State Consumer Protection Agency',
      how: lag ? `Call 080 0005 2726 (toll-free) or email lasgcopa@gmail.com with receipts, photos and labels. Offices at Lagos State (Lagos Island / secretariat locations — confirm at the agency).` : 'LASCOPA complaint line: 080 0005 2726',
      url: undefined, status: 'unverified', strategy: 'portal-guide', guideId: 'ng-lascopa',
      note: 'Channels corroborated by 5 independent press outlets, 2026-10-06/18 — not primary-verified by Petty. Walk-in desk exists; confirm location before you travel.',
    });
  }
  // Sub-national entries (tenancy / LGA-public services / small claims) for the selected state
  if (division && division !== 'Lagos') {
    const stateEntries = NG_STATE_ENTRIES.filter(e => e.jurisdiction.startsWith(division) && (
      (issue.domain === 'housing_tenancy' && e.id.endsWith('housing-eviction')) ||
      (issue.domain === 'public_services' && e.id.endsWith('public-services-lga-waste')) ||
      (issue.domain === 'tax_debt' && e.id.endsWith('small-claims')) ||
      (issue.domain === 'consumer_contracts' && e.id.endsWith('small-claims'))
    ));
    for (const e of stateEntries) {
      steps.push({
        order: c.n++, level: e.level, name: e.regulator, how: e.channel.join(' '),
        status: e.status, strategy: 'letter', note: e.note,
      });
    }
  }
  return steps;
};

const usSteps = (issue: Issue, division: string | null, startOrder: number): RouteStep[] => {
  const steps: RouteStep[] = [];
  const c = { n: startOrder };
  const ag = division ? US_STATES.find(s => s.code === division) : undefined;
  const byDomain = (regs: RegulatorEntry[]) => regs.filter(r => r.domains.includes(issue.domain));
  const pick = (ids: string[]) => byDomain(REGULATORS).filter(r => ids.includes(r.id));

  const sect = (ids: string[], fallbackGuide?: string): void => {
    for (const r of pick(ids)) {
      const guideId = PORTAL_GUIDES[r.id] ? r.id : fallbackGuide;
      steps.push({
        order: c.n++, level: r.level, name: r.name,
        how: r.note ?? 'See the guide — channel status: ' + r.urlStatus + (r.verifiedAt ? ` (verified ${r.verifiedAt})` : ''),
        url: r.url, status: r.verifiedAt ? 'documented' : 'unverified', strategy: guideId ? 'portal-guide' : 'researching',
        guideId, note: r.note,
      });
    }
  };

  switch (issue.domain) {
    case 'banking_financial': sect(['us-cfpb'], 'us-cfpb'); break;
    case 'telecommunications': sect(['us-fcc'], 'us-fcc'); break;
    case 'food_product_safety':
      if (issue.id === 'food-poisoning') {
        steps.push({
          order: c.n++, level: 'local',
          name: 'County / city health department — foodborne illness complaint',
          how: 'Call or web form; most have a food-poisoning line. They inspect restaurants on their own authority — you never pay. If packaged food made you sick, file at report.fda.gov as well; meat/poultry/egg processing issues go to USDA FSIS (fsis.usda.gov).',
          status: 'unverified', strategy: 'researching',
          note: 'No single national URL exists — search “<your county> health department foodborne complaint” on the official .gov portal. Petty has verified the pattern, not each link. report.fda.gov refused a build-network connection on 2026-11-26 (000); it loads in a browser.',
        });
      }
      if (issue.id === 'product-unsafe') sect(['us-cpsc'], 'us-cpsc');
      sect(['us-fda']); break;
    case 'transport': sect(['us-dot-airconsumer', 'us-faa'], 'us-dot-airconsumer'); break;
    case 'employment_wages': sect(['us-dol-whd']); break;
    case 'energy_utilities':
      steps.push({
        order: c.n++, level: 'state',
        name: `${division ? `Your state’s public utility/service commission (and state AG)` : 'State public utility / service commission'} — first stop for bill disputes & shutoffs`,
        how: 'Quit the AG-pipeline test: utilities complaints go to YOUR state utility commission (50 + DC). Names vary (e.g. Maine PUC; California CPUC; New York DPS; Texas PUC). File there first — refunds come through them; the AG is for pattern enforcement.',
        status: 'unverified', strategy: 'letter', note: 'State commission portals exist; per-state complaint URL must come from your state’s .gov site — Petty has verified the pattern, not each link.',
      });
      break;
    case 'data_privacy': sect(['us-ftc'], 'us-ftc'); break;
    case 'housing_tenancy': sect(['us-hud']); break;
    case 'environment_noise': sect(['us-epa']); break;
    default: sect(['us-ftc'], 'us-ftc');
  }
  // The AG lane — every domain can also go here (individual money still = court/small-claims)
  if (ag) {
    steps.push({
      order: c.n++, level: 'state', name: ag.office,
      how: `File the consumer complaint form for ${ag.name} — referenced files weigh more than words. Petty audited ${ag.name}’s official portal on 2026-11-26.`,
      url: ag.url ?? undefined, status: ag.status === 'verified' ? 'documented' : ag.status === 'bot-walled' ? 'portal-only' : 'unverified',
      strategy: PORTAL_GUIDES['us-ag-pattern'] ? 'portal-guide' : 'letter', guideId: 'us-ag-pattern',
      note: ag.url === null ? 'Official portal could not be pinned from the audit network — search the official .gov result for “consumer complaint”; do not trust ads.' : undefined,
    });
  }
  return steps;
};

const gbSteps = (issue: Issue, _division: string | null, startOrder: number): RouteStep[] => {
  const steps: RouteStep[] = [];
  const c = { n: startOrder };
  const add = (level: GovernmentLevel, name: string, how: string, guideId?: string) =>
    steps.push({ order: c.n++, level, name, how, url: undefined, status: 'unverified', strategy: guideId ? 'portal-guide' : 'researching', guideId, note: undefined });

  switch (issue.domain) {
    case 'banking_financial':
      steps.push({ order: c.n++, level: 'federal', name: 'Financial Ombudsman Service (FOS)', how: 'Complain to the firm first → outcome in writing within 8 weeks. Unhappy or silent? FOS (free) within 6 months of the final response.', url: 'https://www.financial-ombudsman.org.uk/', status: 'documented', strategy: 'portal-guide', guideId: 'gb-fos' });
      break;
    case 'energy_utilities':
      steps.push({ order: c.n++, level: 'federal', name: 'Energy Ombudsman (after supplier deadlock)', how: 'Supplier in writing first → 8 weeks → Ombudsman (free).', url: 'https://www.energy-ombudsman.org.uk/', status: 'portal-only', strategy: 'portal-guide', guideId: 'gb-energy-ombudsman', note: 'ofgem.gov.uk AND energy-ombudsman.org.uk were unreachable from Petty’s build network on 2026-11-29 — channels exist by law; verify in your browser.' });
      break;
    case 'telecommunications':
      add('federal', 'Ofcom — telecom/broadband regulator', 'Provider first → Ofcom online complaint (free).', 'global-generic');
      break;
    case 'data_privacy':
      steps.push({ order: c.n++, level: 'federal', name: 'ICO — Information Commissioner’s Office', how: 'Organisation first (in writing) → ico.org.uk complaint / 0303 123 1113.', url: 'https://ico.org.uk/make-a-complaint/', status: 'documented', strategy: 'portal-guide', guideId: 'gb-ico' });
      break;
    case 'food_product_safety':
      add('federal', 'FSA + your local council environmental health (food poisoning/hygiene)', 'Report illness to your GP/NHS 111 first, then the council’s food-hygiene officer.', 'global-generic');
      break;
    default:
      steps.push({ order: c.n++, level: 'local', name: 'Your council — Trading Standards (England & Wales) · CTSI · Advice Direct Scotland · Trading Standards Service NI', how: 'Local council Trading Standards front-line for mis-sold goods and rogue traders; free. Search your council on gov.uk.', status: 'unverified', strategy: 'portal-guide', guideId: 'gb-trading-standards', note: 'Local authority names/channels unverified 2026-11-29 — gov.uk council finder.' });
  }
  return steps;
};

const auSteps = (issue: Issue, _division: string | null, startOrder: number): RouteStep[] => {
  const steps: RouteStep[] = [];
  const c = { n: startOrder };
  const stateName = _division ?? 'your state/territory';
  switch (issue.domain) {
    case 'banking_financial':
      steps.push({ order: c.n++, level: 'federal', name: 'AFCA — Australian Financial Complaints Authority', how: 'Firm first → AFCA (free) complaint.', url: 'https://www.afca.org.au/', status: 'portal-only', strategy: 'portal-guide', guideId: 'au-afca' });
      break;
    case 'energy_utilities':
      steps.push({ order: c.n++, level: 'state', name: `${stateName} energy ombudsman (EWOV Vic · EWON NSW · Ombudsman SA · WA Energy & Water · ATCO QLD — varies)`, how: 'Retailer in writing first → your state’s energy/water ombudsman (free).', status: 'unverified', strategy: 'portal-guide', guideId: 'global-generic', note: 'Names vary by state — unverified this session.' });
      break;
    case 'data_privacy':
      steps.push({ order: c.n++, level: 'federal', name: 'OAIC — Office of the Australian Information Commissioner', how: 'Organisation first (30 days) → lodge online.', url: 'https://www.oaic.gov.au/', status: 'documented', strategy: 'portal-guide', guideId: 'au-oaic' });
      break;
    default:
      steps.push({ order: c.n++, level: 'state', name: `${stateName} — fair trading / consumer affairs body`, how: 'Trader first (ACL gives you automatic rights) → fair trading body complaint form.', status: 'unverified', strategy: 'portal-guide', guideId: 'au-fair-trading' });
  }
  return steps;
};

const caSteps = (issue: Issue, division: string | null, startOrder: number): RouteStep[] => {
  const steps: RouteStep[] = [];
  const c = { n: startOrder };
  switch (issue.domain) {
    case 'banking_financial':
      steps.push({ order: c.n++, level: 'federal', name: 'OBSI — Ombudsman for Banking Services and Investments', how: 'Firm first (≈90 days) → OBSI (free).', url: 'https://www.obsi.ca/', status: 'unverified', strategy: 'portal-guide', guideId: 'ca-obsi' });
      break;
    case 'telecommunications':
      steps.push({ order: c.n++, level: 'federal', name: 'CCTS — Commissioner for Complaints for Telecom-Television Services', how: 'Provider first → CCTS (free).', url: 'https://ccts.ca/', status: 'unverified', strategy: 'portal-guide', guideId: 'ca-ccts' });
      break;
    case 'energy_utilities':
      if (division === 'QC' || division === 'ON' || division === 'AB') {
        steps.push({ order: c.n++, level: 'provincial', name: division === 'QC' ? 'Régie de l’énergie (Québec)' : division === 'ON' ? 'Ontario Energy Board (OEB)' : 'Alberta Utilities Commission (AUC)', how: 'Distributor in writing first → the board (free) — order reconnection/bill correction.', status: 'unverified', strategy: 'portal-guide', guideId: 'ca-regie-energie' });
      } else {
        steps.push({ order: c.n++, level: 'provincial', name: 'Your provincial/territorial utility board', how: 'Distributor in writing first, then the board/consumer office for your province.', status: 'unverified', strategy: 'researching', guideId: 'global-generic' });
      }
      break;
    case 'data_privacy':
      if (division === 'QC') steps.push({ order: c.n++, level: 'provincial', name: 'CAI — Commission d’accès à l’information du Québec (Law 25)', how: 'Controller in writing first → CAI complaint.', url: 'https://www.cai.gouv.qc.ca/', status: 'unverified', strategy: 'portal-guide', guideId: 'ca-cai-qc' });
      else steps.push({ order: c.n++, level: 'federal', name: 'OPC — Office of the Privacy Commissioner of Canada', how: 'Organisation in writing first (PIPEDA) → OPC report-a-concern.', url: 'https://www.priv.gc.ca/en/', status: 'documented', strategy: 'portal-guide', guideId: 'ca-opc' });
      break;
    default:
      steps.push({ order: c.n++, level: 'provincial', name: `${division ?? 'Your province'} — consumer protection office`, how: 'Trader first → your provincial/territorial consumer protection office complaint form.', status: 'unverified', strategy: 'portal-guide', guideId: 'global-generic', note: '13 different regimes — name varies (Consumer Protection BC; Consumer Protection Ontario; OPC Québec…).' });
  }
  return steps;
};

const euSteps = (issue: Issue, _division: string | null, startOrder: number): RouteStep[] => {
  const steps: RouteStep[] = [];
  const c = { n: startOrder };
  const add = (name: string, how: string, guideId: string, status: RouteStatus = 'unverified') =>
    steps.push({ order: c.n++, level: 'federal', name, how, status, strategy: 'portal-guide', guideId });
  switch (issue.domain) {
    case 'banking_financial': add('ECC-Net (cross-border) + your national financial ombudsman', 'Firm first; cross-border trader → your national ECC (free).', 'eu-eccs'); break;
    case 'data_privacy': add('Your national data protection authority (GDPR)', 'Controller first (in writing) → national DPA complaint.', 'global-generic'); break;
    case 'consumer_contracts':
    case 'food_product_safety':
      add('Your national consumer authority / enforcement body', 'Trader first → national authority (fr: SignalConso/DGCCRF · de: Verbraucherzentrale/BNetzA · es: OMIC · it: AGCM).', 'eu-eccs'); break;
    default: add('ECC-Net — European Consumer Centres', 'Cross-border trader disputes — free, EU/EEA-wide.', 'eu-eccs');
  }
  if (issue.domain === 'food_product_safety' && _division === 'ES') steps.push({ order: c.n++, level: 'local', name: 'OMIC — Oficina Municipal de Información al Consumidor', how: 'Ayuntamiento walk-in or online; free.', status: 'unverified', strategy: 'portal-guide', guideId: 'es-omic' });
  return steps;
};

const scaffoldSteps = (_issue: Issue, market: string, startOrder: number): RouteStep[] => [{
  order: startOrder, level: 'federal',
  name: 'Petty is verifying this jurisdiction',
  how: `No channels printable for ${market} yet — written complaint to the business stays universal; use the generic portal guide for any regulator you find, and tell us what you hit.`,
  status: 'unverified', strategy: 'researching', guideId: 'global-generic',
  note: 'Scaffold status — see docs/WORLDWIDE_LOCALIZATION.md for the promotion protocol.',
}];

export function buildRightsPlan(market: string, issueId: string, division: string | null): RightsPlan | null {
  const issue = issueById(issueId);
  if (!issue) return null;
  const marketEntry = WORLD_COUNTRIES.find(c => c.iso2 === market);
  const marketName = marketEntry?.name ?? market;
  const ladder: RouteStep[] = [companyStep(0)];
  const start = 1;
  if (market === 'NG') ladder.push(...ngSteps(issue, division, start));
  else if (market === 'US') ladder.push(...usSteps(issue, division, start));
  else if (market === 'GB') ladder.push(...gbSteps(issue, division, start));
  else if (market === 'AU') ladder.push(...auSteps(issue, division, start));
  else if (market === 'CA') ladder.push(...caSteps(issue, division, start));
  else if (marketEntry?.supra.includes('EU')) ladder.push(...euSteps(issue, division, start));
  else ladder.push(...scaffoldSteps(issue, marketName, start));
  ladder.push(courtStep(market, ladder.length));
  ladder.forEach((s, i) => { s.order = i; });
  return { market, marketName, division, issue, ladder, generatedAt: new Date().toISOString() };
}

/** Domain → NG law hooks with 2026 verification state — for letters only. */
export const NG_DOMAIN_HOOKS: Record<string, string[]> = {
  energy_utilities: ['Electric Power Sector Reform Act 2005', 'NERC regulations on estimated billing & consumer rights'],
  banking_financial: ['Central Bank of Nigeria Act 2007', 'CBN Consumer Protection Department complaints process'],
  telecommunications: ['Nigerian Communications Act 2003', 'NCC second-level complaint rule (provider ticket first)'],
  food_product_safety: ['FCCPA 2018 (competition & consumer protection)', 'NAFDAC/SON enforcement lanes'],
  consumer_contracts: ['Federal Competition and Consumer Protection Act 2018'],
  data_privacy: ['Nigeria Data Protection Act 2023'],
  employment_wages: ['National Minimum Wage Act'],
  transport: [], housing_tenancy: [], public_services: [], environment_noise: [], tax_debt: [],
};
