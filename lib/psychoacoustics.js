/**
 * Psychoacoustic consonance and roughness scoring (Compass §3).
 * Plomp & Levelt–style sensory dissonance; maps to Coherence and Integrity.
 */
(function (global) {
    'use strict';

    /** Critical bandwidth (Hz) approximation: ERB-style, Plomp–Levelt related. */
    function criticalBandwidth(f) {
        return 1.72 * Math.pow(f * 0.0001, 0.65) * 1000;
    }

    /** Roughness (sensory dissonance) for two partials at f1, f2 with amplitudes a1, a2. */
    function pairRoughness(f1, f2, a1, a2) {
        const fMin = Math.min(f1, f2);
        const s = Math.abs(f2 - f1) / criticalBandwidth(fMin);
        const a = 0.25;
        const b = 5;
        const peak = 0.24;
        const r = a * (Math.exp(-a * s) - Math.exp(-b * s));
        return (a1 * a2) * Math.min(1, r / peak);
    }

    /**
     * Compute overall roughness from FFT-style magnitude array.
     * Bins assumed to be linear frequency from 0 to sampleRate/2.
     */
    function roughnessFromSpectrum(magnitudes, sampleRate, binCount) {
        if (!magnitudes || binCount < 2) return 0;
        const nyquist = sampleRate / 2;
        let total = 0;
        let pairs = 0;
        for (let i = 0; i < binCount; i++) {
            const f1 = (i / binCount) * nyquist;
            const a1 = magnitudes[i] != null ? magnitudes[i] : 0;
            if (a1 < 1e-6) continue;
            for (let j = i + 1; j < Math.min(i + 32, binCount); j++) {
                const f2 = (j / binCount) * nyquist;
                const a2 = magnitudes[j] != null ? magnitudes[j] : 0;
                if (a2 < 1e-6) continue;
                total += pairRoughness(f1, f2, a1, a2);
                pairs++;
            }
        }
        if (pairs === 0) return 0;
        const avg = total / pairs;
        return Math.min(1, avg * 2);
    }

    /**
     * Healing quality / consonance score 0–1 from roughness.
     * Low roughness → high consonance (smooth crystal).
     */
    function roughnessToConsonance(roughness) {
        return Math.max(0, 1 - roughness);
    }

    /**
     * Map consonance to Coherence and Integrity for display.
     * Returns { coherence: 0..100, integrity: 0..100 }.
     */
    function consonanceToMetrics(consonance) {
        const c = Math.max(0, Math.min(1, consonance));
        return {
            coherence: c * 100,
            integrity: (0.7 * c + 0.3) * 100
        };
    }

    global.CrystalTone = global.CrystalTone || {};
    global.CrystalTone.Psychoacoustics = {
        criticalBandwidth,
        pairRoughness,
        roughnessFromSpectrum,
        roughnessToConsonance,
        consonanceToMetrics
    };
})(typeof window !== 'undefined' ? window : this);
