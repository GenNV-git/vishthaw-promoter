import Link from 'next/link';
import { cn } from '@/lib/utils/cn';

/*
 * Vishthaw buttons: solid logo blue (#106CB6) with white text and a soft
 * blue shadow, slightly rounded - the look of the brand's existing site.
 * "gold" is the yellow accent for one key action per screen.
 */
const base =
  'inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-[15px] font-semibold transition-all duration-300 ease-premium disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-offset-2';

const primary =
  'bg-brand-600 text-white shadow-[0_10px_24px_-10px_rgba(16,108,182,0.75)] hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-[0_16px_30px_-12px_rgba(16,108,182,0.8)]';

const variants = {
  primary,
  // kept for older call sites: "navy" now means the brand-blue primary
  navy: primary,
  gold: 'bg-gold-500 text-navy-950 shadow-[0_10px_24px_-10px_rgba(249,197,31,0.7)] hover:-translate-y-0.5 hover:bg-gold-400',
  outlineLight: 'border border-white/50 bg-white/5 text-white backdrop-blur hover:bg-white hover:text-brand-700',
  outlineDark: 'border-2 border-brand-600 bg-white text-brand-600 hover:bg-brand-600 hover:text-white',
  white: 'bg-white text-navy-900 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.35)] hover:-translate-y-0.5 hover:bg-sand-100',
  ghost: 'px-2 text-brand-600 hover:text-brand-700',
} as const;

type Variant = keyof typeof variants;

interface CommonProps {
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
  fullWidth?: boolean;
}

type ButtonProps = CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type AnchorProps = CommonProps & {
  href: string;
  external?: boolean;
};

export function Button(props: ButtonProps | AnchorProps) {
  const { variant = 'primary', className, children, fullWidth } = props;
  // Older call sites asked for pill buttons; the brand uses soft corners.
  const own = className?.replace(/\brounded-full\b/g, '');
  const classes = cn(base, variants[variant], fullWidth && 'w-full', own);

  if ('href' in props && props.href) {
    const { href, external } = props;
    if (external) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  const { variant: _v, className: _c, fullWidth: _f, children: _ch, ...rest } = props as ButtonProps;
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
