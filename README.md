# softnexus-sdd-kit

Kit para trabajar **Spec Driven** en todos los proyectos de Softnexus con Claude Code, Codex y ChatGPT de escritorio local.
Motor de specs: **OpenSpec**. Disciplina: **Superpowers** (TDD, debugging, verificación).
Capa propia: plugin **softnexus-sdd** — una sola puerta (`/sn`) que conduce todo el camino.

Especificación completa: `../METODOLOGIA-ESPECIFICACION.md` · Manual del equipo: `../MANUAL-NINOS.md`.

## Versión 0.69.3

- **Sellos R3 también en First Class Nacional:** la excepción de la 0.69.2 se extiende. JD Toro sella R3 en
  First Class y en First Class Nacional, igual que el Operator. R4 y otro frente siguen siendo solo del
  Operator. El mismo cambio va en el maestro `softnexus-reglas` (R-23).

## Versión 0.69.2

- **Sellos R3 en First Class:** JD Toro (Juan Diego, líder del proyecto en Altum) también puede dar los
  sellos de las tareas R3 de First Class, igual que el Operator: Sello 1, Sello 2, frase de merge y
  veredicto de la historia. R4 y lo que toque otro frente siguen siendo solo del Operator. El mismo cambio
  va en el maestro `softnexus-reglas` (R-23), que manda donde está instalado.

## Versión 0.69.1

- **`fetch altum` acepta el número de la tarea:** `sn-sync fetch altum 548` (o `#548`) busca la tarea #548
  del proyecto conectado y la trae por su id. Antes solo servía el UUID y el número daba `HTTP 404`,
  aunque el protocolo (0.3) y `/sn <ID>` piden usar el número. Si el número no existe en el proyecto, lo dice.

## Versión 0.69.0

Llega el protocolo de ejecución de una tarea de Altum, que viene del maestro de reglas softnexus-reglas v1.2.0.

- **`/sn <ID>`:** al recibir el ID de una tarea de Altum, `/sn` aplica el protocolo de
  `references/protocolo-ejecucion.md` sin que nadie lo pegue. Son las fases 0 a 5 por tarea: reglas y
  capacidad de la máquina, plano con Sello 1, construcción con subagentes, revisión y UAT, hallazgos, y
  entrega de evidencia con Sello 2. Al cerrar la última tarea de una historia viene la Fase 6: revisión
  manual guiada y veredicto «cerrar» o «corregir».
- **Maestro de reglas:** `/sn` lee `~/AI Projects/Softnexus/softnexus-reglas/REGLAS.md` al abrir el
  chat. Si no existe en la máquina, lo dice y sigue con el `AGENTS.md` del proyecto.
- **Tamaños nuevos:** XS ≤0,5 h · S >0,5–1 h · M >1–2 h · L >2–4 h · XL >4 h (prohibida). Son horas
  de reloj del equipo de agentes. Una historia suma las horas de sus tareas, con un máximo de 8 h.
- **Trabajo en paralelo:** se pueden tener varios changes activos según la capacidad de la máquina,
  con un tope de 3 a 4 (antes era uno a la vez).
- **Sello 2:** se da sobre la evidencia entregada; la prueba manual pasa al cierre de la historia.

## Versión 0.68.0

La evidencia del proceso (`sn-evidence`) queda **pausada**. Por decisión de Softnexus, las pruebas se
hacen aparte del camino de la historia, porque ese paso tomaba mucho tiempo.

- **`/sn`:** al marcar todas las tareas del plano pasa directo a la entrega. No corre los gates ni
  escribe `evidencia.md`, aunque el `AGENTS.md` del proyecto todavía lo diga.
- **El guard** deja abrir el PR con el sello 1 y todas las tareas del plano marcadas. Sigue
  bloqueándolo si el plano no tiene sello o le faltan tareas.
- **Los sellos no cambian:** el plano R3+ y la entrega R2+ los firma el líder, y solo el líder une el PR.
  En el sello de entrega, el líder revisa el diff contra el plano; correr las pruebas queda a su criterio.
- **`/sn-evidence` sigue disponible** si alguien la pide expresamente. Si existe `evidencia.md`, el
  PR la incluye como antes.
- **Para reactivarla:** `SN_EVIDENCIA=1` en el entorno la vuelve a exigir en ese computador. Para todo
  el equipo, se revierte esta versión.

## Versión 0.67.2

Corrige dos fallas que bloqueaban a líderes que sí lo son en Altum, y una ruta mal escrita en Windows.

- **Firma de un líder rechazada:** el validador solo miraba la copia local de líderes
  (`.sn/state/altum-lider.json`). Si faltaba, porque la consulta a Altum había fallado sin avisar, o
  si no traía a un líder recién marcado, la firma salía como "firma inválida". Ahora, antes de
  rechazar, le pregunta a Altum una vez. También pregunta si la copia tiene más de 12 horas, para no
  aceptar a alguien que ya no es líder. Sin red ni clave, el mensaje dice que no pudo leer a los
  líderes, en vez de culpar a la firma.
- **Merge bloqueado a un líder nuevo:** el candado del merge confiaba en una copia de hasta 12 horas.
  Ahora, si la copia no reconoce a quien une el PR, vuelve a preguntar a Altum antes de bloquear.
- **Cargo de Altum mostrado como si fuera el rol:** `lead` mostraba "Desarrollador de «Proyecto»" para
  un líder cuyo cargo en Altum es Desarrollador. Ahora dice "Líder de «Proyecto» (cargo en Altum:
  Desarrollador)".
- **`/sn-help` ya no decide quién es líder por `AGENTS.md`:** lo pregunta a Altum con `lead`.
- **Windows:** la línea "Archivo:" de la descripción en Altum salía con barras invertidas
  (`docs\items\…`), y cambiaba cada vez que sincronizaba alguien en Mac. Además, en Windows no se
  reconocían las fichas con cambios sin guardar. Ahora la ruta usa siempre "/". Lo reportó Danny (A256).

Basta con actualizar el plugin: las skills usan su validador y la copia del motor en cada repositorio
delega en él.

## Versión 0.67.1

Corrige un riesgo de tareas duplicadas en Altum. La sincronización corre sola en segundo plano cada
vez que el agente usa git, gh u openspec, y en una carpeta sin sincronización anterior tomaba todas
las fichas como nuevas. Con el `dev` de First Class del 20 de octubre habría creado 15 tareas.

- **Primera vez en una carpeta:** `sync` guarda el estado de las fichas y no envía nada.
- **Segundo plano:** nunca crea tareas, solo actualiza las que ya existen. Crearlas lo pide una
  persona: `/sn` corre `asegurar <ID>` al guardar el ítem y antes de construir, y `dividir` crea la
  del ítem nuevo. El CI (`sync --upsert-only`) no cambia.
- **Tarea que la clave no ve:** si una ficha apunta a una tarea que Altum no muestra, porque se borró
  o porque es de otro proyecto del que la persona no es miembro (las fichas de Arena USC dentro de
  First Class), no se crea otra. Solo `asegurar <ID> --recrear` la vuelve a crear, a propósito.

La copia del motor en cada repositorio (`scripts/sn`) delega en el plugin instalado, así que basta
con actualizar el plugin. Pruebas nuevas en `altum-test.sh` reproducen los tres casos.

## Cambios de 0.67.0

Llega el camino de interfaz. Cuando un ítem cambia algo que se ve, `/sn` usa la skill `sn-ui`:
la dirección visual se fija en el plano antes del sello 1, se construye con los tokens de `DESIGN.md`
y la evidencia trae capturas 1440/375, el peor caso de datos y la revisión del movimiento.
`/sn-story` agrega la tabla de datos con sus límites y `/sn-validate` revisa esa evidencia.

El plugin incluye ocho skills de diseño de terceros, sin cambios y con su licencia y commit de origen
en `ORIGEN.md`. Llegan a todos con la actualización general; no hay que instalar nada aparte.

| Skill | Origen · licencia | Para qué en el camino |
|---|---|---|
| `frontend-design` | anthropics/skills · Apache-2.0 | Dirección visual de superficies nuevas sin caer en diseño genérico |
| `prototype` | emilkowalski/skills · MIT | 2 a 3 versiones con selector cuando el cliente no sabe qué quiere |
| `break-ui` | emilkowalski/skills · MIT | Peor caso de datos realistas antes de entregar |
| `mobile-native` | emilkowalski/skills · MIT | Que la web se sienta como app en el celular |
| `emil-design-eng` | emilkowalski/skills · MIT | Criterios de pulido de componentes |
| `animate` · `animation-performance` · `review-animations` | emilkowalski/skills · MIT | Movimiento bien hecho, fluido y revisado |

Para traer versiones nuevas: `bash herramientas/skills-terceros.sh`, revisar el diff, correr las pruebas y subir la versión.

**Evaluadas y no incluidas:**
- **Refero** (`referodesign/refero_skill`): buena investigación con referencias reales, pero la investigación en vivo exige cuenta paga y la skill se declara autoridad por encima de `DESIGN.md`. Quien tenga cuenta puede instalarla aparte.
- **huashu-design** y **HyperFrames**: sirven para presentaciones, demos y video, no para construir el producto. huashu-design pesa 78 MB y ambos requieren ffmpeg o Chrome sin interfaz. Se instalan aparte si alguien los necesita.
- **Engram**: memoria persistente con un binario propio. Repite lo que ya cubren `docs/aprendizajes.md` y `/sn-learn` dentro del repositorio.
- **Skiper UI**, **Godly** y **Manus**: no son skills. Skiper UI es una librería de componentes, en parte paga y sin licencia publicada. Godly es una galería de inspiración y Manus es un producto.

## Cambios de 0.66.1

`lead --escribir` reemplaza el párrafo completo de líderes en AGENTS.md, incluidas las
continuaciones antiguas y los saltos CRLF de Windows. Conserva los apartados siguientes.
Cualquiera de los líderes registrados en Altum conserva su permiso para aprobar y unir
su propio PR. Esta corrección no cambia las protecciones ni los permisos de GitHub.

## Cambios de 0.66.0

Un descargable detecta Claude Code y el runtime Codex/ChatGPT local, instala o actualiza
cada plugin en el usuario y verifica registro, habilitación y archivos. No requiere Claude
para usuarios de OpenAI. `--cliente claude|codex|chatgpt|todos` selecciona el adaptador;
`--verificar` no instala y `--conservar-proyectos` conserva copias particulares.

Respalda y migra copias/declaraciones conocidas de proyecto, incluidos skills OpenAI antiguos.
Los ajustes versionados modificados deben ir en PR. Las API se conservan. Los hooks de
Codex/ChatGPT requieren revisión de confianza por la aplicación; no se autorizan en silencio.
Se añade soporte de `apply_patch` a las guardas y selección del motor general de Codex.

ChatGPT web/nube, Antigravity y Orca no se declaran compatibles sin un adaptador y pruebas.
Guía del equipo: [ACTUALIZACION-GENERAL.md](ACTUALIZACION-GENERAL.md).

## Cambios de 0.63.0

Altum puede registrar varios líderes en un proyecto. Cualquiera de ellos puede aprobar los sellos,
aprobar PRs y unir su propio trabajo. La lista completa se guarda y se comprueba en el guard y en
la verificación de CI; CODEOWNERS y el mensaje de validación incluyen todos los líderes.
Se corrige la mezcla del nombre de la persona de `/me` con la cuenta de GitHub del primer líder.
Las cachés anteriores se refrescan antes de autorizar un merge.

La cuenta activa de GitHub debe corresponder a la ficha de uno de esos líderes en Altum.
Actualizar el plugin cubre las sesiones locales después de reiniciar Claude Code; los motores
`scripts/sn/` versionados en cada proyecto y su CODEOWNERS se actualizan mediante PR.

## Correcciones de 0.62.0

La auditoría corrige simulaciones que podían entregar la cola real, rechazos sucesivos 403/422 de
Altum, reintentos de dependencias, guardas de comandos anidados y borrado de ramas protegidas,
firmas sin identidad y cachés de líder vencidas o de otro proyecto. Cambiar el diseño sin commit
invalida su sello; un commit de otra rama tampoco cuenta como aprobación.

En 0.62–0.64 la actualización conservaba copias de proyecto. Desde 0.65 la ruta normal las migra
a una sola instalación de usuario con respaldo de ajustes. Los errores del catálogo o un motor inexistente impiden declarar éxito.
No hay que actualizar por chat: se hace una vez por computador y se reinicia Claude Code.

Evidencia: [auditoría del código](pruebas/evidencia/auditoria-2026-10-10.md) y
[validación anterior del sandbox](pruebas/evidencia/sandbox-2026-10-10.md).

```
softnexus-sdd-kit/
├── .claude-plugin/marketplace.json   ← marketplace interno (subir a GitHub privado)
└── plugin/
    ├── skills/sn                  ← LA PUERTA: todo entra aquí (idea, bug, error, mejora, pedido)
    ├── skills/sn-status           ← ¿dónde voy? (estado derivado de los archivos)
    ├── skills/sn-help             ← ¿qué puedo hacer ahora? (ayuda según el momento)
    ├── skills/sn-request          ← pedir la firma del líder por git + mensaje para el chat
    ├── skills/sn-validate         ← (líder) validar a distancia, en carpeta aparte
    ├── skills/sn-items            ← ver/copiar/exportar historias con trazabilidad
    ├── skills/sn-connect          ← conectar sistemas de tareas y mensajería
    ├── scripts/validation-state.mjs ← estado de validaciones (local y pendientes remotas)
    ├── scripts/sn-sync.mjs + sync/ ← motor de sincronización (se copia a cada repo en scripts/sn/)
    ├── hooks/sync-trigger.mjs     ← sincroniza en segundo plano cuando cambian ítems o planos
    ├── hooks/altum-watch.mjs      ← vigila Altum mientras la sesión está abierta (sin n8n)
    ├── skills/sn-story         ← pedido vago → historia Given/When/Then
    ├── skills/sn-evidence        ← gates + escenario→prueba + capturas
    ├── skills/sn-ship         ← ramas, commits convencionales, PR
    ├── skills/sn-explain         ← microlección de 5 min
    ├── skills/sn-learn         ← error repetido → regla/test/hook
    ├── skills/sn-setup    ← deja un repo listo leyendo su código
    ├── skills/sn-split            ← solo proyectos existentes: reduce archivos heredados de más de 1000 líneas
    ├── skills/sn-ui               ← interfaz: dirección visual en el plano, peor caso de datos, móvil y movimiento
    ├── skills/<terceros>          ← frontend-design y skills de Emil Kowalski (licencia y origen en cada carpeta)
    ├── hooks/guard.mjs            ← bloquea .env, force-push, DDL, migraciones, deploy manual, CI
    ├── hooks/file-size.mjs        ← bloquea archivos de más de 1000 líneas (aviso desde 800)
    └── plantillas/                ← AGENTS.md, CLAUDE.md, openspec/config.yaml, settings, PR template, historia
```

## Instalación (una vez por persona)

**La forma fácil:** abre Claude Code y pégale esto:

> Instala esta skill: https://github.com/pipejust/softnexus-sdd-kit

El agente hace el resto: agrega el marketplace, instala el plugin y **te pide tu clave de Altum** (ver abajo).

**Instrucciones para el agente** (si alguien llega aquí con la URL, sigue estos pasos y luego el "último paso"):

```bash
claude plugin marketplace add pipejust/softnexus-sdd-kit
claude plugin install softnexus-sdd@softnexus
npm install -g @fission-ai/openspec@latest
```

Complementos recomendados (opcionales):

```bash
claude plugin marketplace add obra/superpowers
claude plugin install superpowers@superpowers-dev
claude plugin marketplace add DietrichGebert/ponytail
claude plugin install ponytail@ponytail
```

**Último paso: tu clave de Altum.** Al terminar la instalación, el agente la pide: la generas en Altum (**Mi perfil → Mis datos → "Tu clave personal de API" → Regenerar**) y la guardas con `source "${CLAUDE_PLUGIN_ROOT}/scripts/sn-clave-altum.sh"`, que la pide en la terminal **sin mostrarla** (nunca se pega en el chat). Es **una sola clave para todos tus proyectos**: después, el agente sabe quién eres y lista los proyectos que tienes asignados. Si no la guardas ahora, te la vuelve a ofrecer cuando uses cualquier comando. Detalle: `plugin/references/clave-altum.md`.

## Preparar un proyecto (una vez por repo)
En Claude Code, dentro del repo: `/sn-setup`. Lee el código, instala OpenSpec y escribe `AGENTS.md`, `DESIGN.md`, config y plantillas. El líder técnico revisa el PR.

## Uso diario

| Necesito… | Escribo |
|---|---|
| Traer cualquier cosa (idea, bug, error, mejora, correo del cliente) | `/sn <lo que sea>` |
| Saber en qué voy y qué sigue | `/sn-status` |
| No sé qué hacer / no recuerdo los comandos | `/sn-help` |
| Diseñar o pulir una pantalla | `/sn` (usa `/sn-ui` solo) |
| Pedir la firma del líder (desde mi computador) | `/sn-request` |
| (Líder) Validar lo que me pidieron, desde el mío | `/sn-validate` |
| Ver o copiar historias y bugs (con sus commits) | `/sn-items` |
| Conectar Altum, GitHub/Orca, n8n o Matrix | `/sn-connect` |

Todo lo demás lo conduce `/sn`: tarjeta → historia → plano (OpenSpec) → **sello: aprobación** → construir → evidencia → commits/PR → **sello: revisión** en sesión nueva (`/code-review`) y evidencia entregada (la prueba manual va al cerrar la historia) → archivar → microlección.
