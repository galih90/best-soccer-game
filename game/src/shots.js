// Adegan screenshot di balik ?shot=start|play|goal|end&seed=1.
// Setiap adegan dimainkan maju dari dunia baru mengikuti aturan sungguhan,
// jadi frame-nya adalah seperti apa game itu terlihat — dan seed yang sama
// selalu memberi frame yang sama.
import { FIELD } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const STEP = 1 / 60;

function moveToward(world, targetX, targetY, maxSteps, extra = {}) {
  for (let i = 0; i < maxSteps; i += 1) {
    const p = world.state.player;
    const dx = targetX - p.x;
    const dy = targetY - p.y;
    const len = Math.hypot(dx, dy) || 1;
    // Sampai di titik: lanjut ke leg berikutnya, jangan diam menunggu.
    if (len <= 12) break;
    world.step(STEP, {
      mx: dx / len,
      my: dy / len,
      charging: false,
      release: null,
      ...extra,
    });
    if (world.state.screen !== SCREEN_PLAY) break;
  }
}

function dribbleToGoal(world) {
  // Giring dari kick-off menuju kotak penalti lewat sisi atas lapangan —
  // Joko lebih lambat dari Bima, jadi busur lebar ini melepaskan kawalan —
  // lalu ancang-ancang setengah jalan.
  world.startGame();
  moveToward(world, 170, 170, 150);
  moveToward(world, 650, 140, 170);
  moveToward(world, 1100, 340, 150);
  for (let i = 0; i < 40; i += 1) {
    world.step(STEP, { mx: 0, my: 0, charging: true, release: null });
  }
  return { screen: SCREEN_PLAY };
}

function scoreAGoal(world) {
  // Giring ke dekat gawang lewat busur yang sama lalu tendang keras ke sudut
  // atas: kiper tak sampai.
  world.startGame();
  moveToward(world, 170, 170, 150);
  moveToward(world, 650, 140, 170);
  moveToward(world, 1100, 340, 150);
  const p = world.state.player;
  world.step(STEP, {
    mx: 0, my: 0, charging: false,
    release: { power: 1, aimY: FIELD.goalTop + 8 },
  });
  void p;
  // Tunggu sampai bola melewati garis gawang dan spanduk GOOOL! tampil.
  for (let i = 0; i < 90 && world.state.phase !== 'goal'; i += 1) {
    world.step(STEP, { mx: 0, my: 0, charging: false, release: null });
  }
  // Biarkan confetti menyebar beberapa frame di tengah perayaan.
  for (let i = 0; i < 24; i += 1) {
    world.step(STEP, { mx: 0, my: 0, charging: false, release: null });
  }
  return { screen: SCREEN_PLAY };
}

function playFullMatch(world) {
  // Autopilot sederhana memainkan satu pertandingan penuh: giring ke gawang
  // lewat busur sisi atas, tendang ke sudut saat cukup dekat, kejar bek saat
  // kehilangan bola, lalu ulang dari kick-off berikutnya.
  world.startGame();
  const waypoints = [[170, 170], [650, 140], [1100, 340]];
  let waypoint = 0;
  let steps = 0;
  while (world.state.screen === SCREEN_PLAY && steps < 60 * 240) {
    steps += 1;
    const s = world.state;
    if (s.phase === 'goal' || s.phase === 'kickoff') {
      waypoint = 0;
      world.step(STEP, { mx: 0, my: 0, charging: false, release: null });
      continue;
    }
    if (s.ball.owner === 'player') {
      if (s.player.x > 950) {
        const aimY = s.player.y < FIELD.centerY
          ? FIELD.goalBottom - 10
          : FIELD.goalTop + 10;
        world.step(STEP, {
          mx: 0, my: 0, charging: false,
          release: { power: 1, aimY },
        });
        continue;
      }
      const target = waypoints[waypoint];
      const dx = target[0] - s.player.x;
      const dy = target[1] - s.player.y;
      if (Math.hypot(dx, dy) < 40 && waypoint < waypoints.length - 1) waypoint += 1;
      const len = Math.hypot(dx, dy) || 1;
      world.step(STEP, { mx: dx / len, my: dy / len, charging: false, release: null });
    } else {
      // Tanpa bola: kejar bek yang membawanya, atau bola liar yang menggelinding.
      const tx = s.ball.owner === 'defender' ? s.defender.x : s.ball.x;
      const ty = s.ball.owner === 'defender' ? s.defender.y : s.ball.y;
      const dx = tx - s.player.x;
      const dy = ty - s.player.y;
      const len = Math.hypot(dx, dy) || 1;
      world.step(STEP, {
        mx: len > 10 ? dx / len : 0,
        my: len > 10 ? dy / len : 0,
        charging: false, release: null,
      });
    }
  }
  return { screen: SCREEN_END };
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'goal') return scoreAGoal(world);
  if (name === 'play') return dribbleToGoal(world);
  if (name === 'end') return playFullMatch(world);
  // start: layar judul, tribun dan matahari sudah hidup dari render.
  return { screen: SCREEN_TITLE };
}
