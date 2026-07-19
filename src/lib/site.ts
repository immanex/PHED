/**
 * Single source of truth for site-wide facts, contacts, navigation and the
 * external self-service portals. Everything here is taken from the content
 * audit (PHED_Content_Audit.docx) — do not add facts that are not in it.
 */

export interface ExternalService {
  label: string;
  href: string;
  description: string;
}

export const SITE = {
  name: 'PHED',
  legalName: 'Port Harcourt Electricity Distribution Plc',
  tagline: 'Reliable power for Rivers, Bayelsa, Akwa Ibom and Cross River states.',
  description:
    'Port Harcourt Electricity Distribution Plc (PHED) distributes electricity to over fourteen million people across Rivers, Bayelsa, Akwa Ibom and Cross River states.',
  email: 'info@phed.com.ng',
  address: '1 Moscow Road, Port Harcourt, Rivers State, Nigeria',
  /** Canonical contact set (audit §3.2/§3.3). Old 084-30345x numbers in the
   *  legacy FAQ are pending reconciliation with PHED (plan G9). */
  phones: [
    { label: 'Call Centre', display: '0700 2255 7433', tel: '070022557433' },
    { label: 'Support line', display: '0908 783 8800', tel: '09087838800' },
    { label: 'Support line', display: '0908 783 8801', tel: '09087838801' },
  ],
  socials: [
    { label: 'Facebook', href: 'https://facebook.com/officialphed' },
    { label: 'Instagram', href: 'https://instagram.com/phedconnect' },
    { label: 'X (Twitter)', href: 'https://twitter.com/phedconnect' },
    { label: 'Telegram', href: 'https://t.me/PHEDConnect_bot' },
  ],
} as const;

/** Separate applications on PHED subdomains — linked, never rebuilt (plan §1). */
export const PORTALS = {
  payments: {
    label: 'Pay Your Bill',
    href: 'https://payments.phed.com.ng',
    description: 'Pay postpaid bills or buy prepaid units online.',
  },
  customerPortal: {
    label: 'Customer Portal',
    href: 'https://connect.phed.com.ng',
    description: 'Report faults, track outages and see daily Band A availability records.',
  },
  kyc: {
    label: 'KYC Registration',
    href: 'https://kyc.phed.com.ng',
    description: 'Verify your customer details with PHED.',
  },
  map: {
    label: 'Get a Meter (MAP)',
    href: 'https://map.phed.com.ng',
    description: 'Register for a meter under the Meter Asset Provider scheme.',
  },
  tid: {
    label: 'TID Token Update',
    href: 'https://tid.phed.com.ng',
    description: 'Get the TID rollover token for your prepaid meter.',
  },
  ptc: {
    label: 'Permit to Construct',
    href: 'https://ptc.phed.com.ng',
    description: 'Registered vendors: apply for permission to construct.',
  },
  whistleblower: {
    label: 'WhistleBlower',
    href: 'https://whistleblower.phed.com.ng',
    description: 'Report corruption or misconduct confidentially.',
  },
} satisfies Record<string, ExternalService>;

/** External graduate/trainee application form (audit §7.2). The legacy site
 *  linked a Cognito Forms application; the exact URL was not captured in the
 *  audit, so this is a placeholder pending PHED confirmation (G6/G11). Update
 *  `href` when confirmed, or set `active: false` to hide the link entirely. */
export const CAREERS_TRAINEE_FORM = {
  label: 'Apply to the Graduate Trainee Scheme',
  href: 'https://www.cognitoforms.com/',
  active: true,
  pending: true,
} as const;

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

/** The four franchise states (audit §3.2). `slug` matches /zones/<slug> and the
 *  zone data files' filename prefix. Order = display order on the finder. */
export interface StateInfo {
  slug: string;
  name: 'Rivers' | 'Bayelsa' | 'Akwa Ibom' | 'Cross River';
  blurb: string;
}

export const STATES: StateInfo[] = [
  { slug: 'rivers', name: 'Rivers', blurb: 'Port Harcourt and the wider Rivers State network.' },
  { slug: 'bayelsa', name: 'Bayelsa', blurb: 'Yenagoa and surrounding Bayelsa State areas.' },
  {
    slug: 'akwa-ibom',
    name: 'Akwa Ibom',
    blurb: 'Uyo, Eket, Ikot Ekpene and the Akwa Ibom network.',
  },
  {
    slug: 'cross-river',
    name: 'Cross River',
    blurb: 'Calabar, Ogoja and the Cross River State network.',
  },
];

export const NAV_MAIN: NavItem[] = [
  { label: 'About', href: '/about' },
  { label: 'Support Centre', href: '/support' },
  { label: 'Your Zone', href: '/zones' },
  { label: 'Media', href: '/media' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
];

/** The four tasks most customers arrive for — pinned on home + mobile drawer. */
export const QUICK_ACTIONS: (NavItem & { icon: 'card' | 'alert' | 'meter' | 'phone' })[] = [
  { label: 'Pay Bill', href: PORTALS.payments.href, external: true, icon: 'card' },
  { label: 'Report a Fault', href: PORTALS.customerPortal.href, external: true, icon: 'alert' },
  { label: 'Get a Meter', href: PORTALS.map.href, external: true, icon: 'meter' },
  { label: `Call ${SITE.phones[0].display}`, href: `tel:${SITE.phones[0].tel}`, icon: 'phone' },
];

export const FOOTER_QUICK_LINKS: NavItem[] = [
  { label: 'About PHED', href: '/about' },
  { label: 'Leadership & Board', href: '/about/leadership' },
  { label: 'Careers', href: '/careers' },
  { label: 'News & Media', href: '/media' },
  { label: 'Contact', href: '/contact' },
  { label: 'Privacy Notice', href: '/privacy-policy' },
];

export const FOOTER_SUPPORT_LINKS: NavItem[] = [
  { label: 'Support Centre', href: '/support' },
  { label: 'Get Connected', href: '/support/new-connection' },
  { label: 'Tariffs & Billing', href: '/support/tariffs' },
  { label: 'FAQ', href: '/support/faq' },
  { label: 'Safety', href: '/support/safety' },
  { label: 'Forms & Documents', href: '/support/forms' },
  { label: 'MAP Vendors', href: '/support/map-vendors' },
  { label: 'Find Your Zone', href: '/zones' },
];
