// Audio-reactive Julia set (Compass §8): dominant frequency -> c, RMS -> zoom, flatness -> blend
uniform vec2 u_c;
uniform float u_zoom;
uniform float u_flatness;
uniform float u_time;
varying vec2 vUv;

void main() {
  vec2 z = (vUv - 0.5) * 2.0 * u_zoom;
  vec2 c = u_c;
  float i;
  const int maxIter = 64;
  for (int n = 0; n < maxIter; n++) {
    z = vec2(z.x*z.x - z.y*z.y, 2.0*z.x*z.y) + c;
    if (dot(z, z) > 4.0) {
      i = float(n) / float(maxIter);
      break;
    }
    i = 1.0;
  }
  float blend = 0.3 + 0.7 * (1.0 - u_flatness);
  vec3 cold = vec3(0.1, 0.2, 0.6);
  vec3 warm = vec3(0.9, 0.7, 0.3);
  vec3 col = mix(cold, warm, i) * blend;
  gl_FragColor = vec4(col, 0.95);
}
