/**
 * Adaptive render budget / LOD (Compass §9).
 * Tracks frame time and suggests quality reduction to maintain target FPS.
 */
(function (global) {
    'use strict';

    const TARGET_FPS = 60;
    const TARGET_FRAME_MS = 1000 / TARGET_FPS;
    const LOW_FPS_THRESHOLD = 45;
    const MIN_QUALITY = 0.25;

    function createRenderBudget() {
        const frameTimes = [];
        const windowSize = 30;
        let quality = 1;
        let lastTime = performance.now();

        function tick() {
            const now = performance.now();
            const dt = now - lastTime;
            lastTime = now;
            frameTimes.push(dt);
            if (frameTimes.length > windowSize) frameTimes.shift();
            const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
            const fps = 1000 / avg;

            if (fps < LOW_FPS_THRESHOLD && quality > MIN_QUALITY) {
                quality = Math.max(MIN_QUALITY, quality - 0.05);
            } else if (fps >= TARGET_FPS - 2 && quality < 1) {
                quality = Math.min(1, quality + 0.02);
            }

            return {
                fps: Math.round(fps),
                frameMs: avg,
                quality: Math.round(quality * 100) / 100,
                suggestReduceParticles: quality < 0.7,
                suggestReduceSegments: quality < 0.5
            };
        }

        function getParticleScale() {
            return quality;
        }

        function getSegmentScale() {
            return 0.5 + 0.5 * quality;
        }

        return { tick, getParticleScale, getSegmentScale };
    }

    global.CrystalTone = global.CrystalTone || {};
    global.CrystalTone.RenderBudget = {
        createRenderBudget,
        TARGET_FPS,
        LOW_FPS_THRESHOLD
    };
})(typeof window !== 'undefined' ? window : this);
