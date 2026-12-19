import { SocialSchema, type Social } from '@/lib/schemas';

const rawSocials: Social[] = [
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/gauravkr-void',
    external: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/gaurav-kumar-408b22374/',
    external: true,
  },
  {
    id: 'email',
    label: 'Email',
    href: 'mailto:raj852834@gmail.com',
    external: false,
  },
];

export const socials: Social[] = rawSocials.map((item) => SocialSchema.parse(item));
