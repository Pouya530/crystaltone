/**
 * Constant-Q / wavelet-style frequency weighting (Compass §7).
 * Logarithmic frequency resolution for better perceptual mapping.
 */
(function (global) {
    'use strict';

    const MIN_FREQ = 20;
    const MAX_FREQ = 8000;
    const BANDS = 24;

    /** Build band edges (Hz) for constant-Q style. */
    function getBandEdges() {
        const edges = [];
        const minLog = Math.log(MIN_FREQ);
        const maxLog = Math.log(MAX_FREQ);
        for (let i = 0; i <= BANDS; i++) {
            const t = i / BANDS;
            edges.push(Math.exp(minLog + t * (maxLog - minLog)));
        }
        return edges;
    }

    /**
     * Map linear FFT magnitudes to constant-Q band energies.
     * fftMagnitudes: array of magnitude per FFT bin
     * sampleRate: context sample rate
     * fftSize: FFT size (number of bins = fftSize/2 for real signal)
     */
    function fftToConstantQ(fftMagnitudes, sampleRate, fftSize) {
        const binCount = (fftSize >> 1) || 1;
        const nyquist = sampleRate / 2;
        const edges = getBandEdges();
        const bandEnergies = new Array(BANDS).fill(0);
        const bandCounts = new Array(BANDS).fill(0);

        for (let bin = 0; bin < binCount; bin++) {
            const f = (bin / binCount) * nyquist;
            const mag = fftMagnitudes[bin] != null ? fftMagnitudes[bin] : 0;
            for (let b = 0; b < BANDS; b++) {
                if (f >= edges[b] && f < edges[b + 1]) {
                    bandEnergies[b] += mag;
                    bandCounts[b]++;
                    break;
                }
            }
        }

        for (let b = 0; b < BANDS; b++) {
            if (bandCounts[b] > 0) bandEnergies[b] /= bandCounts[b];
        }

        return bandEnergies;
    }

    /** Dominant band index 0..BANDS-1 from band energies. */
    function dominantBand(bandEnergies) {
        let maxIdx = 0;
        let maxVal = 0;
        for (let i = 0; i < bandEnergies.length; i++) {
            if (bandEnergies[i] > maxVal) {
                maxVal = bandEnergies[i];
                maxIdx = i;
            }
        }
        return maxIdx;
    }

    /** Center frequency (Hz) of band index. */
    function bandToHz(bandIndex) {
        const edges = getBandEdges();
        return (edges[bandIndex] + edges[bandIndex + 1]) / 2;
    }

    global.CrystalTone = global.CrystalTone || {};
    global.CrystalTone.ConstantQ = {
        getBandEdges,
        fftToConstantQ,
        dominantBand,
        bandToHz,
        BANDS,
        MIN_FREQ,
        MAX_FREQ
    };
})(typeof window !== 'undefined' ? window : this);
