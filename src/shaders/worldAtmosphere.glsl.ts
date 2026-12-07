export const ATMOSPHERE_VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const ATMOSPHERE_FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec3 uColorBg;
uniform vec3 uColorSurface;
uniform vec3 uColorAccent;
uniform float uPolarity;
uniform float uMood;
uniform float uPulse;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p = p * 2.02 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = vUv;
  vec2 p = uv * 2.0 - 1.0;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  p.x *= aspect;

  vec2 mouseOffset = (uMouse - 0.5) * 0.28;
  vec2 q = p - vec2(mouseOffset.x * aspect, -mouseOffset.y);
  float dist = length(q);

  float field = 0.0;
  float accentMask = 0.0;

  // Mood buckets map the 13 game identities into distinct procedural motion families
  float m = floor(uMood + 0.5);

  if (m < 0.5 || (m > 9.5 && m < 10.5)) {
    // Resonance & Orokin Void: concentric harmonic frequency ripples
    float wave = sin(dist * 10.5 - uTime * 1.45);
    float ring = smoothstep(0.92, 0.995, abs(wave)) * exp(-dist * 0.85);
    float drift = fbm(q * 1.4 + vec2(uTime * 0.08, -uTime * 0.05));
    field = drift * 0.45 + ring * 0.45;
    accentMask = ring * 0.35;
  } else if (m < 1.5 || (m > 4.5 && m < 5.5) || (m > 7.5 && m < 8.5)) {
    // Cyberpunk, Valorant, ZZZ: architectural diagonal scan sweeps
    float diag = q.x * 0.72 + q.y * 0.68;
    float sweep = smoothstep(0.86, 0.99, sin(diag * 7.5 - uTime * 1.15) * 0.5 + 0.5);
    float fineLines = smoothstep(0.96, 1.0, abs(sin((uv.y + mouseOffset.y * 0.1) * 90.0)));
    field = sweep * 0.32 + fineLines * 0.08;
    accentMask = sweep * 0.24;
  } else if (m < 2.5 || (m > 5.5 && m < 6.5) || (m > 8.5 && m < 9.5)) {
    // Elden Ring, Limbus Company, FF7R: rising organic embers / lifestream drift
    vec2 flow = vec2(q.x * 1.3, q.y * 1.1 - uTime * 0.16);
    float mist = fbm(flow + fbm(flow * 0.8 + uTime * 0.06));
    float emberField = smoothstep(0.76, 0.92, mist) * smoothstep(1.3, 0.1, dist);
    field = mist * 0.48;
    accentMask = emberField * 0.38;
  } else if (m < 3.5 || (m > 6.5 && m < 7.5)) {
    // A Space for the Unbound & Monster Hunter Rise: drifting sunset clouds / sumi ink wash
    vec2 warp = vec2(fbm(q * 1.1 + vec2(uTime * 0.06, 0.0)), fbm(q * 1.1 + vec2(4.2, uTime * 0.04)));
    float strata = fbm(q * 1.35 + warp * 1.45);
    float horizon = smoothstep(-0.6, 0.5, -q.y + strata * 0.4);
    field = strata * 0.55 + horizon * 0.2;
    accentMask = smoothstep(0.68, 0.92, strata) * 0.22;
  } else if (m < 4.5) {
    // Honkai Star Rail: orbital arcs and subtle cosmic horizon
    float arc = smoothstep(0.015, 0.0, abs(dist - (0.68 + sin(uTime * 0.3) * 0.04)));
    float arc2 = smoothstep(0.01, 0.0, abs(dist - 1.12));
    float nebula = fbm(q * 1.6 + vec2(uTime * 0.04, uTime * 0.03));
    field = nebula * 0.42 + (arc + arc2) * 0.4;
    accentMask = (arc * 0.42 + arc2 * 0.22);
  } else {
    // FC26 & Roblox: clean geometric pitch / studio grid contours
    float arc = smoothstep(0.014, 0.0, abs(dist - 0.78));
    vec2 cell = abs(fract(q * 2.2 + vec2(uTime * 0.03, 0.0)) - 0.5);
    float edge = smoothstep(0.47, 0.5, max(cell.x, cell.y)) * 0.22;
    field = edge + arc * 0.35;
    accentMask = arc * 0.26;
  }

  // Transition pulse ripple triggered when switching save slots
  float pulseRing = smoothstep(0.14, 0.0, abs(dist - (1.0 - uPulse) * 2.1)) * uPulse;

  float vignette = smoothstep(1.9, 0.25, dist);
  vec3 base = mix(uColorBg, uColorSurface, clamp(field * vignette + 0.14, 0.0, 1.0));

  // Keep atmosphere strictly inside the calm ambient texture tier so PNG cutouts dominate
  float accentStrength = mix(0.24, 0.16, uPolarity);
  vec3 col = mix(base, uColorAccent, clamp(accentMask * accentStrength + pulseRing * 0.26, 0.0, 0.42));

  // Subtle calibrated film grain
  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.02;
  col += grain;

  gl_FragColor = vec4(col, 1.0);
}
`;
