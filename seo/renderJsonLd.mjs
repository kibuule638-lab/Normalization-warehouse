import { SITE_CONFIG } from './site.config.mjs';

function absoluteUrl(pathOrUrl) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = SITE_CONFIG.SITE_URL.replace(/\/+$/, '');
  const rel = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${rel}`;
}

function stripTags(html) {
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts Q&A pairs verbatim from the visible FAQ <details> section.
 * Returns [] if no FAQ section is present so FAQPage schema is never fabricated.
 */
export function extractVisibleFaqs(html) {
  const faqHeadingRe = /<h2[^>]*>[\s\S]*?Frequently asked questions[\s\S]*?<\/h2>([\s\S]*?)(?=<h2\b|<aside\b|<\/article>|<section\b|$)/i;
  const match = html.match(faqHeadingRe);
  if (!match) return [];
  const sectionHtml = match[1];
  const faqs = [];
  for (const dm of sectionHtml.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi)) {
    const q = stripTags(dm[1]);
    const a = stripTags(dm[2]);
    if (q && a) {
      faqs.push({
        '@type': 'Question',
        name: q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: a,
        },
      });
    }
  }
  return faqs;
}

function authorPerson() {
  return {
    '@type': 'Person',
    '@id': `${absoluteUrl('/about/')}#author`,
    name: SITE_CONFIG.AUTHOR_NAME,
    jobTitle: SITE_CONFIG.AUTHOR_ROLE,
    url: absoluteUrl('/about/'),
    email: `mailto:${SITE_CONFIG.CONTACT_EMAIL}`,
  };
}

function websiteRef() {
  return {
    '@type': 'WebSite',
    '@id': `${absoluteUrl('/')}#website`,
    name: SITE_CONFIG.SITE_NAME,
    url: absoluteUrl('/'),
  };
}

function breadcrumbList(label, pagePath) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: absoluteUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: label,
        item: absoluteUrl(pagePath),
      },
    ],
  };
}

export function buildHomeJsonLd({ title, description, updated, ogImagePath, faqs = [] }) {
  const graph = [
    {
      ...websiteRef(),
      description,
      inLanguage: 'en',
      publisher: authorPerson(),
    },
    {
      '@type': 'LearningResource',
      name: SITE_CONFIG.SITE_NAME,
      headline: title,
      description,
      url: absoluteUrl('/'),
      image: absoluteUrl(ogImagePath || SITE_CONFIG.DEFAULT_OG_IMAGE.path),
      dateModified: updated,
      inLanguage: 'en',
      isAccessibleForFree: true,
      educationalLevel: 'Beginner',
      author: authorPerson(),
    },
  ];
  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs,
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function buildAppJsonLd({ title, description, updated, ogImagePath }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_CONFIG.SITE_NAME,
    alternateName: title,
    url: absoluteUrl('/app/'),
    description,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any (web browser)',
    browserRequirements: 'Requires JavaScript and WebGL',
    image: absoluteUrl(ogImagePath || SITE_CONFIG.DEFAULT_OG_IMAGE.path),
    dateModified: updated,
    inLanguage: 'en',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author: authorPerson(),
  };
}

export function buildArticleJsonLd({
  slug,
  title,
  h1,
  description,
  breadcrumbLabel,
  published,
  updated,
  ogImagePath,
  faqs = [],
}) {
  const pageUrl = absoluteUrl(`/${slug}/`);
  const graph = [
    {
      '@type': 'TechArticle',
      headline: h1 || title,
      name: title,
      description,
      url: pageUrl,
      mainEntityOfPage: pageUrl,
      image: absoluteUrl(ogImagePath || SITE_CONFIG.DEFAULT_OG_IMAGE.path),
      datePublished: published || updated,
      dateModified: updated,
      inLanguage: 'en',
      isAccessibleForFree: true,
      author: authorPerson(),
      publisher: authorPerson(),
      isPartOf: websiteRef(),
    },
    breadcrumbList(breadcrumbLabel || h1 || title, `/${slug}/`),
  ];
  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs,
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function buildQuizJsonLd({
  slug,
  title,
  h1,
  description,
  breadcrumbLabel,
  updated,
  ogImagePath,
  questions,
}) {
  const pageUrl = absoluteUrl(`/${slug}/`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Quiz',
        name: h1 || title,
        description,
        url: pageUrl,
        image: absoluteUrl(ogImagePath || SITE_CONFIG.DEFAULT_OG_IMAGE.path),
        dateModified: updated,
        inLanguage: 'en',
        isAccessibleForFree: true,
        educationalLevel: 'Beginner',
        numberOfQuestions: questions.length,
        author: authorPerson(),
        isPartOf: websiteRef(),
      },
      breadcrumbList(breadcrumbLabel || h1 || title, `/${slug}/`),
    ],
  };
}

export function buildGlossaryJsonLd({
  slug,
  title,
  h1,
  description,
  breadcrumbLabel,
  updated,
  ogImagePath,
  items,
}) {
  const pageUrl = absoluteUrl(`/${slug}/`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DefinedTermSet',
        name: h1 || title,
        description,
        url: pageUrl,
        image: absoluteUrl(ogImagePath || SITE_CONFIG.DEFAULT_OG_IMAGE.path),
        dateModified: updated,
        inLanguage: 'en',
        hasDefinedTerm: items.map((item) => ({
          '@type': 'DefinedTerm',
          name: item.term,
          description: item.plainDefinition,
          url: `${pageUrl}#${item.id}`,
        })),
      },
      breadcrumbList(breadcrumbLabel || h1 || title, `/${slug}/`),
    ],
  };
}

export function buildSimplePageJsonLd({
  slug,
  pageType = 'WebPage',
  title,
  h1,
  description,
  breadcrumbLabel,
  updated,
  ogImagePath,
}) {
  const pageUrl = absoluteUrl(`/${slug}/`);
  const entity = {
    '@type': pageType,
    name: h1 || title,
    description,
    url: pageUrl,
    image: absoluteUrl(ogImagePath || SITE_CONFIG.DEFAULT_OG_IMAGE.path),
    dateModified: updated,
    inLanguage: 'en',
    isPartOf: websiteRef(),
  };
  if (pageType === 'AboutPage') {
    entity.mainEntity = authorPerson();
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [entity, breadcrumbList(breadcrumbLabel || h1 || title, `/${slug}/`)],
  };
}

export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
