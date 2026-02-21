// Chladni pattern (Compass §2): z = A * cos(n*PI*x/L) * cos(m*PI*y/L) + ...
// n, m and amplitudes driven by FFT / constant-Q
uniform float u_n;
uniform float u_m;
uniform float u_scale;
uniform float u_amplitude;
uniform float u_time;
varying vec2 vUv;

#define PI 3.14159265359

void main() {
  float L = 1.0;
  float x = (vUv.x - 0.5) * 2.0 * L;
  float y = (vUv.y - 0.5) * 2.0 * L;
  float z = u_amplitude * cos(u_n * PI * x / L) * cos(u_m * PI * y / L);
  z += 0.3 * u_amplitude * cos((u_n + 1.0) * PI * x / L) * sin(u_m * PI * y / L);
  float height = z * u_scale;
  float shade = 0.5 + 0.5 * clamp(height, -1.0, 1.0);
  gl_FragColor = vec4(shade * 0.9, shade * 0.95, 1.0, 0.95);
}
