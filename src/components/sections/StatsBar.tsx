import { Award, Home, LandPlot, Users } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { IconTile } from '@/components/ui/IconTile';
import { CountUp } from '@/components/motion/CountUp';
import { STATS } from '@/lib/company';

const ICONS = [Award, Home, Users, LandPlot];

/** Four headline numbers on a white card that overlaps the section above. */
export function StatsBar({ overlap = true }: { overlap?: boolean }) {
  return (
    <div className={overlap ? 'relative z-10 -mt-10 sm:-mt-12' : 'relative'}>
      <Container>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[24px] bg-sand-200 shadow-[0_30px_60px_-30px_rgba(13,40,68,0.35)] ring-1 ring-navy-900/10 lg:grid-cols-4">
          {STATS.map((s, i) => {
            const Icon = ICONS[i];
            return (
              <div key={s.label} data-reveal="up" style={{ ['--d' as string]: `${i * 80}ms` }} className="flex items-center gap-4 bg-white p-5 sm:p-7">
                <IconTile size="md" className="hidden sm:inline-grid">
                  <Icon size={22} strokeWidth={1.8} />
                </IconTile>
                <div>
                  <dd className="font-display text-3xl font-semibold leading-none text-navy-900 sm:text-4xl">
                    <CountUp to={s.value} />
                    {s.suffix === '+' ? (
                      <span className="text-gold-500">+</span>
                    ) : (
                      <span className="ml-1.5 font-sans text-sm font-semibold text-gold-600 sm:text-base">{s.suffix.trim()}</span>
                    )}
                  </dd>
                  <dt className="mt-1.5 text-xs leading-snug text-charcoal-700 sm:text-sm">{s.label}</dt>
                </div>
              </div>
            );
          })}
        </dl>
      </Container>
    </div>
  );
}
