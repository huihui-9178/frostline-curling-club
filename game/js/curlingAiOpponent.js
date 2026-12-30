// A readable club-level AI: guards when ahead, draws when open, hits when behind.
window.CurlingAi = (() => {
  function chooseAiShot(stones, house, stonesLeftForAi) {
    const live = stones.filter(s => !s.removed);
    const opponentInHouse = live.filter(s => s.team === 'red' && Math.hypot(s.x-house.x,s.y-house.y) < house.radius)
      .sort((a,b)=>Math.hypot(a.x-house.x,a.y-house.y)-Math.hypot(b.x-house.x,b.y-house.y))[0];
    const jitter = () => (Math.random() - 0.5) * 14;
    if (opponentInHouse && stonesLeftForAi <= 2) {
      return { kind:'take-out', targetX: opponentInHouse.x, targetY: opponentInHouse.y, power: 88 + Math.random()*8, curl: (Math.random()-0.5)*0.5,
        call: 'Yellow calls the take-out!' };
    }
    if (!opponentInHouse && stonesLeftForAi >= 3) {
      return { kind:'guard', targetX: house.x - 205, targetY: house.y + jitter()*2, power: 55 + Math.random()*6, curl: 0.25,
        call:'Yellow lays a centre guard.' };
    }
    return { kind:'draw', targetX: house.x + jitter(), targetY: house.y + jitter(), power: 67 + Math.random()*7,
      curl: Math.random() > 0.5 ? 0.45 : -0.45, call:'Yellow draws to the button…' };
  }
  return { chooseAiShot };
})();
