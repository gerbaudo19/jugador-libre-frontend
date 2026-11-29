import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('🏆 FRONTEND - EPIC 07: Búsqueda Inversa y Contacto Directo', () => {
  describe('US-7.1: Explorador de Jugadores Libres (Scouting Proactivo)', () => {
    it('CA 7.1.1: Filtra lista de jugadores por posición, pierna hábil, edad y altura', () => {
      const mockPlayers = [
        {
          id: '1',
          first_name: 'Lautaro',
          last_name: 'Martínez',
          age: 26,
          primary_position: 'Delantero Centro',
          preferred_foot: 'Derecha',
          height_cm: 174,
          current_city: 'Bahía Blanca',
          current_country: 'Argentina',
          phone_whatsapp: '+5492911234567',
          can_view_contact: false,
        },
        {
          id: '2',
          first_name: 'Marcos',
          last_name: 'Acuña',
          age: 32,
          primary_position: 'Lateral Izquierdo',
          preferred_foot: 'Izquierda',
          height_cm: 172,
          current_city: 'Zapala',
          current_country: 'Argentina',
          phone_whatsapp: '+5492941234567',
          can_view_contact: false,
        },
        {
          id: '3',
          first_name: 'Cristian',
          last_name: 'Romero',
          age: 25,
          primary_position: 'Defensa Central',
          preferred_foot: 'Derecha',
          height_cm: 185,
          current_city: 'Córdoba',
          current_country: 'Argentina',
          phone_whatsapp: '+5493511234567',
          can_view_contact: false,
        },
      ];

      // Filtrar zurdos
      const leftFooted = mockPlayers.filter((p) => p.preferred_foot === 'Izquierda');
      assert.strictEqual(leftFooted.length, 1);
      assert.strictEqual(leftFooted[0].first_name, 'Marcos');

      // Filtrar altura > 180 cm
      const tallPlayers = mockPlayers.filter((p) => p.height_cm >= 180);
      assert.strictEqual(tallPlayers.length, 1);
      assert.strictEqual(tallPlayers[0].first_name, 'Cristian');

      // Filtrar edad <= 26
      const youngPlayers = mockPlayers.filter((p) => p.age <= 26);
      assert.strictEqual(youngPlayers.length, 2);
    });

    it('CA 7.1.2: Oculta teléfono si can_view_contact es falso y muestra mensaje de privacidad', () => {
      const isScout = false;
      const player = {
        first_name: 'Alexis',
        last_name: 'Mac Allister',
        phone_whatsapp: isScout ? '+5491112345678' : null,
        can_view_contact: isScout,
      };

      assert.strictEqual(player.can_view_contact, false);
      assert.strictEqual(player.phone_whatsapp, null);

      const privacyMessage = !player.can_view_contact
        ? 'Inicia sesión como club o agente para contactar al jugador'
        : 'Contacto disponible';

      assert.strictEqual(
        privacyMessage,
        'Inicia sesión como club o agente para contactar al jugador'
      );
    });
  });

  describe('US-7.2: Contacto Rápido vía WhatsApp ($0 Costo de Mensajería)', () => {
    it('CA 7.2.1: Genera enlace wa.me preconfigurado con el nombre del jugador', () => {
      const generateWhatsAppUrl = (phone: string, playerName: string, jobTitle?: string) => {
        const cleanPhone = phone.replace(/[^\d]/g, '');
        let text = `Hola ${playerName}, vimos tu perfil en Jugador Libre`;
        if (jobTitle) {
          text += ` para la búsqueda ${jobTitle}`;
        }
        text += ' y nos gustaría coordinar una prueba deportiva.';
        return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
      };

      const url = generateWhatsAppUrl('+54 9 11 1234-5678', 'Enzo Fernández');
      assert.ok(url.startsWith('https://wa.me/5491112345678?text='));
      assert.ok(decodeURIComponent(url).includes('Hola Enzo Fernández, vimos tu perfil en Jugador Libre'));
    });

    it('CA 7.2.2: Valida formato telefónico internacional E.164 (+[1-9] seguido de dígitos)', () => {
      const isValidE164 = (phone: string) => {
        if (!phone) return true; // Opcional
        const e164Regex = /^\+[1-9]\d{6,14}$/;
        return e164Regex.test(phone.trim());
      };

      assert.strictEqual(isValidE164('+5491112345678'), true);
      assert.strictEqual(isValidE164('+34612345678'), true);
      assert.strictEqual(isValidE164('+12025550123'), true);
      assert.strictEqual(isValidE164('1112345678'), false); // Sin código de país ni signo +
      assert.strictEqual(isValidE164('+0123456789'), false); // Comienza con +0
      assert.strictEqual(isValidE164('+54'), false); // Muy corto
    });
  });
});
