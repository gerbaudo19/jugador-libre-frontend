import { safeJsonLd } from '../../../lib/json-ld';
import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ARTICLES, getArticleBySlug } from '../../../data/articles';
import { ARTICLES_EN_META } from '../../../data/articles-en-meta';
import { ARTICLES_EN_CONTENT } from '../../../data/articles-en-content';
import { ArticleDetailClient } from './ArticleDetailClient';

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

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jugadorlibre.com';
  const url = `${baseUrl}/articulos/${article.slug}`;

  // Truncate cleanly so title <= 58 chars total
  const suffix = ' | Jugador Libre';
  const maxBody = 58 - suffix.length; // 42 chars
  let shortTitle = article.title.trim();
  if (shortTitle.length > maxBody) {
    shortTitle = shortTitle.slice(0, maxBody);
    const lastSpace = shortTitle.lastIndexOf(' ');
    if (lastSpace > 20) shortTitle = shortTitle.slice(0, lastSpace);
  }
  const cleanTitle = `${shortTitle}${suffix}`;

  // Truncate cleanly so description <= 152 chars total
  let cleanDesc = article.description.trim();
  if (cleanDesc.length > 152) {
    cleanDesc = cleanDesc.slice(0, 149);
    const lastSpace = cleanDesc.lastIndexOf(' ');
    if (lastSpace > 100) cleanDesc = cleanDesc.slice(0, lastSpace);
    cleanDesc += '...';
  }

  return {
    title: { absolute: cleanTitle },
    description: cleanDesc,
    keywords: [
      article.category.toLowerCase(),
      'fútbol',
      'futbolistas libres',
      'pruebas de fútbol',
      'scouting deportivo',
      'ficha técnica',
      'convocatorias afa',
    ],
    authors: [{ name: article.author, url: baseUrl }],
    alternates: {
      canonical: url,
      languages: {
        'es-AR': url,
        es: url,
        en: `${url}?lang=en`,
        'x-default': url,
      },
    },
    openGraph: {
      type: 'article',
      locale: 'es_AR',
      url,
      siteName: 'Jugador Libre',
      title: cleanTitle,
      description: cleanDesc,
      publishedTime: article.publishedAt,
      authors: [article.author],
      section: article.category,
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: cleanTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: cleanTitle,
      description: cleanDesc,
      images: [`${baseUrl}/og-image.png`],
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

  // Schema.org Article / BlogPosting JSON-LD
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.description,
    image: `${baseUrl}/og-image.png`,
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
