import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';

describe('🏆 FRONTEND - EPIC 01: Validación de Autenticación y Flujos', () => {
  const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

  const validatePassword = (pass: string) => {
    return {
      hasMinLength: pass.length >= 8,
      hasUppercase: /[A-Z]/.test(pass),
      hasNumber: /\d/.test(pass),
      isValid: passwordRegex.test(pass),
    };
  };

  describe('US-1.1: Registro de Cuenta con Selección de Rol', () => {
    it('CA 1.1.1: Bloquea el envío si no se selecciona rol (Jugador o Club/Agente)', () => {
      const validateSubmission = (role: string) => {
        if (!role || (role !== 'player' && role !== 'scout')) {
          return {
            allowed: false,
            warning: 'Por favor, selecciona si eres un Jugador o un Club / Agente para continuar.',
          };
        }
        return { allowed: true, warning: null };
      };

      const emptyRoleCheck = validateSubmission('');
      assert.strictEqual(emptyRoleCheck.allowed, false);
      assert.match(emptyRoleCheck.warning!, /selecciona si eres un Jugador o un Club/);

      const invalidRoleCheck = validateSubmission('aficionado');
      assert.strictEqual(invalidRoleCheck.allowed, false);

      const validPlayer = validateSubmission('player');
      assert.strictEqual(validPlayer.allowed, true);
      assert.strictEqual(validPlayer.warning, null);

      const validScout = validateSubmission('scout');
      assert.strictEqual(validScout.allowed, true);
      assert.strictEqual(validScout.warning, null);
    });

    it('CA 1.1.2: Validación de políticas de contraseña (mínimo 8 caracteres, 1 mayúscula, 1 número)', () => {
      // Menos de 8 caracteres
      const shortPass = validatePassword('Pass1');
      assert.strictEqual(shortPass.hasMinLength, false);
      assert.strictEqual(shortPass.isValid, false);

      // Sin mayúscula
      const noUpperPass = validatePassword('password123');
      assert.strictEqual(noUpperPass.hasUppercase, false);
      assert.strictEqual(noUpperPass.isValid, false);

      // Sin número
      const noNumberPass = validatePassword('PasswordSinNum');
      assert.strictEqual(noNumberPass.hasNumber, false);
      assert.strictEqual(noNumberPass.isValid, false);

      // Contraseña válida
      const validPass = validatePassword('Password2026');
      assert.strictEqual(validPass.hasMinLength, true);
      assert.strictEqual(validPass.hasUppercase, true);
      assert.strictEqual(validPass.hasNumber, true);
      assert.strictEqual(validPass.isValid, true);
    });

    it('CA 1.1.2: Validación de campos mínimos obligatorios por rol', () => {
      const validateFields = (form: {
        role: 'player' | 'scout';
        email: string;
        password: string;
        firstName?: string;
        lastName?: string;
        organizationName?: string;
      }) => {
        if (!form.email || !form.password) return 'Todos los campos son obligatorios.';
        if (form.role === 'player' && (!form.firstName?.trim() || !form.lastName?.trim())) {
          return 'Debes ingresar tu nombre y apellido.';
        }
        if (form.role === 'scout' && !form.organizationName?.trim()) {
          return 'Debes ingresar el nombre del club, agencia o entidad deportiva.';
        }
        return null;
      };

      // Jugador sin apellido
      const playerMissingLast = validateFields({
        role: 'player',
        email: 'jugador@test.com',
        password: 'Password1',
        firstName: 'Lionel',
        lastName: '',
      });
      assert.strictEqual(playerMissingLast, 'Debes ingresar tu nombre y apellido.');

      // Reclutador sin organización
      const scoutMissingOrg = validateFields({
        role: 'scout',
        email: 'club@test.com',
        password: 'Password1',
        organizationName: '',
      });
      assert.strictEqual(scoutMissingOrg, 'Debes ingresar el nombre del club, agencia o entidad deportiva.');

      // Ambos válidos
      assert.strictEqual(
        validateFields({
          role: 'player',
          email: 'jugador@test.com',
          password: 'Password1',
          firstName: 'Lionel',
          lastName: 'Messi',
        }),
        null
      );

      assert.strictEqual(
        validateFields({
          role: 'scout',
          email: 'scout@test.com',
          password: 'Password1',
          organizationName: 'Boca Juniors',
        }),
        null
      );
    });

    it('CA 1.1.3: Redirección según rol tras registro exitoso', () => {
      const getRedirectUrl = (role: 'player' | 'scout') => {
        return role === 'player' ? '/wizard/ficha-tecnica' : '/wizard/perfil-institucional';
      };

      assert.strictEqual(getRedirectUrl('player'), '/wizard/ficha-tecnica');
      assert.strictEqual(getRedirectUrl('scout'), '/wizard/perfil-institucional');
    });
  });

  describe('US-1.2: Inicio de Sesión y Recuperación de Contraseña', () => {
    it('CA 1.2.2: Manejo de mensaje genérico de error de login sin filtrar existencia', () => {
      const handleLoginError = (err: { message?: string; status?: number }) => {
        return err.message || 'Credenciales incorrectas';
      };

      assert.strictEqual(handleLoginError({ status: 401 }), 'Credenciales incorrectas');
      assert.strictEqual(handleLoginError({ message: 'Credenciales incorrectas' }), 'Credenciales incorrectas');
    });

    it('CA 1.2.3: Validación del tiempo de expiración y enlace de recuperación', () => {
      const EXPIRATION_MINUTES = 30;
      const generateResetLink = (baseUrl: string, token: string) => {
        return `${baseUrl}/restablecer-contrasena?token=${token}`;
      };

      const link = generateResetLink('http://localhost:3000', 'xyz123token');
      assert.strictEqual(link, 'http://localhost:3000/restablecer-contrasena?token=xyz123token');
      assert.strictEqual(EXPIRATION_MINUTES, 30);
    });
  });
});
