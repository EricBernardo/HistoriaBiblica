import { AudioEngine, estimateReadMs } from './audio.js';
import { scenes, CANVAS_W, CANVAS_H } from './scenes.js';
import { VOICES, SPEAKER_LABELS } from './characters.js';

const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const captionBox = document.getElementById('caption-box');
const captionSpeaker = document.getElementById('caption-speaker');
const captionText = document.getElementById('caption-text');
const sceneLabel = document.getElementById('scene-label');
const startOverlay = document.getElementById('start-overlay');
const progressLabel = document.getElementById('progress-label');

const btnPlayPause = document.getElementById('btn-playpause');
const btnRestart = document.getElementById('btn-restart');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const chkCaptions = document.getElementById('chk-captions');
const chkVoice = document.getElementById('chk-voice');
const volMusic = document.getElementById('vol-music');

const audio = new AudioEngine();

const state = {
  sceneIndex: 0,
  beatIndex: 0,
  playing: true,
  sceneStart: 0,
  beatStart: 0,
  started: false,
  awaitingAdvance: false,
};

function currentScene() { return scenes[state.sceneIndex]; }
function currentBeat() { return currentScene().beats[state.beatIndex]; }

function enterScene(index, { resetBeat = true } = {}) {
  const prev = scenes[state.sceneIndex];
  if (prev && prev.onExit) prev.onExit(audio);

  state.sceneIndex = Math.max(0, Math.min(scenes.length - 1, index));
  if (resetBeat) state.beatIndex = 0;
  state.sceneStart = performance.now();
  state.beatStart = state.sceneStart;
  state.awaitingAdvance = false;

  const scene = currentScene();
  sceneLabel.textContent = scene.label;
  progressLabel.textContent = `Cena ${state.sceneIndex} / ${scenes.length - 1}`;
  audio.playMusic(scene.mood);
  if (scene.onEnter) scene.onEnter(audio);

  playBeat();
}

function playBeat() {
  audio.cancelSpeech();
  const scene = currentScene();
  const beat = scene.beats[state.beatIndex];
  state.beatStart = performance.now();

  if (!beat) {
    if (state.sceneIndex >= scenes.length - 1) {
      // Última cena: fica parado na cartela final (não reinicia sozinho).
      return;
    }
    // Fim das falas da cena: aguarda um instante e avança para a próxima cena.
    state.awaitingAdvance = true;
    setTimeout(() => {
      if (state.playing) goToScene(state.sceneIndex + 1);
    }, 1400);
    return;
  }

  captionSpeaker.textContent = SPEAKER_LABELS[beat.speaker] || '';
  captionText.textContent = beat.text;

  if (beat.sfx && audio[`sfx${capitalize(beat.sfx)}`]) {
    audio[`sfx${capitalize(beat.sfx)}`]();
  }

  // A cena só avança quando DUAS condições forem verdadeiras: (1) o tempo
  // mínimo estimado de leitura já passou (garante legenda sempre legível,
  // mesmo que a voz sintetizada termine quase instantaneamente — comum em
  // navegadores/sistemas sem vozes pt-BR instaladas) e (2) a narração falada
  // (se ligada) já terminou de verdade (evita cortar a fala no meio).
  const voiceParams = VOICES[beat.voice] || {};
  const minMs = estimateReadMs(beat.text) / (voiceParams.rate || 1);
  let timerDone = false;
  let speechDone = !chkVoice.checked;

  const tryAdvance = () => {
    if (!state.playing) return; // pausado: não avança sozinho
    if (timerDone && speechDone) {
      state.beatIndex++;
      playBeat();
    }
  };

  state._fallbackTimer = setTimeout(() => { timerDone = true; tryAdvance(); }, minMs);

  if (chkVoice.checked) {
    audio.speak(beat.text, { ...voiceParams, onend: () => { speechDone = true; tryAdvance(); } });
  }
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function goToScene(index) {
  if (index < 0) index = 0;
  if (index >= scenes.length) index = scenes.length - 1;
  enterScene(index);
}

function nextScene() { goToScene(state.sceneIndex + 1); }
function prevScene() { goToScene(state.sceneIndex - 1); }

function restartEpisode() {
  goToScene(0);
}

function togglePlayPause() {
  state.playing = !state.playing;
  btnPlayPause.textContent = state.playing ? '⏸' : '▶';
  if (!state.playing) {
    audio.cancelSpeech();
    clearTimeout(state._fallbackTimer);
  } else {
    playBeat();
  }
}

// --- Loop de renderização (roda sempre, independente da fala, para animação contínua) ---
function renderLoop(now) {
  const scene = currentScene();
  const sceneElapsed = now - state.sceneStart;
  const beatElapsed = now - state.beatStart;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  scene.draw(ctx, sceneElapsed, state.beatIndex, beatElapsed);
  requestAnimationFrame(renderLoop);
}

// --- Controles de UI ---
btnPlayPause.addEventListener('click', togglePlayPause);
btnRestart.addEventListener('click', restartEpisode);
btnNext.addEventListener('click', () => { audio.cancelSpeech(); clearTimeout(state._fallbackTimer); nextScene(); });
btnPrev.addEventListener('click', () => { audio.cancelSpeech(); clearTimeout(state._fallbackTimer); prevScene(); });

chkCaptions.addEventListener('change', () => {
  captionBox.classList.toggle('hidden', !chkCaptions.checked);
});

chkVoice.addEventListener('change', () => {
  audio.voiceEnabled = chkVoice.checked;
  if (!chkVoice.checked) audio.cancelSpeech();
});

volMusic.addEventListener('input', () => {
  audio.setMusicVolume(Number(volMusic.value) / 100);
});

startOverlay.addEventListener('click', () => {
  audio.unlock();
  audio.setMusicVolume(Number(volMusic.value) / 100);
  startOverlay.classList.add('hidden');
  if (!state.started) {
    state.started = true;
    requestAnimationFrame(renderLoop);
    enterScene(0);
  }
});

// Primeiro frame estático (antes de clicar em "começar"), pra tela não ficar preta.
scenes[0].draw(ctx, 0, 0, 0);
