// Cozy procedural Web Audio synthesizer for sound effects
(function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'triangle', vol = 0.08, slideTo = null, delay = 0) {
    const a = ensure();
    if (!a) return;
    const t = a.currentTime + delay;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t + dur);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  const sfx = {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    unlock() {
      ensure();
    },
    till() {
      tone(140, 0.09, 'square', 0.055, 62);
      tone(90, 0.11, 'triangle', 0.07, 48, 0.01);
    },
    plant() {
      tone(320, 0.07, 'sine', 0.07, 480);
      tone(440, 0.06, 'triangle', 0.05, 560, 0.05);
    },
    water() {
      tone(420, 0.08, 'sine', 0.05, 680);
      tone(580, 0.09, 'sine', 0.04, 390, 0.06);
      tone(500, 0.07, 'sine', 0.04, 720, 0.12);
    },
    refill() {
      tone(360, 0.08, 'sine', 0.05, 520);
      tone(520, 0.08, 'sine', 0.05, 660, 0.07);
      tone(660, 0.1, 'sine', 0.05, 780, 0.14);
    },
    harvest() {
      tone(523, 0.09, 'triangle', 0.08, null, 0);
      tone(659, 0.09, 'triangle', 0.08, null, 0.06);
      tone(784, 0.14, 'triangle', 0.08, null, 0.12);
    },
    ship() {
      tone(440, 0.08, 'triangle', 0.07, 360);
      tone(660, 0.1, 'sine', 0.06, 720, 0.06);
    },
    coin() {
      tone(880, 0.08, 'sine', 0.06, null, 0);
      tone(1174, 0.14, 'sine', 0.06, null, 0.07);
    },
    talk() {
      const f = 340 + Math.random() * 110;
      tone(f, 0.05, 'square', 0.025, f * 1.08);
    },
    step() {
      tone(110 + Math.random() * 25, 0.04, 'triangle', 0.02, 70);
    },
    sleep() {
      const notes = [392, 494, 587, 784];
      notes.forEach((n, i) => tone(n, 0.28, 'sine', 0.055, null, i * 0.11));
    },
    error() {
      tone(200, 0.08, 'sawtooth', 0.035, 140);
    },
  };

  window.VD_AUDIO = sfx;
})();
