// Boot dan satu loop Gol Senja: input dibaca tiap frame, dunia maju dengan
// langkah tetap 1/60 detik, renderer melukis apa yang ada. Tiga layar: judul,
// main, dan peluit akhir.
//
// ?seed=N menetapkan seed pertandingan. ?shot=start|play|goal|end (dengan
// &seed=N) menata adegan itu alih-alih menjalankan loop, melukisnya dua kali
// lalu menandai window.__shotReady untuk screenshot.
import { createRandom } from './random.js';
import { FIELD } from './config.js';
import { createWorld, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { ACTION_CONFIRM, ACTION_HINT, ACTION_MUTE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.startGame();
    screen = SCREEN_PLAY;
    announce('Bermain. Cetak gol sebanyak-banyaknya dalam 90 detik.');
    audio.whistle(1);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      audio.setMuted(!audio.muted);
      announce(audio.muted ? 'Suara mati.' : 'Suara hidup.');
    }
    if (actions & ACTION_HINT && screen === SCREEN_PLAY) {
      announce(world.state.message);
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_END)) {
      startGame();
    }

    const ctl = input.takeControl();
    // Klik pada lapangan saat bermain: tendang ke titik yang diklik.
    if (ctl.click) {
      audio.unlock();
      if (screen === SCREEN_TITLE || screen === SCREEN_END) {
        startGame();
      } else if (world.state.ball.owner === 'player' && world.state.phase === 'open') {
        const aimY = Math.max(FIELD.goalTop + 6,
          Math.min(FIELD.goalBottom - 6, ctl.click.y));
        ctl.release = { power: 0.9, aimY };
      }
      input.clearClick();
    }
    // Spasi dilepas: tenaga dari bar ancang-ancang, arah dari W/S.
    if (ctl.release && ctl.release.fromSpace) {
      const power = Math.max(0.25, world.state.charge || 0.4);
      const aim = input.aimDirection();
      const aimY = aim < 0 ? FIELD.goalTop + 16
        : aim > 0 ? FIELD.goalBottom - 16
        : FIELD.centerY + (world.state.player.y < FIELD.centerY ? -60 : 60);
      ctl.release = { power, aimY };
    }

    const wasGoal = world.state.phase === 'goal';
    const wasEnd = world.state.screen === SCREEN_END;
    const scoreBefore = world.state.scoreHome + world.state.scoreAway;
    const prevOwner = world.state.ball.owner;
    while (accumulator >= STEP) {
      world.step(STEP, ctl);
      ctl.release = null;
      ctl.click = null;
      accumulator -= STEP;
    }
    if (world.state.screen === SCREEN_END && !wasEnd) {
      screen = SCREEN_END;
      audio.whistle(3);
      announce(`Peluit akhir. Skor akhir ${world.state.scoreHome} - ${world.state.scoreAway}.`);
    } else if (world.state.phase === 'goal' && !wasGoal) {
      const scoredHome = world.state.scoreHome + world.state.scoreAway > scoreBefore
        && world.state.banner === 'GOOOL!';
      if (scoredHome) audio.cheer();
      else audio.groan();
      announce(world.state.message);
    }
    if (screen === SCREEN_PLAY && world.state.screen !== SCREEN_PLAY) screen = world.state.screen;
    if (screen === SCREEN_PLAY) {
      // Bunyi tendangan sekali, saat bola lepas dari kaki penendang.
      const ball = world.state.ball;
      if (prevOwner !== null && ball.owner === null) {
        audio.kick(Math.min(1, Math.hypot(ball.vx, ball.vy) / 1000));
      }
    }

    renderer.draw(world.state, screen);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  announce('Gol Senja, Sepak Bola Kampung. Klik atau tekan Spasi untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
