import { safeJsonLd } from '../../../lib/json-ld';
import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ARTICLES, getArticleBySlug } from '../../../data/articles';
import { ARTICLES_EN_META } from '../../../data/articles-en-meta';
import { ARTICLES_EN_CONTENT } from '../../../data/articles-en-content';
import { BreadcrumbTrail } from '../../../components/seo/BreadcrumbTrail';
import { ArticleDetailClient } from './ArticleDetailClient';
import {
  buildLanguageAlternates,
  buildLocalizedUrl,
  getOgLocale,
  getServerLocale,
  pickLocalized,
} from '../../../i18n/seo';
import { localizePathname } from '../../../i18n/types';

export const dynamic = 'force-dynamic';

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

function extractFaqPairsFromMarkdown(markdown: string): Array<{ question: string; answer: string }> {
  const lines = markdown.split('\n');
  const pairs: Array<{ question: string; answer: string }> = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const h3Match = line.match(/^###\s+([¿?].+\?)\s*$/);
    const bulletMatch = line.match(/^-\s+\*\*([¿?].+\?)\*\*\s*$/);
    const rawQuestion = h3Match?.[1] || bulletMatch?.[1];
    if (!rawQuestion) continue;

    const answerLines: string[] = [];
    for (let j = i + 1; j < lines.length; j++) {
      const next = lines[j].trim();
      if (!next && answerLines.length === 0) continue;
      if (
        next.startsWith('#') ||
        next.startsWith('---') ||
        next.startsWith('>') ||
        next.startsWith('- **¿') ||
        next.startsWith('- **?')
      ) {
        break;
      }
      if (!next && answerLines.length > 0) break;
      const cleaned = next
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .trim();
      if (cleaned) answerLines.push(cleaned);
    }

    const answer = answerLines.join(' ').trim();
    if (rawQuestion.length >= 10 && answer.length >= 25) {
      pairs.push({ question: rawQuestion, answer });
    }
    if (pairs.length >= 6) break;
  }

  return pairs;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const article = getArticleBySlug(params.slug);
  if (!article) return {};

  const locale = getServerLocale();
  const enMeta = locale === 'en' ? ARTICLES_EN_META[article.slug] : undefined;
  const rawTitle = (enMeta?.title || article.title).trim();
  const rawDesc = (enMeta?.description || article.description).trim();

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const alternates = buildLanguageAlternates(`/articulos/${article.slug}`, locale, baseUrl);
  const url = alternates.canonical;

  // Truncate cleanly so title <= 62 chars total without dangling prepositions or commas
  const suffix = ' | Jugador Libre';
  const maxBody = 62 - suffix.length; // 46 chars
  let shortTitle = rawTitle;
  if (shortTitle.length > maxBody) {
    shortTitle = shortTitle.slice(0, maxBody);
    const lastSpace = shortTitle.lastIndexOf(' ');
    if (lastSpace > 20) shortTitle = shortTitle.slice(0, lastSpace);
    shortTitle = shortTitle
      .replace(/[,:;\-–—/]+$/, '')
      .replace(/\s+(de|del|en|y|e|o|a|para|con|por|el|la|los|las)$/i, '')
      .trim();
  }
  const cleanTitle = `${shortTitle}${suffix}`;

  // Truncate cleanly so description <= 152 chars total
  let cleanDesc = rawDesc;
  if (cleanDesc.length > 152) {
    cleanDesc = cleanDesc.slice(0, 149);
    const lastSpace = cleanDesc.lastIndexOf(' ');
    if (lastSpace > 100) cleanDesc = cleanDesc.slice(0, lastSpace);
    cleanDesc += '...';
  }

  const resolvedImageUrl = article.coverImage
    ? article.coverImage.startsWith('http')
      ? article.coverImage
      : `${baseUrl}${article.coverImage}`
    : `${baseUrl}/og-image.png`;

  return {
    title: { absolute: cleanTitle },
    description: cleanDesc,
    keywords: [
      article.category.toLowerCase(),
      'fútbol',
      'futbolistas libres',
      'pruebas de fútbol',
      'visorías de fútbol',
      'football trials',
      'free agent soccer',
      'scouting deportivo',
    ],
    authors: [{ name: enMeta?.author || article.author, url: baseUrl }],
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      type: 'article',
      locale: getOgLocale(locale),
      url,
      siteName: 'Jugador Libre',
      title: cleanTitle,
      description: cleanDesc,
      publishedTime: article.publishedAt,
      authors: [enMeta?.author || article.author],
      section: article.category,
      images: [
        {
          url: resolvedImageUrl,
          width: 1200,
          height: 675,
          alt: article.coverAlt || cleanTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: cleanTitle,
      description: cleanDesc,
      images: [resolvedImageUrl],
    },
  };
}

export default function ArticleDetailPage({ params }: ArticlePageProps) {
  const article = getArticleBySlug(params.slug);
  if (!article) {
    notFound();
  }

  const locale = getServerLocale();
  const enMeta = ARTICLES_EN_META[article.slug];
  const enContent = ARTICLES_EN_CONTENT[article.slug];
  const activeTitle = locale === 'en' && enMeta?.title ? enMeta.title : article.title;
  const activeDesc = locale === 'en' && enMeta?.description ? enMeta.description : article.description;
  const activeMarkdown = locale === 'en' && enContent ? enContent : article.content;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const articleUrl = buildLocalizedUrl(`/articulos/${article.slug}`, locale, baseUrl);
  const jsonLdImage = article.coverImage
    ? article.coverImage.startsWith('http')
      ? article.coverImage
      : `${baseUrl}${article.coverImage}`
    : `${baseUrl}/og-image.png`;

  // Schema.org Article / BlogPosting JSON-LD
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: activeTitle,
    description: activeDesc,
    image: jsonLdImage,
    author: {
      '@type': 'Organization',
      name: 'Jugador Libre',
      url: baseUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Jugador Libre',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/icon-512.png`,
      },
    },
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    inLanguage: locale === 'en' ? 'en' : 'es',
  };

  const faqPairs = extractFaqPairsFromMarkdown(activeMarkdown);
  const faqJsonLd =
    faqPairs.length >= 2
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqPairs.map((p) => ({
            '@type': 'Question',
            name: p.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: p.answer,
            },
          })),
        }
      : null;

  const breadcrumbItems = [
    {
      name: pickLocalized(locale, { es: 'Inicio', en: 'Home' }),
      href: localizePathname('/', locale),
      absoluteUrl: buildLocalizedUrl('/', locale, baseUrl),
    },
    {
      name: pickLocalized(locale, { es: 'Artículos', en: 'Articles' }),
      href: localizePathname('/articulos', locale),
      absoluteUrl: buildLocalizedUrl('/articulos', locale, baseUrl),
    },
    {
      name: activeTitle,
      href: localizePathname(`/articulos/${article.slug}`, locale),
      absoluteUrl: articleUrl,
    },
  ];

  // Deterministic related articles (same category first, then others)
  const sameCategory = ARTICLES.filter((a) => a.slug !== article.slug && a.category === article.category);
  const otherArticles = ARTICLES.filter((a) => a.slug !== article.slug && a.category !== article.category);
  const relatedArticles = [...sameCategory, ...otherArticles].slice(0, 3);

  const articleEn =
    enMeta && enContent
      ? {
          title: enMeta.title,
          description: enMeta.description,
          author: enMeta.author,
          content: enContent,
        }
      : undefined;

  const relatedEnTitles: Record<string, string> = {};
  for (const rel of relatedArticles) {
    const relMeta = ARTICLES_EN_META[rel.slug];
    if (relMeta?.title) {
      relatedEnTitles[rel.slug] = relMeta.title;
    }
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
        />
      )}
      <div className="bg-[#0A0D0C] border-b border-white/[0.06] px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-5xl mx-auto">
          <BreadcrumbTrail items={breadcrumbItems} />
        </div>
      </div>

      <ArticleDetailClient
        article={article}
        articleEn={articleEn}
        relatedArticles={relatedArticles}
        relatedEnTitles={relatedEnTitles}
      />
    </>
  );
}
