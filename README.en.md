# Motor Viral

[![Motor Viral: your topic becomes a 1-minute short](guia/assets/banner-en.jpg)](https://inematds.github.io/video-mviral/guia/en/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

🛠️ **Build it from scratch (playbook):** [PLAYBOOK.md](PLAYBOOK.md) (in Portuguese)

🎬 A short made with the kit: https://www.youtube.com/shorts/e_IlV-Tsaxo

## What it is

**You give a topic, record your voice, and get a story short that's ready to post.** Motor Viral is a free kit for people who want to make short videos without showing their face. The AI researches the case, writes the lines, and builds the scenes. The program draws the characters in a set with depth, syncs the captions to your voice, and creates the vertical video on your computer. You need Codex or Claude Code (subscription) and a voice recording for each line. You don't need a camera, a video editor, or a graphics card.

**The kit doesn't guarantee views.** It helps you tell a story well. Results depend on the topic, the audience, and the timing.

## 📖 User guide

Full guide, with nothing technical: **https://inematds.github.io/video-mviral/guia/en/**

## Getting started without coding

Open Codex or Claude Code in an empty folder, paste the request, and change the topic:

```text
I want to make a vertical story short, about 1 minute long, with the Motor Viral kit: https://github.com/inematds/video-mviral

My topic: [write your subject here, or delete this and suggest three real cases]

Read the README, the story recipe, and the new story prompt that come with the kit. Explain to me in plain language what is going to happen. Check what is missing on my computer and don't install anything until I say yes.

Then follow this order and stop for my approval at each step:
1. Research the case and show me the facts with a link to each source. Tell me what is dramatized.
2. Write the lines using the recipe: an opening that looks like a mistake, a clue you can see, an ending that changes the opening.
3. Tell me how to record my voice, one recording per line, and wait for my audio files.
4. Build the scenes, show me still frames, and fix whatever I ask.
5. Render the video, check that the captions keep up with the voice, and tell me where the file is.

Use only my subscription, with no outside paid service. Don't copy characters, scenes, or text from other people's videos. Don't publish anything.
```

## What it doesn't do

- It doesn't guarantee views and doesn't post anything for you.
- It doesn't deliver a video in one click: you approve the lines, record your voice, and check the frames.
- It doesn't come with every set ready. For a new place (a ship, for example), the AI has to draw it in code.
- It hasn't been tested on Windows or Mac yet.

## How much it costs

The guide and the kit are free. You need a Codex or Claude Code subscription, paid separately; check the price on the official website. With your own voice recorded, the kit doesn't charge per use: the video is generated on your computer, and what gets used up is your plan's limit.

- **🧠 AI:** It researches the case, writes the lines, puts the scenes together, and fixes whatever you ask. Each request uses up your plan's limit.
- **⚙️ Software, no AI:** It draws the characters and backgrounds, creates music and sound effects, syncs the captions to the voice, and creates the video. It runs on your computer, without using up your plan.
- **🔌 External service:** None is required. The synthetic voice is optional and only works with a service compatible with inemavox. Using a different one? Generate the audio files separately; it may charge you.

## What’s in the kit

This kit helps you turn a topic and your recorded voice into a story short, with characters and captions, without showing your face and without a video editor. Here’s what you get:

**To make your video**

- **[New story prompt (in Portuguese)](prompts/nova-historia.md)**: guides your AI to research the case, write the lines, put the scenes together, and wait for your OK at each step.
- **[Story recipe (in Portuguese)](ANALISE.md)**: shows how to start, what clue to leave on screen, and where to put the twist in a story of about 1 minute.
- **[Drawing engine](motor/motor.js)**: draws the characters, backgrounds, and captions, moves the camera, and creates the music and sound effects for each scene.
- **[Scene catalog (in Portuguese)](motor/README.md)**: lists the settings, characters, gestures, camera moves, and sounds the AI can use to put your story together.
- **[Voice and caption syncer](ferramentas/sincronizar.py)**: joins your recordings into one narration and marks the timing of each word, by transcription or by estimate.
- **[Frame and preview generator](ferramentas/render.mjs)**: creates still images so you can check the scenes, or a video preview that doesn't have your voice yet.
- **[Video finisher](ferramentas/finalizar.sh)**: creates the vertical video with your voice, lowers the music while you speak, and makes a thumbnail sheet.

**What comes with it**

- **[Three example stories](motor/)**: shows the scenes, captions, and timing of a 10-second story and two films of almost 1 minute, without the voice.
- **[Sourced facts template (in Portuguese)](roteiro/FATOS.md)**: shows, line by line, the fact and the source for one of the films, and flags which sentence is dramatized.
- **[Step-by-step playbook (in Portuguese)](PLAYBOOK.md)**: teaches the path from an empty folder to a finished video, with commands, checks, and fixes for common errors.
- **[Kit tests](tests/kit.py)**: checks, in a temporary copy, whether the stories, the syncing, and the final video work on your computer.
- **[Optional synthetic voice](voz/gerar.py)**: creates one audio clip for each line, if you already have a compatible voice service and an authorized reference recording.

---

## Technical installation

### Requirements

- Node 22 or newer, Chrome or Chromium, and ffmpeg. There are no npm dependencies: three.js is included, in `vendor/`.
- Codex or Claude Code, through a subscription, to research and build new stories.
- One WAV file per line, in your own voice or made with any program.
- Tested on Linux, in December 2026.

### Download and see it work

```bash
git clone https://github.com/inematds/video-mviral.git
cd video-mviral
node ferramentas/render.mjs motor --largura 270 --altura 480 --saida saida/exemplo
```

You get a small 10-second MP4 with the sample story (3 lines, no voice). If the browser isn't found, set its path in `CHROME_PATH`.

Single frames from a story, to check before creating everything:

```bash
node ferramentas/render.mjs motor --historia historia-medico.json --quadros 0,41 --saida saida/prova
```

Voice, caption sync, mixing, variables, and tests are covered in [docs/TECNICO.md](docs/TECNICO.md) (in Portuguese).

### Render time

The 59-second film, at 1080 x 1920 and 30 frames per second, took 2 to 3 minutes on a 20-core machine with no graphics card (12/13/2026). On a regular computer it takes longer.

### Files

| Folder or file | What it is |
|---|---|
| `motor/` | the program: characters, sets, camera, captions, and music ([details](motor/README.md), in Portuguese) |
| `motor/historia.json` | short sample story |
| `motor/historia-medico.json`, `motor/historia-espelho.json` | the stories for the two films |
| `motor/tempos*.json` | the timing of each word in each story |
| `roteiro/` | the lines and the list of facts with sources ([example](roteiro/FATOS.md), in Portuguese) |
| `ferramentas/` | create frames and video, sync the voice, and finish |
| `ANALISE.md` | the measured numbers and the story recipe (in Portuguese) |
| `guia/` | the guide page (PT, `en/`, `es/`) |

## The process, from start to finish

Who does it: 🧠 you with the AI · ⚙️ script · 🤖 Codex or Claude Code.

| # | Step | How | Who |
|---|---|---|---|
| 1 | Pick a real case and check the facts | list with sources, following `roteiro/FATOS.md` | 🧠 |
| 2 | Write the lines (about 14, close to 190 words) | `roteiro/falas-<nome>.json` | 🤖 🧠 |
| 3 | Record one WAV per line | `f01.wav`, `f02.wav`… | 🧠 |
| 4 | Join the voice and mark the timing of each word | `ferramentas/sincronizar.py` ([docs/TECNICO.md](docs/TECNICO.md)) | ⚙️ |
| 5 | Build the story | `motor/historia-<nome>.json` | 🤖 |
| 6 | Check single frames | `node ferramentas/render.mjs motor --historia historia-<nome>.json --quadros 0,5,10 --saida saida/prova` | ⚙️ 🧠 |
| 7 | Create the video with voice and music | `ferramentas/finalizar.sh` ([docs/TECNICO.md](docs/TECNICO.md)) | ⚙️ |
| 8 | Watch to the end, with sound, and post | on your account | 🧠 |

## License

MIT ([LICENSE](LICENSE)). three.js keeps its own license.

**INEMA.CLUB** · https://inema.club
