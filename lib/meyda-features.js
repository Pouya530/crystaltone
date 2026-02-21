/**
 * Advanced audio feature extraction (Compass §1).
 * Wraps Meyda.js for perceptual features: spectral centroid, chroma, flatness, flux.
 * Drives crystal luminosity, facet rotation, transparency from perceived sound.
 */
(function (global) {
    'use strict';

    const BUFFER_SIZE = 512;
    const HOP_SIZE = 256;

    function createMeydaAnalyzer(audioContext, sourceNode) {
        if (typeof global.Meyda === 'undefined') return null;
        try {
            const analyzer = Meyda.createMeydaAnalyzer({
                audioContext: audioContext,
                source: sourceNode,
                bufferSize: BUFFER_SIZE,
                hopSize: HOP_SIZE,
                sampleRate: audioContext.sampleRate,
                featureExtractors: [
                    'spectralCentroid',
                    'spectralFlatness',
                    'spectralFlux',
                    'chroma',
                    'rms'
                ],
                callback: function () {}
            });
            analyzer.start();
            return analyzer;
        } catch (e) {
            console.warn('Meyda analyzer failed:', e);
            return null;
        }
    }

    function getFeatures(meydaAnalyzer) {
        if (!meydaAnalyzer) return null;
        try {
            const features = meydaAnalyzer.get([
                'spectralCentroid',
                'spectralFlatness',
                'spectralFlux',
                'chroma',
                'rms'
            ]);
            if (!features) return null;
            return {
                centroid: typeof features.spectralCentroid === 'number' ? features.spectralCentroid : 0,
                flatness: typeof features.spectralFlatness === 'number' ? Math.min(1, Math.max(0, features.spectralFlatness)) : 0.5,
                flux: typeof features.spectralFlux === 'number' ? features.spectralFlux : 0,
                chroma: Array.isArray(features.chroma) ? features.chroma : Array(12).fill(0),
                rms: typeof features.rms === 'number' ? features.rms : 0
            };
        } catch (e) {
            return null;
        }
    }

    /** Map centroid (Hz) to 0–1 luminosity factor. Bright sounds → higher. */
    function centroidToLuminosity(centroid, sampleRate) {
        if (sampleRate <= 0) return 0.5;
        const nyquist = sampleRate / 2;
        const normalized = Math.min(1, Math.max(0, centroid / nyquist));
        return 0.3 + 0.7 * normalized;
    }

    /** Map flatness to opacity: pure tones → opaque, noise → translucent. */
    function flatnessToOpacity(flatness) {
        return 1 - 0.5 * flatness;
    }

    /** Chroma (12 pitch classes) to rotation phase 0–2π for dodecahedral facets. */
    function chromaToRotation(chroma) {
        if (!chroma || chroma.length < 12) return 0;
        let maxIdx = 0;
        let maxVal = 0;
        for (let i = 0; i < 12; i++) {
            if (chroma[i] > maxVal) {
                maxVal = chroma[i];
                maxIdx = i;
            }
        }
        return (maxIdx / 12) * Math.PI * 2;
    }

    global.CrystalTone = global.CrystalTone || {};
    global.CrystalTone.MeydaFeatures = {
        createMeydaAnalyzer,
        getFeatures,
        centroidToLuminosity,
        flatnessToOpacity,
        chromaToRotation,
        BUFFER_SIZE,
        HOP_SIZE
    };
})(typeof window !== 'undefined' ? window : this);
