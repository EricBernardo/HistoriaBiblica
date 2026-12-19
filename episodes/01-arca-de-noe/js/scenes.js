import {
  drawSky, drawGround, drawCloud, drawStormCloud, drawSun, drawRainbow,
  drawRain, drawWater, drawArk, drawPerson, drawDivineLight, drawAnimal, drawDove,
} from './draw.js';
import { PALETTE } from './characters.js';

const W = 1280, H = 720, GROUND_Y = 560;

// Fila de pares de animais reaproveitando o mesmo desenho (drawAnimal),
// só variando posição/escala — essa é a ideia central da Cena 3.
const ANIMAL_LINE = [
  { type: 'zebra', bodyColor: '#f4f4f4', spotColor: '#222222' },
  { type: 'giraffe', bodyColor: '#F4D35E', spotColor: '#8B5E34' },
  { type: 'generic', bodyColor: '#c47f3f', spotColor: '#7a4e24' }, // "leão" simplificado
  { type: 'generic', bodyColor: '#9fb8ad', spotColor: '#5e7268' }, // "elefante" simplificado
  { type: 'generic', bodyColor: '#e8a0a0', spotColor: '#b56b6b' }, // "porquinho" simplificado
];

function positiveMod(n, m) { return ((n % m) + m) % m; }

function makeRainDrops(n) {
  const drops = [];
  for (let i = 0; i < n; i++) {
    drops.push({ x: Math.random() * W, y: Math.random() * H, speed: 6 + Math.random() * 6 });
  }
  return drops;
}
const rainDrops = makeRainDrops(140);

function stepRain(dt) {
  for (const d of rainDrops) {
    d.y += d.speed * (dt / 16);
    if (d.y > H) { d.y = -10; d.x = Math.random() * W; }
  }
}

export const scenes = [
  // ---------- Cena 0: Abertura / título ----------
  {
    id: 0,
    label: 'Abertura',
    mood: 'bright',
    beats: [
      { speaker: 'narrador', text: 'Era uma vez, há muito, muito tempo...', voice: 'narrador' },
    ],
    draw(ctx, t) {
      drawSky(ctx, W, H, '#2b3a55', '#f6c453');
      drawSun(ctx, W / 2, H / 2 - 40, 90, t);
      drawCloud(ctx, 260, 160, 1.1, 0.5);
      drawCloud(ctx, 980, 200, 1.3, 0.5);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 54px Trebuchet MS, sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 12;
      ctx.fillText('Histórias Bíblicas Animadas', W / 2, H / 2 - 20);
      ctx.font = 'bold 32px Trebuchet MS, sans-serif';
      ctx.fillText('Episódio 1 — A Arca de Noé', W / 2, H / 2 + 30);
      ctx.restore();
    },
  },

  // ---------- Cena 1: Um mundo em problemas ----------
  {
    id: 1,
    label: 'Cena 1 — Um mundo em problemas',
    mood: 'storm',
    beats: [
      { speaker: 'narrador', text: 'O mundo estava uma bagunça, e as pessoas tinham esquecido de ser gentis umas com as outras. Mas havia um homem bondoso chamado Noé.', voice: 'narrador' },
      { speaker: 'luz', text: 'Noé... eu preciso da sua ajuda.', voice: 'luz', sfx: 'shimmer' },
      { speaker: 'noe', text: 'Estou aqui! O que posso fazer?', voice: 'noe' },
      { speaker: 'luz', text: 'Construa um barco bem grande, uma arca. Vai chover muita, muita água. Leve sua família, e dois de cada bicho do mundo.', voice: 'luz' },
      { speaker: 'noe', text: 'Um barco enorme, cheio de animais? Vamos começar agora mesmo!', voice: 'noe' },
    ],
    draw(ctx, t, beatIndex) {
      drawSky(ctx, W, H, '#5b6b7d', '#aeb9c4');
      drawGround(ctx, W, H, GROUND_Y, '#6b8f5a');
      drawCloud(ctx, 200, 110, 1, 0.8);
      drawCloud(ctx, 1000, 150, 1.2, 0.8);
      const lightOn = beatIndex >= 1;
      if (lightOn) drawDivineLight(ctx, W / 2, 140, t, 1);
      drawPerson(ctx, { x: W / 2, y: GROUND_Y - 20, t, scale: 1.3, ...PALETTE.noe, mood: beatIndex >= 2 ? 'happy' : 'worried' });
    },
  },

  // ---------- Cena 2: Construindo a arca ----------
  {
    id: 2,
    label: 'Cena 2 — Construindo a arca',
    mood: 'warm',
    beats: [
      { speaker: 'narrador', text: 'Noé chamou sua família, e juntos, dia após dia, martelo vai, martelo vem, a arca foi crescendo.', voice: 'narrador', sfx: 'hammer' },
      { speaker: 'jafe', text: 'Olha só, pai, ficou gigante!', voice: 'jafe' },
      { speaker: 'noe', text: 'E ainda tem lugar pra muitos amigos chegarem!', voice: 'noe' },
    ],
    draw(ctx, t) {
      drawSky(ctx, W, H, '#8fc7e8', '#e8f3fa');
      drawGround(ctx, W, H, GROUND_Y, '#6b8f5a');
      drawCloud(ctx, 220, 100, 0.9, 0.9);
      drawCloud(ctx, 1020, 140, 1, 0.9);
      const buildProgress = Math.min(1, t / 6000);
      ctx.save();
      ctx.globalAlpha = 0.5 + buildProgress * 0.5;
      drawArk(ctx, W / 2, GROUND_Y - 10 - buildProgress * 40, 0.55 + buildProgress * 0.35, t, false);
      ctx.restore();
      drawPerson(ctx, { x: W / 2 - 260, y: GROUND_Y - 10, t, scale: 1.0, ...PALETTE.noe, wave: true });
      drawPerson(ctx, { x: W / 2 + 260, y: GROUND_Y - 10, t: t + 300, scale: 0.95, ...PALETTE.noemi, wave: true });
      drawPerson(ctx, { x: W / 2 + 340, y: GROUND_Y - 10, t: t + 600, scale: 0.8, ...PALETTE.jafe, wave: true });
    },
  },

  // ---------- Cena 3: Os animais chegam, dois a dois ----------
  {
    id: 3,
    label: 'Cena 3 — Os animais chegam, dois a dois',
    mood: 'bright',
    beats: [
      { speaker: 'narrador', text: 'E então, de dois em dois, os animais começaram a chegar!', voice: 'narrador' },
      { speaker: 'zeca', text: 'Será que cabe todo mundo aqui, Gira?', voice: 'zeca' },
      { speaker: 'gira', text: 'Claro que cabe, Zeca! Olha, até meu pescoço comprido vai caber!', voice: 'gira' },
      { speaker: 'zeca', text: 'Então bora entrar logo, antes que comece a molhar minhas listras!', voice: 'zeca' },
      { speaker: 'noemi', text: 'Entrem, entrem! Tem espacinho pra todo mundo!', voice: 'noemi' },
    ],
    draw(ctx, t) {
      drawSky(ctx, W, H, '#8fc7e8', '#e8f3fa');
      drawGround(ctx, W, H, GROUND_Y, '#6b8f5a');
      drawSun(ctx, 1120, 100, 50, t);
      drawArk(ctx, W / 2 + 260, GROUND_Y - 60, 0.95, t);
      drawPerson(ctx, { x: W / 2 + 150, y: GROUND_Y - 10, t, scale: 0.9, ...PALETTE.noemi });

      // Fila de animais caminhando da esquerda para a arca (reaproveita ANIMAL_LINE).
      // Posições distribuídas uniformemente num "trilho" que se repete em loop
      // (módulo positivo), para que já apareçam bichos em quadro desde o
      // início da cena e o fluxo continue constante enquanto a cena durar.
      const speed = 0.05;
      const trackWidth = W + 500;
      const slot = trackWidth / ANIMAL_LINE.length;
      ANIMAL_LINE.forEach((animal, i) => {
        const x = positiveMod(t * speed + i * slot, trackWidth) - 220;
        const pairOffsetY = 36;
        drawAnimal(ctx, { x, y: GROUND_Y - 30 - pairOffsetY / 2, t, scale: 0.6, ...animal });
        drawAnimal(ctx, { x: x - 70, y: GROUND_Y - 30 + pairOffsetY / 2, t: t + 150, scale: 0.6, ...animal });
      });
    },
  },

  // ---------- Cena 4: A chuva chega ----------
  {
    id: 4,
    label: 'Cena 4 — A chuva chega',
    mood: 'storm',
    onEnter(audio) { audio.startRain(0.22); },
    onExit(audio) { audio.stopRain(); },
    beats: [
      { speaker: 'narrador', text: 'Quando o último bichinho entrou, Noé fechou a porta... e a chuva começou a cair.', voice: 'narrador', sfx: 'thunder' },
      { speaker: 'zeca', text: 'Nossa, que trovão! Estou com um pouco de medo...', voice: 'zeca' },
      { speaker: 'gira', text: 'Fica tranquilo, Zeca. Estamos todos juntos, bem seguros aqui dentro.', voice: 'gira' },
      { speaker: 'noe', text: 'Isso mesmo! Vamos esperar a chuva passar, cantando e cuidando uns dos outros.', voice: 'noe' },
    ],
    draw(ctx, t, beatIndex) {
      drawSky(ctx, W, H, '#2e3b4a', '#55677a');
      drawStormCloud(ctx, 220, 90, 1.1);
      drawStormCloud(ctx, 780, 70, 1.3);
      drawStormCloud(ctx, 1080, 120, 0.9);
      drawWater(ctx, W, H, GROUND_Y + 40, t);
      drawArk(ctx, W / 2, GROUND_Y - 10, 1.1, t, true);
      stepRain(16);
      drawRain(ctx, W, GROUND_Y, rainDrops);

      // Rosto na janela — personagem olhando pela janela da arca
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2 - 44, GROUND_Y - 65, 13, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#D9A066';
      ctx.beginPath();
      ctx.arc(W / 2 - 44, GROUND_Y - 65, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (beatIndex >= 1) {
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'italic bold 30px Trebuchet MS, sans-serif';
        if (Math.sin(t * 0.02) > 0.6) {
          ctx.fillText('⚡', W / 2 + 150, 120);
        }
        ctx.restore();
      }
    },
  },

  // ---------- Cena 5: A pomba e o arco-íris ----------
  {
    id: 5,
    label: 'Cena 5 — A pomba e o arco-íris',
    mood: 'bright',
    beats: [
      { speaker: 'narrador', text: 'Depois de muitos dias, a chuva parou. Noé soltou uma pombinha para ver se havia terra seca.', voice: 'narrador' },
      { speaker: 'noe', text: 'Vai, pequena amiga, e volte com boas notícias!', voice: 'noe', sfx: 'dove' },
      { speaker: 'jafe', text: 'Olha! Ela voltou com um ramo de oliveira! Isso quer dizer que a terra está seca!', voice: 'jafe' },
      { speaker: 'luz', text: 'Este arco-íris é a minha promessa: eu sempre vou cuidar de vocês.', voice: 'luz', sfx: 'shimmer' },
      { speaker: 'noe', text: 'Obrigado! Vamos recomeçar, cuidando uns dos outros, como uma grande família.', voice: 'noe' },
    ],
    draw(ctx, t, beatIndex, beatElapsed) {
      drawSky(ctx, W, H, '#8fc7e8', '#fdf3df');
      drawSun(ctx, 1080, 110, 70, t);
      drawGround(ctx, W, H, GROUND_Y, '#6b8f5a');
      drawArk(ctx, W / 2 - 150, GROUND_Y - 20, 1.0, t);

      if (beatIndex >= 3) {
        drawRainbow(ctx, W / 2, GROUND_Y + 40, 320, Math.min(1, (beatIndex - 3) + beatElapsed / 4000 + 0.3));
      }

      drawPerson(ctx, { x: W / 2 + 90, y: GROUND_Y - 10, t, scale: 1.1, ...PALETTE.noe, wave: true });
      drawPerson(ctx, { x: W / 2 + 190, y: GROUND_Y - 10, t: t + 200, scale: 0.85, ...PALETTE.jafe, wave: true });

      // Voo da pomba: sai em beatIndex 1, some, volta com ramo no beatIndex 2+
      if (beatIndex === 1) {
        const prog = Math.min(1, beatElapsed / 2500);
        drawDove(ctx, W / 2 + 90 + prog * 260, GROUND_Y - 120 - Math.sin(prog * Math.PI) * 80, t, false);
      } else if (beatIndex >= 2) {
        const prog = Math.min(1, beatElapsed / 1800);
        const x = W / 2 + 350 - prog * 260;
        drawDove(ctx, x, GROUND_Y - 150 + Math.sin(t * 0.01) * 4, t, true);
      }
    },
  },

  // ---------- Cena 6: Encerramento ----------
  {
    id: 6,
    label: 'Encerramento',
    mood: 'bright',
    beats: [
      { speaker: 'narrador', text: 'E assim, Noé, sua família e todos os animais começaram uma vida nova, cheia de cores, como aquele lindo arco-íris no céu.', voice: 'narrador' },
    ],
    draw(ctx, t) {
      drawSky(ctx, W, H, '#8fc7e8', '#fdf3df');
      drawGround(ctx, W, H, GROUND_Y, '#6b8f5a');
      drawRainbow(ctx, W / 2, GROUND_Y + 60, 340, 1);
      drawArk(ctx, W / 2, GROUND_Y - 20, 1.0, t);
      drawPerson(ctx, { x: W / 2 - 140, y: GROUND_Y - 10, t, scale: 1, ...PALETTE.noe, wave: true });
      drawPerson(ctx, { x: W / 2 + 140, y: GROUND_Y - 10, t: t + 200, scale: 0.95, ...PALETTE.noemi, wave: true });
      drawAnimal(ctx, { x: W / 2 - 260, y: GROUND_Y - 20, t, scale: 0.6, type: 'zebra', bodyColor: '#f4f4f4', spotColor: '#222' });
      drawAnimal(ctx, { x: W / 2 + 260, y: GROUND_Y - 20, t: t + 300, scale: 0.6, type: 'giraffe', bodyColor: '#F4D35E', spotColor: '#8B5E34' });

      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 10;
      ctx.font = 'bold 40px Trebuchet MS, sans-serif';
      ctx.fillText('Fim do Episódio 1', W / 2, 90);
      ctx.font = 'bold 22px Trebuchet MS, sans-serif';
      ctx.fillText('Inscreva-se para o próximo episódio! ✨', W / 2, 130);
      ctx.restore();
    },
  },
];

export const CANVAS_W = W;
export const CANVAS_H = H;
