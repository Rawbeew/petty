/* Petty — the Worldwide Regulator & Redress Catalogue.
 *
 * The user-facing ask: regulators PEOPLE HAVE NEVER HEARD OF must be listed, not just the
 * big names — a Dubai RERA rent dispute or a Canadian CCTS billing fight is exactly where
 * a scared person has no idea where to turn. So this catalogue is deliberately heavy on the
 * obscure-but-load-bearing ones; those carry `signature: true`.
 *
 * DISCIPLINE (same as the Rights Engine):
 *  - Listing ≠ verification. `verifiedAt` is only stamped when the regulator was actually
 *    reached this session through a primary source. Everything else is urlStatus
 *    'unverified' with verifiedAt null — a named commitment, not a usable channel.
 *  - Never invent a URL. `url` is omitted where we do not know it. A wrong link is worse
 *    than no link.
 *  - Channels that were UNREACHABLE are named as such (see ofgem, accc), never papered over.
 *  - The UI must gate: only entries with verifiedAt may be printed as actionable routes.
 *
 * Coverage philosophy: EVERY market in WORLD_COUNTRIES gets entries eventually. This file
 * is the curated spine — the most-travelled consumer-redress lanes worldwide, with emphasis
 * on the ones nobody knows. Extensions land per-market as verification happens.
 */
import type { GovernmentLevel, RightsDomain, RegUrlStatus } from './rights';

export interface RegulatorEntry {
  id: string;
  name: string;
  market: string; // ISO-ish
  level: GovernmentLevel;
  domains: RightsDomain[];
  jurisdiction: string;
  /** Omitted when the official address is not known — never guessed. */
  url?: string | undefined;
  urlStatus: RegUrlStatus;
  verifiedAt: string | null;
  /** true → obscure-but-load-bearing: real consumer lane, rarely known. */
  signature?: boolean | undefined;
  note?: string | undefined;
}

const R = (
  id: string, name: string, market: string, level: GovernmentLevel, domains: RightsDomain[], jurisdiction: string,
  url: string | undefined, urlStatus: RegUrlStatus, verifiedAt: string | null,
  signature?: boolean, note?: string,
): RegulatorEntry => ({ id, name, market, level, domains, jurisdiction, url, urlStatus, verifiedAt, signature, note });

const UNVERIFIED: RegUrlStatus = 'unverified';
const V200 = '2026-11-29';

export const REGULATORS: RegulatorEntry[] = [
  /* ───────── UNITED STATES — federal ───────── */
  R('us-ftc', 'Federal Trade Commission (FTC) — Bureau of Consumer Protection', 'US', 'federal', ['consumer_contracts'], 'United States — federal', 'https://www.ftc.gov/', 'verified-200', V200, false, 'reportfraud.ftc.gov is the fraud-report lane; identitytheft.gov runs off the same ecosystem.'),
  R('us-cfpb', 'Consumer Financial Protection Bureau (CFPB)', 'US', 'federal', ['banking_financial'], 'United States — federal', 'https://consumerfinance.gov/complaint/', 'verified-200', V200, false, 'Submit a complaint online; most companies respond ~15 days; first 15 U.S.C. 1681i direct dispute required for credit-bureau errors.'),
  R('us-ferc', 'Federal Energy Regulatory Commission (FERC)', 'US', 'federal', ['energy_utilities'], 'United States — federal', 'https://www.ferc.gov/', UNVERIFIED, null, true, 'Wholesale electricity/gas + state RTOs — distinct from state utility commissions (your bill complaint usually starts there, not FERC).'),
  R('us-fcc', 'Federal Communications Commission (FCC) — Consumer Complaints', 'US', 'federal', ['telecommunications'], 'United States — federal', 'https://www.fcc.gov/consumers', UNVERIFIED, null, true, 'Billing disputes, robocalls, broadband — 30-day informal complaint window typical; check current page.'),
  R('us-cpsc', 'Consumer Product Safety Commission (CPSC)', 'US', 'federal', ['food_product_safety'], 'United States — federal', 'https://www.cpsc.gov/', UNVERIFIED, null, false),
  R('us-nhtsa', 'National Highway Traffic Safety Administration (NHTSA)', 'US', 'federal', ['transport'], 'United States — federal', 'https://www.nhtsa.gov/', UNVERIFIED, null, false, 'Vehicle defects/recalls; complaint drives investigations.'),
  R('us-fda', 'Food and Drug Administration (FDA)', 'US', 'federal', ['food_product_safety'], 'United States — federal', 'https://www.fda.gov/', UNVERIFIED, null, false),
  R('us-fsis', 'USDA — Food Safety and Inspection Service', 'US', 'federal', ['food_product_safety'], 'United States — federal', 'https://www.fsis.usda.gov/', UNVERIFIED, null, false, 'Meat, poultry, processed egg products.'),
  R('us-faa', 'Federal Aviation Administration (FAA) — Aviation Consumer Protection', 'US', 'federal', ['transport'], 'United States — federal', 'https://www.faa.gov/', UNVERIFIED, null, false),
  R('us-phmsa', 'Pipeline and Hazardous Materials Safety Administration (PHMSA)', 'US', 'federal', ['energy_utilities', 'environment_noise'], 'United States — federal', 'https://www.phmsa.dot.gov/', UNVERIFIED, null, true, 'Pipeline safety — rarely known; do not route billing disputes here.'),
  R('us-epa', 'Environmental Protection Agency (EPA)', 'US', 'federal', ['environment_noise'], 'United States — federal', 'https://www.epa.gov/', UNVERIFIED, null, false),
  R('us-dol-whd', 'DOL — Wage and Hour Division', 'US', 'federal', ['employment_wages'], 'United States — federal', 'https://www.dol.gov/agencies/whd', UNVERIFIED, null, false, 'Fair Labor Standards Act enforcement.'),
  R('us-osha', 'Occupational Safety and Health Administration', 'US', 'federal', ['employment_wages', 'public_services'], 'United States — federal / state plans', 'https://www.osha.gov/', UNVERIFIED, null, false),
  R('us-sec', 'Securities and Exchange Commission (SEC) — Investor complaints', 'US', 'federal', ['banking_financial'], 'United States — federal', 'https://www.sec.gov/', UNVERIFIED, null, false),
  R('us-fdic', 'Federal Deposit Insurance Corporation (FDIC)', 'US', 'federal', ['banking_financial'], 'United States — federal', 'https://www.fdic.gov/', UNVERIFIED, null, true, 'Deposit insurance complaints for FDIC-supervised banks; not for credit unions (NCUA) or national banks (OCC lane overlaps).'),
  R('us-ncua', 'National Credit Union Administration (NCUA)', 'US', 'federal', ['banking_financial'], 'United States — federal', 'https://www.ncua.gov/', UNVERIFIED, null, true),
  R('us-occ', 'Office of the Comptroller of the Currency (OCC)', 'US', 'federal', ['banking_financial'], 'United States — federal (national banks)', 'https://www.occ.gov/', UNVERIFIED, null, true),
  R('us-frb-consumer', 'Federal Reserve — Consumer Help', 'US', 'federal', ['banking_financial'], 'United States — federal (state member banks)', 'https://www.consumer.federalreserve.gov/', UNVERIFIED, null, true, 'Complaint channel for state-chartered Fed member banks.'),
  R('us-dot-airconsumer', 'DOT — Aviation Consumer Protection', 'US', 'federal', ['transport'], 'United States — federal', 'https://www.transportation.gov/airconsumer', UNVERIFIED, null, true, 'Refunds, tarmac delays, denied boarding under 14 CFR Part 259/260.'),
  R('us-hud', 'Department of Housing and Urban Development (HUD)', 'US', 'federal', ['housing_tenancy', 'public_services'], 'United States — federal / state & local', 'https://www.hud.gov/', UNVERIFIED, null, false, 'Fair-housing complaints; habitability often starts at state/city level.'),
  R('us-usps-consumer', 'USPS — Office of Consumer Affairs', 'US', 'federal', ['public_services', 'consumer_contracts'], 'United States — federal', 'https://www.usps.com/help/', UNVERIFIED, null, true, 'Mail delivery/claims; OIG handles systemic failures.'),

  /* ───────── UNITED STATES — state / local (patterns + load-bearing named) ───────── */
  R('us-state-ag-pattern', 'State Attorney General — Consumer Protection Division (×50 + DC)', 'US', 'state', ['consumer_contracts', 'data_privacy'], 'United States — each state', undefined, UNVERIFIED, null, true, 'Pattern: every state AG runs consumer protection; names/addresses/links must come from each state’s official site.'),
  R('us-state-puc-pattern', 'State Public Utility / Public Service Commissions (×50 + DC)', 'US', 'state', ['energy_utilities', 'telecommunications'], 'United States — each state', undefined, UNVERIFIED, null, true, 'Bill disputes, disconnections, territory fights — the first stop in most states. Named: CA CPUC, NY DPS, TX PUC, IL CUB (watchdog).'),
  R('us-state-insurance-pattern', 'State Insurance Departments / Commissioners (×50 + DC)', 'US', 'state', ['banking_financial'], 'United States — each state', undefined, UNVERIFIED, null, true, 'Insurance complaints are almost always state-first (NAIC network).'),
  R('us-state-banking-pattern', 'State Banking / Financial Regulators (×50 + DC)', 'US', 'state', ['banking_financial'], 'United States — each state', undefined, UNVERIFIED, null, true),
  R('us-ny-dps', 'New York State — Department of Public Service (DPS)', 'US', 'state', ['energy_utilities', 'telecommunications'], 'New York — state', 'https://dps.ny.gov/', UNVERIFIED, null, true),
  R('us-ca-cpuc', 'California — Public Utilities Commission (CPUC)', 'US', 'state', ['energy_utilities', 'telecommunications'], 'California — state', 'https://www.cpuc.ca.gov/', UNVERIFIED, null, true),
  R('us-tx-puc', 'Texas — Public Utility Commission (PUC)', 'US', 'state', ['energy_utilities', 'telecommunications'], 'Texas — state', 'https://puc.texas.gov/', UNVERIFIED, null, true),
  R('us-nyc-dcpwp', 'NYC — Department of Consumer and Worker Protection (DCWP)', 'US', 'local', ['consumer_contracts', 'employment_wages'], 'New York City — municipal', 'https://www.nyc.gov/site/dca/index.page', UNVERIFIED, null, true, 'Municipal licensing + consumer enforcement — the classic "who do I report this store to" in NYC.'),
  R('us-municipal-code-pattern', 'City/County consumer affairs & code enforcement (×hundreds)', 'US', 'local', ['consumer_contracts', 'housing_tenancy', 'environment_noise'], 'United States — municipal', undefined, UNVERIFIED, null, true, 'Landlord harassment, bait-and-switch, waste, noise — usually council-run. One name cannot cover this; verify locally.'),

  /* ───────── UNITED KINGDOM ───────── */
  R('gb-fca', 'Financial Conduct Authority (FCA)', 'GB', 'federal', ['banking_financial'], 'United Kingdom (GB) — national', 'https://www.fca.org.uk/contact', 'verified-200', V200, false, 'Authorises firms + sets conduct rules; does NOT investigate individual complaints — route to FOS.'),
  R('gb-fos', 'Financial Ombudsman Service (FOS)', 'GB', 'federal', ['banking_financial'], 'United Kingdom (GB) — national redress', 'https://www.financial-ombudsman.org.uk/', 'verified-200', V200, false, 'Free, independent; complain to the firm first; online form; time-limited.'),
  R('gb-fscs', 'Financial Services Compensation Scheme (FSCS)', 'GB', 'federal', ['banking_financial'], 'United Kingdom (GB) — national', 'https://www.fscs.org.uk/', UNVERIFIED, null, true, 'Pays out when a regulated firm fails — rarely known, frequently needed.'),
  R('gb-ofcom', 'Office of Communications (Ofcom)', 'GB', 'federal', ['telecommunications'], 'United Kingdom (GB) — national', 'https://www.ofcom.org.uk/', UNVERIFIED, null, false),
  R('gb-ofgem', 'Ofgem (energy)', 'GB', 'federal', ['energy_utilities'], 'United Kingdom (GB) — national', 'https://www.ofgem.gov.uk/', UNVERIFIED, null, false, 'UNREACHABLE from build network 2026-11-29 (two fetch attempts failed incl. complaints page) — Ofgem confirms existence; channel unverified.'),
  R('gb-ofwat', 'Ofwat (water)', 'GB', 'federal', ['energy_utilities', 'public_services'], 'United Kingdom (England & Wales)', 'https://www.ofwat.gov.uk/', UNVERIFIED, null, false),
  R('gb-ico', 'Information Commissioner’s Office (ICO)', 'GB', 'federal', ['data_privacy'], 'United Kingdom (GB) — national', 'https://ico.org.uk/make-a-complaint/', 'verified-200', V200, false, 'Helpline 0303 123 1113; route via ico.org.uk/make-a-complaint; nuisance calls route reaches data complaints.'),
  R('gb-cma', 'Competition and Markets Authority (CMA)', 'GB', 'federal', ['consumer_contracts'], 'United Kingdom (GB) — national', 'https://www.gov.uk/government/organisations/competition-and-markets-authority', UNVERIFIED, null, false),
  R('gb-trading-standards-pattern', 'Local authority Trading Standards (England & Wales) / CTSI; Scotland: Advice Direct Scotland; NI: Trading Standards Service', 'GB', 'local', ['consumer_contracts', 'food_product_safety'], 'United Kingdom — local', undefined, UNVERIFIED, null, true, 'THE front-line for rogue traders and mis-sold goods; every council runs one — people never know the name.'),
  R('gb-energy-ombudsman', 'Energy Ombudsman', 'GB', 'federal', ['energy_utilities'], 'United Kingdom (GB) — redress', 'https://www.energy-ombudsman.org.uk/', UNVERIFIED, null, true, 'UNREACHABLE 2026-11-29 (build network) — escalate here after the supplier’s final response.'),

  /* ───────── EUROPEAN UNION — supranational ───────── */
  R('eu-eccs', 'European Consumer Centres Network (ECC-Net)', 'EU', 'supranational', ['consumer_contracts'], 'European Union — 30 ECCs', undefined, UNVERIFIED, null, true, 'Free help with cross-border disputes with EU/EEA/UK(CH)-based traders — virtually unknown, purpose-built.'),
  R('eu-cpc', 'CPC Network (European Consumer Protection Cooperation)', 'EU', 'supranational', ['consumer_contracts'], 'European Union + EEA/Norway/Iceland/Switzerland', undefined, UNVERIFIED, null, true, 'Regulators act jointly across borders; individual complaints route via national authority, coordinated here.'),
  R('eu-solvit', 'SOLVIT (internal-market problems)', 'EU', 'supranational', ['public_services'], 'European Union + EEA/Switzerland', 'https://ec.europa.eu/solvit', UNVERIFIED, null, true, 'Free help when an authority in another EU/EEA state breaches your EU internal-market rights.'),
  R('eu-esa', 'EU Supervision Authorities — EBA / EIOPA / ESMA', 'EU', 'supranational', ['banking_financial'], 'European Union', undefined, UNVERIFIED, null, true, 'Panics about one firm go to the national supervisor; systemic single-market issues surface here.'),
  R('eu-edpb', 'European Data Protection Board (EDPB) / EDPS', 'EU', 'supranational', ['data_privacy'], 'European Union', 'https://www.edpb.europa.eu/', UNVERIFIED, null, true, 'GDPR consistency & enforcement coordination — the supra-national privacy lane.'),

  /* ───────── EUROPE — national (BE-fr-de + the obscure rest) ───────── */
  R('fr-dgccrf', 'DGCCRF (Direction générale concurrence, consommation…)', 'FR', 'federal', ['consumer_contracts', 'food_product_safety'], 'France — national', undefined, UNVERIFIED, null, true),
  R('fr-cnil', 'CNIL (Commission nationale informatique et libertés)', 'FR', 'federal', ['data_privacy'], 'France — national', 'https://www.cnil.fr/', UNVERIFIED, null, false),
  R('fr-arcep', 'ARCEP (telecom regulator)', 'FR', 'federal', ['telecommunications'], 'France — national', undefined, UNVERIFIED, null, false),
  R('fr-cre', 'CRE (Commission de régulation de l’énergie)', 'FR', 'federal', ['energy_utilities'], 'France — national', undefined, UNVERIFIED, null, true),
  R('de-bnetza', 'Bundesnetzagentur (energy, telecom, post, rail)', 'DE', 'federal', ['energy_utilities', 'telecommunications'], 'Germany — federal', 'https://www.bundesnetzagentur.de/', UNVERIFIED, null, true, 'One agency across four networks — utterly un-obvious to consumers.'),
  R('de-bafin', 'BaFin (Bundesanstalt für Finanzdienstleistungsaufsicht)', 'DE', 'federal', ['banking_financial'], 'Germany — federal', 'https://www.bafin.de/', UNVERIFIED, null, false),
  R('de-bfdi', 'Der Bundesbeauftragte für den Datenschutz (BfDI)', 'DE', 'federal', ['data_privacy'], 'Germany — federal; Länder have their own (Landesbeauftragte)', undefined, UNVERIFIED, null, true),
  R('de-kartellamt', 'Bundeskartellamt (Federal Cartel Office)', 'DE', 'federal', ['consumer_contracts'], 'Germany — federal', undefined, UNVERIFIED, null, false),
  R('de-verbraucherzentrale', 'Verbraucherzentrale (umbrella of 16 state consumer advice centres)', 'DE', 'state', ['consumer_contracts'], 'Germany — state / municipal', undefined, UNVERIFIED, null, true, 'Not a regulator, but litigation-capable advice bodies — the practical first stop in Germany.'),
  R('it-agcm', 'AGCM (Autorità Garante Concorrenza e Mercato)', 'IT', 'federal', ['consumer_contracts'], 'Italy — national', 'https://www.agcm.it/', UNVERIFIED, null, false),
  R('it-garante', 'Garante per la protezione dei dati personali', 'IT', 'federal', ['data_privacy'], 'Italy — national', 'https://www.garanteprivacy.it/', UNVERIFIED, null, false),
  R('it-arera', 'ARERA (energy, water & waste)', 'IT', 'federal', ['energy_utilities'], 'Italy — national', 'https://www.arera.it/', UNVERIFIED, null, true),
  R('it-agcom', 'AGCOM (communications)', 'IT', 'federal', ['telecommunications'], 'Italy — national', 'https://www.agcom.it/', UNVERIFIED, null, false),
  R('it-ivass', 'IVASS (insurance supervision)', 'IT', 'federal', ['banking_financial'], 'Italy — national', undefined, UNVERIFIED, null, false),
  R('es-cnmc', 'CNMC (competition, energy, telecom)', 'ES', 'federal', ['consumer_contracts', 'energy_utilities', 'telecommunications'], 'Spain — national', 'https://www.cnmc.es/', UNVERIFIED, null, true, 'One integrated regulator across three sectors.'),
  R('es-aepd', 'AEPD (Agencia Española de Protección de Datos)', 'ES', 'federal', ['data_privacy'], 'Spain — national', undefined, UNVERIFIED, null, false),
  R('es-omic-pattern', 'Oficinas Municipales de Información al Consumidor (OMIC)', 'ES', 'local', ['consumer_contracts'], 'Spain — municipal (hundreds of offices)', undefined, UNVERIFIED, null, true, 'THE classic "I have no idea where to go" consumer desk in Spain — every town of size runs one.'),
  R('nl-acm', 'ACM (Autoriteit Consument & Markt)', 'NL', 'federal', ['consumer_contracts', 'energy_utilities', 'telecommunications'], 'Netherlands — national', 'https://www.acm.nl/', UNVERIFIED, null, false),
  R('nl-afm', 'AFM (Authority for the Financial Markets)', 'NL', 'federal', ['banking_financial'], 'Netherlands — national', 'https://www.afm.nl/', UNVERIFIED, null, false),
  R('nl-ap', 'AP (Autoriteit Persoonsgegevens — privacy)', 'NL', 'federal', ['data_privacy'], 'Netherlands — national', 'https://www.autoriteitpersoonsgegevens.nl/', UNVERIFIED, null, false),
  R('be-fod', 'FOD Economie / SPF Économie (federal consumer service)', 'BE', 'federal', ['consumer_contracts'], 'Belgium — federal (Flanders & Wallonia have own services)', undefined, UNVERIFIED, null, true),
  R('be-gba', 'Gegevensbeschermingsautoriteit / APD (privacy)', 'BE', 'federal', ['data_privacy'], 'Belgium — federal', undefined, UNVERIFIED, null, false),
  R('ie-ccpc', 'CCPC (Competition and Consumer Protection Commission)', 'IE', 'federal', ['consumer_contracts'], 'Ireland — national', undefined, UNVERIFIED, null, false),
  R('ie-dpc', 'DPC (Data Protection Commission — GDPR EU hub)', 'IE', 'federal', ['data_privacy'], 'Ireland — national', 'https://www.dataprotection.ie/', UNVERIFIED, null, true, 'GDPR EU consistency hub — many Big-Tech enforcement actions funnel through here.'),
  R('ie-cru', 'CRU (Commission for Regulation of Utilities)', 'IE', 'federal', ['energy_utilities'], 'Ireland — national', 'https://www.cru.ie/', UNVERIFIED, null, false),
  R('at-e-control', 'E-Control (energy regulator)', 'AT', 'federal', ['energy_utilities'], 'Austria — national', 'https://www.e-control.at/', UNVERIFIED, null, true),
  R('at-rtr', 'RTR (regulatory telecom/post authority)', 'AT', 'federal', ['telecommunications'], 'Austria — national', undefined, UNVERIFIED, null, true),
  R('at-dsb', 'DSB (Datenschutzbehörde — data protection authority)', 'AT', 'federal', ['data_privacy'], 'Austria — national', undefined, UNVERIFIED, null, false),
  R('pl-uokik', 'UOKIK (Urząd Ochrony Konkurencji i Konsumentów)', 'PL', 'federal', ['consumer_contracts'], 'Poland — national', 'https://uokik.gov.pl/', UNVERIFIED, null, false),
  R('pl-ure', 'URE (energy regulator)', 'PL', 'federal', ['energy_utilities'], 'Poland — national', undefined, UNVERIFIED, null, false),
  R('cz-coi', 'ČOI (Česká obchodní inspekce — Czech Trade Inspection)', 'CZ', 'federal', ['consumer_contracts'], 'Czechia — national', 'https://www.coi.gov.cz/', UNVERIFIED, null, true),
  R('cz-ero', 'ERO (Energetický regulační úřad — energy office)', 'CZ', 'federal', ['energy_utilities'], 'Czechia — national', undefined, UNVERIFIED, null, false),
  R('sk-soi', 'SOI (Slovenská obchodná inšpekcia — Slovak Trade Inspectorate)', 'SK', 'federal', ['consumer_contracts'], 'Slovakia — national', undefined, UNVERIFIED, null, true),
  R('si-tri', 'Tržni inšpektorat RS (Market Inspectorate of Slovenia)', 'SI', 'federal', ['consumer_contracts'], 'Slovenia — national', undefined, UNVERIFIED, null, true),
  R('ee-ttja', 'TTJA (Tarbijakaitse ja Tehnilise Järelevalve Amet — consumer protection & technical regulatory authority)', 'EE', 'federal', ['consumer_contracts'], 'Estonia — national', undefined, UNVERIFIED, null, true),
  R('lv-ptac', 'PTAC (Patērētāju tiesību aizsardzības centrs — consumer rights protection centre)', 'LV', 'federal', ['consumer_contracts'], 'Latvia — national', 'https://www.ptac.gov.lv/', UNVERIFIED, null, true),
  R('lt-vvtat', 'VVTAT (Valstybinė vartotojų teisių apsaugos tarnyba — State Consumer Rights Protection Authority)', 'LT', 'federal', ['consumer_contracts'], 'Lithuania — national', undefined, UNVERIFIED, null, true),
  R('pt-asae', 'ASAE (Autoridade de Segurança Alimentar e Económica)', 'PT', 'federal', ['food_product_safety', 'consumer_contracts'], 'Portugal — national', undefined, UNVERIFIED, null, true),
  R('pt-erse', 'ERSE (energy services regulator)', 'PT', 'federal', ['energy_utilities'], 'Portugal — national', undefined, UNVERIFIED, null, true),
  R('se-kkuv', 'Konsumentverket (Swedish Consumer Agency)', 'SE', 'federal', ['consumer_contracts'], 'Sweden — national', undefined, UNVERIFIED, null, true),
  R('se-ei', 'Energimarknadsinspektionen (EI — energy markets inspectorate)', 'SE', 'federal', ['energy_utilities'], 'Sweden — national', undefined, UNVERIFIED, null, true),
  R('se-imy', 'IMY (Integritetsskyddsmyndigheten — privacy)', 'SE', 'federal', ['data_privacy'], 'Sweden — national', undefined, UNVERIFIED, null, false),
  R('se-pts', 'PTS (Post- och telestyrelsen — post & telecom)', 'SE', 'federal', ['telecommunications'], 'Sweden — national', undefined, UNVERIFIED, null, false),
  R('no-forbrukertilsynet', 'Forbrukertilsynet (Consumer Authority of Norway)', 'NO', 'federal', ['consumer_contracts'], 'Norway — national', undefined, UNVERIFIED, null, true),
  R('no-nve', 'NVE (energy & water resources directorate)', 'NO', 'federal', ['energy_utilities'], 'Norway — national', undefined, UNVERIFIED, null, true),
  R('dk-forbrugerombudet', 'Forbrugerombudsmanden (Consumer Ombudsman — Denmark)', 'DK', 'federal', ['consumer_contracts'], 'Denmark — national', undefined, UNVERIFIED, null, true),
  R('fi-kkv', 'KKV (Kilpailu- ja kuluttajavirasto — competition and consumer authority)', 'FI', 'federal', ['consumer_contracts'], 'Finland — national', 'https://www.kkv.fi/', UNVERIFIED, null, false),
  R('fi-energiavirasto', 'Energiavirasto (Energy Authority)', 'FI', 'federal', ['energy_utilities'], 'Finland — national', undefined, UNVERIFIED, null, true),
  R('gr-consumer-secretariat', 'Γραμματεία Καταναλωτή (Consumer Secretariat, Min. of Development)', 'GR', 'federal', ['consumer_contracts'], 'Greece — national', undefined, UNVERIFIED, null, true, 'Name drifts between ministries — the office exists; current name/URL must be re-verified at the Ministry site.'),
  R('mt-mccaa', 'MCCAA (Malta Competition and Consumer Affairs Authority)', 'MT', 'federal', ['consumer_contracts'], 'Malta — national', undefined, UNVERIFIED, null, false),
  R('lu-ilr', 'ILR (Institut Luxembourgeois de Régulation — energy & telecom)', 'LU', 'federal', ['energy_utilities', 'telecommunications'], 'Luxembourg — national', undefined, UNVERIFIED, null, true),

  /* ───────── NIGERIA (verified this session unless noted) ───────── */
  R('ng-nerc', 'NERC — Nigerian Electricity Regulatory Commission', 'NG', 'federal', ['energy_utilities'], 'Nigeria — federal', 'https://nerc.gov.ng/', 'verified-200', V200, false),
  R('ng-ncc', 'NCC — Nigerian Communications Commission (Consumer Affairs Bureau)', 'NG', 'federal', ['telecommunications'], 'Nigeria — federal', 'https://consumer.ncc.gov.ng/', 'verified-200', V200, false, '622 second-level after the provider ticket.'),
  R('ng-cbn-cpd', 'CBN — Consumer Protection Department (CPD)', 'NG', 'federal', ['banking_financial'], 'Nigeria — federal', 'https://www.cbn.gov.ng/', 'verified-200', V200, false, 'cpd@cbn.gov.ng · +234 700 225 5226 · portal page 404 as at 2026-11-29 — letter/phone lane stands.'),
  R('ng-fccpc', 'FCCPC — Federal Competition and Consumer Protection Commission', 'NG', 'federal', ['consumer_contracts'], 'Nigeria — federal', 'https://complaints.fccpc.gov.ng/', 'verified-200', V200, false),
  R('ng-nafdac', 'NAFDAC', 'NG', 'federal', ['food_product_safety'], 'Nigeria — federal', 'https://www.nafdac.gov.ng/', 'verified-200', V200, false),
  R('ng-son', 'SON — Standards Organisation of Nigeria', 'NG', 'federal', ['food_product_safety', 'consumer_contracts'], 'Nigeria — federal', 'https://www.son.gov.ng/', 'verified-200', V200, false),
  R('ng-ncaa', 'NCAA — Nigeria Civil Aviation Authority', 'NG', 'federal', ['transport'], 'Nigeria — federal', 'https://www.ncaa.gov.ng/', 'verified-200', V200, false),
  R('ng-ndpc', 'NDPC — Nigeria Data Protection Commission', 'NG', 'federal', ['data_privacy'], 'Nigeria — federal', 'https://ndpc.gov.ng/', 'bot-walled', V200, false, '403 to automation 2026-11-29; loads in browsers.'),
  R('ng-nesrea', 'NESREA', 'NG', 'federal', ['environment_noise'], 'Nigeria — federal', 'https://www.nesrea.gov.ng/', 'verified-200', V200, false),
  R('ng-fmle', 'FMLE — Federal Ministry of Labour & Employment', 'NG', 'federal', ['employment_wages'], 'Nigeria — federal', 'https://labour.gov.ng/', UNVERIFIED, null, false, 'UNREACHABLE from build network 2026-11-29 (fetch failed). Conciliation lane unverified; NICN verified.'),
  R('ng-nicn', 'NICN — National Industrial Court of Nigeria (adjudication, exclusive jurisdiction)', 'NG', 'federal', ['employment_wages'], 'Nigeria — federal', 'https://www.nicn.gov.ng/', 'verified-200', V200, false, 'Court, not regulator — listed because it is the redress lane. E-filing/ADR load 2026-11-29.'),
  R('ng-firs', 'FIRS — Federal Inland Revenue Service', 'NG', 'federal', ['tax_debt'], 'Nigeria — federal', undefined, UNVERIFIED, null, false),
  R('ng-state-erc-pattern', 'State Electricity Regulatory Commissions (post-ESPRA devolution, e.g., Lagos, Enugu models)', 'NG', 'state', ['energy_utilities'], 'Nigeria — states that have devolved markets', undefined, UNVERIFIED, null, true, 'Each state that stands up a market must stand up a regulator — existence/desks vary by state; verify before use.'),
  R('ng-lascopa', 'LASCOPA — Lagos State Consumer Protection Agency', 'NG', 'state', ['consumer_contracts', 'food_product_safety'], 'Lagos State — state', undefined, UNVERIFIED, null, true, '2026-10 corroborated (5 press outlets): toll-free 080 0005 2726 (0800-005-2726); complaints to lasgcopa@gmail.com; @lascopa on socials. Handles fake/expired products, unfair practices, poor services, online shopping disputes. Channels corroborated-secondary — NOT primary-verified; confirm with the agency before relying in a filing.'),

  /* ───────── UAE / DUBAI (requested explicitly) ───────── */
  R('ae-dfsa', 'DFSA — Dubai Financial Services Authority (DIFC)', 'AE', 'state', ['banking_financial'], 'Dubai — DIFC (financial free zone)', 'https://www.dfsa.ae/', UNVERIFIED, null, true, 'Regulates ONLY inside DIFC — different law (English common law) than mainland UAE.'),
  R('ae-vara', 'VARA — Virtual Assets Regulatory Authority', 'AE', 'local', ['banking_financial'], 'Dubai — emirate', 'https://vara.ae/', UNVERIFIED, null, true, 'Crypto licensing in Dubai; consumer complaints about VASPs.'),
  R('ae-rera', 'RERA — Real Estate Regulatory Agency (Dubai Land Department)', 'AE', 'local', ['housing_tenancy'], 'Dubai — emirate', 'https://www.dubailand.gov.ae/', UNVERIFIED, null, true, 'Rents, eviction notices, RERA rental calculator, broker licensing — the rent discipline office.'),
  R('ae-difc-courts', 'DIFC Courts', 'AE', 'state', ['consumer_contracts', 'employment_wages'], 'Dubai — DIFC', 'https://www.difccourts.ae/', UNVERIFIED, null, true, 'English-language courts; employment and commercial claims under DIFC law.'),
  R('ae-difc-cda', 'DIFC Commissioner of Data Protection', 'AE', 'state', ['data_privacy'], 'Dubai — DIFC', undefined, UNVERIFIED, null, true),
  R('ae-tdra', 'TDRA — Telecommunications and Digital Government Regulatory Authority (UAE)', 'AE', 'federal', ['telecommunications'], 'UAE — federal', 'https://www.tdra.gov.ae/', UNVERIFIED, null, false),
  R('ae-esca', 'ESCA — Emirates Securities and Commodities Authority', 'AE', 'federal', ['banking_financial'], 'UAE — federal', 'https://www.sca.gov.ae/', UNVERIFIED, null, true),
  R('ae-cbuae', 'Central Bank of the UAE', 'AE', 'federal', ['banking_financial'], 'UAE — federal', 'https://www.centralbank.ae/', UNVERIFIED, null, false),
  R('ae-esma', 'Emirates Authority for Standardisation & Metrology (ESMA/ECAB)', 'AE', 'federal', ['food_product_safety'], 'UAE — federal', undefined, UNVERIFIED, null, true, 'Product standards — the UAE counterpart of SON/FCC-type bodies.'),
  R('ae-dubai-municipality', 'Dubai Municipality — Consumer Protection / Food Safety', 'AE', 'local', ['food_product_safety', 'consumer_contracts'], 'Dubai — emirate', undefined, UNVERIFIED, null, true),
  R('ae-rta', 'RTA — Roads and Transport Authority (operator-regulator)', 'AE', 'local', ['transport'], 'Dubai — emirate', 'https://www.rta.ae/', UNVERIFIED, null, true, 'Both operator and rule-maker — complaint to RTA itself, then escalate.'),
  R('ae-moe', 'Ministry of Economy — Consumer Protection (UAE)', 'AE', 'federal', ['consumer_contracts'], 'UAE — federal', undefined, UNVERIFIED, null, true),

  /* ───────── SAUDI / GULF / EGYPT / TURKEY / ISRAEL / MOROCCO ───────── */
  R('sa-sama', 'SAMA — Saudi Central Bank', 'SA', 'federal', ['banking_financial'], 'Saudi Arabia — national', 'https://www.sama.gov.sa/', UNVERIFIED, null, true),
  R('sa-cst', 'CST — Communications, Space and Technology Commission', 'SA', 'federal', ['telecommunications'], 'Saudi Arabia — national', 'https://www.cst.gov.sa/', UNVERIFIED, null, true),
  R('sa-cma', 'CMA — Capital Market Authority (Saudi)', 'SA', 'federal', ['banking_financial'], 'Saudi Arabia — national', 'https://www.cma.org.sa/', UNVERIFIED, null, true),
  R('qa-qcb', 'Qatar Central Bank', 'QA', 'federal', ['banking_financial'], 'Qatar — national', undefined, UNVERIFIED, null, false),
  R('qa-cra', 'CRA — Communications Regulatory Authority', 'QA', 'federal', ['telecommunications'], 'Qatar — national', 'https://www.cra.qa/', UNVERIFIED, null, true),
  R('eg-cpa', 'Consumer Protection Agency (CPA)', 'EG', 'federal', ['consumer_contracts'], 'Egypt — national', undefined, UNVERIFIED, null, true),
  R('eg-ntra', 'NTRA — National Telecom Regulatory Authority', 'EG', 'federal', ['telecommunications'], 'Egypt — national', undefined, UNVERIFIED, null, true),
  R('eg-era', 'EgyptERA — Electric Utility & Consumer Protection Regulatory Agency', 'EG', 'federal', ['energy_utilities'], 'Egypt — national', undefined, UNVERIFIED, null, true),
  R('eg-cbe', 'CBE — Central Bank of Egypt', 'EG', 'federal', ['banking_financial'], 'Egypt — national', undefined, UNVERIFIED, null, false),
  R('tr-hakem-pattern', 'Tüketici Hakem Heyetleri (municipal Consumer Arbitration Boards)', 'TR', 'local', ['consumer_contracts'], 'Türkiye — municipal (every ilçe)', undefined, UNVERIFIED, null, true, 'THE obscure Turkish lane — free binding arbitration below a statutory threshold, at district level.'),
  R('tr-rekabet', 'Rekabet Kurumu (Competition Authority)', 'TR', 'federal', ['consumer_contracts'], 'Türkiye — national', undefined, UNVERIFIED, null, false),
  R('tr-epdk', 'EPDK (Energy Market Regulatory Authority)', 'TR', 'federal', ['energy_utilities'], 'Türkiye — national', 'https://www.epdk.gov.tr/', UNVERIFIED, null, true),
  R('tr-btk', 'BTK (Information & Communication Technologies Authority)', 'TR', 'federal', ['telecommunications'], 'Türkiye — national', undefined, UNVERIFIED, null, false),
  R('tr-bddk', 'BDDK (Banking Regulation and Supervision Agency)', 'TR', 'federal', ['banking_financial'], 'Türkiye — national', undefined, UNVERIFIED, null, false),
  R('il-consumer', 'Consumer Protection and Fair Trade Authority', 'IL', 'federal', ['consumer_contracts'], 'Israel — national', undefined, UNVERIFIED, null, true),
  R('ma-competition-council', 'Conseil de la Concurrence (competition council)', 'MA', 'federal', ['consumer_contracts'], 'Morocco — national', undefined, UNVERIFIED, null, true),

  /* ───────── INDIA (three-tier + SERC pattern) ───────── */
  R('in-ccpa', 'CCPA — Central Consumer Protection Authority', 'IN', 'federal', ['consumer_contracts'], 'India — national', undefined, UNVERIFIED, null, true, 'Consumer Protection Act 2019 regulator vs unfair trade practices.'),
  R('in-cdrc-pattern', 'Consumer Disputes Redressal Commissions — DCDRC → SCDRC → NCDRC', 'IN', 'local', ['consumer_contracts'], 'India — district / state / national', undefined, UNVERIFIED, null, true, 'Every district has one — the flagship of obscure-but-real global consumer justice.'),
  R('in-serc-pattern', 'State Electricity Regulatory Commissions (SERCs)', 'IN', 'state', ['energy_utilities'], 'India — states (MERC, KERC, TNERC, RERC, MPERC, PSC, KERC, APERC, GERC…)', undefined, UNVERIFIED, null, true, 'Each SERC regulates its state DISCOMs — the Nigerian NERC devolution mirroring.'),
  R('in-cerc', 'CERC — Central Electricity Regulatory Commission', 'IN', 'federal', ['energy_utilities'], 'India — national', undefined, UNVERIFIED, null, false),
  R('in-rbi', 'RBI — Reserve Bank of India (+ integrated Ombudsman Scheme)', 'IN', 'federal', ['banking_financial'], 'India — national', 'https://www.rbi.org.in/', UNVERIFIED, null, false),
  R('in-trai', 'TRAI — Telecom Regulatory Authority of India', 'IN', 'federal', ['telecommunications'], 'India — national', 'https://www.trai.gov.in/', UNVERIFIED, null, false),
  R('in-irdai', 'IRDAI — Insurance Regulatory and Development Authority', 'IN', 'federal', ['banking_financial'], 'India — national', 'https://irdai.gov.in/', UNVERIFIED, null, false),
  R('in-sebi', 'SEBI — Securities and Exchange Board of India', 'IN', 'federal', ['banking_financial'], 'India — national', 'https://www.sebi.gov.in/', UNVERIFIED, null, false),
  R('in-fssai', 'FSSAI — Food Safety and Standards Authority of India', 'IN', 'federal', ['food_product_safety'], 'India — national', 'https://www.fssai.gov.in/', UNVERIFIED, null, true),

  /* ───────── EAST & SOUTHEAST ASIA ───────── */
  R('cn-samr', 'SAMR — State Administration for Market Regulation', 'CN', 'federal', ['consumer_contracts', 'food_product_safety'], 'China — national', undefined, UNVERIFIED, null, true, '2018 merger: CQTA/AQSIQ/SAIC — the single front desk for Chinese consumer enforcement.'),
  R('cn-nfra', 'NFRA — National Financial Regulatory Administration', 'CN', 'federal', ['banking_financial'], 'China — national', undefined, UNVERIFIED, null, false, '2023 successor to CBIRC.'),
  R('cn-miit', 'MIIT — Ministry of Industry and Information Technology', 'CN', 'federal', ['telecommunications'], 'China — national', 'https://www.miit.gov.cn/', UNVERIFIED, null, false),
  R('cn-nea', 'NEA — National Energy Administration', 'CN', 'federal', ['energy_utilities'], 'China — national', undefined, UNVERIFIED, null, false),
  R('jp-caa', 'CAA — Consumer Affairs Agency (消費者庁)', 'JP', 'federal', ['consumer_contracts'], 'Japan — national', 'https://www.caa.go.jp/', UNVERIFIED, null, true, 'Japan’s dedicated consumer ministry-level agency — created 2009, rarely mentioned abroad.'),
  R('jp-fsa', 'FSA — Financial Services Agency (金融庁)', 'JP', 'federal', ['banking_financial'], 'Japan — national', 'https://www.fsa.go.jp/', UNVERIFIED, null, false),
  R('jp-ppc', 'PPC — Personal Information Protection Commission', 'JP', 'federal', ['data_privacy'], 'Japan — national', 'https://www.ppc.go.jp/', UNVERIFIED, null, false),
  R('jp-mic', 'MIC — Ministry of Internal Affairs and Communications', 'JP', 'federal', ['telecommunications'], 'Japan — national', undefined, UNVERIFIED, null, false),
  R('kr-kftc', 'KFTC — Korea Fair Trade Commission', 'KR', 'federal', ['consumer_contracts'], 'South Korea — national', 'https://www.ftc.go.kr/', UNVERIFIED, null, false),
  R('kr-kcc', 'KCC — Korea Communications Commission', 'KR', 'federal', ['telecommunications'], 'South Korea — national', undefined, UNVERIFIED, null, true),
  R('kr-fss', 'FSS — Financial Supervisory Service', 'KR', 'federal', ['banking_financial'], 'South Korea — national', 'https://www.fss.or.kr/', UNVERIFIED, null, true),
  R('kr-kca', 'KCA — Korea Consumer Agency', 'KR', 'federal', ['consumer_contracts'], 'South Korea — national', 'https://www.kca.go.kr/', UNVERIFIED, null, true, 'Public-interest consumer body with real investigative teeth — the obscure gem of Korean redress.'),
  R('kr-pipc', 'PIPC — Personal Information Protection Commission', 'KR', 'federal', ['data_privacy'], 'South Korea — national', undefined, UNVERIFIED, null, false),
  R('hk-pcpd', 'PCPD — Privacy Commissioner for Personal Data', 'HK', 'state', ['data_privacy'], 'Hong Kong SAR', 'https://www.pcpd.org.hk/', UNVERIFIED, null, false),
  R('hk-ofca', 'OFCA — Office of the Communications Authority', 'HK', 'state', ['telecommunications'], 'Hong Kong SAR', undefined, UNVERIFIED, null, true),
  R('hk-hkma', 'HKMA — Hong Kong Monetary Authority', 'HK', 'state', ['banking_financial'], 'Hong Kong SAR', 'https://www.hkma.gov.hk/', UNVERIFIED, null, false),
  R('sg-mas', 'MAS — Monetary Authority of Singapore', 'SG', 'federal', ['banking_financial'], 'Singapore — national', 'https://www.mas.gov.sg/', UNVERIFIED, null, false),
  R('sg-case', 'CASE — Consumers Association of Singapore (support, not regulator)', 'SG', 'federal', ['consumer_contracts'], 'Singapore — national', 'https://www.case.org.sg/', UNVERIFIED, null, true),
  R('sg-pdpc', 'PDPC — Personal Data Protection Commission', 'SG', 'federal', ['data_privacy'], 'Singapore — national', 'https://www.pdpc.gov.sg/', UNVERIFIED, null, false),
  R('sg-imda', 'IMDA — Infocomm Media Development Authority', 'SG', 'federal', ['telecommunications'], 'Singapore — national', 'https://www.imda.gov.sg/', UNVERIFIED, null, false),
  R('tw-ftc', 'Fair Trade Commission (公平交易委員會)', 'TW', 'state', ['consumer_contracts'], 'Taiwan', undefined, UNVERIFIED, null, false),
  R('tw-ncc', 'NCC — National Communications Commission', 'TW', 'state', ['telecommunications'], 'Taiwan', undefined, UNVERIFIED, null, true),
  R('my-bnm', 'BNM — Bank Negara Malaysia', 'MY', 'federal', ['banking_financial'], 'Malaysia — national', 'https://www.bnm.gov.my/', UNVERIFIED, null, false),
  R('my-mcmc', 'MCMC — Malaysian Communications & Multimedia Commission', 'MY', 'federal', ['telecommunications'], 'Malaysia — national', 'https://www.mcmc.gov.my/', UNVERIFIED, null, false),
  R('my-kpdn', 'KPDN — Ministry of Domestic Trade & Cost of Living', 'MY', 'federal', ['consumer_contracts'], 'Malaysia — national', undefined, UNVERIFIED, null, true),
  R('id-ojk', 'OJK — Otoritas Jasa Keuangan (Financial Services Authority)', 'ID', 'federal', ['banking_financial'], 'Indonesia — national', 'https://www.ojk.go.id/', UNVERIFIED, null, true),
  R('id-kppu', 'KPPU — Komisi Pengawas Persaingan Usaha (competition)', 'ID', 'federal', ['consumer_contracts'], 'Indonesia — national', undefined, UNVERIFIED, null, false),
  R('ph-erc', 'ERC — Energy Regulatory Commission', 'PH', 'federal', ['energy_utilities'], 'Philippines — national', undefined, UNVERIFIED, null, true),
  R('ph-bsp', 'BSP — Bangko Sentral ng Pilipinas', 'PH', 'federal', ['banking_financial'], 'Philippines — national', 'https://www.bsp.gov.ph/', UNVERIFIED, null, false),
  R('ph-ntc', 'NTC — National Telecommunications Commission', 'PH', 'federal', ['telecommunications'], 'Philippines — national', 'https://www.ntc.gov.ph/', UNVERIFIED, null, false),
  R('ph-dti', 'DTI — Department of Trade and Industry', 'PH', 'federal', ['consumer_contracts'], 'Philippines — national', 'https://www.dti.gov.ph/', UNVERIFIED, null, false),
  R('ph-npc', 'NPC — National Privacy Commission', 'PH', 'federal', ['data_privacy'], 'Philippines — national', 'https://www.privacy.gov.ph/', UNVERIFIED, null, false),
  R('th-ocpb', 'OCPB — Office of the Consumer Protection Board', 'TH', 'federal', ['consumer_contracts'], 'Thailand — national', undefined, UNVERIFIED, null, true),
  R('th-bot', 'BOT — Bank of Thailand', 'TH', 'federal', ['banking_financial'], 'Thailand — national', 'https://www.bot.or.th/', UNVERIFIED, null, false),
  R('th-nbtc', 'NBTC — National Broadcasting and Telecommunications Commission', 'TH', 'federal', ['telecommunications'], 'Thailand — national', undefined, UNVERIFIED, null, false),
  R('th-erc', 'ERC — Energy Regulatory Commission', 'TH', 'federal', ['energy_utilities'], 'Thailand — national', undefined, UNVERIFIED, null, true),
  R('vn-vcca', 'VCCA — Vietnam Competition and Consumer Authority', 'VN', 'federal', ['consumer_contracts'], 'Vietnam — national', undefined, UNVERIFIED, null, true),
  R('vn-sbv', 'SBV — State Bank of Vietnam', 'VN', 'federal', ['banking_financial'], 'Vietnam — national', 'https://www.sbv.gov.vn/', UNVERIFIED, null, false),
  R('bd-dncrp', 'DNCRP — Directorate of National Consumer Rights Protection', 'BD', 'federal', ['consumer_contracts'], 'Bangladesh — national', 'https://dncrp.gov.bd/', UNVERIFIED, null, true),
  R('pk-ccp', 'CCP — Competition Commission of Pakistan', 'PK', 'federal', ['consumer_contracts'], 'Pakistan — national', undefined, UNVERIFIED, null, true),
  R('lk-caa', 'Consumer Affairs Authority', 'LK', 'federal', ['consumer_contracts'], 'Sri Lanka — national', undefined, UNVERIFIED, null, false),

  /* ───────── AFRICA ───────── */
  R('za-ncc', 'NCC — National Consumer Commission', 'ZA', 'federal', ['consumer_contracts'], 'South Africa — national', undefined, UNVERIFIED, null, true),
  R('za-nct', 'NCT — National Consumer Tribunal', 'ZA', 'federal', ['consumer_contracts'], 'South Africa — national', undefined, UNVERIFIED, null, true),
  R('za-ncr', 'NCR — National Credit Regulator', 'ZA', 'federal', ['banking_financial'], 'South Africa — national', 'https://www.ncr.org.za/', UNVERIFIED, null, true, 'Credit agreements, harassment by collectors — the obscure South African credit lane.'),
  R('za-fais-ombud', 'FAIS Ombud — financial advice disputes', 'ZA', 'federal', ['banking_financial'], 'South Africa — national redress', undefined, UNVERIFIED, null, true),
  R('za-icasa', 'ICASA — Independent Communications Authority', 'ZA', 'federal', ['telecommunications'], 'South Africa — national', 'https://www.icasa.org.za/', UNVERIFIED, null, false),
  R('ke-cak', 'CAK — Competition Authority of Kenya', 'KE', 'federal', ['consumer_contracts'], 'Kenya — national', undefined, UNVERIFIED, null, false),
  R('ke-epra', 'EPRA — Energy and Petroleum Regulatory Authority', 'KE', 'federal', ['energy_utilities'], 'Kenya — national', undefined, UNVERIFIED, null, true),
  R('ke-ca', 'CA — Communications Authority of Kenya', 'KE', 'federal', ['telecommunications'], 'Kenya — national', 'https://www.ca.go.ke/', UNVERIFIED, null, false),
  R('ke-cbk', 'CBK — Central Bank of Kenya', 'KE', 'federal', ['banking_financial'], 'Kenya — national', 'https://www.centralbank.go.ke/', UNVERIFIED, null, false),
  R('gh-purc', 'PURC — Public Utilities Regulatory Commission', 'GH', 'federal', ['energy_utilities'], 'Ghana — national', undefined, UNVERIFIED, null, true),
  R('gh-nca', 'NCA — National Communications Authority', 'GH', 'federal', ['telecommunications'], 'Ghana — national', undefined, UNVERIFIED, null, false),
  R('gh-bog', 'Bank of Ghana', 'GH', 'federal', ['banking_financial'], 'Ghana — national', 'https://www.bog.gov.gh/', UNVERIFIED, null, false),
  R('ug-ucc', 'UCC — Uganda Communications Commission', 'UG', 'federal', ['telecommunications'], 'Uganda — national', undefined, UNVERIFIED, null, false),
  R('ug-uera', 'UERA — Uganda Electricity Regulatory Authority', 'UG', 'federal', ['energy_utilities'], 'Uganda — national', undefined, UNVERIFIED, null, true),
  R('tz-tcra', 'TCRA — Tanzania Communications Regulatory Authority', 'TZ', 'federal', ['telecommunications'], 'Tanzania — national', undefined, UNVERIFIED, null, false),
  R('tz-ewura', 'EWURA — Energy and Water Utilities Regulatory Authority', 'TZ', 'federal', ['energy_utilities'], 'Tanzania — national', undefined, UNVERIFIED, null, true),
  R('rw-rura', 'RURA — Rwanda Utilities Regulatory Authority', 'RW', 'federal', ['energy_utilities', 'telecommunications'], 'Rwanda — national', undefined, UNVERIFIED, null, true),

  /* ───────── LATIN AMERICA (PROFECO/CONDUSEF are public knowledge — the obscure rest get signatures) ───────── */
  R('mx-profeco', 'PROFECO — Procuraduría Federal del Consumidor', 'MX', 'federal', ['consumer_contracts'], 'Mexico — national', 'https://www.profeco.gob.mx/', UNVERIFIED, null, false),
  R('mx-condusef', 'CONDUSEF — Comisión Nacional para la Protección y Defensa de los Usuarios de Servicios Financieros', 'MX', 'federal', ['banking_financial'], 'Mexico — national', 'https://www.condusef.gob.mx/', UNVERIFIED, null, true, 'The Mexican financial-consumer body — half of Mexican adults do not know its name.'),
  R('br-senacon', 'SENACON — Secretaria Nacional do Consumidor', 'BR', 'federal', ['consumer_contracts'], 'Brazil — national', undefined, UNVERIFIED, null, true),
  R('br-procon-pattern', 'PROCONs (state & municipal consumer protection agencies — SP, RJ, MG, PR…)', 'BR', 'local', ['consumer_contracts'], 'Brazil — state / municipal', undefined, UNVERIFIED, null, true, 'Brazil enforces consumer law at city and state level — PROCON-SP is the model.'),
  R('br-bacen', 'BACEN — Banco Central do Brasil', 'BR', 'federal', ['banking_financial'], 'Brazil — national', 'https://www.bcb.gov.br/', UNVERIFIED, null, false),
  R('br-anatel', 'ANATEL — Agência Nacional de Telecomunicações', 'BR', 'federal', ['telecommunications'], 'Brazil — national', 'https://www.gov.br/anatel/', UNVERIFIED, null, false),
  R('br-aneel', 'ANEEL — Agência Nacional de Energia Elétrica', 'BR', 'federal', ['energy_utilities'], 'Brazil — national', 'https://www.gov.br/aneel/', UNVERIFIED, null, false),
  R('br-ans', 'ANS — Agência Nacional de Saúde Suplementar (health plans)', 'BR', 'federal', ['banking_financial', 'public_services'], 'Brazil — national', 'https://www.gov.br/ans/', UNVERIFIED, null, true, 'Millions of Brazilians have health-plan disputes — vanishingly few know ANS exists.'),
  R('br-anvisa', 'ANVISA — food, drugs & cosmetics', 'BR', 'federal', ['food_product_safety'], 'Brazil — national', 'https://www.gov.br/anvisa/', UNVERIFIED, null, false),
  R('br-anac', 'ANAC — Agência Nacional de Aviação Civil', 'BR', 'federal', ['transport'], 'Brazil — national', 'https://www.gov.br/anac/', UNVERIFIED, null, false),
  R('br-anp', 'ANP — fuel market regulator', 'BR', 'federal', ['energy_utilities', 'consumer_contracts'], 'Brazil — national', 'https://www.gov.br/anp/', UNVERIFIED, null, false),
  R('co-sic', 'SIC — Superintendencia de Industria y Comercio', 'CO', 'federal', ['consumer_contracts'], 'Colombia — national', 'https://www.sic.gov.co/', UNVERIFIED, null, true),
  R('co-superfinanciera', 'Superintendencia Financiera de Colombia', 'CO', 'federal', ['banking_financial'], 'Colombia — national', 'https://www.superfinanciera.gov.co/', UNVERIFIED, null, true),
  R('cl-sernac', 'SERNAC — Servicio Nacional del Consumidor', 'CL', 'federal', ['consumer_contracts'], 'Chile — national', 'https://www.sernac.cl/', UNVERIFIED, null, false),
  R('cl-sec', 'SEC — Superintendencia de Electricidad y Combustibles', 'CL', 'federal', ['energy_utilities'], 'Chile — national', 'https://www.sec.cl/', UNVERIFIED, null, true),
  R('cl-cmf', 'CMF — Comisión para el Mercado Financiero', 'CL', 'federal', ['banking_financial'], 'Chile — national', 'https://www.cmfchile.cl/', UNVERIFIED, null, false),
  R('pe-indecopi', 'INDECOPI — Instituto Nacional de Defensa de la Competencia y de la Protección de la Propiedad Intelectual', 'PE', 'federal', ['consumer_contracts'], 'Peru — national', 'https://www.indecopi.gob.pe/', UNVERIFIED, null, true, 'Peru’s legendary consumer/IP agency — the Peruvian analogue of a merged FTC+USPTO.'),
  R('pe-osiptel', 'OSIPTEL — telecoms supervision body', 'PE', 'federal', ['telecommunications'], 'Peru — national', 'https://www.osiptel.gob.pe/', UNVERIFIED, null, true),
  R('pe-osinergmin', 'OSINERGMIN — energy & mines supervision', 'PE', 'federal', ['energy_utilities'], 'Peru — national', 'https://www.gob.pe/osinergmin', UNVERIFIED, null, true),
  R('pe-sunass', 'SUNASS — water & sanitation services supervisor', 'PE', 'federal', ['energy_utilities', 'public_services'], 'Peru — national', 'https://www.sunass.gob.pe/', UNVERIFIED, null, true),
  R('ar-enre', 'ENRE — Ente Nacional Regulador de la Electricidad', 'AR', 'federal', ['energy_utilities'], 'Argentina — national', 'https://www.enre.gov.ar/', UNVERIFIED, null, true),
  R('ar-enargas', 'ENARGAS — Ente Nacional Regulador del Gas', 'AR', 'federal', ['energy_utilities'], 'Argentina — national', undefined, UNVERIFIED, null, true),
  R('ar-enacom', 'ENACOM — Ente Nacional de Comunicaciones', 'AR', 'federal', ['telecommunications'], 'Argentina — national', 'https://www.enacom.gob.ar/', UNVERIFIED, null, false),
  R('ar-cndc', 'CNDC — Comisión Nacional de Defensa de la Competencia', 'AR', 'federal', ['consumer_contracts'], 'Argentina — national', undefined, UNVERIFIED, null, false),
  R('ar-coprec', 'COPREC — consumer disputes conciliation service', 'AR', 'federal', ['consumer_contracts'], 'Argentina — national', undefined, UNVERIFIED, null, true),
  R('ve-sund', 'SUNDDE — Superintendencia Nacional para la Defensa de los Derechos Socio-económicos', 'VE', 'federal', ['consumer_contracts'], 'Venezuela — national', undefined, UNVERIFIED, null, true, 'Existence unverified this session; include only with re-verification + context notes.'),

  /* ───────── CANADA (OPC verified; PT energy boards are the gems) ───────── */
  R('ca-opc', 'OPC — Office of the Privacy Commissioner of Canada (PIPEDA / Privacy Act)', 'CA', 'federal', ['data_privacy'], 'Canada — federal', 'https://www.priv.gc.ca/en/', 'verified-200', V200, false, '“Report a concern” path verified live 2026-11-29.'),
  R('ca-cb', 'Competition Bureau (ISED)', 'CA', 'federal', ['consumer_contracts'], 'Canada — federal', 'https://ised-isde.canada.ca/site/ised/', UNVERIFIED, null, false, 'Deep-path pages unreachable 2026-11-29 (ISED migration); homepage lane verified only.'),
  R('ca-ccts', 'CCTS — Commissioner for Complaints for Telecom-Television Services', 'CA', 'federal', ['telecommunications'], 'Canada — federal redress', 'https://ccts.ca/', UNVERIFIED, null, true, 'The obscure Canadian telecom/TV ombudsman — complaints about bills, contracts, disconnections.'),
  R('ca-obsi', 'OBSI — Ombudsman for Banking Services and Investments', 'CA', 'federal', ['banking_financial'], 'Canada — federal redress', 'https://www.obsi.ca/', UNVERIFIED, null, true, 'Free banking/investment dispute resolution — the CA twin of FOS.'),
  R('ca-provinces-pattern', 'Provincial & territorial consumer protection offices (×13)', 'CA', 'provincial', ['consumer_contracts', 'housing_tenancy'], 'Canada — provinces/territories', undefined, UNVERIFIED, null, true, 'Named: Consumer Protection BC; Consumer Protection Ontario (Min. of Public & Business Service Delivery); OPC Québec (Office de la protection du consommateur); Service Alberta’s consumer office — each with different statutes.'),
  R('ca-oeb', 'OEB — Ontario Energy Board', 'CA', 'provincial', ['energy_utilities'], 'Ontario — provincial', 'https://www.oeb.ca/', UNVERIFIED, null, true),
  R('ca-auc', 'AUC — Alberta Utilities Commission', 'CA', 'provincial', ['energy_utilities'], 'Alberta — provincial', 'https://www.auc.ab.ca/', UNVERIFIED, null, true),
  R('ca-regie-energie', 'Régie de l’énergie (Québec)', 'CA', 'provincial', ['energy_utilities'], 'Québec — provincial', undefined, UNVERIFIED, null, true),
  R('ca-cai-qc', 'CAI — Commission d’accès à l’information du Québec (Law 25)', 'CA', 'provincial', ['data_privacy'], 'Québec — provincial', 'https://www.cai.gouv.qc.ca/', UNVERIFIED, null, true, 'Québec’s private-sector privacy enforcement — Law 25 is the toughest Canadian privacy regime.'),
  R('ca-ont-consumer', 'Consumer Protection Ontario (Min. of Public and Business Service Delivery)', 'CA', 'provincial', ['consumer_contracts'], 'Ontario — provincial', undefined, UNVERIFIED, null, true),

  /* ───────── OCEANIA (ACCC 500’d — honestly unverified; OAIC verified) ───────── */
  R('au-accc', 'ACCC — Australian Competition and Consumer Commission', 'AU', 'federal', ['consumer_contracts'], 'Australia — federal', 'https://www.accc.gov.au/', UNVERIFIED, null, false, 'HTTP 500 to automation 2026-11-29 (two routes + root) — site blocks this network; channel UNVERIFIED here (loads in browsers).'),
  R('au-oaic', 'OAIC — Office of the Australian Information Commissioner', 'AU', 'federal', ['data_privacy'], 'Australia — federal', 'https://www.oaic.gov.au/', 'verified-200', V200, false, 'Privacy-complaint lodge flow + organisation-first rule verified 2026-11-29 (30 days).'),
  R('au-afca', 'AFCA — Australian Financial Complaints Authority', 'AU', 'federal', ['banking_financial'], 'Australia — national redress', 'https://www.afca.org.au/', UNVERIFIED, null, true, 'Approved EDR named on OAIC’s official page (fetched 2026-11-29); channel itself unverified.'),
  R('au-acma', 'ACMA — Australian Communications and Media Authority', 'AU', 'federal', ['telecommunications'], 'Australia — federal', 'https://www.acma.gov.au/', UNVERIFIED, null, false),
  R('au-aer', 'AER — Australian Energy Regulator', 'AU', 'federal', ['energy_utilities'], 'Australia — federal', undefined, UNVERIFIED, null, true),
  R('au-fair-trading-pattern', 'State & territory fair trading offices (×8)', 'AU', 'state', ['consumer_contracts', 'housing_tenancy'], 'Australia — states/territories', undefined, UNVERIFIED, null, true, 'Named: NSW Fair Trading; Consumer Affairs Victoria; QLD Office of Fair Trading; WA Consumer Protection (DMIRS); SA CBS; TAS CBoS; ACT Access Canberra; NT Consumer Affairs.'),
  R('au-ewov', 'EWOV — Energy & Water Ombudsman Victoria', 'AU', 'state', ['energy_utilities'], 'Victoria — state redress', 'https://www.ewov.com.au/', UNVERIFIED, null, true),
  R('au-ewon', 'EWON — Energy & Water Ombudsman NSW', 'AU', 'state', ['energy_utilities'], 'New South Wales — state redress', 'https://www.ewon.com.au/', UNVERIFIED, null, true),
  R('nz-comcom', 'Commerce Commission', 'NZ', 'federal', ['consumer_contracts'], 'New Zealand — national', 'https://comcom.govt.nz/', UNVERIFIED, null, false),
  R('nz-mbie', 'MBIE — Ministry of Business, Innovation and Employment', 'NZ', 'federal', ['consumer_contracts', 'employment_wages'], 'New Zealand — national', 'https://www.mbie.govt.nz/', UNVERIFIED, null, false),
  R('nz-pc', 'Privacy Commissioner (NZ)', 'NZ', 'federal', ['data_privacy'], 'New Zealand — national', 'https://www.privacy.org.nz/', UNVERIFIED, null, false),
  R('nz-utilities-disputes', 'Utilities Disputes (NZ)', 'NZ', 'federal', ['energy_utilities', 'telecommunications'], 'New Zealand — national redress', 'https://www.utilitiesdisputes.co.nz/', UNVERIFIED, null, true),
  R('nz-ea', 'EA — Electricity Authority (NZ)', 'NZ', 'federal', ['energy_utilities'], 'New Zealand — national', undefined, UNVERIFIED, null, true),

  /* ───────── RUSSIA / CIS (verify before any use; build network cannot reach) ───────── */
  R('ru-rospotrebnadzor', 'Rospotrebnadzor — Federal Service for Consumer Rights & Wellbeing', 'RU', 'federal', ['consumer_contracts', 'food_product_safety'], 'Russia — national', undefined, UNVERIFIED, null, true, 'UNVERIFIED and effectively unreachable from this network; content here must be re-verified independently before display.'),
  R('ru-fas', 'FAS — Federal Antimonopoly Service', 'RU', 'federal', ['consumer_contracts'], 'Russia — national', undefined, UNVERIFIED, null, false),
  R('ru-cbr', 'CBR — Central Bank of Russia', 'RU', 'federal', ['banking_financial'], 'Russia — national', undefined, UNVERIFIED, null, false),

  /* ───────── GLOBAL / CROSS-BORDER NETWORKS ───────── */
  R('icpen', 'ICPEN — International Consumer Protection & Enforcement Network', 'GLOBAL', 'supranational', ['consumer_contracts'], 'Global', undefined, UNVERIFIED, null, true, 'Network of 70+ consumer enforcers — the routing surface for cross-border cases; member lists must be re-verified.'),
];

export const REGULATORS_BY_MARKET: Record<string, RegulatorEntry[]> = REGULATORS.reduce<Record<string, RegulatorEntry[]>>((acc, r) => {
  (acc[r.market] ??= []).push(r);
  return acc;
}, {});

export const SIGNATURE_REGULATORS = REGULATORS.filter(r => r.signature);

export const REGULATORS_TOTAL = REGULATORS.length;
export const REGULATORS_VERIFIED = REGULATORS.filter(r => r.verifiedAt !== null).length;
export function assertCatalogueIntegrity(): void {
  const ids = new Set<string>();
  for (const r of REGULATORS) {
    if (ids.has(r.id)) throw new Error(`duplicate regulator id: ${r.id}`);
    ids.add(r.id);
    if (r.verifiedAt !== null && r.urlStatus !== 'verified-200' && r.urlStatus !== 'bot-walled') {
      throw new Error(`${r.id}: verifiedAt set without a live/known URL status`);
    }
    if (r.verifiedAt === null && (r.urlStatus === 'verified-200')) {
      throw new Error(`${r.id}: verified-200 claimed without a verifiedAt date`);
    }
  }
}
