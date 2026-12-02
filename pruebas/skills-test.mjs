// Pruebas de las skills que viajan en el plugin: lo que necesitan para cargar bien al actualizar
// (Claude y Codex leen el nombre y la descripción del encabezado) y la licencia de las de terceros.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILLS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plugin/skills');
const LIMITE = 1000;
const REFRESCO = readFileSync(path.join(SKILLS, '../../herramientas/skills-terceros.sh'), 'utf8');
let ok = 0; let fallas = 0;
const check = (nombre, cond) => { if (cond) { ok += 1; console.log(`OK    ${nombre}`); } else { fallas += 1; console.log(`FALLA ${nombre}`); } };
const leer = (...p) => readFileSync(path.join(SKILLS, ...p), 'utf8');
const encabezado = (texto) => {
  const m = texto.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  return Object.fromEntries(m[1].split(/\r?\n/).map((l) => l.match(/^([a-z-]+):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2]]));
};

const carpetas = readdirSync(SKILLS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const nombres = new Set();
for (const s of carpetas) {
  const tiene = existsSync(path.join(SKILLS, s, 'SKILL.md'));
  check(`${s}: tiene SKILL.md`, tiene);
  if (!tiene) continue;
  const h = encabezado(leer(s, 'SKILL.md'));
  check(`${s}: el nombre del encabezado es el de la carpeta`, h.name === s);
  check(`${s}: tiene descripción`, Boolean(h.description && h.description.length > 20));
  check(`${s}: nombre único en el plugin`, !nombres.has(h.name));
  nombres.add(h.name);
  for (const f of readdirSync(path.join(SKILLS, s)).filter((f) => f.endsWith('.md'))) {
    check(`${s}/${f}: no pasa de ${LIMITE} líneas`, leer(s, f).split('\n').length <= LIMITE);
  }
  const propia = s === 'sn' || s.startsWith('sn-');
  if (propia) {
    check(`${s}: propia de Softnexus, sin ORIGEN.md`, !existsSync(path.join(SKILLS, s, 'ORIGEN.md')));
  } else {
    const origen = existsSync(path.join(SKILLS, s, 'ORIGEN.md')) ? leer(s, 'ORIGEN.md') : '';
    check(`${s}: de terceros con ORIGEN.md (repositorio y commit fijo)`, /github\.com\/\S+/.test(origen) && /Commit: `[0-9a-f]{40}`/.test(origen));
    check(`${s}: de terceros con su licencia`, ['LICENSE', 'LICENSE.txt'].some((f) => existsSync(path.join(SKILLS, s, f))));
    check(`${s}: el refresco la conoce`, new RegExp(`[| ]${s}( |"|$)`, 'm').test(REFRESCO));
  }
}

// El camino de interfaz está conectado: sin esto la skill existe pero nadie la usa.
check('sn manda a sn-ui cuando el ítem cambia algo visible', leer('sn', 'SKILL.md').includes('`sn-ui`'));
check('sn-evidence pide la evidencia de interfaz de sn-ui', /`sn-ui` §5/.test(leer('sn-evidence', 'SKILL.md')));
// Protocolo de ejecución (0.69.0): /sn <ID> lo aplica sin pegarlo y la escala de tamaños es por horas.
check('sn apunta al protocolo de ejecución y el archivo existe', /references\/protocolo-ejecucion\.md/.test(leer('sn', 'SKILL.md')) && existsSync(new URL('../plugin/references/protocolo-ejecucion.md', import.meta.url)));
check('El protocolo trae la Fase 6 y la plantilla del veredicto', /## Fase 6/.test(readFileSync(new URL('../plugin/references/protocolo-ejecucion.md', import.meta.url), 'utf8')) && /Veredicto: CERRAR \| CORREGIR/.test(readFileSync(new URL('../plugin/references/protocolo-ejecucion.md', import.meta.url), 'utf8')));
// Excepción de First Class (0.69.2, Nacional desde 0.69.3): JD Toro también sella R3 en First Class y
// First Class Nacional; R4 y otros frentes, solo el Operator.
for (const [donde, texto] of [['protocolo', readFileSync(new URL('../plugin/references/protocolo-ejecucion.md', import.meta.url), 'utf8')], ['sn', leer('sn', 'SKILL.md')]]) {
  check(`${donde}: JD Toro sella R3 en First Class y First Class Nacional`, /First Class y First Class Nacional[^\n]*JD Toro[^\n]*R3/.test(texto));
}
check('Sin la escala vieja de tamaños ni WIP = 1 en sn y sn-story', !/≤2h|8–16h|>16h|WIP = 1/.test(leer('sn', 'SKILL.md') + leer('sn-story', 'SKILL.md')));
// Evidencia del proceso pausada (0.68.0): ningún paso del camino la exige; se reactiva con SN_EVIDENCIA=1.
check('sn: el paso 8 dice que la evidencia está pausada', /## Paso 8 — Evidencia \(pausada\)/.test(leer('sn', 'SKILL.md')) && !/Sin evidencia completa no se continúa/.test(leer('sn', 'SKILL.md')));
check('sn-ship no exige evidencia.md para abrir el PR', !/Si no, usa primero `sn-evidence`/.test(leer('sn-ship', 'SKILL.md')));
check('sn-evidence avisa en su descripción que está pausada', /^description: PAUSADA/m.test(leer('sn-evidence', 'SKILL.md')));
check('sn-request pide el sello de entrega con el plano construido, sin evidencia', !/Evidencia completa \(`evidencia.md` en verde\)/.test(leer('sn-request', 'SKILL.md')));
for (const usada of ['frontend-design', 'prototype', 'break-ui', 'review-animations', 'animate', 'animation-performance', 'emil-design-eng', 'mobile-native']) {
  check(`sn-ui nombra una skill que sí viaja en el plugin: ${usada}`, leer('sn-ui', 'SKILL.md').includes(`\`${usada}\``) && carpetas.includes(usada));
}

console.log(`\nRESULTADO: ${ok} OK · ${fallas} fallas`);
process.exit(fallas ? 1 : 0);
