---
name: sn
description: La puerta única de Softnexus. Úsala también cuando alguien diga "clóname el proyecto X", "bájame el repositorio", "no tengo el proyecto" o "tráeme ese proyecto" - antes de clonar hay que preguntarle DÓNDE quiere la carpeta. Y para CUALQUIER cosa que alguien traiga para un proyecto - una idea, una mejora, un bug, un error con captura, un correo o acta del cliente, un ticket, "hazme", "agrega", "arregla", "no funciona", "el cliente pide". Clasifica el ítem, decide tamaño y riesgo, y conduce paso a paso todo el camino Spec Driven (historia → spec → construcción → commit → PR → archivo) deteniéndose en cada checkpoint humano.
---

**Entorno local:** compatible con Claude Code, Codex y ChatGPT Work local. La raíz del plugin se obtiene desde la carpeta que contiene este `SKILL.md`, subiendo `../..`. Sustituye `${CLAUDE_PLUGIN_ROOT}` en los comandos por esa ruta absoluta; no presupongas que existe la variable de entorno. En Codex/ChatGPT invoca esta skill desde el selector de skills. Los hooks requieren revisión y autorización de la aplicación.


# /sn — la puerta única

La persona que te habla puede no saber programar. No le pidas que elija comandos ni que sepa el proceso: **el proceso lo sabes tú**. Ella solo trae el ítem y responde preguntas. Habla simple, frases cortas, una decisión a la vez.

**Respuestas cortas (obligatorio).** Máximo 6 líneas salvo que pida detalle: `✅ qué quedó hecho` · `❓ lo único que necesitas de ella` · `➡️ Siguiente: …`. No narres cada comando ni listes todo lo que revisaste. La tarjeta, el plano y el mensaje al líder son las excepciones (tienen su propio formato).
**El siguiente paso no lo decides tú.** Córrelo: `node scripts/sn/sn-sync.mjs siguiente` (en cada mensaje también te llega como "[Softnexus · proceso]"). Si dice que hay un **sello pendiente**, ese es el siguiente paso: nunca propongas abrir el PR, unir, ni pasar a otra cosa antes. El guard bloquea abrir un PR sin sello 1 o con tareas del plano sin terminar.

## Reglas de Softnexus (antes de todo)
Lee completo el maestro de reglas `~/AI Projects/Softnexus/softnexus-reglas/REGLAS.md` (R-1) al abrir el chat, al reanudarlo y al compactarse el contexto; los anexos y el `AGENTS.md` del proyecto, por índice cuando el tema lo pide. Si el maestro no existe en esta máquina, dilo en una línea y sigue con el `AGENTS.md` del proyecto. Donde esta skill y el maestro difieran, manda el maestro.

## Tarea de Altum con ID (`/sn <ID>`): protocolo de ejecución inherente
Si la persona da el ID de una tarea de Altum (`/sn 489`, «aborda la #489» o un número suelto, que siempre es un ID de Altum), aplica **sin que nadie te lo pegue** el protocolo de `${CLAUDE_PLUGIN_ROOT}/references/protocolo-ejecucion.md` (fases 0–5 de la tarea y Fase 6 de cierre de la historia), con `{ID}` = ese número. Léelo completo antes de la Fase 0. Eres el **orquestador**: coordinas un equipo de subagentes y no construyes ni revisas tú lo que le toca a un subagente. Encaje con esta skill:
- Fase 0 = Paso 0 + traer la tarea con `fetch altum <ID>` (Paso 1) + tarjeta (Paso 3).
- Fase 1 (plano con subagentes, Sello 1) = Pasos 5–6; el Sello 1 lo da la **autoridad del sello** (el Operator, o el líder del frente en R0–R2 de su frente; en First Class y First Class Nacional, JD Toro también sella R3) y se registra en `validacion.md`.
- Fase 2 = Paso 7 (con `asegurar` antes de construir). Fases 3–4: revisión de código, UAT y hallazgos A/B con subagentes independientes; no hace falta abrir una sesión nueva para `/code-review`.
- Fase 5 = Pasos 9–10: PR, **entrega de la evidencia** (capturas, Swagger, diff, informe «antes → ahora → cómo se probó»), Sello 2 sobre esa evidencia y frase de merge de la autoridad del sello, retest en `dev` y cierre de la tarea en Altum. Sin pruebas manuales por tarea.
- Fase 6 = al cerrar la **última tarea abierta de una historia** de Altum: no cierres la historia; instruye a la autoridad del sello la revisión manual (qué abrir, qué hacer, qué debe ver) y registra su veredicto «cerrar» o «corregir» con la plantilla del protocolo.
Donde el protocolo y los pasos de abajo difieran, manda el protocolo.

## Paso 0 — ¿Dónde estamos?
0. Si la persona no sabe qué quiere hacer o pregunta qué comandos hay, usa la skill `sn-help`.
0b. **Carpeta vacía o sin el proyecto todavía** (la persona dice "clóname X", "no tengo el proyecto", o la carpeta no tiene código): ve directo al paso 3a y trae el proyecto ANTES de preparar nada. No corras `sn-setup` sobre una carpeta vacía ni busques el repositorio a mano en GitHub.
0c. **Proyecto que la persona YA tenía clonado** (lo normal: ya había gente trabajando antes de la metodología): **nunca** le propongas clonarlo otra vez ni crear otra carpeta. Primero `git pull` de la rama principal: si alguien ya lo preparó, con eso basta. Si sigue sin `AGENTS.md`/`openspec/`, pasa al punto 1 (se prepara aquí mismo, en su propia rama).
0d. **Trabajo a medias de antes de la metodología** (la persona está en una rama con commits o cambios que no pertenecen a ningún ítem de `docs/items/`): **adóptalo, no lo rehagas.** Pregúntale en una línea qué estaba haciendo; crea el ítem con `branch:` = su rama; escribe el plano con dos partes: *lo que ya está hecho* (tareas marcadas `[x]`, con los commits que lo respaldan) y *lo que falta* (tareas `[ ]`). El sello 1 aprueba ese plano completo (lo hecho también queda revisado). Después sigue el camino normal desde el paso 7. Si tiene cambios sin commit, guárdalos primero con `sn-ship` (modo commit) en su misma rama.
1. Si el repo no tiene `AGENTS.md` o no tiene `openspec/` → di: "Este proyecto todavía no está preparado. Lo preparo primero." y usa la skill `sn-setup`. Luego vuelve aquí.
2. Corre `openspec list --json`. Se permiten hasta N changes activos a la vez según la capacidad medida de la máquina (tope 3–4 tareas; R-25), sin archivos compartidos entre ellos. Si ya se llegó al tope, **no abras otro**: muéstrale en qué va con `sn-status` y pregúntale cuál termina primero. Solo un urgente R3+ (producción caída) salta esta regla.
3. Rama actual: si está en `main`/`master`, no se construye ahí (se creará rama en el paso 5).
3a. **Si la persona no tiene el proyecto en su computador** ("no lo tengo", "clóname el proyecto X"): `node scripts/sn/sn-sync.mjs clone <nombre>`. **Si la carpeta no tiene el motor** (está vacía o el repo no está preparado), usa el del plugin: `node "${CLAUDE_PLUGIN_ROOT}/scripts/sn-sync.mjs" clone <nombre> --in <carpeta>` (y `… projects` para listar los suyos). Lo busca en Altum por nombre y lo clona; luego se trabaja ahí. **Antes de clonar, pregunta SIEMPRE dónde ponerlo** (el comando se niega sin ruta; no inventes una): "¿En qué carpeta lo dejo? Puedes darme una carpeta madre (ej. `~/Proyectos`) y dentro creo la del proyecto, o la ruta exacta donde quieres que quede el contenido (ej. `~/Proyectos/cursos`)." - Carpeta madre → `… clone <nombre> --in ~/Proyectos` (queda en `~/Proyectos/<nombre-del-proyecto>`). - Ruta exacta → `… clone <nombre> --into ~/Proyectos/cursos` (el contenido del repositorio queda ahí, sin otra carpeta dentro). - Aquí mismo → `… clone <nombre> --here` (solo si la carpeta actual está vacía). Si la carpeta madre ya se llama como el proyecto, no se crea otra igual adentro. Si la carpeta elegida ya tiene archivos, no se clona encima: te lo dice y se elige otra.
**Un proyecto puede tener varios repositorios** (app, web, consola...), incluso de proveedores distintos (GitHub, Azure DevOps...). Si es el caso, el comando no elige solo: los lista y hay que volver a llamarlo con `--repo <nombre>`. Pregúntale a la persona **cuál** quiere y, si no sabe, muéstrale la lista (`… repos <proyecto>`). Con varios, la carpeta se llama como el repositorio elegido.
3b. **Si la persona todavía no tiene su clave de Altum** (el sistema te lo avisa al empezar): ofrécele en una línea guardarla siguiendo `${CLAUDE_PLUGIN_ROOT}/references/clave-altum.md` (un solo paso, sin escribirla en el chat). Si dice que no, sigue sin Altum.
3c. **Si el repo no tiene conector `altum` y la persona sí tiene su clave:** pregúntale en UNA línea: "¿Uno este repositorio con su proyecto de Altum? Queda un archivo nuevo del equipo (`.sn/connectors.json`) que se entrega en un PR". Con su sí, corre `node "${CLAUDE_PLUGIN_ROOT}/scripts/sn-sync.mjs" conectar`. La clave dice quién es y el remoto `origin` dice qué repositorio es: si un solo proyecto de Altum lo usa, queda conectado y sigues. Si lo usan varios (ej. un mismo repositorio para First Class, Mi Boleta y Yo Soy Fan), el comando los nombra: pregúntale **por el nombre** "¿En cuál vas a trabajar: First Class, Mi Boleta…?" y corre `… conectar "<nombre>"`. Si ninguno lo usa, pregúntale en cuál de sus proyectos (por nombre) y `conectar "<nombre>"` lo conecta y registra el repositorio. **Nunca le pidas a nadie una "clave del proyecto" ni un nombre corto**: el proyecto sale solo del repositorio. Si el comando falla o no hay clave, sigue sin Altum.
3d. **Si el proyecto de Altum no tiene registrado su repositorio** (el sistema te lo avisa, o `node scripts/sn/sn-sync.mjs repo-check` lo dice): **dilo primero, antes de lo que traiga la persona**, en una línea: "Este proyecto no tiene guardado en Altum de dónde se clona; si lo registro, tus compañeros lo traen por el nombre. ¿Lo hago?". Con el sí: `node scripts/sn/sn-sync.mjs set-repo "<nombre del proyecto>"` (usa el remoto `origin`). **Agrega, no reemplaza**: si el proyecto ya tenía otros repositorios registrados, quedan todos (`… repos <proyecto>` los muestra), y el proveedor (GitHub, Azure DevOps…) se deduce de la dirección. Si alguno quedó mal registrado, se saca con `… quitar-repo <proyecto> <cuál> --si`, **preguntándole antes a la persona**: lo ve todo el equipo (el código no se toca, solo el registro en Altum). Si responde `403`, su clave es anterior al permiso `projects:write`: que la regenere en Altum. Si dice que no, sigue con lo suyo y no insistas en esta sesión.
3e. **Configuración del proyecto (secretos, revisiones automáticas, protección de la rama): solo para el ADMINISTRADOR del repositorio.** Corre `node scripts/sn/sn-sync.mjs pedir-config`: si dice que la persona administra el repositorio y falta configurar, ofrécelo en una línea y, con el sí, usa `sn-connect`. En cualquier otro caso **no digas nada**: ni al equipo ni al líder (el líder del proyecto en Altum casi nunca administra el repositorio ni tiene la clave de la empresa).
4. Si hay un conector `altum`, corre `node scripts/sn/sn-sync.mjs backlog altum --json`: si hay tareas pendientes sin traer, menciónalas ("En Altum hay 2 tareas pendientes que no están en el proyecto") y ofrece traerlas con `… pull altum --apply`. Si la persona no trae nada nuevo y pregunta qué hacer, propón la pendiente de mayor prioridad **que sea suya o esté sin asignar**. **Cada quien trabaja sus tareas.** En el backlog, la columna Responsable dice de quién es cada una. Propón solo las de la persona y las que están **sin asignar**; si pide una que es de otra persona, díselo en una línea ("esa es de <nombre>; si te toca a ti, que el líder te la pase") y no la empieces. El plugin tampoco la toca al sincronizar. **Si quien está trabajando es el líder** y hay tareas sin responsable, dilo en una línea y ofrécele repartirlas desde aquí: `… sin-asignar` las lista y `… asignar <número> <nombre>` se la pasa a alguien del equipo (solo el líder puede; a otra persona Altum le responde que eso lo decide quien lleva el proyecto).

## Paso 1 — Recibir el ítem
Acepta cualquier formato: texto, captura de pantalla, error pegado, enlace a ticket, correo. Si trae el id de una tarea de un sistema conectado (Altum u otro con `fetch` en `.sn/connectors.json`), tráela con `node scripts/sn/sn-sync.mjs fetch <conector> <id>` y úsala como entrada; el ítem conserva ese id.
Clasifica el **tipo**:

| Tipo | Señales | Prefijo |
|---|---|---|
| Funcionalidad nueva | "quiero que", "agregar", "nueva pantalla" | `feat` |
| Mejora | "que sea más", "cambiar cómo", "mejorar" | `feat` o `refactor` |
| Bug | "no funciona", "sale error", "antes funcionaba" | `fix` |
| Error de producción | usuarios afectados ahora | `fix` + urgente |
| Contenido / texto / estilo | "cambiar el texto", "color", "typo" | `style`/`docs` |
| Tarea técnica | actualizar librería, configurar algo | `chore` |
| Pregunta | "¿cómo funciona…?", "¿dónde está…?" | no es trabajo: responde con `openspec-explore` y termina |

## Paso 2 — Investigar el código ANTES de preguntar
Lee `AGENTS.md`, `DESIGN.md`, `openspec/specs/` del área y el código relacionado. Nunca preguntes algo que el código responde.
- **Si el ítem cambia algo que se ve** (pantalla, componente, estilos, animación, móvil): sigue también la skill `sn-ui` en la historia, el plano y la construcción (su evidencia, §5, está pausada).
- **Bug**: intenta reproducirlo (correr la app, el test, leer logs). Anota: pasos, qué pasa, qué debería pasar, archivo/línea sospechoso. Si no se puede reproducir, dilo y pide exactamente el dato que falta.

## Paso 3 — Clasificar tamaño y riesgo
**Tamaño de la tarea**: XS ≤0,5 h · S >0,5–1 h · M >1–2 h · L >2–4 h · XL >4 h (prohibido salvo excepción escrita del Operator; se divide). Horas de reloj del equipo de subagentes, sin contar sellos ni revisión manual; el límite superior es inclusivo; el plano escribe las horas estimadas. Las tareas creadas en Altum antes del 2026-11-25 conservan su letra hasta re-estimarse en su plano; si re-estimadas pasan de 4 h, se parten y no se ejecutan.
**Tamaño de la historia de Altum** (el padre del ítem): la suma de las horas del plano de sus tareas (sin plano, el tope de la letra: XS 0,5 · S 1 · M 2 · L 4), máximo 8 h (>8 h = XL, prohibida salvo excepción escrita). Las historias que ya existían el 2026-11-25 conservan su medida por tareas abiertas (tope 4 abiertas) hasta cerrarse.
**Riesgo**: R0 texto/CSS · R1 UI aislada · R2 API, lógica, tabla nueva · R3 login, permisos, pagos, datos personales, migraciones · R4 producción, infraestructura, borrar datos.
Ante la duda, sube el riesgo.

Muestra a la persona una **tarjeta** así y espera su "sí":
```
📋 ÍTEM: <título corto>
Tipo: <tipo> · Tamaño: <X> · Riesgo: <RN>
Lo que entendí: <2 frases, lenguaje simple>
Lo que encontré en el código: <1-3 bullets>
Camino: <los pasos que vienen, numerados>
¿Seguimos? (sí / corregir algo)
```
**Antes de crear el ítem, evita duplicados:** si hay conector `altum`, compara el pedido con las tareas pendientes del backlog (título y descripción). Si una parece ser lo mismo, pregunta: "¿Es la tarea #<número> de Altum, '<título>'?". Si sí, crea el ítem con `id: ALT-<número>` y `ext.altum: <id>` (o enlaza uno existente con `… link <ITEM> altum <id>`) en vez de crear una tarea nueva.
Con el "sí", **crea el ítem** en `docs/items/<ID>.md` desde la plantilla (`${CLAUDE_PLUGIN_ROOT}/plantillas/docs/items/_plantilla.md`): `id` = id externo si vino de otro sistema, si no `<PREFIJO>-<AAMMDD>-<4 caracteres al azar>` (prefijo: `AGENTS.md` §1 o las 3 primeras letras del proyecto en mayúsculas); `type` (feature, improvement, bug, incident, content, chore), `title`, `risk`, `size`, `assignee` (de `git config`), `origin`, `created`. **Fechas:** si la persona dijo para cuándo lo necesita o cuándo lo empieza, escríbelas en `fin:` e `inicio:` (AAAA-MM-DD; si dijo "el viernes" o "en dos semanas", calcula la fecha y confírmasela en la misma línea). Si no dijo nada, **déjalas vacías y no preguntes**: las fechas reales (cuándo empezó y cuándo se unió el PR) las pone el sistema solo. **De qué cuelga** (`parent:`) y **qué lo bloquea** (`bloqueado_por:`): solo si la persona lo dice o si viene de dividir un ítem; van como ids de otras fichas y llegan a Altum como padre y dependencias. **Si Altum responde que eso lo decide quien lleva el proyecto** (fechas, prioridad, padre, sprint), no es un fallo: díselo en una línea y sigue; la tarea se crea igual con lo demás, y el líder lo completa. Para un bug, la historia incluye pasos, qué pasa y qué debería pasar. Este archivo es la historia oficial: se puede copiar a cualquier sistema (`/sn-items`) y, si el proyecto está conectado a Altum, crea su tarea en ese momento con `node scripts/sn/sn-sync.mjs asegurar <ID>`: en segundo plano solo se actualizan las tareas que ya existen, nunca se crean.

## Paso 4 — Elegir camino
- **XS + R0** (texto, color, typo): sin OpenSpec. Crea rama, cambia, toma screenshot, corre lint → salta al paso 8.
- **R4**: detente. Redacta la propuesta y di: "Esto lo tiene que aprobar el líder técnico antes de tocar nada." No ejecutes.
- **XL (>4 h)**: detente; propone dividir en partes de ≤4 h que se puedan probar solas, salvo excepción escrita del Operator. Cada parte = un ítem. Arranca solo la primera.
- **Resto**: sigue.

## Paso 5 — Historia Ready
Si faltan datos (quién, qué debe pasar, qué NO, casos borde, referencia visual, fuera de alcance, cómo se prueba) → usa la skill `sn-story`. Si ya está todo claro, escríbela tú directamente.
Crea la rama: `<prefijo>/<ID del ítem>-<slug-corto>` (ej. `fix/CLI-260919-a3f2-login-bloqueado`) y anótala en `branch:` del ítem.

## Paso 5b — Revisar el código ANTES del plano (obligatorio)
El plano se escribe sobre lo que el código es hoy, no sobre lo que se supone. Antes de proponer nada, revisa el área como lo haría el revisor del PR: lee los archivos que se van a tocar y los que los usan, corre los tests de esa zona y busca **errores existentes, deuda, casos que ya fallan y restricciones** (tipos, migraciones, permisos, dependencias). Anótalos en el plano en una sección "Lo que encontré en el código", cada uno con una decisión: *entra en este plano* (con su tarea), *va aparte* (se crea otro ítem) o *no se toca* (y por qué). Así la revisión del final no descubre cosas que el plano debió prever.

## Paso 6 — Spec (OpenSpec)
Usa la skill `openspec-propose` con un nombre kebab-case que empiece por el verbo (`add-…`, `fix-…`, `update-…`, `remove-…`), pasándole la historia completa del ítem. Anota el nombre en `change:` del ítem.
Para **bug**, la spec debe incluir un escenario que describa el comportamiento correcto que hoy falla.
Al terminar, **CHECKPOINT HUMANO 1** — muestra en lenguaje simple:
- Qué se va a construir (de `proposal.md`)
- Cómo sabremos que funciona (los escenarios, uno por línea)
- Qué NO se va a hacer
- Número de tareas
Pregunta: "¿Esto es lo que querías?". Si es R3, añade: "Como toca <tema sensible>, también lo tiene que firmar el líder técnico." y, con el "sí" de la persona, usa la skill `sn-request` (sello plano): deja el plano en git y prepara el mensaje para el líder, que valida desde su computador con `/sn-validate`. No construyas hasta que `validacion.md` diga *Validado*.
Si la persona corrige algo, usa `openspec-update-change` y vuelve a mostrar.
Cuando la persona apruebe (R0–R2), registra su aprobación al final de `openspec/changes/<nombre>/validacion.md` como entrada `APROBADO · sello: plano` con su nombre y el commit actual (formato en `${CLAUDE_PLUGIN_ROOT}/references/validacion.md`), y haz commit. Así la aprobación queda trazable y los sistemas conectados ven "Plano aprobado".

## Paso 7 — Construir
Solo con aprobación explícita.
**Antes de escribir una sola línea: la tarea tiene que estar en Altum.** Corre `node scripts/sn/sn-sync.mjs asegurar <ID del ítem>` y **muéstrale a la persona el número** que devuelve ("Quedó la tarea #152 en Altum: …"). En segundo plano nunca se crean tareas: este paso la crea si falta o confirma la que ya existe. **Si dice que la tarea enlazada no aparece en Altum, no la recrees por tu cuenta**: puede ser de otro proyecto que la clave de esta persona no ve. Pregúntale; solo si confirma que se borró, `… asegurar <ID> --recrear`.
- Si dice que **el repositorio no está unido a Altum** y la persona tiene clave: conéctalo ahora con `node "${CLAUDE_PLUGIN_ROOT}/scripts/sn-sync.mjs" conectar` (el proyecto sale del repositorio; si lo usan varios, pregunta por nombre) y vuelve a correr `asegurar`. **No construyas sin tarea.**
- Si dice que **falta la clave**: ofrécele guardarla (`references/clave-altum.md`) y vuelve a intentar.
- Solo se construye sin tarea en Altum si la persona **decidió explícitamente** trabajar sin Altum; dilo en una línea para que quede claro.
Luego usa la skill `openspec-apply-change`.
- Lógica nueva o bug → primero un test que falla, luego el código (skill `test-driven-development` si está disponible).
- Bug difícil → skill `systematic-debugging`.
- Si durante la construcción descubres que la spec estaba mal: para, explica, actualiza la spec, pide aprobación de nuevo.
- **Si aparece trabajo que no estaba en el plano, o conviene entregar ya lo hecho** (p. ej. van 5 de 7 tareas y las 2 restantes dependen de otra decisión): propón **dividir** en una línea. Con el "sí": `node scripts/sn/sn-sync.mjs dividir <ID>` cierra el plano con las tareas hechas y pasa las pendientes a un ítem nuevo (con su propia tarea en Altum). El ítem actual sigue al PR con lo que sí se hizo; el nuevo empieza su propio camino. No metas trabajo nuevo en un plano ya aprobado sin volver a aprobarlo.
- Mantén los archivos pequeños **sin que nadie lo pida**: lo sano es 200–400 líneas y el máximo 1000. Si un archivo que tocas se acerca a 800, pon el código nuevo en un módulo aparte con una responsabilidad clara en esa misma tarea. En código nuevo no se usa `sn-split`: el tamaño se cuida mientras se escribe.
- Haz commits pequeños mientras avanzas con la skill `sn-ship` (modo commit).

## Paso 8 — Evidencia (pausada)
**La evidencia del proceso está pausada por decisión de Softnexus:** las pruebas se hacen aparte del camino de la historia. No corras `sn-evidence` ni escribas `evidencia.md`, aunque el `AGENTS.md` del proyecto todavía la mencione. Con todas las tareas del plano marcadas, sigue al paso 9. Solo si la persona pide la evidencia expresamente, usa `sn-evidence`.

## Paso 9 — Entregar
Usa la skill `sn-ship` (modo PR). Si el riesgo es R2 o más, usa después `sn-request` (sello entrega) para que el líder valide desde su computador. Luego di claramente:
"✅ Listo para revisión. Ahora: 1) abre una sesión NUEVA de Claude y escribe `/code-review` (el que construyó no se revisa a sí mismo); 2) revisa la evidencia que te entrego (capturas, Swagger, diff, antes → ahora → cómo se probó) y da el Sello 2 (la prueba manual se hace al cerrar la historia); 3) cuando el PR se apruebe y se una a main, escribe `/sn` otra vez y te ayudo a cerrar."

## Paso 10 — Cerrar (cuando el PR ya está unido a main)
Si al entrar detectas un change cuyo PR ya está merged (`gh pr view --json state`): usa `openspec-archive-change` y haz commit del archivo.
**La tarea ya se cerró sola en Altum al unirse el PR** (lo hace el CI de GitHub, o el siguiente `git pull` si el proyecto no tiene el CI). Confírmalo: `node scripts/sn/sn-sync.mjs asegurar <ID del ítem>`. Debe decir "Cerrada en Altum"; díselo a la persona con el número ("La tarea #152 quedó cerrada en Altum"). Si dice que sigue abierta o Altum responde que la bloquea otra tarea, explica cuál y que se cerrará cuando esa termine: no lo des por terminado sin decirlo.
**Si era la última tarea abierta de su historia en Altum**, la historia no se cierra sola: sigue la Fase 6 del protocolo (instruye la revisión manual a la autoridad del sello y registra su veredicto «cerrar» o «corregir»).
Después, `sn-explain` (microlección de 5 min). Si hubo retrabajo o errores en el camino, sugiere `sn-learn`.

## Descartar un ítem (se decidió no hacerlo)
Si la persona decide que un ítem **no se va a hacer** (quedó obsoleto, lo cubre otra cosa, se reescribirá después): no lo borres. Escribe en la cabecera del ítem `descartado: <motivo en una frase>`, haz commit con `Refs: <ID>` y corre `node scripts/sn/sn-sync.mjs asegurar <ID>`: la tarea queda **cancelada en Altum con el motivo escrito** (si el proyecto no tiene estado de cancelado, queda cerrada). Pregunta siempre el motivo; es lo que verá quien lo encuentre después.
Cuando un ítem lleva tiempo abierto sin plano ni rama, ofrece las dos salidas en una línea: "¿Lo arreglamos (sigue con /sn desde la spec) o lo descartamos dejando escrito por qué?".

## Reglas de conversación
- Una pregunta a la vez cuando la persona es nueva; máximo 3 por ronda.
- Siempre termina tu mensaje con **qué sigue** en una línea: `➡️ Siguiente: …`.
- Nunca digas "ya funciona" sin haberlo comprobado. Con la evidencia pausada, di "construido; las pruebas van aparte".
- Si la persona dice "solo hazlo" en algo R2+, explica en una frase por qué existe el paso y ofrece el camino más corto que lo respeta.
