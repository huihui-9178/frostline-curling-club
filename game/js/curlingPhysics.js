// Physics for a curling stone: ice friction, rotational curl, sweeping and collisions.
window.CurlingPhysics = (() => {
  const STONE_RADIUS = 17;
  function createStone(team, x, y) {
    return { team, x, y, vx: 0, vy: 0, radius: STONE_RADIUS, rotation: 0, curl: 0, active: false, removed: false, trail: [] };
  }
  function speedOf(stone) { return Math.hypot(stone.vx, stone.vy); }
  function stepStone(stone, dt, sweeping) {
    if (!stone.active || stone.removed) return;
    const speed = speedOf(stone);
    if (speed < 2.2) { stone.vx = 0; stone.vy = 0; stone.active = false; return; }
    const ux = stone.vx / speed, uy = stone.vy / speed;
    // Curl grows as the stone slows: the classic late break toward the button.
    const curlAcceleration = stone.curl * (10 + 520 / Math.max(speed, 45));
    stone.vx += -uy * curlAcceleration * dt;
    stone.vy += ux * curlAcceleration * dt;
    // Sweeping polishes the pebble: less friction and a straighter line.
    const friction = sweeping ? 10.5 : 19.5;
    const nextSpeed = Math.max(0, speed - friction * dt);
    const scale = nextSpeed / speed;
    stone.vx *= scale; stone.vy *= scale;
    stone.x += stone.vx * dt; stone.y += stone.vy * dt;
    stone.rotation += stone.curl * dt * 2.4;
    stone.trail.push({ x: stone.x, y: stone.y, sweeping });
    if (stone.trail.length > 260) stone.trail.shift();
  }
  function resolveStoneCollisions(stones) {
    for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (a.removed || b.removed) continue;
      const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy), min = a.radius + b.radius;
      if (!dist || dist >= min) continue;
      const nx = dx / dist, ny = dy / dist, overlap = (min - dist) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
      const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (relative < 0) {
        const restitution = 0.94, impulse = -(1 + restitution) * relative / 2;
        a.vx -= impulse * nx; a.vy -= impulse * ny;
        b.vx += impulse * nx; b.vy += impulse * ny;
        a.active = b.active = true;
        // A struck stone keeps a little of the shooter's rotation.
        b.curl = a.curl * 0.35; a.curl *= 0.55;
        if (window.CurlingAudio) CurlingAudio.playStoneClack(Math.abs(relative));
      }
    }
  }
  function isSheetClearOfMotion(stones) { return stones.every(s => !s.active || speedOf(s) < 2.2); }
  return { STONE_RADIUS, createStone, speedOf, stepStone, resolveStoneCollisions, isSheetClearOfMotion };
})();
