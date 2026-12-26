import { BRANCH_OFFICE, GREEN_PARADISE_MAPS_URL, GREEN_PARADISE_PLOT_RANGE, INSTAGRAM_URL, STATS, YOUTUBE_URL } from '@/lib/company';
import { FOUNDER } from '@/lib/founder';
import { GUIDES } from '@/lib/guides';
import { TOOLS } from '@/lib/tools';
import { DEFAULT_DESCRIPTION, FACEBOOK_URL, SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site-config';
import { loadProjects, loadSettings } from '@/lib/site-data';

export const revalidate = 3600;

/**
 * /llms.txt: a plain summary of the company and its key pages for AI search
 * tools (ChatGPT, Perplexity, Gemini), so they describe Vishthaw correctly.
 * Built from the same facts the site shows, so it never drifts from them.
 */
export async function GET() {
  const [settings, projects] = await Promise.all([loadSettings().catch(() => null), loadProjects().catch(() => [])]);
  const phones = (settings?.contact?.phones ?? []).filter(Boolean);
  const email = settings?.contact?.email;
  const stat = (label: string) => {
    const s = STATS.find((x) => x.label === label);
    return s ? `${s.value.toLocaleString('en-IN')}${s.suffix}` : '';
  };

  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${DEFAULT_DESCRIPTION}`,
    '',
    `${SITE_NAME} is a Chennai-based developer of DTCP approved residential villa plot layouts, founded in 2008 by ${FOUNDER.name}. ` +
      `It has ${stat('Years of experience')} years of experience, ${stat('Projects delivered')} projects delivered and ${stat('Families served')} families served; its largest project covers ${stat('Our largest project')}.`,
    '',
    '## Projects',
    ...projects.map((p) => `- [${p.name}](${absoluteUrl(`/projects/${p.id}`)}): ${p.location || 'Chengalpattu'}.` +
        (p.id === 'green-paradise' ? ` Villa plots of ${GREEN_PARADISE_PLOT_RANGE}. Map: ${GREEN_PARADISE_MAPS_URL}` : '')),
    ...projects.map((p) => `- [${p.name} 3D plot layout](${absoluteUrl(`/projects/${p.id}/plots`)}): live availability, size and facing of every plot`),
    '',
    '## Company',
    `- [About ${SITE_NAME}](${absoluteUrl('/about')})`,
    `- [Founder: ${FOUNDER.name}](${absoluteUrl('/founder')})`,
    `- [All projects](${absoluteUrl('/projects')})`,
    `- [Amenities](${absoluteUrl('/amenities')})`,
    `- [Brochures](${absoluteUrl('/brochures')})`,
    '',
    '## Contact',
    `- Office: ${BRANCH_OFFICE}`,
    ...phones.map((p) => `- Phone / WhatsApp: ${p}`),
    ...(email ? [`- Email: ${email}`] : []),
    `- [Contact page](${absoluteUrl('/contact')}) · [Book a site visit](${absoluteUrl('/enquire')})`,
    `- Facebook: ${FACEBOOK_URL} · Instagram: ${INSTAGRAM_URL} · YouTube: ${YOUTUBE_URL}`,
    '',
    '## Buyer guides and calculators',
    ...GUIDES.map((g) => `- [${g.title}](${absoluteUrl(g.href)})`),
    `- [Plot loan EMI calculator](${absoluteUrl('/emi-calculator')})`,
    ...TOOLS.filter((t) => t.href.startsWith('/tools/')).map((t) => `- [${t.title}](${absoluteUrl(t.href)})`),
    '',
    `Website: ${SITE_URL}`,
    '',
  ];

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
