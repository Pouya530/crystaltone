# Algorithm Improvements (Compass Strategy)

Status of the ten transformative algorithm improvements.

## 1. Meyda.js ✅
- **lib/meyda-features.js**: Wraps Meyda for spectral centroid, flatness, flux, chroma, RMS.
- Drives luminosity (centroid), opacity (flatness), facet rotation (chroma) in the 3D loop.
- Optional: load Meyda from CDN (e.g. when Tone.js loads) and create analyzer per frequency when a Web Audio source node is available; until then, FFT-derived energy and constant-Q drive Chladni/Julia and metrics.

## 2. Chladni ✅
- **shaders/chladni-fragment.glsl**: Real-time Chladni pattern `z = A·cos(nπx/L)·cos(mπy/L) + …`.
- Pattern type "Chladni" in the app: `PlaneGeometry` + `ShaderMaterial`; (n, m) and amplitude mapped from FFT/constant-Q band energies.

## 3. Psychoacoustics ✅
- **lib/psychoacoustics.js**: Plomp & Levelt–style roughness; consonance → Coherence/Integrity.
- Used in analysis when FFT magnitudes are available; optional overlay on existing metrics.

## 4. GPGPU particles 📋
- Documented here; full implementation deferred.
- **Approach**: Use Three.js `GPUComputationRenderer` (or equivalent) for large particle counts; audio texture drives simulation.
- **Placeholder**: Existing particle-based patterns (e.g. Cymatics) use CPU-side logic; when "GPGPU" mode is added, switch to compute shader + instanced mesh.

## 5. Binaural beats ✅
- **lib/binaural.js**: Two oscillators L/R with frequency difference (alpha/theta/delta).
- Optional "Binaural" toggle in UI; when enabled and one frequency is playing, second oscillator panned opposite with beat frequency.

## 6. Constant-Q / wavelet ✅
- **lib/constantQ.js**: Logarithmic band edges; `fftToConstantQ()` maps FFT magnitudes to band energies.
- Used for Chladni (n,m) selection and Julia `c` mapping; better bass vs transients handling.

## 7. Fractal (Julia) shader ✅
- **shaders/julia-fragment.glsl**: Audio-reactive Julia set; `u_c` from dominant frequency, `u_zoom` from RMS, `u_flatness` from spectral flatness.
- Pattern type "Julia" in the app; full-screen quad with this shader.

## 8. Adaptive LOD ✅
- **lib/renderBudget.js**: FPS-based quality; `createRenderBudget().tick()` each frame; `getParticleScale()` / `getSegmentScale()` for throttling.
- Wired into geometry builders so particle count and segment count scale with budget when FPS drops.

## 9. ML / neural synthesis 📋
- **Stub**: No runtime dependency; reserved for Phase 2.
- **Approach**: TensorFlow.js or ONNX for pattern classification or DDSP-style synthesis; Essentia.js for high-level descriptors.
- **Placeholder**: Optional `lib/ml-stub.js` exports `getMLRecommendation()` returning null until model is integrated.

## 10. Integration ✅
- All of the above wired into **index.html**: script tags for libs, shader loading for Chladni/Julia, new pattern modes, Binaural checkbox, render budget in animation loop, Meyda and constant-Q used where applicable.
