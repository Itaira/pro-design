$input v_uv, v_color
#include <bgfx_shader.sh>
SAMPLER2D(s_tex, 0);
uniform vec4 u_mode;   // x: 1 when the texture is only a mask, as letters are
void main() { vec4 t = texture2D(s_tex, v_uv); gl_FragColor = mix(v_color * t, vec4(v_color.rgb, v_color.a * t.r), u_mode.x); }
