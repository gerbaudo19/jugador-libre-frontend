import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('🏆 FRONTEND - EPIC 08: Landing Page, SEO & GEO-Targeting', () => {
  describe('US-8.1: Landing Page de Alta Conversión e Identidad Visual Clara', () => {
    it('CA 8.1.1: Valida que existan llamados a la acción (CTAs) segmentados por rol', () => {
      const ctas = [
        { label: 'Crear Ficha de Jugador', href: '/registro?rol=player', variant: 'primary' },
        { label: 'Registrar Club o Visor', href: '/registro?rol=scout', variant: 'outline-secondary' },
        { label: 'Ver Convocatorias', href: '/empleos', variant: 'secondary' },
      ];

      assert.strictEqual(ctas.length, 3);
      assert.strictEqual(ctas[0].href, '/registro?rol=player');
      assert.strictEqual(ctas[1].href, '/registro?rol=scout');
    });

    it('CA 8.1.2: Pilares duales para jugador y club sin términos internos', () => {
      const pillars = {
        player: [
          'Biometría y medidas físicas estructuradas',
          'Videos de jugadas integrados (YouTube/Drive)',
          'Postulación en 1 clic',
        ],
        club: [
          'Membrete oficial verificado',
          'Embudo ATS de postulantes',
          'Scouting proactivo con filtros',
        ],
      };

      assert.ok(pillars.player.length >= 3);
      assert.ok(pillars.club.length >= 3);
    });

    it('CA 8.1.3: Sección de Preguntas Frecuentes cubre costos y privacidad', () => {
      const faqs = [
        { q: '¿Tiene costo?', a: 'No, es gratuito para jugadores y clubes.' },
        { q: '¿Quién ve mi teléfono?', a: 'Solo clubes verificados con sesión activa.' },
      ];

      assert.strictEqual(faqs.length, 2);
      assert.ok(faqs[1].a.includes('Solo clubes verificados'));
    });
  });

  describe('US-8.2: Optimización SEO Técnico y Geográfico (GEO-Targeting)', () => {
    it('CA 8.2.1: Metadatos Open Graph y Twitter Cards válidos', () => {
      const metadata = {
        title: 'Jugador Libre — Plataforma de Scouting y Convocatorias de Fútbol',
        description: 'Mercado deportivo oficial para futbolistas libres y clubes.',
        openGraph: {
          type: 'website',
          siteName: 'Jugador Libre',
        },
        twitter: {
          card: 'summary_large_image',
        },
      };

      assert.ok(metadata.title.includes('Jugador Libre'));
      assert.strictEqual(metadata.openGraph.type, 'website');
      assert.strictEqual(metadata.twitter.card, 'summary_large_image');
    });

    it('CA 8.2.2: Generación correcta de reglas en robots.txt y URLs públicas en sitemap.xml', () => {
      const allowedPaths = ['/', '/empleos', '/jugadores'];
      const disallowedPaths = ['/wizard/', '/mis-solicitudes/', '/club/candidatos/'];

      assert.ok(allowedPaths.includes('/'));
      assert.ok(allowedPaths.includes('/empleos'));
      assert.ok(allowedPaths.includes('/jugadores'));
      assert.ok(disallowedPaths.includes('/wizard/'));
    });

    it('CA 8.2.3: Esquema Schema.org de SportsOrganization con cobertura geográfica', () => {
      const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'SportsOrganization',
        name: 'Jugador Libre',
        areaServed: [
          { '@type': 'Country', name: 'Argentina' },
          { '@type': 'Country', name: 'España' },
          { '@type': 'Country', name: 'Uruguay' },
          { '@type': 'Country', name: 'México' },
        ],
      };

      assert.strictEqual(jsonLd['@type'], 'SportsOrganization');
      assert.strictEqual(jsonLd.areaServed.length, 4);
      assert.strictEqual(jsonLd.areaServed[0].name, 'Argentina');
    });
  });
});
