import { permanentRedirect } from 'next/navigation';

/** Short link: vishthawpromoter.com/green-paradise opens the project page. */
export default function GreenParadiseShortLink() {
  permanentRedirect('/projects/green-paradise');
}
