import NextImage, { type ImageProps } from 'next/image';
import previews from '@/lib/image-blur.json';

const BLUR = previews as Record<string, string>;

/**
 * next/image with an instant blurred preview: every photo in public/img and
 * public/brochures has a tiny blurred copy (made by scripts/image-variants.mjs),
 * shown straight away while the real photo downloads. So on a slow phone a
 * soft version of the picture is there at once, instead of an empty or dark
 * box, and it sharpens when the photo arrives. Logos and remote images are
 * passed through unchanged.
 */
export default function Img(props: ImageProps) {
  const data = typeof props.src === 'string' ? BLUR[props.src] : undefined;
  if (!data || props.placeholder) return <NextImage {...props} />;
  return <NextImage placeholder="blur" blurDataURL={data} {...props} />;
}
