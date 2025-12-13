import React from "react";
import {
  Canvas,
  Skia,
  Shader,
  Fill,
  useClock,
} from "@shopify/react-native-skia";
import { useDerivedValue } from "react-native-reanimated";
import { useWindowDimensions, StyleSheet, View } from "react-native";

const source = Skia.RuntimeEffect.Make(`
uniform vec3 uResolution;
uniform float uTime;
uniform float uHue;

vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  float e = 1.0e-10;
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float noise(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float smoothNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);

  float a = noise(i);
  float b = noise(i + vec2(1.0, 0.0));
  float c = noise(i + vec2(0.0, 1.0));
  float d = noise(i + vec2(1.0, 1.0));

  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * smoothNoise(p);
    p *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

vec4 main(vec2 fragCoord) {
  vec2 uv = fragCoord / uResolution.xy;

  // Flip Y so effect is at top
  float y = 1.0 - uv.y;

  // Create flowing noise
  float t = uTime * 0.15;
  vec2 noiseCoord = vec2(uv.x * 2.0 + t * 0.3, y * 1.5 - t * 0.1);
  float n = fbm(noiseCoord);

  // Second layer of noise for more complexity
  vec2 noiseCoord2 = vec2(uv.x * 3.0 - t * 0.2, y * 2.0 + t * 0.15);
  float n2 = fbm(noiseCoord2);

  // Combine noises
  float combined = (n + n2 * 0.5) / 1.5;

  // Vertical falloff - strong at top, fades to nothing at bottom
  float falloff = pow(1.0 - y, 2.5);

  // Add some wave variation to the falloff
  falloff *= 1.0 + 0.3 * sin(uv.x * 6.0 + t * 2.0);

  // Color based on hue with subtle variation
  float hueShift = uHue / 360.0;
  float hueVar = combined * 0.15 + sin(t * 0.5) * 0.05;

  vec3 color1 = hsv2rgb(vec3(hueShift + hueVar, 0.7, 0.9));
  vec3 color2 = hsv2rgb(vec3(hueShift + 0.1 + hueVar, 0.5, 0.7));

  vec3 color = mix(color1, color2, combined);

  // Apply falloff and noise
  float alpha = falloff * combined * 0.8;
  alpha = clamp(alpha, 0.0, 0.55);

  // Add subtle glow particles
  float sparkle = pow(smoothNoise(uv * 20.0 + t), 8.0) * falloff * 0.3;
  color += sparkle;

  return vec4(color * alpha, alpha);
}
`)!;

interface AmbientGlowProps {
  hue?: number;
  height?: number;
}

export default function AmbientGlow({
  hue = 180,
  height = 350,
}: AmbientGlowProps) {
  const clock = useClock();
  const { width: screenWidth } = useWindowDimensions();

  const uniforms = useDerivedValue(() => {
    const t = clock.value / 1000;

    return {
      uResolution: [screenWidth, height, screenWidth / height],
      uTime: t,
      uHue: hue,
    };
  }, [clock, screenWidth, height, hue]);

  return (
    <View style={[styles.container, { height }]}>
      <Canvas style={{ width: screenWidth, height }}>
        <Fill>
          <Shader source={source} uniforms={uniforms} />
        </Fill>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
