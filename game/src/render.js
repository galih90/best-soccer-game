// Gol Senja — Sepak Bola Kampung: semua yang terlihat digambar di sini.
// Lapangan, tribun, pemain, bola, dan HUD dilukis dengan canvas 2D murni —
// tanpa satu pun gambar eksternal, jadi game berjalan sepenuhnya offline.
import { FIELD, PALETTE, VIEW } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { createRandom } from './random.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');

  // Penonton tribun: posisi dan warna tetap, dibuat sekali dari seed tetap.
  const crowdRandom = createRandom(20261207);
  const crowd = [];
  const crowdColors = ['#ffd23e', '#e23b3b', '#f5f0e6', '#2f6fd6', '#7ac74f', '#ff8a5c'];
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 120; i += 1) {
      crowd.push({
        x: 70 + crowdRandom() * 1140,
        y: 34 + row * 20 + crowdRandom() * 8,
        color: crowdColors[Math.floor(crowdRandom() * crowdColors.length)],
        phase: crowdRandom() * TAU,
      });
    }
  }

  function drawSkyAndStands(state) {
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.top);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW.width, FIELD.top);
    // Matahari senja di balik tribun.
    ctx.fillStyle = PALETTE.sunGlow;
    ctx.beginPath();
    ctx.arc(1060, 66, 30, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.sunCore;
    ctx.beginPath();
    ctx.arc(1060, 66, 20, 0, TAU);
    ctx.fill();
    // Tribun dan atapnya.
    ctx.fillStyle = PALETTE.standRoof;
    ctx.fillRect(0, 0, VIEW.width, 14);
    ctx.fillStyle = PALETTE.stand;
    ctx.fillRect(0, 14, VIEW.width, 82);
    const bounce = 1 + state.crowd * 3;
    for (const person of crowd) {
      ctx.fillStyle = person.color;
      const bob = Math.sin(person.phase + performance.now() / 240) * bounce * state.crowd;
      ctx.fillRect(person.x, person.y + bob, 7, 9);
    }
    // Lampu sorot di kedua ujung tribun.
    for (const x of [90, 1190]) {
      ctx.strokeStyle = '#3a3a3a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, 14);
      ctx.lineTo(x, 96);
      ctx.stroke();
      ctx.fillStyle = '#fff8d6';
      ctx.beginPath();
      ctx.arc(x, 100, 7, 0, TAU);
      ctx.fill();
    }
  }

  function drawPitch() {
    // Rumput belang.
    for (let i = 0; i < 8; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? PALETTE.grassA : PALETTE.grassB;
      ctx.fillRect(FIELD.left + i * ((FIELD.right - FIELD.left) / 8), FIELD.top,
        (FIELD.right - FIELD.left) / 8 + 1, FIELD.bottom - FIELD.top);
    }
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 3;
    ctx.strokeRect(FIELD.left, FIELD.top, FIELD.right - FIELD.left, FIELD.bottom - FIELD.top);
    // Garis tengah, lingkaran tengah, dan kotak penalti.
    ctx.beginPath();
    ctx.moveTo(FIELD.centerX, FIELD.top);
    ctx.lineTo(FIELD.centerX, FIELD.bottom);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(FIELD.centerX, FIELD.centerY, 78, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = PALETTE.line;
    ctx.beginPath();
    ctx.arc(FIELD.centerX, FIELD.centerY, 5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = PALETTE.lineSoft;
    ctx.lineWidth = 2;
    ctx.strokeRect(FIELD.right - 190, FIELD.centerY - 150, 190, 300);
    ctx.strokeRect(FIELD.left, FIELD.centerY - 150, 190, 300);
    ctx.strokeRect(FIELD.right - 80, FIELD.centerY - 90, 80, 180);
    ctx.strokeRect(FIELD.left, FIELD.centerY - 90, 80, 180);
    // Titik penalti.
    ctx.fillStyle = PALETTE.line;
    ctx.beginPath();
    ctx.arc(FIELD.right - 120, FIELD.centerY, 4, 0, TAU);
    ctx.arc(FIELD.left + 120, FIELD.centerY, 4, 0, TAU);
    ctx.fill();
  }

  function drawGoal(x, facing) {
    const depth = FIELD.goalDepth * facing;
    ctx.fillStyle = PALETTE.goalFrame;
    ctx.fillRect(x - 3, FIELD.goalTop - 4, 6, FIELD.goalBottom - FIELD.goalTop + 8);
    ctx.fillRect(Math.min(x, x + depth), FIELD.goalTop - 4, Math.abs(depth) + 3, 6);
    ctx.fillRect(Math.min(x, x + depth), FIELD.goalBottom - 2, Math.abs(depth) + 3, 6);
    // Jaring: garis-garis tipis di dalam gawang.
    ctx.strokeStyle = PALETTE.goalNet;
    ctx.lineWidth = 1;
    for (let gy = FIELD.goalTop; gy <= FIELD.goalBottom; gy += 14) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + depth, gy);
      ctx.stroke();
    }
    for (let gx = 0; gx <= Math.abs(depth); gx += 10) {
      ctx.beginPath();
      ctx.moveTo(x + gx * facing, FIELD.goalTop);
      ctx.lineTo(x + gx * facing, FIELD.goalBottom);
      ctx.stroke();
    }
  }

  function drawShadow(x, y, rx) {
    ctx.fillStyle = PALETTE.shadow;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, rx * 0.32, 0, 0, TAU);
    ctx.fill();
  }

  function drawPlayer(p, jersey, jerseyDark, shorts, number, isKeeper) {
    const legSwing = Math.sin(p.run) * 7;
    drawShadow(p.x, p.y + 20, 18);
    // Kaki berlari.
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + 2);
    ctx.lineTo(p.x - 6 + legSwing, p.y + 20);
    ctx.moveTo(p.x, p.y + 2);
    ctx.lineTo(p.x + 6 - legSwing, p.y + 20);
    ctx.stroke();
    // Badan: kaus bernomor.
    ctx.fillStyle = jersey;
    roundRect(ctx, p.x - 13, p.y - 16, 26, 24, 8);
    ctx.fill();
    ctx.fillStyle = jerseyDark;
    ctx.fillRect(p.x - 13, p.y + 2, 26, 6);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(number), p.x, p.y - 4);
    // Lengan.
    ctx.strokeStyle = jerseyDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(p.x - 11, p.y - 10);
    ctx.lineTo(p.x - 17, p.y + 2 - legSwing * 0.4);
    ctx.moveTo(p.x + 11, p.y - 10);
    ctx.lineTo(p.x + 17, p.y + 2 + legSwing * 0.4);
    ctx.stroke();
    // Kepala, rambut, dan sarung tangan kiper.
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 26, 10, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.hair;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 29, 10, Math.PI, TAU);
    ctx.fill();
    if (isKeeper) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x - 17, p.y + 2 - legSwing * 0.4, 5, 0, TAU);
      ctx.arc(p.x + 17, p.y + 2 + legSwing * 0.4, 5, 0, TAU);
      ctx.fill();
    }
    void shorts;
  }

  function drawBall(ball) {
    const groundY = ball.y + 14;
    drawShadow(ball.x, groundY, 12);
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ball.spin);
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(0, 0, FIELD.ballRadius, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.ballPatch;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-7, -5, 2.5, 0, TAU);
    ctx.arc(7, -5, 2.5, 0, TAU);
    ctx.arc(0, 8, 2.5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud(state) {
    // Papan skor kiri atas.
    ctx.fillStyle = PALETTE.boardBg;
    roundRect(ctx, 16, 122, 250, 56, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.boardLine;
    ctx.lineWidth = 2;
    roundRect(ctx, 16, 122, 250, 56, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SENJA', 30, 140);
    ctx.textAlign = 'right';
    ctx.fillText(`${state.scoreHome} - ${state.scoreAway}`, 252, 150);
    ctx.textAlign = 'left';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('TAMU', 30, 162);
    // Timer tengah atas.
    const minutes = Math.floor(state.timeLeft / 60);
    const seconds = Math.floor(state.timeLeft % 60);
    const clock = `${minutes}:${String(seconds).padStart(2, '0')}`;
    ctx.fillStyle = PALETTE.boardBg;
    roundRect(ctx, VIEW.width / 2 - 52, 122, 104, 56, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.boardLine;
    roundRect(ctx, VIEW.width / 2 - 52, 122, 104, 56, 10);
    ctx.stroke();
    ctx.fillStyle = state.timeLeft <= 10 ? '#ff5a3c' : PALETTE.cream;
    ctx.font = 'bold 24px system-ui, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(clock, VIEW.width / 2, 150);
    // Bar tenaga saat ancang-ancang: di atas strip bawah, di atas lapangan.
    if (state.charging || state.charge > 0) {
      const w = 220;
      const x = VIEW.width / 2 - w / 2;
      const y = 622;
      ctx.fillStyle = PALETTE.powerBg;
      roundRect(ctx, x - 6, y - 6, w + 12, 22, 8);
      ctx.fill();
      ctx.fillStyle = state.charge > 0.75 ? PALETTE.powerHot : PALETTE.powerFill;
      roundRect(ctx, x, y, w * state.charge, 10, 5);
      ctx.fill();
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText('TENAGA TENDANGAN', VIEW.width / 2, y - 14);
    }
    // Strip pesan pelatih di bawah lapangan.
    ctx.fillStyle = PALETTE.tipBg;
    roundRect(ctx, 16, 664, 620, 40, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(state.message, 30, 685);
    // Petunjuk kontrol kanan bawah.
    ctx.fillStyle = PALETTE.tipBg;
    roundRect(ctx, 980, 664, 284, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WASD / Panah bergerak  •  Spasi: tendang', 1122, 685);
    ctx.textAlign = 'left';
    // Spanduk gol.
    if (state.banner) {
      ctx.fillStyle = PALETTE.bannerBg;
      ctx.fillRect(0, 300, VIEW.width, 110);
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 84px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.banner, VIEW.width / 2, 358);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText(state.banner === 'GOOOL!' ? 'Bima mencetak gol!' : 'Tetap tenang, kejar ketertinggalan!',
        VIEW.width / 2, 392);
      ctx.textAlign = 'left';
    }
  }

  function drawTitle(state) {
    drawSkyAndStands(state);
    drawPitch();
    drawGoal(FIELD.right, -1);
    drawGoal(FIELD.left, 1);
    drawPlayer(state.player, PALETTE.home, PALETTE.homeDark, PALETTE.homeShorts, 7, false);
    drawPlayer(state.defender, PALETTE.away, PALETTE.awayDark, PALETTE.awayShorts, 4, false);
    drawPlayer(state.keeper, PALETTE.keeper, PALETTE.keeperDark, PALETTE.awayShorts, 1, true);
    drawBall(state.ball);
    ctx.fillStyle = 'rgba(20, 16, 32, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 96px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOL SENJA', VIEW.width / 2, 250);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('Sepak Bola Kampung', VIEW.width / 2, 300);
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('Bima si nomor 7 melawan Joko dan kiper Gatot — 90 detik, gol terbanyak menang.',
      VIEW.width / 2, 348);
    ctx.fillStyle = PALETTE.boardBg;
    roundRect(ctx, VIEW.width / 2 - 330, 390, 660, 116, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.boardLine;
    ctx.lineWidth = 2;
    roundRect(ctx, VIEW.width / 2 - 330, 390, 660, 116, 14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('WASD / tombol panah — menggiring bola', VIEW.width / 2, 422);
    ctx.fillText('Tahan Spasi — ancang-ancang, lepas untuk menendang', VIEW.width / 2, 452);
    ctx.fillText('Arahkan dengan W / S saat menendang, atau klik ke arah gawang', VIEW.width / 2, 482);
    const pulse = 0.65 + Math.sin(performance.now() / 300) * 0.35;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('Tekan Spasi atau klik untuk mulai', VIEW.width / 2, 566);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function drawEnd(state) {
    drawSkyAndStands(state);
    drawPitch();
    drawGoal(FIELD.right, -1);
    drawGoal(FIELD.left, 1);
    drawPlayer(state.player, PALETTE.home, PALETTE.homeDark, PALETTE.homeShorts, 7, false);
    drawPlayer(state.defender, PALETTE.away, PALETTE.awayDark, PALETTE.awayShorts, 4, false);
    drawBall(state.ball);
    ctx.fillStyle = 'rgba(20, 16, 32, 0.62)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const won = state.scoreHome > state.scoreAway;
    const drawn = state.scoreHome === state.scoreAway;
    ctx.fillStyle = won ? '#ffd23e' : PALETTE.cream;
    ctx.font = 'bold 72px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(won ? 'MENANG!' : drawn ? 'SERI!' : 'KALAH', VIEW.width / 2, 250);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(`SENJA ${state.scoreHome} - ${state.scoreAway} TAMU`, VIEW.width / 2, 320);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(
      won ? 'Bima membawa pulang kemenangan untuk kampung Senja!'
        : drawn ? 'Skor imbang — main lagi dan rebut kemenangan!'
        : 'Joko dan Gatot menang kali ini — balas di laga berikutnya!',
      VIEW.width / 2, 368);
    const pulse = 0.65 + Math.sin(performance.now() / 300) * 0.35;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Tekan Spasi atau klik untuk main lagi', VIEW.width / 2, 440);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function draw(state, screen) {
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    if (screen === SCREEN_TITLE) {
      drawTitle(state);
      return;
    }
    if (screen === SCREEN_END) {
      drawEnd(state);
      return;
    }
    drawSkyAndStands(state);
    drawPitch();
    drawGoal(FIELD.right, -1);
    drawGoal(FIELD.left, 1);
    // Urutan lukis mengikuti posisi y agar yang di depan menutupi yang belakang.
    const actors = [
      { y: state.ownKeeper.y, draw: () => drawPlayer(state.ownKeeper, PALETTE.keeper, PALETTE.keeperDark, PALETTE.awayShorts, 1, true) },
      { y: state.defender.y, draw: () => drawPlayer(state.defender, PALETTE.away, PALETTE.awayDark, PALETTE.awayShorts, 4, false) },
      { y: state.player.y, draw: () => drawPlayer(state.player, PALETTE.home, PALETTE.homeDark, PALETTE.homeShorts, 7, false) },
      { y: state.keeper.y, draw: () => drawPlayer(state.keeper, PALETTE.keeper, PALETTE.keeperDark, PALETTE.awayShorts, 1, true) },
    ];
    actors.sort((a, b) => a.y - b.y);
    for (const actor of actors) actor.draw();
    drawBall(state.ball);
    drawParticles(state);
    drawHud(state);
    if (state.phase === 'kickoff') {
      ctx.fillStyle = 'rgba(20, 16, 32, 0.45)';
      ctx.fillRect(0, 330, VIEW.width, 60);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KICK-OFF', VIEW.width / 2, 368);
      ctx.textAlign = 'left';
    }
  }

  return { draw };
}
