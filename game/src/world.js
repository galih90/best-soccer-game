// Gol Senja — Sepak Bola Kampung: dunia permainan.
// Satu pertandingan 90 detik: Bima (kamu, merah) menggiring bola ke gawang
// kanan yang dijaga Gatot, dibayangi bek Joko. Gol, penyelamatan, perebutan,
// dan peluit akhir semuanya dihitung di sini dengan langkah tetap 1/60 detik
// dan PRNG ber-seed, jadi pertandingan yang sama selalu berulang sama.
import {
  CHARGE_SECONDS,
  COACH_LINES,
  FIELD,
  GOAL_PAUSE,
  KEEPER_SPEED,
  KICKOFF_PAUSE,
  MATCH_SECONDS,
  PLAYER_SPEED,
  DEFENDER_SPEED,
  SHOT_MAX_SPEED,
  SHOT_MIN_SPEED,
  STEAL_CHANCE_PER_SECOND,
  TACKLE_COOLDOWN,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

const GOAL_X_RIGHT = FIELD.right;
const GOAL_X_LEFT = FIELD.left;

function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

function freshPositions() {
  return {
    player: { x: 320, y: FIELD.centerY, vx: 0, vy: 0, run: 0, face: 1 },
    defender: { x: 210, y: FIELD.centerY + 142, vx: 0, vy: 0, run: 0, face: -1 },
    keeper: { x: GOAL_X_RIGHT - 14, y: FIELD.centerY, vx: 0, vy: 0, run: 0, face: -1 },
    ownKeeper: { x: GOAL_X_LEFT + 14, y: FIELD.centerY, vx: 0, vy: 0, run: 0, face: 1 },
    ball: { x: 320, y: FIELD.centerY + 26, vx: 0, vy: 0, owner: 'player', spin: 0 },
  };
}

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    timeLeft: MATCH_SECONDS,
    scoreHome: 0,
    scoreAway: 0,
    phase: 'kickoff',
    phaseTimer: 0,
    charge: 0,
    charging: false,
    banner: '',
    bannerTimer: 0,
    message: 'Pelatih: "Siap, Bima? Menang di kandang sendiri!"',
    messageTimer: 0,
    coachIndex: 0,
    tackleCooldown: 0,
    keeperReact: 0,
    ownKeeperReact: 0,
    pickupFreeze: 0,
    crowd: 0.25,
    particles: [],
    ...freshPositions(),
  };

  function resetPositions() {
    Object.assign(state, freshPositions());
    state.phase = 'kickoff';
    state.phaseTimer = KICKOFF_PAUSE;
    state.charge = 0;
    state.charging = false;
  }

  function burst(x, y, count, colors, speed, life) {
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2;
      const v = speed * (0.4 + random() * 0.8);
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - speed * 0.35,
        life: life * (0.6 + random() * 0.7),
        maxLife: life,
        color: colors[Math.floor(random() * colors.length)],
        size: 3 + random() * 5,
      });
    }
  }

  function goalForHome() {
    state.scoreHome += 1;
    state.phase = 'goal';
    state.phaseTimer = GOAL_PAUSE;
    state.banner = 'GOOOL!';
    state.bannerTimer = GOAL_PAUSE;
    state.message = 'GOOOL! Bima mencetak gol untuk kampung Senja!';
    state.messageTimer = GOAL_PAUSE;
    state.crowd = 1;
    burst(GOAL_X_RIGHT - 30, FIELD.centerY, 90,
      ['#ffd23e', '#e23b3b', '#ffffff', '#3f9e4d', '#f2c230'], 260, 1.6);
  }

  function goalForAway() {
    state.scoreAway += 1;
    state.phase = 'goal';
    state.phaseTimer = GOAL_PAUSE;
    state.banner = 'GOL LAWAN';
    state.bannerTimer = GOAL_PAUSE;
    state.message = 'Joko mencetak gol… balas segera, Bima!';
    state.messageTimer = GOAL_PAUSE;
    state.crowd = 0.6;
  }

  function saveByKeeper(who) {
    const ball = state.ball;
    // Tepisan keras menjauhi gawang; bola liar sesaat tak bisa langsung diambil
    // supaya kiper dan timnya sempat mengatur posisi.
    ball.vx = -ball.vx * 0.75;
    ball.vy = (random() - 0.5) * 520;
    ball.x = who === 'keeper'
      ? GOAL_X_RIGHT - FIELD.ballRadius - 2
      : GOAL_X_LEFT + FIELD.ballRadius + 2;
    state.pickupFreeze = 0.6;
    state.message = who === 'keeper'
      ? 'Gatot menepis tendanganmu! Cari sudut yang lebih jauh.'
      : 'Kiper kita menepis! Bola kembali hidup.';
    state.messageTimer = 2.2;
    burst(ball.x, ball.y, 10, ['#ffffff', '#ffd23e'], 140, 0.5);
  }

  function shootBall(power, aimY, fromX, fromY, direction) {
    const targetX = direction > 0 ? GOAL_X_RIGHT : GOAL_X_LEFT;
    const dx = targetX - fromX;
    const dy = aimY - fromY;
    const length = Math.hypot(dx, dy) || 1;
    const speed = SHOT_MIN_SPEED + (SHOT_MAX_SPEED - SHOT_MIN_SPEED) * clamp(power, 0.15, 1);
    const ball = state.ball;
    ball.owner = null;
    ball.vx = (dx / length) * speed;
    ball.vy = (dy / length) * speed;
    ball.x = fromX + (dx / length) * 26;
    ball.y = fromY + (dy / length) * 26;
    // Kiper butuh sepersekian detik untuk bereaksi pada tendangan.
    if (direction > 0) state.keeperReact = 0.10;
    else state.ownKeeperReact = 0.10;
    burst(fromX, fromY, 6, ['#ffffff', '#c9c9c9'], 120, 0.35);
  }

  function keeperStep(keeper, goalX, direction, dt) {
    // Kiper lawan membaca arah bola yang meluncur ke gawangnya dan bergerak
    // memotong titik jatuhnya; saat bola di kaki lawan ia bergeser mengikuti bola.
    const reactKey = direction > 0 ? 'keeperReact' : 'ownKeeperReact';
    if (state[reactKey] > 0) {
      state[reactKey] -= dt;
      return;
    }
    const ball = state.ball;
    let targetY = FIELD.centerY;
    if (ball.owner === null && ball.vx * direction > 60) {
      const t = (goalX - ball.x) / ball.vx;
      if (t > 0 && t < 1.2) targetY = ball.y + ball.vy * t;
    } else if (ball.owner === 'player' || ball.owner === 'defender') {
      targetY = FIELD.centerY + (ball.y - FIELD.centerY) * 0.35;
    }
    targetY = clamp(targetY, FIELD.goalTop + 8, FIELD.goalBottom - 8);
    const dy = targetY - keeper.y;
    const step = clamp(dy, -KEEPER_SPEED * dt, KEEPER_SPEED * dt);
    keeper.y += step;
    keeper.run += Math.abs(step) * 0.05;
  }

  function defenderStep(dt) {
    const d = state.defender;
    const ball = state.ball;
    let tx = FIELD.centerX;
    let ty = FIELD.centerY;
    if (ball.owner === 'player') {
      // Membayangi Bima, sedikit di depan arah larinya.
      tx = state.player.x + state.player.vx * 0.12;
      ty = state.player.y + state.player.vy * 0.12;
    } else if (ball.owner === 'defender') {
      // Membawa bola ke gawang kiri; menendang saat sudah cukup dekat.
      tx = GOAL_X_LEFT;
      ty = FIELD.centerY;
      const dist = Math.hypot(GOAL_X_LEFT - d.x, FIELD.centerY - d.y);
      if (dist < 360) {
        const aimY = FIELD.goalTop + 20 + random() * (FIELD.goalBottom - FIELD.goalTop - 40);
        shootBall(0.68, aimY, d.x, d.y, -1);
        state.message = 'Joko menendang ke gawang kita!';
        state.messageTimer = 1.6;
        return;
      }
    } else {
      tx = ball.x;
      ty = ball.y;
    }
    const dx = tx - d.x;
    const dy = ty - d.y;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = Math.min(DEFENDER_SPEED, dist / dt);
    d.vx = (dx / dist) * speed;
    d.vy = (dy / dist) * speed;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.x = clamp(d.x, FIELD.left + 10, FIELD.right - 10);
    d.y = clamp(d.y, FIELD.top + 10, FIELD.bottom - 10);
    d.run += Math.hypot(d.vx, d.vy) * dt * 0.05;
    d.face = d.vx >= 0 ? 1 : -1;

    // Sentuhan bek ke Bima yang menguasai bola: peluang merebut tiap detik.
    if (ball.owner === 'player' && state.tackleCooldown <= 0) {
      const gap = Math.hypot(state.player.x - d.x, state.player.y - d.y);
      if (gap < 34 && random() < STEAL_CHANCE_PER_SECOND * dt) {
        ball.owner = 'defender';
        state.tackleCooldown = TACKLE_COOLDOWN;
        state.message = 'Joko merebut bola! Kejar dia, Bima!';
        state.messageTimer = 2;
      }
    }
    // Bima merebut kembali: sentuhan ke bek yang menguasai bola.
    if (ball.owner === 'defender') {
      const gap = Math.hypot(state.player.x - d.x, state.player.y - d.y);
      if (gap < 32 && random() < 1.2 * dt) {
        ball.owner = 'player';
        ball.vx = 0;
        ball.vy = 0;
        state.message = 'Bima merebut bola kembali!';
        state.messageTimer = 1.8;
      }
    }
    // Bek menyambar bola liar yang menggelinding ke arahnya.
    if (state.pickupFreeze <= 0 && ball.owner === null
      && Math.hypot(ball.x - d.x, ball.y - d.y) < 26) {
      ball.owner = 'defender';
      ball.vx = 0;
      ball.vy = 0;
    }
  }

  function ballStep(dt) {
    const ball = state.ball;
    if (ball.owner === 'player') {
      const p = state.player;
      ball.x = p.x + p.face * 24;
      ball.y = p.y + 16;
      ball.spin += Math.hypot(p.vx, p.vy) * dt * 0.02;
      return;
    }
    if (ball.owner === 'defender') {
      const d = state.defender;
      ball.x = d.x + d.face * 24;
      ball.y = d.y + 16;
      ball.spin += Math.hypot(d.vx, d.vy) * dt * 0.02;
      return;
    }
    // Bola liar: gesekan rumput, pantulan di tepi lapangan, dan gawang.
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.vx *= Math.pow(0.35, dt);
    ball.vy *= Math.pow(0.35, dt);
    ball.spin += ball.vx * dt * 0.02;
    if (Math.abs(ball.vx) < 8 && Math.abs(ball.vy) < 8) {
      ball.vx = 0;
      ball.vy = 0;
    }
    if (ball.y - FIELD.ballRadius < FIELD.top) {
      ball.y = FIELD.top + FIELD.ballRadius;
      ball.vy = Math.abs(ball.vy) * 0.55;
    }
    if (ball.y + FIELD.ballRadius > FIELD.bottom) {
      ball.y = FIELD.bottom - FIELD.ballRadius;
      ball.vy = -Math.abs(ball.vy) * 0.55;
    }
    // Garis gawang kanan: dalam mulut gawang berarti gol atau penyelamatan.
    if (ball.x + FIELD.ballRadius >= GOAL_X_RIGHT) {
      if (ball.y > FIELD.goalTop && ball.y < FIELD.goalBottom) {
        const keeperGap = Math.hypot(ball.x - state.keeper.x, ball.y - state.keeper.y);
        if (keeperGap < 34) saveByKeeper('keeper');
        else goalForHome();
        return;
      }
      ball.x = GOAL_X_RIGHT - FIELD.ballRadius;
      ball.vx = -Math.abs(ball.vx) * 0.55;
    }
    if (ball.x - FIELD.ballRadius <= GOAL_X_LEFT) {
      if (ball.y > FIELD.goalTop && ball.y < FIELD.goalBottom) {
        const gap = Math.hypot(ball.x - state.ownKeeper.x, ball.y - state.ownKeeper.y);
        if (gap < 34) saveByKeeper('ownKeeper');
        else goalForAway();
        return;
      }
      ball.x = GOAL_X_LEFT + FIELD.ballRadius;
      ball.vx = Math.abs(ball.vx) * 0.55;
    }
    // Bima menyambar bola liar yang menggelinding ke arahnya.
    if (state.pickupFreeze <= 0
      && Math.hypot(ball.x - state.player.x, ball.y - state.player.y) < 28) {
      ball.owner = 'player';
      ball.vx = 0;
      ball.vy = 0;
    }
  }

  function stepParticles(dt) {
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
  }

  function step(dt, ctl) {
    if (state.screen !== SCREEN_PLAY) return;
    state.tackleCooldown = Math.max(0, state.tackleCooldown - dt);
    state.pickupFreeze = Math.max(0, state.pickupFreeze - dt);
    if (state.bannerTimer > 0) state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) state.banner = '';
    if (state.messageTimer > 0) state.messageTimer -= dt;
    state.crowd = Math.max(0.25, state.crowd - dt * 0.25);
    stepParticles(dt);

    if (state.phase === 'goal') {
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) resetPositions();
      return;
    }
    if (state.phase === 'kickoff') {
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) state.phase = 'open';
    }

    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = SCREEN_END;
      state.phase = 'end';
      return;
    }

    // Pesan pelatih berganti tiap beberapa detik saat tidak ada kabar penting.
    if (state.messageTimer <= 0) {
      state.messageTimer = 6;
      state.coachIndex = (state.coachIndex + 1) % COACH_LINES.length;
      state.message = COACH_LINES[state.coachIndex];
    }

    // Gerakan Bima.
    const p = state.player;
    const mx = ctl?.mx ?? 0;
    const my = ctl?.my ?? 0;
    const len = Math.hypot(mx, my) || 1;
    const moving = Math.hypot(mx, my) > 0.1;
    p.vx = moving ? (mx / len) * PLAYER_SPEED : 0;
    p.vy = moving ? (my / len) * PLAYER_SPEED : 0;
    p.x = clamp(p.x + p.vx * dt, FIELD.left + 10, FIELD.right - 10);
    p.y = clamp(p.y + p.vy * dt, FIELD.top + 10, FIELD.bottom - 10);
    if (Math.abs(p.vx) > 10) p.face = p.vx >= 0 ? 1 : -1;
    p.run += Math.hypot(p.vx, p.vy) * dt * 0.05;
    if (moving && random() < dt * 6) {
      burst(p.x, p.y + 18, 1, ['#cfe8c9', '#9fc98f'], 40, 0.4);
    }

    // Ancang-ancang tendangan: tahan untuk mengisi, lepas untuk menendang.
    if (state.phase === 'open' && state.ball.owner === 'player') {
      if (ctl?.charging) {
        state.charging = true;
        state.charge = clamp(state.charge + dt / CHARGE_SECONDS, 0, 1);
      } else if (state.charging) {
        state.charging = false;
        state.charge = 0;
      }
      if (ctl?.release) {
        const aimY = clamp(ctl.release.aimY, FIELD.goalTop + 6, FIELD.goalBottom - 6);
        shootBall(ctl.release.power, aimY, p.x, p.y, 1);
        state.charge = 0;
        state.charging = false;
      }
    } else {
      state.charging = false;
      state.charge = 0;
    }

    defenderStep(dt);
    keeperStep(state.keeper, GOAL_X_RIGHT, 1, dt);
    keeperStep(state.ownKeeper, GOAL_X_LEFT, -1, dt);
    ballStep(dt);
  }

  function reset() {
    Object.assign(state, freshPositions());
    state.screen = SCREEN_TITLE;
    state.timeLeft = MATCH_SECONDS;
    state.scoreHome = 0;
    state.scoreAway = 0;
    state.phase = 'kickoff';
    state.phaseTimer = 0;
    state.charge = 0;
    state.charging = false;
    state.banner = '';
    state.bannerTimer = 0;
    state.message = 'Pelatih: "Siap, Bima? Menang di kandang sendiri!"';
    state.messageTimer = 0;
    state.coachIndex = 0;
    state.tackleCooldown = 0;
    state.keeperReact = 0;
    state.ownKeeperReact = 0;
    state.pickupFreeze = 0;
    state.crowd = 0.25;
    state.particles = [];
  }

  function startGame() {
    reset();
    state.screen = SCREEN_PLAY;
    state.phase = 'kickoff';
    state.phaseTimer = KICKOFF_PAUSE;
  }

  return { state, reset, startGame, step, shootBall };
}
