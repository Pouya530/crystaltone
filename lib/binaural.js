/**
 * Binaural beat synthesis (Compass §6).
 * Two oscillators panned L/R with slight frequency difference for entrainment.
 */
(function (global) {
    'use strict';

    const BEAT_ALPHA = 10;   // 8–13 Hz alpha
    const BEAT_THETA = 6;   // 4–8 Hz theta
    const BEAT_DELTA = 2;   // 0.5–4 Hz delta

    /**
     * Create binaural beat layer: left = baseFreq, right = baseFreq + beatHz.
     * Tone: use two oscillators panned -1 and 1, connect to destination.
     */
    function createBinauralBeat(Tone, baseFreq, beatHz, waveform) {
        if (!Tone || !baseFreq) return null;
        const left = new Tone.Oscillator(baseFreq, waveform || 'sine').start();
        const right = new Tone.Oscillator(baseFreq + (beatHz || BEAT_ALPHA), waveform || 'sine').start();
        const panLeft = new Tone.Panner(-1).toDestination();
        const panRight = new Tone.Panner(1).toDestination();
        left.connect(panLeft);
        right.connect(panRight);
        left.volume.value = -18;
        right.volume.value = -18;
        return {
            left,
            right,
            setBeatHz: function (hz) {
                right.frequency.value = baseFreq + hz;
            },
            dispose: function () {
                left.stop();
                right.stop();
                left.dispose();
                right.dispose();
            }
        };
    }

    function getBeatHzForRange(range) {
        if (range === 'alpha') return BEAT_ALPHA;
        if (range === 'theta') return BEAT_THETA;
        if (range === 'delta') return BEAT_DELTA;
        return BEAT_ALPHA;
    }

    global.CrystalTone = global.CrystalTone || {};
    global.CrystalTone.Binaural = {
        createBinauralBeat,
        getBeatHzForRange,
        BEAT_ALPHA,
        BEAT_THETA,
        BEAT_DELTA
    };
})(typeof window !== 'undefined' ? window : this);
