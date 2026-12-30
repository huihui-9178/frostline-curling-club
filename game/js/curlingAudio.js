// Synthesized rink sounds: granite clack, sweeping brush and a soft release whoosh.
window.CurlingAudio = (() => {
  let context = null;
  function ensureContext() { if (!context) context = new (window.AudioContext || window.webkitAudioContext)(); if (context.state === 'suspended') context.resume(); return context; }
  function playStoneClack(strength) {
    try { const ctx = ensureContext(), osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type='triangle'; osc.frequency.value = 420 + Math.min(strength,180)*2;
      gain.gain.setValueAtTime(Math.min(.22,.04+strength/700),ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.14);
      osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime+.15);
    } catch (_) {}
  }
  function playBrushStroke() {
    try { const ctx=ensureContext(), buffer=ctx.createBuffer(1,ctx.sampleRate*.12,ctx.sampleRate), data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*(1-i/data.length);
      const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain();
      source.buffer=buffer; filter.type='bandpass'; filter.frequency.value=1800; gain.gain.value=.05;
      source.connect(filter).connect(gain).connect(ctx.destination); source.start();
    } catch(_){}
  }
  function playReleaseWhoosh(){ playBrushStroke(); }
  return { playStoneClack, playBrushStroke, playReleaseWhoosh };
})();
