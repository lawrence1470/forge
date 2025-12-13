import React from "react";
import {
  Canvas,
  Skia,
  Shader,
  Fill,
  useClock,
} from "@shopify/react-native-skia";
import { useDerivedValue } from "react-native-reanimated";
import { StyleSheet, View } from "react-native";

const source = Skia.RuntimeEffect.Make(`
uniform vec2 uResolution;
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

vec3 hash33(vec3 p3) {
  p3 = fract(p3 * vec3(0.1031, 0.11369, 0.13787));
  p3 += dot(p3, p3.yxz + 19.19);
  return -1.0 + 2.0 * fract(vec3(p3.x + p3.y, p3.x + p3.z, p3.y + p3.z) * p3.zyx);
}

float snoise3(vec3 p) {
  const float K1 = 0.333333333;
  const float K2 = 0.166666667;
  vec3 i = floor(p + (p.x + p.y + p.z) * K1);
  vec3 d0 = p - (i - (i.x + i.y + i.z) * K2);
  vec3 e = step(vec3(0.0), d0 - d0.yzx);
  vec3 i1 = e * (1.0 - e.zxy);
  vec3 i2 = 1.0 - e.zxy * (1.0 - e);
  vec3 d1 = d0 - (i1 - K2);
  vec3 d2 = d0 - (i2 - K1);
  vec3 d3 = d0 - 0.5;
  vec4 h = max(0.6 - vec4(dot(d0, d0), dot(d1, d1), dot(d2, d2), dot(d3, d3)), 0.0);
  vec4 n = h * h * h * h * vec4(
    dot(d0, hash33(i)),
    dot(d1, hash33(i + i1)),
    dot(d2, hash33(i + i2)),
    dot(d3, hash33(i + 1.0))
  );
  return dot(vec4(31.316), n);
}

vec4 main(vec2 fragCoord) {
  vec2 uv = (fragCoord - uResolution * 0.5) / min(uResolution.x, uResolution.y) * 2.0;

  float len = length(uv);
  float angle = atan(uv.y, uv.x);

  // Noise for organic movement
  float t = uTime * 0.8;
  float noise = snoise3(vec3(uv * 2.0, t)) * 0.5 + 0.5;
  float noise2 = snoise3(vec3(uv * 3.0 + 10.0, t * 0.7)) * 0.5 + 0.5;

  // Create soft circular gradient with noise distortion
  float distortedLen = len + noise * 0.15 - 0.05;
  float circle = 1.0 - smoothstep(0.0, 0.9, distortedLen);

  // Inner glow
  float innerGlow = 1.0 - smoothstep(0.0, 0.5, distortedLen);
  innerGlow = pow(innerGlow, 1.5);

  // Color based on hue with variation
  float hueShift = uHue / 360.0;
  float hueVar = noise * 0.1 + sin(t * 0.5 + angle) * 0.05;

  vec3 color1 = hsv2rgb(vec3(hueShift + hueVar, 0.8, 1.0));
  vec3 color2 = hsv2rgb(vec3(hueShift + 0.15 + hueVar, 0.6, 0.8));
  vec3 color3 = hsv2rgb(vec3(hueShift - 0.1, 0.9, 0.6));

  vec3 color = mix(color3, color1, innerGlow);
  color = mix(color, color2, noise2 * 0.4);

  // Brightness boost in center
  color += innerGlow * 0.3;

  float alpha = circle * 0.95;

  return vec4(color * alpha, alpha);
}
`)!;

interface MiniOrbProps {
  hue?: number;
  size?: number;
}

export default function MiniOrb({ hue = 180, size = 44 }: MiniOrbProps) {
  const clock = useClock();

  const uniforms = useDerivedValue(() => {
    return {
      uResolution: [size, size],
      uTime: clock.value / 1000,
      uHue: hue,
    };
  }, [clock, size, hue]);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Canvas style={{ width: size, height: size }}>
        <Fill>
          <Shader source={source} uniforms={uniforms} />
        </Fill>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 100,
    overflow: 'hidden',
  },
});
