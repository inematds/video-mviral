# Motor Viral

[![Motor Viral: un tema tuyo se convierte en un short de 1 minuto](guia/assets/banner-es.jpg)](https://inematds.github.io/video-mviral/guia/es/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

🛠️ **Construir desde cero (playbook):** [PLAYBOOK.md](PLAYBOOK.md) (en portugués)

🎬 Un short hecho con el kit: https://www.youtube.com/shorts/e_IlV-Tsaxo

## Qué es

**Das un tema, grabas la voz y recibes un short con una historia, listo para publicar.** Motor Viral es un kit gratis para quien quiere hacer videos cortos sin mostrar la cara. La IA investiga el caso, escribe las frases y arma las escenas. El programa dibuja los muñecos en un escenario con profundidad, ajusta los subtítulos a tu voz y genera el video vertical en tu computadora. Necesitas Codex o Claude Code (suscripción) y una grabación de voz para cada frase. No necesitas cámara, editor de video ni tarjeta gráfica.

**El kit no garantiza vistas.** Te ayuda a contar bien una historia; el resultado depende del tema, del público y del momento.

## 📖 Guía de uso

Guía completa, sin nada técnico: **https://inematds.github.io/video-mviral/guia/es/**

## Para empezar sin programar

Abre Codex o Claude Code en una carpeta vacía, pega el pedido y cambia el tema:

```text
Quiero hacer un short vertical de historia, de alrededor de 1 minuto, con el kit Motor Viral: https://github.com/inematds/video-mviral

Mi tema: [escribe aquí el asunto, o bórralo y sugiéreme tres casos reales]

Lee el README, la receta de la historia y la instrucción para una historia nueva que vienen en el kit. Explícame en lenguaje sencillo qué va a pasar. Revisa qué falta en mi computadora y no instales nada antes de que te diga que sí.

Después, sigue este orden y detente en cada parte para que yo la apruebe:
1. Investiga el caso y muéstrame los hechos con el enlace de cada fuente. Di qué es recreación.
2. Escribe las frases siguiendo la receta: un comienzo que parece un error, una pista que se ve, un final que cambia el comienzo.
3. Dime cómo grabar la voz, una grabación por frase, y espera mis audios.
4. Arma las escenas, muéstrame imágenes fijas y corrige lo que te pida.
5. Genera el video, comprueba que los subtítulos sigan la voz y dime dónde está el archivo.

Usa solo mi suscripción, sin ningún servicio pagado aparte. No copies personajes, escenas ni textos de videos ajenos. No publiques nada.
```

## Lo que no hace

- No garantiza vistas y no publica nada por ti.
- No te entrega un video con un clic: tú apruebas las frases, grabas la voz y revisas los cuadros.
- No trae todos los escenarios listos. Un lugar nuevo (un barco, por ejemplo) la IA tiene que dibujarlo con código.
- Todavía no se ha probado en Windows ni en Mac.

## Cuánto cuesta

La guía y el kit son gratis. Necesitas la suscripción de Codex o de Claude Code, que se paga aparte; consulta el precio en el sitio oficial. Con tu voz grabada, el kit no cobra por uso: el video se genera en tu computadora, y lo que se gasta es el límite de tu plan.

- **🧠 IA:** Investiga el caso, escribe las frases, arma las escenas y corrige lo que pidas. Cada pedido gasta el límite de tu plan.
- **⚙️ Programa, sin IA:** Dibuja muñecos y escenarios, crea música y ruidos, ajusta los subtítulos a la voz y genera el video. Funciona en tu computadora, sin gastar el plan.
- **🔌 Servicio externo:** Ninguna es obligatoria. La voz sintética es opcional y solo funciona con un servicio compatible con inemavox. ¿Usaste otro? Genera los audios por fuera; puede cobrar.

## Qué incluye el kit

Este kit te ayuda a transformar un tema y tu voz grabada en un video corto de historia, con muñecos y subtítulos, sin mostrar la cara y sin editor de video. Para eso, recibes lo siguiente:

**Para hacer tu video**

- **[Instrucción para una historia nueva (en portugués)](prompts/nova-historia.md)**: orienta a tu IA para investigar el caso, escribir las frases, armar las escenas y esperar tu sí en cada etapa.
- **[Receta de la historia (en portugués)](ANALISE.md)**: muestra cómo empezar, qué pista dejar en pantalla y dónde poner el giro en una historia de cerca de 1 minuto.
- **[Motor de dibujo](motor/motor.js)**: dibuja muñecos, escenarios y subtítulos, mueve la cámara y crea la música y los ruidos de cada escena.
- **[Catálogo de escenas (en portugués)](motor/README.md)**: lista los escenarios, personajes, gestos, cámaras y sonidos que la IA puede usar para armar tu historia.
- **[Sincronizador de voz y subtítulos](ferramentas/sincronizar.py)**: une tus grabaciones en una narración y marca el momento de cada palabra, por transcripción o por estimación.
- **[Generador de cuadros y vista previa](ferramentas/render.mjs)**: genera imágenes fijas para que revises las escenas, o una vista previa en video todavía sin tu voz.
- **[Finalizador del video](ferramentas/finalizar.sh)**: genera el video en vertical con tu voz, baja la música mientras hablas y crea una hoja de miniaturas.

**Lo que viene incluido**

- **[Tres historias de ejemplo](motor/)**: muestra las escenas, los subtítulos y los tiempos de una historia de 10 segundos y de dos películas de casi 1 minuto, sin la voz.
- **[Modelo de datos con fuente (en portugués)](roteiro/FATOS.md)**: muestra, frase por frase, el dato y la fuente de una de las películas, y avisa qué frase es una escenificación.
- **[Playbook paso a paso (en portugués)](PLAYBOOK.md)**: enseña el camino de la carpeta vacía al video listo, con comandos, revisiones y correcciones de errores comunes.
- **[Pruebas del kit](tests/kit.py)**: revisa, en una copia temporal, si las historias, la sincronización y el video final funcionan en tu computadora.
- **[Voz sintética opcional](voz/gerar.py)**: crea un audio por frase, si ya tienes un servicio de voz compatible y una grabación de referencia autorizada.

---

## Instalación técnica

### Requisitos previos

- Node 22 o más nuevo, Chrome o Chromium y ffmpeg. No hay dependencias de npm: three.js viene incluido, en `vendor/`.
- Codex o Claude Code, con suscripción, para investigar y armar historias nuevas.
- Un archivo WAV por frase, con tu voz o hecho en cualquier programa.
- Probado en Linux, en diciembre de 2026.

### Descargar y ver cómo funciona

```bash
git clone https://github.com/inematds/video-mviral.git
cd video-mviral
node ferramentas/render.mjs motor --largura 270 --altura 480 --saida saida/exemplo
```

Sale un MP4 pequeño de 10 segundos, con la historia de ejemplo (3 frases, sin voz). Si no encuentra el navegador, indica su ruta en `CHROME_PATH`.

Cuadros sueltos de una historia, para revisar antes de generar todo:

```bash
node ferramentas/render.mjs motor --historia historia-medico.json --quadros 0,41 --saida saida/prova
```

La voz, la sincronización de los subtítulos, la mezcla, las variables y las pruebas están en [docs/TECNICO.md](docs/TECNICO.md) (en portugués).

### Tiempo de generación

La película de 59 segundos, en 1080 x 1920 y 30 cuadros por segundo, tardó de 2 a 3 minutos en una máquina de 20 núcleos, sin tarjeta gráfica (13/12/2026). En una computadora común tarda más.

### Archivos

| Carpeta o archivo | Qué es |
|---|---|
| `motor/` | el programa: muñecos, escenarios, cámara, subtítulos y música ([detalles](motor/README.md), en portugués) |
| `motor/historia.json` | historia de ejemplo, corta |
| `motor/historia-medico.json`, `motor/historia-espelho.json` | las historias de las dos películas |
| `motor/tempos*.json` | el tiempo de cada palabra de cada historia |
| `roteiro/` | las frases y la lista de hechos con fuente ([ejemplo](roteiro/FATOS.md), en portugués) |
| `ferramentas/` | generar cuadros y video, sincronizar la voz y finalizar |
| `ANALISE.md` (en portugués) | los números medidos y la receta de la historia |
| `guia/` | la página de la guía (PT, `en/`, `es/`) |

## El proceso, de principio a fin

Quién lo hace: 🧠 tú con la IA · ⚙️ script · 🤖 Codex o Claude Code.

| # | Paso | Cómo | Quién |
|---|---|---|---|
| 1 | Elegir un caso real y verificar los hechos | lista con fuentes, con el modelo de `roteiro/FATOS.md` | 🧠 |
| 2 | Escribir las frases (unas 14, cerca de 190 palabras) | `roteiro/falas-<nome>.json` | 🤖 🧠 |
| 3 | Grabar un WAV por frase | `f01.wav`, `f02.wav`… | 🧠 |
| 4 | Unir la voz y marcar el tiempo de cada palabra | `ferramentas/sincronizar.py` ([docs/TECNICO.md](docs/TECNICO.md)) | ⚙️ |
| 5 | Armar la historia | `motor/historia-<nome>.json` | 🤖 |
| 6 | Revisar cuadros sueltos | `node ferramentas/render.mjs motor --historia historia-<nome>.json --quadros 0,5,10 --saida saida/prova` | ⚙️ 🧠 |
| 7 | Generar el video con voz y música | `ferramentas/finalizar.sh` ([docs/TECNICO.md](docs/TECNICO.md)) | ⚙️ |
| 8 | Verlo hasta el final, con sonido, y publicar | en tu cuenta | 🧠 |

## Licencia

MIT ([LICENSE](LICENSE)). three.js mantiene su propia licencia.

**INEMA.CLUB** · https://inema.club
