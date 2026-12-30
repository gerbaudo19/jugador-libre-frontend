'use client';

import React from 'react';
import Link from 'next/link';
import { Article } from '../../../data/articles';
import { useLanguage } from '@/context/LanguageContext';
import { translateArticleCategory } from '@/i18n/football-taxonomy';
import { formatDateLongAR } from '@/utils/date';
import { AdSlot } from '@/components/ads/AdSlot';
import {
  ChevronRight,
  Clock,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  Trophy,
  User,
} from 'lucide-react';

export interface ArticleEnTranslation {
  title: string;
  description: string;
  author: string;
  content: string;
}

interface ArticleDetailClientProps {
  article: Article;
  articleEn?: ArticleEnTranslation;
  relatedArticles: Article[];
  relatedEnTitles?: Record<string, string>;
}

// Inline formatting helper for links and bold (preserves recursive bold + link support)
function formatInlineText(text: string): React.ReactNode {
  const tokens: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    const linkMatch = remaining.match(/\[([^\]]+)\]\(([^)]+)\)/);
    const boldMatch = remaining.match(/\*\*([^*]+)\*\*/);
    const italicMatch = remaining.match(/(?<!\*)\*([^*]+)\*(?!\*)/);

    let nextMatchIndex = -1;
    let matchType: 'link' | 'bold' | 'italic' | null = null;
    let matchLength = 0;
    let matchData: any = null;

    if (linkMatch && (nextMatchIndex === -1 || linkMatch.index! < nextMatchIndex)) {
      nextMatchIndex = linkMatch.index!;
      matchType = 'link';
      matchLength = linkMatch[0].length;
      matchData = { text: linkMatch[1], href: linkMatch[2] };
    }

    if (boldMatch && (nextMatchIndex === -1 || boldMatch.index! < nextMatchIndex)) {
      nextMatchIndex = boldMatch.index!;
      matchType = 'bold';
      matchLength = boldMatch[0].length;
      matchData = { text: boldMatch[1] };
    }

    if (italicMatch && (nextMatchIndex === -1 || italicMatch.index! < nextMatchIndex)) {
      nextMatchIndex = italicMatch.index!;
      matchType = 'italic';
      matchLength = italicMatch[0].length;
      matchData = { text: italicMatch[1] };
    }

    if (matchType === null) {
      tokens.push(remaining);
      break;
    }

    if (nextMatchIndex > 0) {
      tokens.push(remaining.slice(0, nextMatchIndex));
    }

    if (matchType === 'link') {
      const cleanLabel = String(matchData.text).replace(/^\*\*|\*\*$/g, '');
      tokens.push(
        <Link
          key={`l-${key++}`}
          href={matchData.href.replace('https://jugadorlibre.com', '') || '/'}
          className="text-[#ECEAE4] font-semibold underline decoration-[#22C55E] decoration-2 underline-offset-4 hover:text-[#22C55E] transition-colors"
        >
          {cleanLabel}
        </Link>
      );
    } else if (matchType === 'bold') {
      tokens.push(
        <strong key={`b-${key++}`} className="font-semibold text-[#ECEAE4]">
          {formatInlineText(matchData.text)}
        </strong>
      );
    } else if (matchType === 'italic') {
      tokens.push(
        <em key={`i-${key++}`} className="italic text-[#ECEAE4]">
          {formatInlineText(matchData.text)}
        </em>
      );
    }

    remaining = remaining.slice(nextMatchIndex + matchLength);
  }

  return tokens.length === 1 ? tokens[0] : <>{tokens}</>;
}

// Editorial Markdown to JSX renderer on dark obsidian/slate chapter
function renderMarkdownContent(content: string) {
  // Remove H1 line because it is rendered in page header
  const lines = content.replace(/^#\s+.+\n*/m, '').split('\n');
  const elements: React.ReactNode[] = [];
  let currentKey = 0;
  let h2Count = 0;
  let inList = false;
  let listItems: React.ReactNode[] = [];
  let inTable = false;
  let tableRows: string[][] = [];

  const flushList = () => {
    if (inList && listItems.length > 0) {
      elements.push(
        <ul
          key={`ul-${currentKey++}`}
          className="list-disc pl-6 space-y-2.5 my-5 text-[#D2D8D4] text-base sm:text-[17px] leading-[1.75] marker:text-[#22C55E]"
        >
          {listItems}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  const flushTable = () => {
    if (inTable && tableRows.length > 0) {
      const header = tableRows[0];
      const rows = tableRows.slice(2); // Skip separator row
      elements.push(
        <div
          key={`table-${currentKey++}`}
          role="region"
          tabIndex={0}
          aria-label="Tabla de artículo"
          className="overflow-x-auto my-8 border border-white/[0.12] rounded-none"
        >
          <table className="min-w-full text-sm text-left divide-y divide-white/[0.12]">
            <thead className="bg-[#0A0D0C] font-semibold text-[#ECEAE4]">
              <tr>
                {header.map((col, idx) => (
                  <th key={idx} className="px-4 py-3.5">
                    {formatInlineText(col.trim())}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.08] bg-[#121715] text-[#D2D8D4]">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-[#121715]' : 'bg-[#0E1311]'}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-3 text-[#D2D8D4]">
                      {formatInlineText(cell.trim())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
      inTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      flushList();
      flushTable();
      continue;
    }

    // Markdown Table
    if (line.startsWith('|') && line.endsWith('|')) {
      flushList();
      inTable = true;
      const cols = line
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim());
      tableRows.push(cols);
      continue;
    } else {
      flushTable();
    }

    // Horizontal Rule
    if (line === '---' || line === '***') {
      flushList();
      elements.push(<hr key={currentKey++} className="border-t border-white/[0.09] my-8" />);
      continue;
    }

    // Inline Markdown Image: ![alt](src)
    const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      flushList();
      elements.push(
        <figure key={currentKey++} className="my-8 border border-white/[0.09] bg-[#0E1311]">
          <img
            src={imgMatch[2]}
            alt={imgMatch[1] || 'Imagen ilustrativa de Jugador Libre'}
            loading="lazy"
            className="w-full aspect-[16/9] object-cover"
          />
          {imgMatch[1] && (
            <figcaption className="px-4 py-2.5 text-xs font-mono text-[#9AA39E] border-t border-white/[0.08]">
              {imgMatch[1]}
            </figcaption>
          )}
        </figure>
      );
      continue;
    }

    // Headers
    if (line.startsWith('## ')) {
      flushList();
      h2Count += 1;
      if (h2Count === 3 && elements.length >= 4) {
        elements.push(<AdSlot key={`ad-mid-${currentKey++}`} format="in-article" />);
      }
      elements.push(
        <h2
          key={currentKey++}
          className="jl-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-[1.08] text-[#ECEAE4] mt-12 mb-4 pt-6 border-t border-white/[0.09] scroll-mt-20"
        >
          {formatInlineText(line.replace('## ', ''))}
        </h2>
      );
      continue;
    }

    if (line.startsWith('### ')) {
      flushList();
      elements.push(
        <h3
          key={currentKey++}
          className="jl-display text-xl sm:text-2xl font-bold tracking-[-0.02em] leading-[1.14] text-[#ECEAE4] mt-8 mb-3"
        >
          {formatInlineText(line.replace('### ', ''))}
        </h3>
      );
      continue;
    }

    // Callout / Blockquote
    if (line.startsWith('> ')) {
      flushList();
      const quoteText = line.replace(/^>\s*/, '');
      elements.push(
        <blockquote
          key={currentKey++}
          className="my-7 p-5 sm:p-6 rounded-none bg-[#0E1311] border border-white/[0.09] border-l-2 border-l-[#22C55E] text-[#ECEAE4] text-base sm:text-[17px] leading-[1.7]"
        >
          {formatInlineText(quoteText)}
        </blockquote>
      );
      continue;
    }

    // Unordered List item
    if (line.startsWith('- ') || line.startsWith('* ')) {
      inList = true;
      listItems.push(
        <li key={currentKey++}>
          {formatInlineText(line.replace(/^[-*]\s+/, ''))}
        </li>
      );
      continue;
    }

    // Ordered List item
    if (/^\d+\.\s+/.test(line)) {
      flushList();
      elements.push(
        <p
          key={currentKey++}
          className="text-[#D2D8D4] text-base sm:text-[17px] leading-[1.75] pl-4 border-l-2 border-[#22C55E]/40 mb-3 font-medium"
        >
          {formatInlineText(line)}
        </p>
      );
      continue;
    }

    // Standard Paragraph
    flushList();
    elements.push(
      <p
        key={currentKey++}
        className="text-[#D2D8D4] text-base sm:text-[17px] leading-[1.75] mb-5"
      >
        {formatInlineText(line)}
      </p>
    );
  }

  flushList();
  flushTable();
  return elements;
}

export function ArticleDetailClient({
  article,
  articleEn,
  relatedArticles,
  relatedEnTitles,
}: ArticleDetailClientProps) {
  const { locale, isEn, tx } = useLanguage();

  const displayTitle = isEn && articleEn ? articleEn.title : article.title;
  const displayDescription = isEn && articleEn ? articleEn.description : article.description;
  const displayAuthor = isEn && articleEn ? articleEn.author : article.author;
  const displayContent = isEn && articleEn ? articleEn.content : article.content;

  return (
    <div className="min-h-screen bg-[#0A0D0C] text-[#ECEAE4]">
      {/* Capítulo 1: Cabecera Editorial Oscura */}
      <header className="bg-[#0A0D0C] border-b border-white/10 py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#9AA39E] font-mono">
            <Link href="/" className="hover:text-[#ECEAE4] transition-colors">
              {tx('Inicio', 'Home')}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#9AA39E]" />
            <Link href="/articulos" className="hover:text-[#ECEAE4] transition-colors">
              {tx('Artículos', 'Articles')}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#9AA39E]" />
            <span className="text-[#ECEAE4] truncate max-w-xs sm:max-w-md">
              {displayTitle}
            </span>
          </nav>

          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#9AA39E] border-y border-white/10 py-3">
              <span className="uppercase tracking-[0.12em] text-[#22C55E] font-semibold">
                {translateArticleCategory(article.category, locale)}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {tx('Lectura:', 'Read time:')}{' '}
                {article.readTime.replace('min', tx('min', 'min read'))}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5" />
                {tx('Actualizado:', 'Updated:')}{' '}
                {formatDateLongAR(article.publishedAt, '', locale)}
              </span>
            </div>

            <h1 className="jl-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
              {displayTitle}
            </h1>

            <p className="text-base sm:text-xl text-[#A0A8A3] leading-relaxed max-w-[65ch]">
              {displayDescription}
            </p>

            <div className="pt-2 text-xs font-mono text-[#A0A8A3]">
              {tx('Redacción deportiva:', 'Editorial desk:')}{' '}
              <span className="text-[#ECEAE4]">{displayAuthor}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Capítulo 2: Cuerpo de Lectura en Obsidiana y Pizarra Oscura Unificada */}
      <section className="bg-[#0A0D0C] text-[#ECEAE4] py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <article className="max-w-4xl mx-auto bg-[#121715] border border-white/[0.09] p-6 sm:p-12">
          {article.coverImage && (
            <figure className="-mx-6 -mt-6 sm:-mx-12 sm:-mt-12 mb-10 border-b border-white/[0.09] bg-[#0E1311]">
              <img
                src={article.coverImage}
                alt={article.coverAlt || displayTitle}
                className="w-full aspect-[16/9] object-cover"
              />
              {article.coverAlt && (
                <figcaption className="px-6 sm:px-12 py-3 text-xs font-mono text-[#9AA39E] border-t border-white/[0.06]">
                  {article.coverAlt}
                </figcaption>
              )}
            </figure>
          )}
          <div className="max-w-[68ch] mx-auto">
            {article.videoUrl && (
              <div className="mb-8 border border-white/[0.12] bg-[#0E1311]">
                <div className="px-4 py-2.5 border-b border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#22C55E]">
                  <span>{tx('VIDEO EXPLICATIVO', 'EXPLAINER VIDEO')}</span>
                  {article.videoTitle && (
                    <span className="text-[#A0A8A3] truncate ml-3">{article.videoTitle}</span>
                  )}
                </div>
                <div className="aspect-video w-full">
                  <iframe
                    src={article.videoUrl}
                    title={article.videoTitle || displayTitle}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>
              </div>
            )}
            <AdSlot format="horizontal" className="mb-8" />
            {renderMarkdownContent(displayContent)}
            <AdSlot format="in-article" className="mt-10 mb-2" />
          </div>
        </article>
      </section>

      {/* Capítulo 3: Conversión Directa y Notas Relacionadas en Obsidiana */}
      <section className="bg-[#0A0D0C] text-[#ECEAE4] border-t border-white/10 py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-14">
          {/* Bloque Arquitectónico de Acción */}
          <div className="bg-[#121715] border border-white/10 rounded-none p-7 sm:p-12 space-y-8">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#22C55E]">
                {tx('Oportunidad deportiva directa', 'Direct football opportunity')}
              </p>
              <h2 className="jl-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
                {tx(
                  '¿Buscas club o quieres presentarte a pruebas oficiales de fútbol?',
                  'Looking for a club or ready to attend official football trials?'
                )}
              </h2>
              <p className="text-[15px] sm:text-base text-[#9AA39E] leading-relaxed">
                {tx('En ', 'At ')}
                <strong className="text-[#ECEAE4]">Jugador Libre</strong>
                {tx(
                  ' conectamos directamente a futbolistas con clubes, entrenadores y academias registradas sin intermediarios ni costos.',
                  ' we connect players directly with registered clubs, coaches, and academies with zero intermediaries or fees.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/10 border border-white/10">
              <div className="bg-[#0A0D0C] p-6 sm:p-7 flex flex-col justify-between space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-[#ECEAE4] text-base">
                    <User className="w-4 h-4 text-[#22C55E]" />
                    <span>{tx('Para futbolistas libres', 'For free-agent players')}</span>
                  </div>
                  <p className="text-sm text-[#9AA39E] leading-relaxed">
                    {tx(
                      'Arma tu Ficha Técnica digital con biometría, trayectoria, videos de jugadas y credencial con código QR.',
                      'Build your digital Player Profile with biometrics, club history, highlight reels, and a QR credential.'
                    )}
                  </p>
                </div>
                <Link
                  href="/registro"
                  className="jl-btn jl-btn--pitch w-full py-3 px-4 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <span>{tx('Crear mi ficha gratis', 'Create my free profile')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="bg-[#0A0D0C] p-6 sm:p-7 flex flex-col justify-between space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-[#ECEAE4] text-base">
                    <Trophy className="w-4 h-4 text-[#22C55E]" />
                    <span>{tx('Convocatorias abiertas', 'Open trials & vacancies')}</span>
                  </div>
                  <p className="text-sm text-[#9AA39E] leading-relaxed">
                    {tx(
                      'Explora las pruebas activas de clubes de AFA, ligas regionales e instituciones formativas.',
                      'Explore active trials across AFA clubs, regional leagues, and youth academies.'
                    )}
                  </p>
                </div>
                <Link
                  href="/empleos"
                  className="w-full py-3 px-4 rounded-none bg-[#121715] hover:bg-white/[0.06] border border-white/15 text-[#ECEAE4] font-semibold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <span>{tx('Explorar convocatorias', 'Explore open trials')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Artículos Relacionados */}
          {relatedArticles.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="jl-display text-2xl font-bold tracking-[-0.03em] text-[#ECEAE4]">
                  {tx('Lecturas y guías relacionadas', 'Related guides & articles')}
                </h3>
                <Link
                  href="/articulos"
                  className="text-xs font-mono text-[#9AA39E] hover:text-[#ECEAE4] transition-colors"
                >
                  {tx('Ver archivo completo →', 'View full archive →')}
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 border border-white/10">
                {relatedArticles.map((rel, idx) => (
                  <Link
                    key={rel.slug}
                    href={`/articulos/${rel.slug}`}
                    className="bg-[#121715] hover:bg-[#171E1B] rounded-none p-6 transition-colors flex flex-col justify-between group text-[#ECEAE4]"
                  >
                    <div className="space-y-3">
                      <span className="text-xs font-mono uppercase tracking-[0.08em] text-[#9AA39E] block">
                        0{idx + 1} / {translateArticleCategory(rel.category, locale)}
                      </span>
                      <h4 className="jl-display font-bold text-lg tracking-[-0.02em] leading-[1.15] text-[#ECEAE4] group-hover:text-[#22C55E] transition-colors line-clamp-3">
                        {isEn && relatedEnTitles?.[rel.slug] ? relatedEnTitles[rel.slug] : rel.title}
                      </h4>
                    </div>
                    <span className="text-xs font-medium text-[#ECEAE4] group-hover:text-[#22C55E] flex items-center gap-1.5 mt-6 pt-4 border-t border-white/10">
                      <span>{tx('Leer artículo', 'Read article')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
