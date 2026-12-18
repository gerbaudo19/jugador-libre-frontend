import { safeJsonLd } from '../../../lib/json-ld';
import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ARTICLES, getArticleBySlug } from '../../../data/articles';
import { ARTICLES_EN_META } from '../../../data/articles-en-meta';
import { ARTICLES_EN_CONTENT } from '../../../data/articles-en-content';
import { ArticleDetailClient } from './ArticleDetailClient';
import {
  buildLanguageAlternates,
  getOgLocale,
  getServerLocale,
} from '../../../i18n/seo';

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

export async function generateStaticParams() {
  return ARTICLES.map((art) => ({
    slug: art.slug,
  }));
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

  // Truncate cleanly so title <= 58 chars total
  const suffix = ' | Jugador Libre';
  const maxBody = 58 - suffix.length; // 42 chars
  let shortTitle = rawTitle;
  if (shortTitle.length > maxBody) {
    shortTitle = shortTitle.slice(0, maxBody);
    const lastSpace = shortTitle.lastIndexOf(' ');
    if (lastSpace > 20) shortTitle = shortTitle.slice(0, lastSpace);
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

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const articleUrl = `${baseUrl}/articulos/${article.slug}`;
  const jsonLdImage = article.coverImage
    ? article.coverImage.startsWith('http')
      ? article.coverImage
      : `${baseUrl}${article.coverImage}`
    : `${baseUrl}/og-image.png`;

  // Schema.org Article / BlogPosting JSON-LD
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.description,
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
    inLanguage: 'es-AR',
  };

  // BreadcrumbList JSON-LD
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Artículos',
        item: `${baseUrl}/articulos`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: articleUrl,
      },
    ],
  };

  // Deterministic related articles (same category first, then others)
  const sameCategory = ARTICLES.filter((a) => a.slug !== article.slug && a.category === article.category);
  const otherArticles = ARTICLES.filter((a) => a.slug !== article.slug && a.category !== article.category);
  const relatedArticles = [...sameCategory, ...otherArticles].slice(0, 3);

  const enMeta = ARTICLES_EN_META[article.slug];
  const enContent = ARTICLES_EN_CONTENT[article.slug];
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />

      <ArticleDetailClient
        article={article}
        articleEn={articleEn}
        relatedArticles={relatedArticles}
        relatedEnTitles={relatedEnTitles}
      />
    </>
  );
}
