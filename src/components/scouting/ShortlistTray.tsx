'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { shortlistApi } from '../../lib/api';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import {
  FolderPlus,
  Check,
  FolderKanban,
  Trash2,
  ExternalLink,
  Copy,
  X,
} from 'lucide-react';

export interface ShortlistDraftItem {
  id: string;
  name: string;
  position: string;
}

const STORAGE_KEY = 'jl_shortlist_draft_v1';
const EVENT_NAME = 'jl-shortlist-updated';

function readDraft(): ShortlistDraftItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 20) : [];
  } catch {
    return [];
  }
}

function writeDraft(items: ShortlistDraftItem[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 20)));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // Ignore storage quota errors
  }
}

export function useShortlistDraft() {
  const [items, setItems] = useState<ShortlistDraftItem[]>([]);

  useEffect(() => {
    setItems(readDraft());
    const onSync = () => setItems(readDraft());
    window.addEventListener(EVENT_NAME, onSync);
    window.addEventListener('storage', onSync);
    return () => {
      window.removeEventListener(EVENT_NAME, onSync);
      window.removeEventListener('storage', onSync);
    };
  }, []);

  const toggleItem = useCallback((candidate: ShortlistDraftItem) => {
    const current = readDraft();
    const exists = current.some((i) => i.id === candidate.id);
    const next = exists
      ? current.filter((i) => i.id !== candidate.id)
      : [...current, candidate].slice(0, 20);
    writeDraft(next);
  }, []);

  const clearDraft = useCallback(() => {
    writeDraft([]);
  }, []);

  const isSelected = useCallback(
    (id: string) => items.some((i) => i.id === id),
    [items]
  );

  return { items, toggleItem, clearDraft, isSelected };
}

export function ShortlistToggleButton({
  playerId,
  fullName,
  position,
}: {
  playerId: string;
  fullName: string;
  position: string;
}) {
  const { tx } = useLanguage();
  const { isSelected, toggleItem } = useShortlistDraft();
  const active = isSelected(playerId);

  return (
    <button
      type="button"
      aria-pressed={active}
      data-testid={`btn-shortlist-toggle-${playerId}`}
      onClick={() =>
        toggleItem({
          id: playerId,
          name: fullName,
          position,
        })
      }
      title={
        active
          ? tx('Quitar de la carpeta compartible', 'Remove from shareable shortlist')
          : tx('Agregar a carpeta compartible para DT / Club', 'Add to shareable scouting shortlist')
      }
      className={`px-3 py-2.5 rounded-none border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
        active
          ? 'bg-[#16211B] border-[#22C55E] text-[#22C55E]'
          : 'bg-[#0E1311] border-white/[0.14] hover:border-white/[0.28] text-[#A0A8A3] hover:text-[#ECEAE4]'
      }`}
    >
      {active ? <Check className="w-3.5 h-3.5" /> : <FolderPlus className="w-3.5 h-3.5" />}
      <span>{active ? tx('En carpeta', 'Saved') : tx('Carpeta', 'Shortlist')}</span>
    </button>
  );
}

export function ShortlistTray() {
  const { tx } = useLanguage();
  const { user } = useAuth();
  const { items, toggleItem, clearDraft } = useShortlistDraft();

  const [isExpanded, setIsExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [clubName, setClubName] = useState('');
  const [notes, setNotes] = useState('');
  const [creating, setCreating] = useState(false);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.organization_name && !clubName) {
      setClubName(user.organization_name);
    }
  }, [user?.organization_name, clubName]);

  if (items.length === 0 && !createdSlug) {
    return null;
  }

  const shareUrl =
    createdSlug && typeof window !== 'undefined'
      ? `${window.location.origin}/shortlist/${createdSlug}`
      : createdSlug
      ? `https://jugadorlibre.com/shortlist/${createdSlug}`
      : '';

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setCreating(true);
    setError(null);
    try {
      const res = await shortlistApi.create({
        title:
          title.trim() ||
          tx(
            `Preselección de Scouting (${items.length} perfiles)`,
            `Scouting Shortlist (${items.length} profiles)`
          ),
        clubName: clubName.trim() || undefined,
        notes: notes.trim() || undefined,
        playerIds: items.map((i) => i.id),
      });
      if (res.data?.slug) {
        setCreatedSlug(res.data.slug);
        setIsExpanded(true);
      }
    } catch (err: any) {
      setError(
        err?.message ||
          tx('No se pudo generar la carpeta.', 'Could not generate shortlist.')
      );
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <>
      <div aria-hidden="true" className="h-20 sm:h-16 print:hidden" />
      <div
        data-testid="shortlist-floating-tray"
        className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom,0px))] inset-x-3 sm:left-auto sm:right-6 sm:w-[440px] max-h-[calc(100dvh-5rem)] flex flex-col z-40 bg-[#121715] border border-[#22C55E]/50 shadow-2xl text-[#ECEAE4] print:hidden"
      >
        <div className="p-3.5 flex items-center justify-between gap-3 bg-[#16211B] border-b border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          className="flex items-center gap-2 text-left flex-1 cursor-pointer"
        >
          <FolderKanban className="w-4 h-4 text-[#22C55E] shrink-0" />
          <span className="text-xs font-bold text-[#ECEAE4]">
            {createdSlug
              ? tx('Carpeta compartible lista', 'Shareable shortlist ready')
              : tx(
                  `Carpeta de Scouting (${items.length} seleccionados)`,
                  `Scouting Shortlist (${items.length} selected)`
                )}
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          {!isExpanded && !createdSlug && (
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="px-3 py-1 bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] text-xs font-bold cursor-pointer"
            >
              {tx('Compartir / PDF', 'Share / PDF')}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (createdSlug) {
                setCreatedSlug(null);
              }
              setIsExpanded((v) => !v);
            }}
            className="p-1 text-[#A0A8A3] hover:text-[#ECEAE4] cursor-pointer"
            title={tx('Minimizar / Abrir', 'Toggle tray')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="flex-1 p-4 space-y-3.5 overflow-y-auto min-h-0 max-h-[calc(100dvh-8.5rem)]">
          {createdSlug ? (
            <div className="space-y-3">
              <p className="text-xs text-[#A0A8A3]">
                {tx(
                  'Enviá este enlace por WhatsApp a tu Director Técnico o Comisión Directiva, o abrilo para descargarlo en PDF:',
                  'Send this link via WhatsApp to your Head Coach or Board, or open it to export a clean PDF:'
                )}
              </p>
              <div className="p-2.5 bg-[#0E1311] border border-white/[0.12] text-xs font-mono text-[#22C55E] break-all">
                {shareUrl}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex-1 py-2.5 px-3 bg-[#0E1311] hover:bg-[#161D1A] border border-white/[0.14] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? tx('¡Copiado!', 'Copied!') : tx('Copiar link', 'Copy link')}</span>
                </button>
                <Link
                  href={`/shortlist/${createdSlug}`}
                  target="_blank"
                  className="flex-1 py-2.5 px-3 bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <span>{tx('Abrir / PDF', 'Open / PDF')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCreatedSlug(null);
                  clearDraft();
                }}
                className="w-full py-1.5 text-[11px] text-[#A0A8A3] hover:text-[#ECEAE4] cursor-pointer"
              >
                {tx('Armar una nueva carpeta', 'Start a new shortlist')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#0E1311] border border-white/[0.08] text-xs"
                  >
                    <span className="truncate">
                      <strong className="text-[#ECEAE4]">{item.name}</strong>{' '}
                      <span className="text-[#A0A8A3]">· {item.position}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleItem(item)}
                      className="text-[#A0A8A3] hover:text-rose-400 cursor-pointer"
                      title={tx('Quitar', 'Remove')}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label htmlFor="shortlist-title" className="block text-[11px] text-[#A0A8A3] mb-1">
                  {tx('Título de la carpeta', 'Shortlist title')}
                </label>
                <input
                  id="shortlist-title"
                  name="title"
                  type="text"
                  maxLength={140}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={tx('Ej: Terna Arqueros Sub-23 · Pretemporada', 'E.g. U-23 Strikers Shortlist')}
                  className="form-control w-full h-9 px-2.5 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs text-[#ECEAE4]"
                />
              </div>

              <div>
                <label htmlFor="shortlist-club" className="block text-[11px] text-[#A0A8A3] mb-1">
                  {tx('Club / Captador (opcional)', 'Club / Scout name (optional)')}
                </label>
                <input
                  id="shortlist-club"
                  name="clubName"
                  type="text"
                  maxLength={140}
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  placeholder={tx('Ej: Secretaría Técnica Club X', 'E.g. Club Scouting Dept')}
                  className="form-control w-full h-9 px-2.5 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs text-[#ECEAE4]"
                />
              </div>

              <div>
                <label htmlFor="shortlist-notes" className="block text-[11px] text-[#A0A8A3] mb-1">
                  {tx('Observaciones para el DT (opcional)', 'Notes for Head Coach (optional)')}
                </label>
                <textarea
                  id="shortlist-notes"
                  name="notes"
                  rows={2}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={tx('Ej: Todos con pase libre en mano y video verificado.', 'E.g. All free agents with verified match clips.')}
                  className="form-control w-full p-2 rounded-none bg-[#0E1311] border border-white/[0.12] text-xs text-[#ECEAE4]"
                />
              </div>

              {error && <p className="text-xs text-rose-400">{error}</p>}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={clearDraft}
                  className="px-3 py-2 bg-[#0E1311] border border-white/[0.12] text-xs text-[#A0A8A3] hover:text-rose-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{tx('Vaciar', 'Clear')}</span>
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  data-testid="btn-shortlist-generate"
                  className="flex-1 py-2 px-3 bg-[#22C55E] hover:bg-[#1EA952] text-[#0A0D0C] text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {creating
                    ? tx('Generando...', 'Generating...')
                    : tx('Generar enlace y PDF', 'Generate link & PDF')}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
      </div>
    </>
  );
}
