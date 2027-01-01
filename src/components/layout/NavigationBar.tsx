'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getAvatarUrl } from '../../utils/avatar';
import { notificationApi, NotificationItemDTO } from '../../lib/api';
import { LanguageSwitcher } from './LanguageSwitcher';
import {
  Bell,
  CheckCheck,
  Settings,
  LogOut,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';

export function NavigationBar() {
  const pathname = usePathname();
  const isHome =
    pathname === '/' ||
    pathname === '/en' ||
    pathname === '/para-clubes' ||
    pathname === '/en/para-clubes';
  const { user, isAuthenticated, logout } = useAuth();
  const { tx } = useLanguage();
  const [notifications, setNotifications] = useState<NotificationItemDTO[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isBellOpen, setIsBellOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [navTheme, setNavTheme] = useState<'dark' | 'light'>('dark');
  const [isScrolled, setIsScrolled] = useState(false);

  const loadNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await notificationApi.list();
      if (res.data) {
        setNotifications(res.data.items || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch {
      // Ignorar si está offline
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadNotifications();
      const timer = setInterval(loadNotifications, 20000);
      return () => clearInterval(timer);
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.id]);

  // Detectar capítulo claro/oscuro debajo de la barra en cualquier vista con [data-nav-theme]
  useEffect(() => {
    let rafId = 0;
    const checkSurface = () => {
      rafId = 0;
      setIsScrolled(window.scrollY > 24);
      const probeY = 32;
      const themedBlocks = document.querySelectorAll<HTMLElement>('[data-nav-theme]');
      if (!themedBlocks.length) {
        setNavTheme('dark');
        return;
      }
      let activeTheme: 'dark' | 'light' = 'dark';
      for (let i = 0; i < themedBlocks.length; i++) {
        const r = themedBlocks[i].getBoundingClientRect();
        if (r.top <= probeY && r.bottom > probeY) {
          activeTheme = themedBlocks[i].dataset.navTheme === 'light' ? 'light' : 'dark';
        }
      }
      setNavTheme(activeTheme);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(checkSurface);
    };

    checkSurface();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
    setIsBellOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setIsMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setIsBellOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      // Ignorar
    }
  };

  const handleMarkSingleRead = async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // Ignorar
    }
  };

  const isLightBar = navTheme === 'light' && !isMobileMenuOpen;

  const headerClasses = isHome
    ? `fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        isMobileMenuOpen
          ? 'bg-[#0A0D0C] text-[#ECEAE4]'
          : isLightBar
            ? 'bg-[#F4F2EC]/94 backdrop-blur-md text-[#111614]'
            : isScrolled
              ? 'bg-[#0A0D0C]/86 backdrop-blur-md text-[#ECEAE4]'
              : 'bg-transparent text-[#ECEAE4]'
      }`
    : `sticky top-0 inset-x-0 z-50 transition-colors duration-300 ${
        isMobileMenuOpen
          ? 'bg-[#0A0D0C] text-[#ECEAE4] border-b border-white/[0.08]'
          : isLightBar
            ? 'bg-[#F4F2EC]/96 backdrop-blur-md text-[#111614] border-b border-[#111614]/10'
            : 'bg-[#0A0D0C]/95 backdrop-blur-md text-[#ECEAE4] border-b border-white/[0.08]'
      }`;

  const linkItemClass = (href: string) => {
    const isActive = pathname === href || (href !== '/' && pathname?.startsWith(href));
    return `relative py-1 whitespace-nowrap text-[14px] font-medium tracking-[-0.01em] transition-opacity duration-200 ${
      isLightBar
        ? isActive
          ? 'text-[#111614]'
          : 'text-[#111614]/72 hover:text-[#111614]'
        : isActive
          ? 'text-[#ECEAE4]'
          : 'text-[#ECEAE4]/75 hover:text-[#ECEAE4]'
    } after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-full after:bg-current after:transition-transform after:duration-300 ${
      isActive ? 'after:scale-x-100' : 'after:origin-right after:scale-x-0 hover:after:origin-left hover:after:scale-x-100'
    }`;
  };

  return (
    <header className={headerClasses}>
      <div className="jl-wrap h-16 sm:h-[4.25rem] flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
        {/* WORDMARK UNIFICADO EN TODAS LAS VISTAS */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 sm:gap-2.5 shrink-0 group focus:outline-none"
        >
          <span
            className={`w-2 h-2 transition-colors duration-300 ${
              isLightBar ? 'bg-[#16A34A]' : 'bg-[#22C55E]'
            }`}
            aria-hidden="true"
          />
          <span className="jl-display uppercase font-bold text-[1.05rem] sm:text-[1.3rem] tracking-[-0.025em] leading-none whitespace-nowrap">
            Jugador Libre
          </span>
        </Link>

        {/* NAVEGACIÓN CENTRAL EDITORIAL (ESCRITORIO AMPLIO >= 1280px SIN COLISIÓN) */}
        <nav
          className="hidden xl:flex items-center gap-5 2xl:gap-7"
          aria-label={tx('Navegación principal', 'Main navigation')}
          onMouseLeave={() => setOpenDropdown(null)}
        >
          <div className="relative group flex items-center gap-0.5">
            <Link
              href="/empleos"
              aria-current={pathname === '/empleos' ? 'page' : undefined}
              className={linkItemClass('/empleos')}
            >
              <span>{tx('Convocatorias', 'Trials & Jobs')}</span>
            </Link>
            <button
              type="button"
              aria-label={tx('Submenú de convocatorias', 'Trials submenu')}
              aria-expanded={openDropdown === 'empleos'}
              onClick={() => setOpenDropdown((v) => (v === 'empleos' ? null : 'empleos'))}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openDropdown === 'empleos' ? 'rotate-180' : 'group-hover:rotate-180'
                }`}
              />
            </button>
            <div
              className={`absolute left-0 top-full pt-2 w-60 transition-all duration-150 z-50 ${
                openDropdown === 'empleos'
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
              }`}
            >
              <div
                className={`rounded-sm border shadow-xl py-1.5 ${
                  isLightBar
                    ? 'bg-[#F4F2EC] border-[#111614]/15 text-[#111614]'
                    : 'bg-[#101614] border-white/15 text-[#ECEAE4]'
                }`}
              >
                {[
                  { type: 'prueba', es: 'Convocatorias y pruebas', en: 'Open Trials' },
                  { type: 'oferta_club', es: 'Ofertas de clubes', en: 'Club Offers' },
                  { type: 'staff', es: 'Bolsa de staff', en: 'Staff Jobs' },
                ].map((item) => (
                  <Link
                    key={item.type}
                    href={`/empleos?offerType=${item.type}`}
                    onClick={() => setOpenDropdown(null)}
                    className={`block px-4 py-2 text-[13px] font-medium transition-colors ${
                      isLightBar ? 'hover:bg-[#111614]/5' : 'hover:bg-white/5'
                    }`}
                  >
                    {tx(item.es, item.en)}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="relative group flex items-center gap-0.5">
            <Link
              href="/jugadores"
              aria-current={pathname === '/jugadores' ? 'page' : undefined}
              className={linkItemClass('/jugadores')}
            >
              <span>{tx('Jugadores', 'Players')}</span>
            </Link>
            <button
              type="button"
              aria-label={tx('Submenú de jugadores', 'Players submenu')}
              aria-expanded={openDropdown === 'jugadores'}
              onClick={() => setOpenDropdown((v) => (v === 'jugadores' ? null : 'jugadores'))}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openDropdown === 'jugadores' ? 'rotate-180' : 'group-hover:rotate-180'
                }`}
              />
            </button>
            <div
              className={`absolute left-0 top-full pt-2 w-60 transition-all duration-150 z-50 ${
                openDropdown === 'jugadores'
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
              }`}
            >
              <div
                className={`rounded-sm border shadow-xl py-1.5 ${
                  isLightBar
                    ? 'bg-[#F4F2EC] border-[#111614]/15 text-[#111614]'
                    : 'bg-[#101614] border-white/15 text-[#ECEAE4]'
                }`}
              >
                <Link
                  href="/jugadores"
                  onClick={() => setOpenDropdown(null)}
                  className={`block px-4 py-2 text-[13px] font-medium transition-colors ${
                    isLightBar ? 'hover:bg-[#111614]/5' : 'hover:bg-white/5'
                  }`}
                >
                  {tx('Fútbol Masculino', 'Men’s Football')}
                </Link>
                <Link
                  href="/jugadoras"
                  onClick={() => setOpenDropdown(null)}
                  className={`block px-4 py-2 text-[13px] font-medium transition-colors ${
                    isLightBar
                      ? 'hover:bg-[#111614]/5 text-[#15803D]'
                      : 'hover:bg-white/5 text-[#4ADE80]'
                  }`}
                >
                  {tx('Fútbol Femenino', 'Women’s Football')}
                </Link>
              </div>
            </div>
          </div>
          <div className="relative group flex items-center gap-0.5">
            <Link
              href="/profesionales"
              aria-current={pathname === '/profesionales' ? 'page' : undefined}
              className={linkItemClass('/profesionales')}
            >
              <span>{tx('Cuerpo técnico', 'Coaching Staff')}</span>
            </Link>
            <button
              type="button"
              aria-label={tx('Submenú de cuerpo técnico', 'Coaching staff submenu')}
              aria-expanded={openDropdown === 'profesionales'}
              onClick={() =>
                setOpenDropdown((v) => (v === 'profesionales' ? null : 'profesionales'))
              }
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openDropdown === 'profesionales' ? 'rotate-180' : 'group-hover:rotate-180'
                }`}
              />
            </button>
            <div
              className={`absolute left-0 top-full pt-2 w-60 transition-all duration-150 z-50 ${
                openDropdown === 'profesionales'
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
              }`}
            >
              <div
                className={`rounded-sm border shadow-xl py-1.5 ${
                  isLightBar
                    ? 'bg-[#F4F2EC] border-[#111614]/15 text-[#111614]'
                    : 'bg-[#101614] border-white/15 text-[#ECEAE4]'
                }`}
              >
                {[
                  { id: 'cuerpo-tecnico', es: 'Cuerpo Técnico', en: 'Coaching Staff' },
                  { id: 'cuerpo-medico', es: 'Cuerpo Médico', en: 'Medical & Performance' },
                  { id: 'logistica', es: 'Logística & Campo', en: 'Logistics & Operations' },
                  { id: 'scouting', es: 'Scouting & Datos', en: 'Scouting & Analytics' },
                  { id: 'administracion', es: 'Admin & Comunicación', en: 'Admin & Communications' },
                ].map((dept) => (
                  <Link
                    key={dept.id}
                    href={`/profesionales?departamento=${dept.id}`}
                    onClick={() => setOpenDropdown(null)}
                    className={`block px-4 py-2 text-[13px] font-medium transition-colors ${
                      isLightBar ? 'hover:bg-[#111614]/5' : 'hover:bg-white/5'
                    }`}
                  >
                    {tx(dept.es, dept.en)}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="relative group flex items-center gap-0.5">
            <Link
              href="/clubes"
              aria-current={pathname === '/clubes' ? 'page' : undefined}
              className={linkItemClass('/clubes')}
            >
              <span>{tx('Clubes', 'Clubs')}</span>
            </Link>
            <button
              type="button"
              aria-label={tx('Submenú de clubes', 'Clubs submenu')}
              aria-expanded={openDropdown === 'clubes'}
              onClick={() => setOpenDropdown((v) => (v === 'clubes' ? null : 'clubes'))}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openDropdown === 'clubes' ? 'rotate-180' : 'group-hover:rotate-180'
                }`}
              />
            </button>
            <div
              className={`absolute left-0 top-full pt-2 w-56 transition-all duration-150 z-50 ${
                openDropdown === 'clubes'
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'
              }`}
            >
              <div
                className={`rounded-sm border shadow-xl py-1.5 ${
                  isLightBar
                    ? 'bg-[#F4F2EC] border-[#111614]/15 text-[#111614]'
                    : 'bg-[#101614] border-white/15 text-[#ECEAE4]'
                }`}
              >
                <Link
                  href="/clubes"
                  onClick={() => setOpenDropdown(null)}
                  className={`block px-4 py-2 text-[13px] font-medium transition-colors ${
                    isLightBar ? 'hover:bg-[#111614]/5' : 'hover:bg-white/5'
                  }`}
                >
                  {tx('Directorio de clubes', 'Clubs directory')}
                </Link>
                <Link
                  href="/para-clubes"
                  onClick={() => setOpenDropdown(null)}
                  className={`block px-4 py-2 text-[13px] font-medium transition-colors ${
                    isLightBar
                      ? 'hover:bg-[#111614]/5 text-[#15803D]'
                      : 'hover:bg-white/5 text-[#4ADE80]'
                  }`}
                >
                  {tx('Scouting para clubes (Gratis)', 'For clubs & scouts (Free)')}
                </Link>
              </div>
            </div>
          </div>
          <Link
            href="/articulos"
            aria-current={pathname === '/articulos' ? 'page' : undefined}
            className={linkItemClass('/articulos')}
          >
            {tx('Editorial', 'Editorial')}
          </Link>
          <Link
            href="/publicitar"
            aria-current={pathname === '/publicitar' ? 'page' : undefined}
            className={linkItemClass('/publicitar')}
          >
            {tx('Publicitar', 'Advertise')}
          </Link>
        </nav>

        {/* ACCIONES DERECHA DESKTOP (>= 1280px) */}
        <div className="hidden xl:flex items-center gap-2.5 shrink-0">
          {!isAuthenticated && <LanguageSwitcher lightSurface={isLightBar} />}

          {isAuthenticated ? (
            <>
              {user?.role === 'player' && (
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/mis-solicitudes"
                    className={`px-3.5 py-2 whitespace-nowrap text-[13px] font-medium transition-colors ${
                      isLightBar
                        ? 'bg-[#E4E1D8] hover:bg-[#D7D3C8] text-[#111614]'
                        : 'bg-white/[0.08] hover:bg-white/[0.15] text-[#ECEAE4]'
                    }`}
                  >
                    {tx('Mis solicitudes', 'My Applications')}
                  </Link>
                  <Link
                    href="/wizard/ficha-tecnica"
                    className={`px-3.5 py-2 whitespace-nowrap text-[13px] font-semibold transition-colors ${
                      isLightBar
                        ? 'bg-[#111614] text-[#F4F2EC] hover:bg-[#16A34A]'
                        : 'bg-[#ECEAE4] text-[#0A0D0C] hover:bg-[#22C55E]'
                    }`}
                  >
                    {tx('Mi ficha', 'My Profile')}
                  </Link>
                </div>
              )}

              {user?.role === 'advertiser' && (
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/publicitar?tab=panel"
                    className={`px-3.5 py-2 whitespace-nowrap text-[13px] font-semibold transition-colors ${
                      isLightBar
                        ? 'bg-[#111614] text-[#F4F2EC] hover:bg-[#16A34A]'
                        : 'bg-[#22C55E] text-[#0A0D0C] hover:bg-[#ECEAE4]'
                    }`}
                  >
                    {tx('Mi panel publicitario', 'My Ad Dashboard')}
                  </Link>
                </div>
              )}

              {user?.role === 'staff' && (
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/mis-solicitudes"
                    className={`px-3.5 py-2 whitespace-nowrap text-[13px] font-medium transition-colors ${
                      isLightBar
                        ? 'bg-[#E4E1D8] hover:bg-[#D7D3C8] text-[#111614]'
                        : 'bg-white/[0.08] hover:bg-white/[0.15] text-[#ECEAE4]'
                    }`}
                  >
                    {tx('Mis solicitudes', 'My Applications')}
                  </Link>
                  <Link
                    href="/wizard/staff"
                    className={`px-3.5 py-2 whitespace-nowrap text-[13px] font-semibold transition-colors ${
                      isLightBar
                        ? 'bg-[#111614] text-[#F4F2EC] hover:bg-[#16A34A]'
                        : 'bg-[#ECEAE4] text-[#0A0D0C] hover:bg-[#22C55E]'
                    }`}
                  >
                    {tx('Mi ficha', 'My Profile')}
                  </Link>
                </div>
              )}

              {(user?.role === 'scout' || user?.role === 'curator') && (
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/club/mis-busquedas"
                    className={`px-3.5 py-2 whitespace-nowrap text-[13px] font-medium transition-colors ${
                      isLightBar
                        ? 'bg-[#E4E1D8] hover:bg-[#D7D3C8] text-[#111614]'
                        : 'bg-white/[0.08] hover:bg-white/[0.15] text-[#ECEAE4]'
                    }`}
                  >
                    {tx('Mis búsquedas', 'My Listings')}
                  </Link>
                  <Link
                    href="/empleos/nueva"
                    className="px-4 py-2 whitespace-nowrap text-[13px] font-semibold bg-[#22C55E] text-[#0A0D0C] hover:bg-[#ECEAE4] transition-colors"
                  >
                    {tx('Publicar búsqueda', 'Post Trial')}
                  </Link>
                </div>
              )}

              {user?.role === 'admin' && (
                <Link
                  href="/admin"
                  className={`px-3.5 py-2 whitespace-nowrap text-[13px] font-semibold transition-colors ${
                    isLightBar
                      ? 'bg-[#111614] text-[#F4F2EC] hover:bg-[#16A34A] hover:text-white'
                      : 'bg-[#ECEAE4] text-[#0A0D0C] hover:bg-[#22C55E]'
                  }`}
                >
                  {tx('Panel Admin', 'Admin Panel')}
                </Link>
              )}

              {user?.role !== 'admin' && (
                <Link
                  href={
                    (user?.role === 'scout' || user?.role === 'curator')
                      ? '/wizard/perfil-institucional'
                      : user?.role === 'staff'
                        ? '/wizard/staff'
                        : '/wizard/ficha-tecnica'
                  }
                  className={`flex items-center gap-2 h-8 pl-1.5 pr-3 transition-colors ${
                    isLightBar
                      ? 'bg-[#E4E1D8] text-[#111614]'
                      : 'bg-white/[0.08] text-[#ECEAE4]'
                  }`}
                  title={
                    user?.first_name
                      ? `${user.first_name} ${user.last_name || ''}`.trim()
                      : user?.organization_name || tx('Mi Perfil', 'My Profile')
                  }
                >
                  {user?.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getAvatarUrl(user.avatar_url) || ''}
                      alt={tx('Foto de perfil', 'Profile photo')}
                      className="w-6 h-6 object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 bg-[#22C55E] text-[#0A0D0C] text-[12px] font-bold flex items-center justify-center">
                      {(user?.first_name?.[0] || user?.organization_name?.[0] || 'U').toUpperCase()}
                    </div>
                  )}
                  <span className="text-[13px] font-medium max-w-[110px] truncate hidden lg:inline">
                    {user?.first_name
                      ? `${user.first_name} ${user.last_name || ''}`.trim()
                      : user?.organization_name || user?.email?.split('@')[0]}
                  </span>
                </Link>
              )}

              <div
                className={`flex items-center p-0.5 gap-0.5 ${
                  isLightBar
                    ? 'bg-[#E4E1D8] text-[#111614]'
                    : 'bg-white/[0.08] text-[#ECEAE4]'
                }`}
              >
                <div className="relative">
                  <button
                    type="button"
                    data-testid="notification-bell-btn"
                    onClick={() => {
                      setIsBellOpen((v) => !v);
                      if (!isBellOpen) loadNotifications();
                    }}
                    className="h-7 w-7 flex items-center justify-center hover:opacity-75 transition-opacity relative"
                    aria-label={tx('Ver notificaciones', 'View notifications')}
                    title={tx('Notificaciones', 'Notifications')}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    {unreadCount > 0 && (
                      <span
                        data-testid="notification-unread-badge"
                        className="absolute -top-1 -right-1 min-w-[15px] h-3.5 px-1 bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center"
                      >
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {isBellOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-[#121715] border border-white/15 shadow-2xl z-50 overflow-hidden text-[#ECEAE4]">
                      <div className="px-4 py-3 bg-[#0A0D0C] border-b border-white/10 flex items-center justify-between">
                        <span className="font-semibold text-white text-xs">
                          {tx(
                            `Notificaciones (${unreadCount} nuevas)`,
                            `Notifications (${unreadCount} new)`
                          )}
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="text-xs text-[#22C55E] hover:underline inline-flex items-center gap-1 font-medium"
                          >
                            <CheckCheck className="w-3 h-3" />
                            <span>{tx('Leer todas', 'Mark all read')}</span>
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-white/10">
                        {notifications.length > 0 ? (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              className={`p-3.5 text-xs transition ${
                                n.is_read
                                  ? 'bg-[#121715] hover:bg-[#171E1B] text-[#A0A8A3]'
                                  : 'bg-[#171E1B] text-[#ECEAE4] border-l-2 border-[#22C55E]'
                              }`}
                            >
                              <div className="font-semibold text-white mb-0.5">{n.title}</div>
                              <p className="text-xs text-[#A0A8A3] leading-relaxed">{n.message}</p>
                              <div className="mt-2 flex items-center justify-between">
                                {n.link ? (
                                  <Link
                                    href={n.link}
                                    onClick={() => {
                                      handleMarkSingleRead(n.id);
                                      setIsBellOpen(false);
                                    }}
                                    className="text-xs font-medium text-[#22C55E] hover:underline"
                                  >
                                    {tx('Ver detalle →', 'View details →')}
                                  </Link>
                                ) : (
                                  <span />
                                )}
                                {!n.is_read && (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkSingleRead(n.id)}
                                    className="text-xs text-[#A0A8A3] hover:text-white"
                                  >
                                    {tx('Marcar leída', 'Mark read')}
                                  </button>
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="p-6 text-center text-xs text-[#A0A8A3]">
                            {tx('No tienes notificaciones pendientes.', 'No pending notifications.')}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  href="/ajustes"
                  data-testid="nav-settings-btn"
                  className="h-7 w-7 flex items-center justify-center hover:opacity-75 transition-opacity"
                  aria-label={tx('Ajustes y Privacidad', 'Settings & Privacy')}
                  title={tx('Ajustes y Privacidad', 'Settings & Privacy')}
                >
                  <Settings className="w-3.5 h-3.5" />
                </Link>

                <button
                  onClick={logout}
                  className="h-7 w-7 flex items-center justify-center hover:text-rose-400 transition-colors"
                  aria-label={tx('Cerrar Sesión', 'Sign Out')}
                  title={tx('Cerrar Sesión', 'Sign Out')}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className={`text-[14px] font-medium transition-opacity duration-200 ${
                  isLightBar
                    ? 'text-[#111614]/80 hover:text-[#111614]'
                    : 'text-[#ECEAE4]/82 hover:text-[#ECEAE4]'
                }`}
              >
                {tx('Ingresar', 'Sign In')}
              </Link>
              <Link
                href="/registro"
                className={`h-9 px-4 inline-flex items-center justify-center text-[13px] font-semibold tracking-[-0.01em] transition-all duration-200 active:scale-[0.97] ${
                  isLightBar
                    ? 'bg-[#111614] text-[#F4F2EC] hover:bg-[#16A34A] hover:text-white'
                    : 'bg-[#ECEAE4] text-[#0A0D0C] hover:bg-[#22C55E] hover:text-[#0A0D0C]'
                }`}
              >
                {tx('Crear ficha', 'Create Profile')}
              </Link>
            </div>
          )}
        </div>

        {/* ACCIONES MÓVILES Y TABLETS (< 1280px) */}
        <div className="flex xl:hidden items-center gap-1.5 sm:gap-2.5 shrink-0">
          <LanguageSwitcher lightSurface={isLightBar} className="hidden sm:inline-flex" />

          {!isAuthenticated && (
            <>
              <Link
                href="/login"
                className={`hidden sm:inline-flex h-9 px-3 items-center justify-center text-xs font-medium transition-opacity ${
                  isLightBar
                    ? 'text-[#111614]/80 hover:text-[#111614]'
                    : 'text-[#ECEAE4]/82 hover:text-[#ECEAE4]'
                }`}
              >
                {tx('Ingresar', 'Sign In')}
              </Link>
              <Link
                href="/registro"
                className={`h-9 px-2.5 sm:px-3.5 inline-flex items-center justify-center text-xs font-semibold whitespace-nowrap transition-colors ${
                  isLightBar
                    ? 'bg-[#111614] text-[#F4F2EC]'
                    : 'bg-[#ECEAE4] text-[#0A0D0C]'
                }`}
              >
                {tx('Crear ficha', 'Join')}
              </Link>
            </>
          )}

          {isAuthenticated && (
            <>
              {(user?.role === 'scout' || user?.role === 'curator') ? (
                <Link
                  href="/empleos/nueva"
                  className="hidden sm:inline-flex h-9 px-3.5 items-center justify-center text-xs font-semibold bg-[#22C55E] text-[#0A0D0C] whitespace-nowrap"
                >
                  {tx('Publicar búsqueda', 'Post Trial')}
                </Link>
              ) : user?.role === 'admin' ? (
                <Link
                  href="/admin"
                  className={`hidden sm:inline-flex h-9 px-3.5 items-center justify-center text-xs font-semibold whitespace-nowrap ${
                    isLightBar ? 'bg-[#111614] text-[#F4F2EC]' : 'bg-[#ECEAE4] text-[#0A0D0C]'
                  }`}
                >
                  {tx('Panel Admin', 'Admin Panel')}
                </Link>
              ) : user?.role === 'advertiser' ? (
                <Link
                  href="/publicitar?tab=panel"
                  className="hidden sm:inline-flex h-9 px-3.5 items-center justify-center text-xs font-semibold bg-[#22C55E] text-[#0A0D0C] whitespace-nowrap"
                >
                  {tx('Mi panel', 'My Ads')}
                </Link>
              ) : (
                <Link
                  href={user?.role === 'staff' ? '/wizard/staff' : '/wizard/ficha-tecnica'}
                  className={`hidden sm:inline-flex h-9 px-3.5 items-center justify-center text-xs font-semibold whitespace-nowrap ${
                    isLightBar ? 'bg-[#111614] text-[#F4F2EC]' : 'bg-[#ECEAE4] text-[#0A0D0C]'
                  }`}
                >
                  {tx('Mi ficha', 'My Profile')}
                </Link>
              )}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsBellOpen((v) => !v);
                    if (!isBellOpen) loadNotifications();
                  }}
                  className={`jl-touch-hit w-9 h-9 flex items-center justify-center transition-all relative ${
                    isLightBar
                      ? 'bg-[#E4E1D8] text-[#111614]'
                      : 'bg-white/10 text-[#ECEAE4]'
                  }`}
                  aria-label={tx('Ver notificaciones', 'View notifications')}
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {isBellOpen && (
                  <div className="fixed inset-x-3 sm:inset-x-auto sm:right-6 top-[4.25rem] sm:w-96 bg-[#121715] border border-white/15 shadow-2xl z-50 overflow-hidden max-w-md mx-auto sm:mx-0 text-white">
                    <div className="px-4 py-3 bg-[#0A0D0C] border-b border-white/10 flex items-center justify-between">
                      <span className="font-semibold text-white text-xs">
                        {tx(
                          `Notificaciones (${unreadCount} nuevas)`,
                          `Notifications (${unreadCount} new)`
                        )}
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-xs text-[#22C55E] hover:underline font-medium"
                        >
                          {tx('Leer todas', 'Mark all read')}
                        </button>
                      )}
                    </div>
                    <div className="max-h-[min(18rem,calc(100dvh-8.5rem))] overflow-y-auto divide-y divide-white/10">
                      {notifications.length > 0 ? (
                        notifications.map((n) => (
                          <div key={n.id} className="p-3 text-xs">
                            <div className="font-semibold text-white">{n.title}</div>
                            <p className="text-xs text-[#A0A8A3] mt-0.5">{n.message}</p>
                            {n.link && (
                              <Link
                                href={n.link}
                                onClick={() => {
                                  handleMarkSingleRead(n.id);
                                  setIsBellOpen(false);
                                }}
                                className="text-xs font-medium text-[#22C55E] block mt-1.5"
                              >
                                {tx('Ver detalle →', 'View details →')}
                              </Link>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="p-6 text-center text-xs text-[#A0A8A3]">
                          {tx('No tienes notificaciones pendientes.', 'No pending notifications.')}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          <button
            type="button"
            data-testid="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`jl-touch-hit h-9 px-3 inline-flex items-center justify-center text-xs font-medium transition-colors cursor-pointer ${
              isLightBar
                ? 'bg-[#E4E1D8] text-[#111614]'
                : 'bg-white/12 text-[#ECEAE4]'
            }`}
            aria-label={
              isMobileMenuOpen
                ? tx('Cerrar menú', 'Close menu')
                : tx('Abrir menú', 'Open menu')
            }
            aria-expanded={isMobileMenuOpen}
          >
            <span>
              {isMobileMenuOpen ? tx('Cerrar', 'Close') : tx('Menú', 'Menu')}
            </span>
          </button>
        </div>
      </div>

      {/* MENÚ DESPLEGABLE MÓVIL Y TABLET UNIFICADO */}
      {isMobileMenuOpen && (
        <div className="xl:hidden border-t border-white/10 bg-[#0A0D0C] shadow-2xl text-[#ECEAE4]">
          <nav
            className="px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] space-y-4 max-h-[calc(100dvh-4rem)] overflow-y-auto max-w-2xl mx-auto"
            aria-label={tx('Navegación móvil', 'Mobile navigation')}
          >
            <div className="flex sm:hidden items-center justify-between pb-3 border-b border-white/10">
              <span className="text-xs font-mono uppercase tracking-wider text-[#A0A8A3]">
                {tx('Idioma', 'Language')}
              </span>
              <LanguageSwitcher />
            </div>
            {isAuthenticated && user && (
              <div className="p-3 bg-[#131917] flex items-center justify-between">
                <Link
                  href={
                    (user.role === 'scout' || user.role === 'curator')
                      ? '/wizard/perfil-institucional'
                      : user.role === 'staff'
                        ? '/wizard/staff'
                        : user.role === 'admin'
                          ? '/admin'
                          : '/wizard/ficha-tecnica'
                  }
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 min-w-0 flex-1"
                >
                  {user.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getAvatarUrl(user.avatar_url) || ''}
                      alt={tx('Foto de perfil', 'Profile photo')}
                      className="w-10 h-10 object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-[#22C55E] text-[#0A0D0C] font-bold text-sm flex items-center justify-center shrink-0">
                      {(user.first_name?.[0] || user.organization_name?.[0] || 'U').toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-white truncate">
                      {user.first_name
                        ? `${user.first_name} ${user.last_name || ''}`.trim()
                        : user.organization_name || user.email}
                    </p>
                    <span className="inline-block text-xs text-[#22C55E] mt-0.5">
                      {user.role === 'player'
                        ? tx('Futbolista Libre', 'Free Agent Player')
                        : user.role === 'staff'
                          ? tx('Staff Profesional', 'Professional Staff')
                          : (user.role === 'scout' || user.role === 'curator')
                            ? tx('Club / Captador', 'Club / Scout')
                            : tx('Administrador', 'Administrator')}
                    </span>
                  </div>
                </Link>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            )}

            <div className="space-y-1">
              <Link
                href="/empleos"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 text-lg font-medium text-[#ECEAE4] hover:text-[#22C55E] transition-colors"
              >
                <span>{tx('Convocatorias y pruebas', 'Trials & Club Offers')}</span>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </Link>
              <div className="pl-3 pb-2 flex flex-wrap gap-2">
                {[
                  { type: 'prueba', es: 'Convocatorias y pruebas', en: 'Open Trials' },
                  { type: 'oferta_club', es: 'Ofertas de clubes', en: 'Club Offers' },
                  { type: 'staff', es: 'Bolsa de staff', en: 'Staff Jobs' },
                ].map((item) => (
                  <Link
                    key={item.type}
                    href={`/empleos?offerType=${item.type}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-2.5 py-1 text-xs font-medium bg-white/[0.06] text-[#A0A8A3] hover:text-[#ECEAE4] border border-white/10"
                  >
                    {tx(item.es, item.en)}
                  </Link>
                ))}
              </div>
              <Link
                href="/jugadores"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 text-lg font-medium text-[#ECEAE4] hover:text-[#22C55E] transition-colors"
              >
                <span>{tx('Fútbol Masculino', 'Men’s Football')}</span>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </Link>
              <Link
                href="/jugadoras"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 text-lg font-medium text-[#4ADE80] hover:text-[#22C55E] transition-colors"
              >
                <span>{tx('Fútbol Femenino', 'Women’s Football')}</span>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </Link>
              <Link
                href="/profesionales"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 text-lg font-medium text-[#ECEAE4] hover:text-[#22C55E] transition-colors"
              >
                <span>{tx('Cuerpo técnico y staff', 'Coaching & Backroom Staff')}</span>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </Link>
              <Link
                href="/clubes"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 text-lg font-medium text-[#ECEAE4] hover:text-[#22C55E] transition-colors"
              >
                <span>{tx('Clubes y academias', 'Clubs & Academies')}</span>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </Link>
              <Link
                href="/para-clubes"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 text-sm font-semibold text-[#4ADE80] hover:text-[#22C55E] transition-colors"
              >
                <span>{tx('Scouting gratis para clubes →', 'Free club scouting tools →')}</span>
              </Link>
              <div className="pl-3 pb-2 flex flex-wrap gap-2">
                {[
                  { id: 'cuerpo-tecnico', es: 'Cuerpo Técnico', en: 'Coaching Staff' },
                  { id: 'cuerpo-medico', es: 'Cuerpo Médico', en: 'Medical & Performance' },
                  { id: 'logistica', es: 'Logística & Campo', en: 'Logistics & Operations' },
                  { id: 'scouting', es: 'Scouting & Datos', en: 'Scouting & Analytics' },
                  { id: 'administracion', es: 'Admin & Comunicación', en: 'Admin & Communications' },
                ].map((dept) => (
                  <Link
                    key={dept.id}
                    href={`/profesionales?departamento=${dept.id}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-2.5 py-1 text-xs font-medium bg-white/[0.06] text-[#A0A8A3] hover:text-[#ECEAE4] border border-white/10"
                  >
                    {tx(dept.es, dept.en)}
                  </Link>
                ))}
              </div>
              <Link
                href="/articulos"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 text-lg font-medium text-[#ECEAE4] hover:text-[#22C55E] transition-colors"
              >
                <span>{tx('Editorial y guías', 'Editorial & Guides')}</span>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </Link>
              <Link
                href="/publicitar"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-3 text-lg font-medium text-[#22C55E]"
              >
                <span>{tx('Publicitar mi marca', 'Advertise with us')}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {isAuthenticated ? (
              <div className="pt-4 border-t border-white/10 space-y-2">
                {user?.role === 'player' && (
                  <>
                    <Link
                      href="/mis-solicitudes"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between py-2.5 text-sm font-medium text-[#ECEAE4]"
                    >
                      <span>{tx('Mis solicitudes de prueba', 'My Trial Applications')}</span>
                      <ChevronRight className="w-4 h-4 opacity-50" />
                    </Link>
                    <Link
                      href="/wizard/ficha-tecnica"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between py-2.5 text-sm font-medium text-[#ECEAE4]"
                    >
                      <span>{tx('Mi ficha técnica digital', 'My Digital Player CV')}</span>
                      <ChevronRight className="w-4 h-4 opacity-50" />
                    </Link>
                  </>
                )}
                {user?.role === 'advertiser' && (
                  <Link
                    href="/publicitar?tab=panel"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 text-sm font-semibold text-[#22C55E]"
                  >
                    <span>{tx('Mi panel publicitario', 'My Ad Dashboard')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                )}

                {user?.role === 'staff' && (
                  <>
                    <Link
                      href="/mis-solicitudes"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between py-2.5 text-sm font-medium text-[#ECEAE4]"
                    >
                      <span>{tx('Mis solicitudes', 'My Applications')}</span>
                      <ChevronRight className="w-4 h-4 opacity-50" />
                    </Link>
                    <Link
                      href="/wizard/staff"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between py-2.5 text-sm font-medium text-[#ECEAE4]"
                    >
                      <span>{tx('Mi ficha profesional', 'My Staff CV')}</span>
                      <ChevronRight className="w-4 h-4 opacity-50" />
                    </Link>
                  </>
                )}
                {(user?.role === 'scout' || user?.role === 'curator') && (
                  <>
                    <Link
                      href="/club/mis-busquedas"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between py-2.5 text-sm font-medium text-[#ECEAE4]"
                    >
                      <span>{tx('Mis búsquedas publicadas', 'My Published Listings')}</span>
                      <ChevronRight className="w-4 h-4 opacity-50" />
                    </Link>
                    <Link
                      href="/empleos/nueva"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full py-3 bg-[#22C55E] text-[#0A0D0C] font-semibold text-sm flex items-center justify-center"
                    >
                      {tx('Publicar nueva convocatoria', 'Post New Trial / Offer')}
                    </Link>
                  </>
                )}
                <Link
                  href="/ajustes"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 text-sm font-medium text-[#ECEAE4]"
                >
                  <span>{tx('Ajustes y privacidad', 'Settings & Privacy')}</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full py-2.5 text-left text-sm font-medium text-rose-400"
                >
                  {tx('Cerrar sesión', 'Sign out')}
                </button>
              </div>
            ) : (
              <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 bg-[#161D1A] text-[#ECEAE4] text-sm font-medium flex items-center justify-center"
                >
                  {tx('Ingresar', 'Sign In')}
                </Link>
                <Link
                  href="/registro"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 bg-[#ECEAE4] text-[#0A0D0C] text-sm font-semibold flex items-center justify-center"
                >
                  {tx('Crear ficha', 'Create Profile')}
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
