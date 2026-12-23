export const SITE_CONFIG = {
  // Live site URL (no trailing slash). Single source of truth for canonicals, OG, sitemap, and robots.txt.
  SITE_URL: 'https://normalization-warehouse.ai.studio',
  SITE_NAME: 'Normalization Warehouse',
  AUTHOR_NAME: 'Stanley',
  AUTHOR_ROLE: 'IT student and developer',
  CONTACT_EMAIL: 'kplar19@gmail.com',
  SOCIAL_URLS: [],
  THEME_COLOR_LIGHT: '#f8fafc',
  THEME_COLOR_DARK: '#020617',
  // Optional HTML-tag verification codes (set content value only, not the full <meta> tag)
  GOOGLE_SITE_VERIFICATION: '',
  BING_SITE_VERIFICATION: '',
  DEFAULT_OG_IMAGE: {
    path: '/og-default.png',
    width: 1200,
    height: 630,
    alt: 'Normalization Warehouse: learn 1NF, 2NF, and 3NF in an interactive 3D warehouse with live database tables.',
  },
  UPDATED_DATE: '2026-12-19',
};

export const FOUNDATION_PAGES = {
  home: {
    slug: '',
    path: '/',
    title: 'Interactive Database Normalization | Normalization Warehouse',
    description:
      'Learn database normalization from 0NF to 3NF using an interactive 3D warehouse and live tables built around a simple school-supplies shop.',
    ogType: 'website',
    robots: 'index,follow,max-image-preview:large',
    updated: '2026-12-19',
    includeInSitemap: true,
  },
  app: {
    slug: 'app',
    path: '/app/',
    title: '3D Normalization Trainer | Normalization Warehouse',
    description:
      'Arrange 3D shelves, unpack repeating groups, fix partial and transitive dependencies, test anomalies, and watch live SQL tables update.',
    ogType: 'website',
    robots: 'index,follow,max-image-preview:large',
    updated: '2026-12-19',
    includeInSitemap: true,
  },
  notFound: {
    slug: '404',
    path: '/404.html',
    title: 'Page Not Found | Normalization Warehouse',
    description:
      'The page you asked for could not be found. Return to the home page, open the 3D trainer, or jump to a normalization lesson.',
    ogType: 'website',
    robots: 'noindex',
    updated: '2026-12-19',
    includeInSitemap: false,
  },
};

export const CORE_LESSON_LINKS = [
  { href: '/first-normal-form-1nf/', label: 'First Normal Form (1NF)' },
  { href: '/second-normal-form-2nf/', label: 'Second Normal Form (2NF)' },
  { href: '/third-normal-form-3nf/', label: 'Third Normal Form (3NF)' },
];
