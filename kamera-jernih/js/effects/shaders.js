// ==================== WEBGL SHADERS ====================
// Kode shader untuk pemrosesan efek berat melalui WebGL.
// Digunakan sebagai alternatif saat efek terlalu berat untuk main thread.

// Vertex shader standar: menyesuaikan koordinat tekstur ke layar
export const VERTEX_SHADER = `
attribute vec4 position;
attribute vec2 texCoord;
varying vec2 vTexCoord;
void main() {
  gl_Position = position;
  vTexCoord = texCoord;
}
`;

// Fragment shader passthrough (tanpa efek)
export const FRAGMENT_PASS = `
precision mediump float;
uniform sampler2D uImage;
varying vec2 vTexCoord;
void main() {
  gl_FragColor = texture2D(uImage, vTexCoord);
}
`;

// Fragment shader: hitam putih
export const FRAGMENT_BW = `
precision mediump float;
uniform sampler2D uImage;
varying vec2 vTexCoord;
void main() {
  vec4 color = texture2D(uImage, vTexCoord);
  float gray = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
  gl_FragColor = vec4(vec3(gray), color.a);
}
`;

// Fragment shader: sepia
export const FRAGMENT_SEPIA = `
precision mediump float;
uniform sampler2D uImage;
varying vec2 vTexCoord;
void main() {
  vec4 color = texture2D(uImage, vTexCoord);
  float r = color.r * 0.393 + color.g * 0.769 + color.b * 0.189;
  float g = color.r * 0.349 + color.g * 0.686 + color.b * 0.168;
  float b = color.r * 0.272 + color.g * 0.534 + color.b * 0.131;
  gl_FragColor = vec4(min(r, 1.0), min(g, 1.0), min(b, 1.0), color.a);
}
`;

// Fragment shader: invert
export const FRAGMENT_INVERT = `
precision mediump float;
uniform sampler2D uImage;
varying vec2 vTexCoord;
void main() {
  vec4 color = texture2D(uImage, vTexCoord);
  gl_FragColor = vec4(1.0 - color.rgb, color.a);
}
`;

// Fragment shader: kontras tinggi
export const FRAGMENT_CONTRAST = `
precision mediump float;
uniform sampler2D uImage;
uniform float uContrast;
varying vec2 vTexCoord;
void main() {
  vec4 color = texture2D(uImage, vTexCoord);
  vec3 rgb = (color.rgb - 0.5) * uContrast + 0.5;
  gl_FragColor = vec4(clamp(rgb, 0.0, 1.0), color.a);
}
`;

// Fragment shader: edge detect sederhana (untuk sketsa)
export const FRAGMENT_EDGE = `
precision mediump float;
uniform sampler2D uImage;
uniform vec2 uResolution;
varying vec2 vTexCoord;
void main() {
  vec2 onePixel = vec2(1.0) / uResolution;
  vec4 center = texture2D(uImage, vTexCoord);
  vec4 top = texture2D(uImage, vTexCoord + vec2(0.0, -onePixel.y));
  vec4 bottom = texture2D(uImage, vTexCoord + vec2(0.0, onePixel.y));
  vec4 left = texture2D(uImage, vTexCoord + vec2(-onePixel.x, 0.0));
  vec4 right = texture2D(uImage, vTexCoord + vec2(onePixel.x, 0.0));
  float edge = abs(center.r - top.r) + abs(center.r - bottom.r) + abs(center.r - left.r) + abs(center.r - right.r);
  float gray = 1.0 - edge * 2.0;
  gl_FragColor = vec4(vec3(gray), center.a);
}
`;

// Daftar semua shader yang tersedia
export const SHADERS = {
  pass: FRAGMENT_PASS,
  bw: FRAGMENT_BW,
  sepia: FRAGMENT_SEPIA,
  invert: FRAGMENT_INVERT,
  contrast: FRAGMENT_CONTRAST,
  edge: FRAGMENT_EDGE,
};
