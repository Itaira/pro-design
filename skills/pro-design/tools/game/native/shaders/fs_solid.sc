$input v_world, v_normal, v_color, v_shadow, v_local
#include <bgfx_shader.sh>
SAMPLER2DSHADOW(s_shadow, 0);
uniform vec4 u_sun;    // direction to the light, strength
uniform vec4 u_eye;    // position, fog distance
uniform vec4 u_flip;   // x: texture origin at the bottom
float hash(vec3 p) { p = fract(p * 0.3183 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (vec3_splat(3.0) - 2.0 * f);
	return mix(mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y), mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
void main() {
	vec3 q = v_local * 7.0 + v_color.rgb * 40.0;
	float g = noise(q) * 0.55 + noise(q * 2.7) * 0.3 + noise(q * 7.0) * 0.15;
	vec3 n = normalize(v_normal + (vec3(noise(q * 3.0), noise(q * 3.0 + vec3_splat(9.0)), noise(q * 3.0 + vec3_splat(21.0))) - vec3_splat(0.5)) * 0.22 * (1.0 - v_color.a));
	vec3 l = u_sun.xyz, v = normalize(u_eye.xyz - v_world), h = normalize(l + v);
	vec3 s = v_shadow.xyz / v_shadow.w; vec2 uv = s.xy * 0.5 + vec2_splat(0.5); if (u_flip.x < 0.5) uv.y = 1.0 - uv.y;
	float lit = 0.0; for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) lit += shadow2D(s_shadow, vec3(uv + vec2(float(x), float(y)) * 0.0007, s.z - 0.0012));
	lit /= 25.0; if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) lit = 1.0;
	float d = max(dot(n, l), 0.0) * lit, up = 0.5 + 0.5 * n.y, ground = clamp(v_world.y * 0.45 + 0.42, 0.42, 1.0);
	float metal = v_color.a, sharp = mix(12.0, 90.0, metal);
	vec3 base = v_color.rgb * mix(0.66 + 0.62 * g, 0.9 + 0.16 * g, metal);
	vec3 sky = mix(vec3(0.42, 0.24, 0.17), vec3(0.20, 0.33, 0.52), up) * ground;
	vec3 c = base * (d * u_sun.w * vec3(1.0, 0.74, 0.48) + sky * 0.95);
	vec3 r = reflect(-v, n); float f = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
	c += (metal * 0.20 + f * 0.40) * mix(vec3(0.34, 0.19, 0.12), vec3(0.30, 0.46, 0.66), smoothstep(-0.25, 0.35, r.y)) * ground;
	c += pow(max(dot(n, h), 0.0), sharp) * lit * d * vec3(1.0, 0.8, 0.55) * mix(0.18, 3.0, metal);
	float fog = 1.0 - exp(-pow(length(u_eye.xyz - v_world) / u_eye.w, 2.0)); c = mix(c, vec3(0.80, 0.47, 0.30), fog);
	c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);
	gl_FragColor = vec4(pow(c, vec3_splat(1.0 / 2.2)), 1.0);
}
