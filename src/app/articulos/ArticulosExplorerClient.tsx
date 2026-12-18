'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Article, CATEGORIES } from '../../data/articles';
import { ARTICLES_EN_META } from '../../data/articles-en-meta';
import { useLanguage } from '@/context/LanguageContext';
import { translateArticleCategory } from '@/i18n/football-taxonomy';
import { formatDateShortAR } from '@/utils/date';
import { AdSlot } from '@/components/ads/AdSlot';
import { Search, Clock, ArrowUpRight, BookOpen, Filter } from 'lucide-react';

interface ArticulosExplorerClientProps {
  initialArticles: Article[];
}

export function ArticulosExplorerClient({ initialArticles }: ArticulosExplorerClientProps) {
  const { locale, tx } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const filteredArticles = useMemo(() => {
    return initialArticles.filter((art) => {
      const matchCategory = selectedCategory === 'Todos' || art.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const translatedCategory = translateArticleCategory(art.category, locale).toLowerCase();
      const enMeta = ARTICLES_EN_META[art.slug];
      const matchSearch =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.description.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q) ||
        translatedCategory.includes(q) ||
        (enMeta &&
          (enMeta.title.toLowerCase().includes(q) ||
            enMeta.description.toLowerCase().includes(q)));

      return matchCategory && matchSearch;
    });
  }, [initialArticles, selectedCategory, searchQuery, locale]);

  return (
    <div className="jl-wrap space-y-16">
      {/* Masthead Editorial */}
      <header className="jl-grid items-end gap-y-6 pb-12 border-b border-white/[0.08]">
        <div className="col-span-12 lg:col-span-7">
          <h1 className="jl-display text-[clamp(2.25rem,4.6vw,4.1rem)] font-bold text-[#ECEAE4]">
            {tx('Editorial y guías deportivas.', 'Editorial & football guides.')}
          </h1>
        </div>
        <p className="col-span-12 lg:col-start-9 lg:col-span-4 text-base text-[#A0A8A3] leading-relaxed">
          {tx(
            'Notas de campo, criterios de captación y guías prácticas para futbolistas libres, cuerpos técnicos e instituciones.',
            'Field notes, scouting criteria, and practical guides for free-agent players, coaching staff, and clubs.'
          )}
        </p>
      </header>

      {/* Explorador Interactivo */}
      <div className="space-y-8">
        {/* Banda Oscura de Búsqueda y Categorías (mantiene inputs sobre superficie oscura) */}
        <div className="bg-[#0A0D0C] text-[#ECEAE4] p-6 sm:p-8 rounded-none border border-white/10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/10">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#9AA39E] mb-1.5">
                {tx('Archivo editorial • Guías y análisis', 'Editorial archive • Guides & analysis')}
              </p>
              <h2 className="jl-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-[1.04] text-[#ECEAE4]">
                {tx('Índice de publicaciones deportivas', 'Football publications index')}
              </h2>
            </div>
            <div className="text-xs font-mono text-[#9AA39E]">
              <span>
                {tx(
                  `Mostrando ${filteredArticles.length} ${filteredArticles.length === 1 ? 'artículo' : 'artículos'}`,
                  `Showing ${filteredArticles.length} ${filteredArticles.length === 1 ? 'article' : 'articles'}`
                )}
              </span>
              {selectedCategory !== 'Todos' && (
                <span className="ml-2 text-[#ECEAE4]">
                  • {translateArticleCategory(selectedCategory, locale)}
                </span>
              )}
            </div>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#9AA39E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tx(
                'Buscar por tema: pruebas de AFA, CV de futbolista, pases libres, nutrición...',
                'Search by topic: club trials, player CV, free agency, nutrition...'
              )}
              className="w-full pl-11 pr-4 py-3 rounded-none bg-[#121715] border border-white/15 focus:outline-none focus:border-[#22C55E] text-[15px] text-[#ECEAE4] placeholder-[#9AA39E] transition-colors"
            />
          </div>

          {/* Botón expandir/ocultar categorías */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsFiltersOpen(!isFiltersOpen)}
              data-testid="btn-toggle-filters"
              className="flex items-center justify-between w-full h-10 px-3.5 rounded-none border border-white/[0.14] bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] text-xs font-semibold transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#A0A8A3]" />
                <span>
                  {isFiltersOpen
                    ? tx('Ocultar filtros por categoría', 'Hide category filters')
                    : tx('Filtrar por categoría', 'Filter by category')}
                </span>
              </div>
              {selectedCategory !== 'Todos' && (
                <span className="px-2 py-0.5 rounded-none text-xs font-medium bg-[#161D1A] text-[#22C55E] border border-[#22C55E]/30">
                  {translateArticleCategory(selectedCategory, locale)}
                </span>
              )}
            </button>
          </div>

          {/* Categorías Editoriales */}
          <div className={`${isFiltersOpen ? 'flex' : 'hidden'} flex-wrap items-center gap-2 pt-1`}>
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-none text-xs font-medium transition-colors cursor-pointer border ${
                    isSelected
                      ? 'bg-[#22C55E] text-[#0A0D0C] border-[#22C55E] font-semibold'
                      : 'bg-[#121715] text-[#9AA39E] border-white/10 hover:border-white/30 hover:text-[#ECEAE4]'
                  }`}
                >
                  {translateArticleCategory(cat, locale)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grilla Editorial Oscura Unificada */}
        {filteredArticles.length > 0 && <AdSlot format="horizontal" />}

        {filteredArticles.length === 0 ? (
          <div className="bg-[#121715] text-[#ECEAE4] rounded-none border border-white/[0.09] p-12 text-center space-y-4">
            <BookOpen className="w-10 h-10 text-[#9AA39E] mx-auto" />
            <h3 className="jl-display text-xl font-bold tracking-[-0.03em] text-[#ECEAE4]">
              {tx('No se encontraron artículos', 'No articles found')}
            </h3>
            <p className="text-[15px] text-[#A0A8A3] max-w-md mx-auto leading-relaxed">
              {tx(
                'Prueba buscando con otros términos o restableciendo el índice completo en la categoría “Todos”.',
                'Try searching with different keywords or resetting the index to the “All” category.'
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Todos');
                setSearchQuery('');
              }}
              className="jl-btn jl-btn--pitch px-5 py-2.5 rounded-none bg-[#22C55E] hover:bg-[#ECEAE4] text-[#0A0D0C] font-semibold text-xs transition-colors mt-2"
            >
              {tx('Limpiar filtros', 'Clear filters')}
            </button>
          </div>
        ) : (
          <div className="border border-white/[0.09] bg-white/[0.09] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px">
            {filteredArticles.map((art, index) => {
              const enMeta = locale === 'en' ? ARTICLES_EN_META[art.slug] : undefined;
              const displayTitle = enMeta?.title || art.title;
              const displayDescription = enMeta?.description || art.description;
              const showInFeedAd =
                (index + 1) % 6 === 0 && index < filteredArticles.length - 1;
              return (
              <React.Fragment key={art.slug}>
              <article
                className="bg-[#121715] hover:bg-[#161D1A] text-[#ECEAE4] rounded-none p-7 sm:p-8 transition-colors flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  {art.coverImage && (
                    <Link
                      href={`/articulos/${art.slug}`}
                      className="block -mx-7 -mt-7 sm:-mx-8 sm:-mt-8 mb-5 overflow-hidden border-b border-white/[0.08] bg-[#0A0D0C] aspect-[16/9]"
                    >
                      <img
                        src={art.coverImage}
                        alt={art.coverAlt || displayTitle}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </Link>
                  )}
                  <div className="flex items-center justify-between text-xs font-mono border-b border-white/[0.08] pb-3">
                    <span className="uppercase tracking-[0.08em] font-semibold text-[#22C55E]">
                      {String(index + 1).padStart(2, '0')} / {translateArticleCategory(art.category, locale)}
                    </span>
                    <span className="flex items-center gap-1.5 text-[#A0A8A3] tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {art.readTime.replace('min', tx('min', 'min read'))}
                    </span>
                  </div>

                  <Link href={`/articulos/${art.slug}`} className="block">
                    <h2 className="jl-display text-xl sm:text-2xl font-bold tracking-[-0.03em] leading-[1.08] text-[#ECEAE4] group-hover:text-white transition-colors line-clamp-3">
                      {displayTitle}
                    </h2>
                  </Link>

                  <p className="text-[15px] text-[#A0A8A3] line-clamp-3 leading-relaxed">
                    {displayDescription}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-white/[0.08] flex items-center justify-between text-xs">
                  <span className="font-mono text-[#8A948E] tabular-nums">
                    {formatDateShortAR(art.publishedAt, '', locale)}
                  </span>
                  <Link
                    href={`/articulos/${art.slug}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#ECEAE4] group-hover:text-[#22C55E] transition-colors"
                  >
                    <span>{tx('Leer nota', 'Read guide')}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
              {(index + 1) % 3 === 0 && index < filteredArticles.length - 1 && (
                <div className="col-span-1 md:hidden">
                  <AdSlot
                    format="in-feed"
                    singleSlotIndex={Math.floor(index / 3) % 4}
                  />
                </div>
              )}
              {showInFeedAd && (
                <div className="hidden md:block col-span-1 md:col-span-2 lg:col-span-3">
                  <AdSlot format="in-feed" />
                </div>
              )}
              </React.Fragment>
              );
            })}
          </div>
        )}

        {filteredArticles.length > 0 && <AdSlot format="horizontal" />}
      </div>

      {/* Cierre Editorial */}
      <section className="bg-[#121715] border border-white/[0.09] p-8 sm:p-12 jl-grid items-end gap-y-8">
        <div className="col-span-12 lg:col-span-7 space-y-3">
          <h2 className="jl-display text-[clamp(1.75rem,3vw,2.6rem)] font-bold text-[#ECEAE4]">
            {tx('Armá tu ficha técnica digital gratuita.', 'Build your free digital player profile.')}
          </h2>
          <p className="text-[15px] sm:text-base text-[#A0A8A3] max-w-[52ch] leading-relaxed">
            {tx(
              'Reuní tu posición, pierna hábil, datos físicos, trayectoria y videos en un enlace oficial con código QR listo para compartir con clubes.',
              'Combine your position, preferred foot, biometrics, club history, and highlight reels in one official link with a QR code ready to share with clubs.'
            )}
          </p>
        </div>
        <div className="col-span-12 lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-4">
          <Link href="/registro" className="jl-btn jl-btn--pitch">
            {tx('Crear mi ficha gratis', 'Create free profile')}
          </Link>
          <Link href="/empleos" className="jl-btn jl-btn--paper">
            {tx('Ver convocatorias', 'Browse open trials')}
          </Link>
        </div>
      </section>
    </div>
  );
}
