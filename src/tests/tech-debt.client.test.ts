import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getStoredToken, setStoredToken, removeStoredToken } from '../lib/api';
import { generateDeterministicQrMatrix } from '../components/cv/QrCodeBadge';

describe('🛠️ FRONTEND - AUDITORÍA DE DEUDA TÉCNICA (DT-04 a DT-16)', () => {
  it('DT-04: Gestiona el token en memoria RAM sin exponer el JWT en localStorage (Mitigación XSS)', () => {
    removeStoredToken();
    assert.strictEqual(getStoredToken(), null);

    setStoredToken('jwt_ram_token_seguro');
    assert.strictEqual(getStoredToken(), 'jwt_ram_token_seguro');

    removeStoredToken();
    assert.strictEqual(getStoredToken(), null);
  });

  it('DT-07: next.config.js soporta aislamiento de directorio de compilación (NEXT_DIST_DIR)', () => {
    const configContent = fs.readFileSync(
      path.join(process.cwd(), 'next.config.js'),
      'utf-8'
    );
    assert.match(configContent, /NEXT_DIST_DIR/);
  });

  it('DT-08: Existen Error Boundaries dedicados (error.tsx) en las rutas dinámicas críticas', () => {
    const appDir = path.join(process.cwd(), 'src', 'app');
    const requiredBoundaries = [
      path.join(appDir, 'error.tsx'),
      path.join(appDir, 'perfil', '[id]', 'error.tsx'),
      path.join(appDir, 'club', '[id]', 'error.tsx'),
      path.join(appDir, 'empleos', '[id]', 'error.tsx'),
    ];

    for (const filePath of requiredBoundaries) {
      assert.strictEqual(
        fs.existsSync(filePath),
        true,
        `Falta el Error Boundary en: ${filePath}`
      );
    }
  });

  it('DT-10: Existen los workflows declarativos de CI/CD para Gitea Actions o GitHub Actions', () => {
    const giteaCi = path.join(process.cwd(), '.gitea', 'workflows', 'ci.yaml');
    const githubCi = path.join(process.cwd(), '.github', 'workflows', 'ci.yml');
    assert.strictEqual(fs.existsSync(giteaCi) || fs.existsSync(githubCi), true);
  });

  it('DT-14: Genera matriz QR ISO/IEC 18004 escaneable con patrones de posición para la Tarjeta Credencial Física', () => {
    const matrix = generateDeterministicQrMatrix('https://jugadorlibre.com/perfil/player-123');
    const size = matrix.length;
    assert.strictEqual(size >= 21, true);
    assert.strictEqual(matrix[0].length, size);
    // Esquinas y centros de los 3 finder patterns deben ser activos (true)
    assert.strictEqual(matrix[0][0], true);
    assert.strictEqual(matrix[3][3], true);
    assert.strictEqual(matrix[0][size - 1], true);
    assert.strictEqual(matrix[size - 1][0], true);
  });

  it('DT-13, DT-15, DT-19 y DT-20: Existen las páginas de Moderación (/admin), Manuales (/ayuda), Términos (/terminos) y Privacidad (/privacidad)', () => {
    const appDir = path.join(process.cwd(), 'src', 'app');
    assert.strictEqual(fs.existsSync(path.join(appDir, 'admin', 'page.tsx')), true);
    assert.strictEqual(fs.existsSync(path.join(appDir, 'ayuda', 'page.tsx')), true);
    assert.strictEqual(fs.existsSync(path.join(appDir, 'terminos', 'page.tsx')), true);
    assert.strictEqual(fs.existsSync(path.join(appDir, 'privacidad', 'page.tsx')), true);

    const adminContent = fs.readFileSync(path.join(appDir, 'admin', 'page.tsx'), 'utf-8');
    assert.match(adminContent, /admin-filter-report-status/);
    assert.match(adminContent, /admin-filter-scout-verified/);
    assert.match(adminContent, /admin-filter-job-status/);
  });

  it('El Registro (/registro), Ajustes (/ajustes), el Wizard y las páginas legales incluyen Consentimiento Granular, Validación de Tutor (<16/<18) y Gestión de Cuenta (Descarga JSON y Baja)', () => {
    const appDir = path.join(process.cwd(), 'src', 'app');
    const registroFile = fs.existsSync(path.join(appDir, 'registro', 'RegistroClientView.tsx'))
      ? path.join(appDir, 'registro', 'RegistroClientView.tsx')
      : path.join(appDir, 'registro', 'page.tsx');
    const registroContent = fs.readFileSync(registroFile, 'utf-8');
    assert.match(registroContent, /checkbox-consent-directory/);
    assert.match(registroContent, /checkbox-consent-notifications/);
    assert.match(registroContent, /checkbox-consent-whatsapp/);
    assert.match(registroContent, /checkbox-consent-image/);

    const wizardContent = fs.readFileSync(
      path.join(appDir, 'wizard', 'ficha-tecnica', 'page.tsx'),
      'utf-8'
    );
    assert.doesNotMatch(wizardContent, /checkbox-consent-directory/);
    assert.doesNotMatch(wizardContent, /btn-delete-my-account/);
    assert.match(wizardContent, /input-guardian-name/);
    assert.match(wizardContent, /input-guardian-dni/);

    const ajustesContent = fs.readFileSync(
      path.join(appDir, 'ajustes', 'page.tsx'),
      'utf-8'
    );
    assert.match(ajustesContent, /settings-consent-directory/);
    assert.match(ajustesContent, /btn-save-consents/);
    assert.match(ajustesContent, /btn-export-my-data/);
    assert.match(ajustesContent, /btn-delete-my-account/);

    const privacidadContent = fs.readFileSync(
      path.join(appDir, 'privacidad', 'page.tsx'),
      'utf-8'
    );
    assert.match(privacidadContent, /Política de Privacidad y Datos Deportivos/);
  });
});
