/* ------------------------------------------------------------------
   SITE-CONFIG - fixed facts about the site used for SEO, structured
   data and the footer. Anything editable lives in Admin -> Site Settings.
   ------------------------------------------------------------------ */

/** The live address. Override with NEXT_PUBLIC_SITE_URL (no trailing slash). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.vishthawpromoters.com').replace(/\/+$/, '');

export const SITE_NAME = 'Vishthaw Promoters';
export const SITE_TAGLINE = 'Building Trust. Creating Future.';

/** Other names people search for (the old site and Facebook page used these). */
export const ALTERNATE_NAMES = ['Vishthaw Promoter', 'Vishthaw Builders and Promoters', 'Vishthaw'];

/** Default title (Google shows about 60 characters). */
export const DEFAULT_TITLE = 'Vishthaw Promoters | DTCP Approved Villa Plots, Chengalpattu';

/** Default description (Google shows about 155 characters). */
export const DEFAULT_DESCRIPTION =
  'Vishthaw Promoters has developed residential layouts in Tamil Nadu since 2008. Explore Green Paradise: DTCP approved villa plots near GST Road, Chengalpattu.';

export const KEYWORDS = [
  'Vishthaw Promoters',
  'Vishthaw Promoter',
  'Vishthaw Green Paradise',
  'Sri Ramakrishna Nagar Chengalpattu',
  'villa plots for sale in Chengalpattu',
  'DTCP approved plots Chengalpattu',
  'plots near GST Road',
  'residential plots Thimmavaram',
  'land for sale in Chengalpattu',
  'real estate developer in Chennai',
  'plots near Mahindra World City',
];

/** Official Facebook page (shown in the footer even before it is added in Admin). */
export const FACEBOOK_URL = 'https://www.facebook.com/vishthawbuildersandpromoter/';

/**
 * Website credit in the footer. Set to null to hide it, or fill in the
 * agency's name and link, e.g. { name: 'Studio', url: 'https://...' }.
 */
export const DEVELOPER: { name: string; url: string } | null = null;

/** Places the business serves, used in structured data. */
export const AREA_SERVED = ['Chengalpattu', 'Thimmavaram', 'Maraimalai Nagar', 'Chennai', 'Tamil Nadu'];

/**
 * Enquiries are also sent here (the Google Sheet that the old website used),
 * so leads keep arriving even before Firebase is set up.
 * Override with NEXT_PUBLIC_LEADS_WEBHOOK_URL, or set it to "off" to stop.
 */
const LEADS_WEBHOOK_DEFAULT =
  'https://script.google.com/macros/s/AKfycbzvPRiVgkysqTsXkhDJYW5PXZB3wLxydd0Vh5Sf6WMgBONVMCLL_pGFmCJhK3DaV8xY/exec';
const hook = (process.env.NEXT_PUBLIC_LEADS_WEBHOOK_URL ?? LEADS_WEBHOOK_DEFAULT).trim();
export const LEADS_WEBHOOK_URL = hook && hook !== 'off' ? hook : null;

export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
