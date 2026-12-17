import React, { useEffect, useRef } from 'react';

export interface SilkProps {
  /** Base silk maroon/fabric color */
  color?: string;
  /** Subtle specular silk highlight color */
  sheenColor?: string;
  /** Animation speed multiplier (React Bits default ~1.8-5) */
  speed?: number;
  /** Specular sheen intensity (0..1) */
  sheen?: number;
  /** Pattern scale */
  scale?: number;
  /** Noise intensity */
  noiseIntensity?: number;
  /** Rotation angle in radians */
  rotation?: number;
  className?: string;
  style?: React.CSSProperties;
}

function hexToRgbNormalized(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.29, 0.055, 0.09];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform vec3 uColor;
uniform vec3 uSheenColor;
uniform float uSpeed;
uniform float uSheen;
uniform float uScale;
uniform float uNoiseIntensity;
uniform float uRotation;

const float e = 2.71828182845904523536;

float noise(vec2 texCoord) {
  float G = e;
  vec2 r = (G * sin(G * texCoord));
  return fract(r.x * r.y * (1.0 + texCoord.x));
}

vec2 rotateUvs(vec2 uv, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  mat2 rot = mat2(c, -s, s, c);
  return rot * uv;
}

void main() {
  float rnd = noise(gl_FragCoord.xy);
  vec2 uv = rotateUvs(vUv * uScale, uRotation);
  vec2 tex = uv * uScale;
  float tOffset = uSpeed * uTime;

  tex.y += 0.03 * sin(8.0 * tex.x - tOffset);

  float pattern = 0.6 +
    0.4 * sin(
      5.0 * (tex.x + tex.y +
             cos(3.0 * tex.x + 5.0 * tex.y) +
             0.02 * tOffset) +
      sin(20.0 * (tex.x + tex.y - 0.1 * tOffset))
    );

  vec3 base = uColor * pattern;
  float highlight = pow(max(pattern - 0.55, 0.0) / 0.45, 2.2) * uSheen;
  vec3 col = mix(base, uSheenColor, clamp(highlight, 0.0, 0.65));
  col -= rnd / 22.0 * uNoiseIntensity;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function Silk({
  color = '#4a121d',
  sheenColor = '#c9a26b',
  speed = 1.8,
  sheen = 0.3,
  scale = 1.0,
  noiseIntensity = 1.1,
  rotation = 0.25,
  className = '',
  style,
}: SilkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, 'uTime');
    const uColor = gl.getUniformLocation(program, 'uColor');
    const uSheenColor = gl.getUniformLocation(program, 'uSheenColor');
    const uSpeed = gl.getUniformLocation(program, 'uSpeed');
    const uSheen = gl.getUniformLocation(program, 'uSheen');
    const uScale = gl.getUniformLocation(program, 'uScale');
    const uNoiseIntensity = gl.getUniformLocation(program, 'uNoiseIntensity');
    const uRotation = gl.getUniformLocation(program, 'uRotation');

    const [r, g, b] = hexToRgbNormalized(color);
    const [sr, sg, sb] = hexToRgbNormalized(sheenColor);
    gl.uniform3f(uColor, r, g, b);
    gl.uniform3f(uSheenColor, sr, sg, sb);
    gl.uniform1f(uSpeed, speed);
    gl.uniform1f(uSheen, sheen);
    gl.uniform1f(uScale, scale);
    gl.uniform1f(uNoiseIntensity, noiseIntensity);
    gl.uniform1f(uRotation, rotation);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const renderFrame = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      elapsed += dt * 0.45;
      gl.uniform1f(uTime, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    gl.uniform1f(uTime, 1.2);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, [color, sheenColor, speed, sheen, scale, noiseIntensity, rotation]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
}

export default Silk;
