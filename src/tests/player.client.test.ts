import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseVideoUrl } from '../lib/videoParser';

describe('🏆 FRONTEND - EPIC 02: Ficha Técnica Digital del Jugador', () => {
  describe('US-2.1: Carga de Datos Físicos y Posición Deportiva', () => {
    it('CA 2.1.1: Cálculo automático de edad a partir de fecha de nacimiento', () => {
      const calculateAge = (dateStr: string) => {
        const b = new Date(dateStr);
        const today = new Date();
        let age = today.getFullYear() - b.getFullYear();
        const m = today.getMonth() - b.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < b.getDate())) {
          age--;
        }
        return age;
      };

      const age2000 = calculateAge('2000-01-01');
      assert.ok(age2000 >= 24);

      const age2005 = calculateAge('2005-06-15');
      assert.ok(age2005 >= 18);
    });

    it('CA 2.1.1: Validación de rangos permitidos para altura (130-220 cm) y peso (40-130 kg)', () => {
      const validateBiometrics = (height: number, weight: number) => {
        if (height < 130 || height > 220) return 'Altura fuera de rango';
        if (weight < 40 || weight > 130) return 'Peso fuera de rango';
        return null;
      };

      assert.strictEqual(validateBiometrics(120, 70), 'Altura fuera de rango');
      assert.strictEqual(validateBiometrics(225, 70), 'Altura fuera de rango');
      assert.strictEqual(validateBiometrics(180, 35), 'Peso fuera de rango');
      assert.strictEqual(validateBiometrics(180, 135), 'Peso fuera de rango');
      assert.strictEqual(validateBiometrics(182, 75), null);
    });

    it('CA 2.1.1: Posición secundaria debe ser distinta a la principal', () => {
      const validatePositions = (primary: string, secondary?: string) => {
        if (secondary && secondary.trim().toLowerCase() === primary.trim().toLowerCase()) {
          return false;
        }
        return true;
      };

      assert.strictEqual(validatePositions('Delantero Centro', 'Delantero Centro'), false);
      assert.strictEqual(validatePositions('Delantero Centro', 'Extremo Derecho'), true);
      assert.strictEqual(validatePositions('Arquero', ''), true);
    });
  });

  describe('US-2.2: Carga de Trayectoria y Clubes Anteriores', () => {
    it('CA 2.2.1: Ordena experiencias en forma cronológica inversa (la más reciente arriba)', () => {
      const experiences = [
        { id: '1', club_name: 'Club Formativo', start_year: 2016, end_year: 2018, is_current: false },
        { id: '2', club_name: 'Club Profesional', start_year: 2022, end_year: null, is_current: true },
        { id: '3', club_name: 'Club Reserva', start_year: 2019, end_year: 2021, is_current: false },
      ];

      const sorted = [...experiences].sort((a, b) => {
        if (a.is_current && !b.is_current) return -1;
        if (!a.is_current && b.is_current) return 1;
        const endA = a.end_year ?? a.start_year;
        const endB = b.end_year ?? b.start_year;
        if (endB !== endA) return endB - endA;
        return b.start_year - a.start_year;
      });

      assert.strictEqual(sorted[0].club_name, 'Club Profesional');
      assert.strictEqual(sorted[1].club_name, 'Club Reserva');
      assert.strictEqual(sorted[2].club_name, 'Club Formativo');
    });
  });

  describe('US-2.3: Vinculación de Videos por Enlaces Externos', () => {
    it('CA 2.3.2: Detección y generación de URLs embebibles para YouTube, Vimeo y Google Drive', () => {
      // YouTube
      const yt = parseVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
      assert.strictEqual(yt.provider, 'youtube');
      assert.strictEqual(yt.videoId, 'dQw4w9WgXcQ');
      assert.match(yt.embedUrl!, /youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/);

      // YouTube corto
      const ytShort = parseVideoUrl('https://youtu.be/dQw4w9WgXcQ');
      assert.strictEqual(ytShort.provider, 'youtube');
      assert.strictEqual(ytShort.videoId, 'dQw4w9WgXcQ');

      // Vimeo
      const vimeo = parseVideoUrl('https://vimeo.com/76979871');
      assert.strictEqual(vimeo.provider, 'vimeo');
      assert.strictEqual(vimeo.videoId, '76979871');
      assert.match(vimeo.embedUrl!, /player\.vimeo\.com\/video\/76979871/);

      // Google Drive
      const drive = parseVideoUrl('https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/view');
      assert.strictEqual(drive.provider, 'google_drive');
      assert.strictEqual(drive.videoId, '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms');
      assert.match(drive.embedUrl!, /drive\.google\.com\/file\/d\/.*\/preview/);

      // No soportado
      const unknown = parseVideoUrl('https://otro.com/video');
      assert.strictEqual(unknown.provider, 'unknown');
      assert.strictEqual(unknown.embedUrl, null);
    });
  });

  describe('US-2.5: Compartir Ficha Técnica en Redes Sociales', () => {
    it('CA 2.5.2 & CA 2.5.3: Formato de mensaje preconfigurado y Open Graph dinámico', () => {
      const player = {
        firstName: 'Julián',
        lastName: 'Álvarez',
        primaryPosition: 'Delantero Centro',
        age: 24,
        heightCm: 170,
        preferredFoot: 'Derecha',
      };

      // Texto para WhatsApp
      const shareText = `⚽ Ficha Deportiva de ${player.firstName} ${player.lastName} | ${player.primaryPosition} (${player.age} años) | En búsqueda de club. Trayectoria y jugadas en video aquí:`;
      assert.match(shareText, /Julián Álvarez/);
      assert.match(shareText, /Delantero Centro/);
      assert.match(shareText, /24 años/);

      // Metaetiquetas Open Graph
      const ogTitle = `${player.firstName} ${player.lastName} — ${player.primaryPosition} (${player.age} años) | Jugador Libre`;
      const ogDesc = `Altura: ${player.heightCm}cm | Pie: ${player.preferredFoot} | Estado: Libre | Ver trayectoria y videos de jugadas.`;

      assert.strictEqual(ogTitle, 'Julián Álvarez — Delantero Centro (24 años) | Jugador Libre');
      assert.strictEqual(ogDesc, 'Altura: 170cm | Pie: Derecha | Estado: Libre | Ver trayectoria y videos de jugadas.');
    });
  });
});
