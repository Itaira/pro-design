$input a_position, a_normal, i_data0, i_data1, i_data2, i_data3, i_data4
$output v_world, v_normal, v_color, v_shadow, v_local
#include <bgfx_shader.sh>
uniform mat4 u_sunMtx;
// One mesh draws everything: a_position says which corner (-1 or 1), a_normal where on the rounded edge.
// i_data0..2 are the turned axes with half the size in w, i_data3 the place with the edge radius in w. A ball is a box that is all edge.
void main() {
	vec3 size = vec3(i_data0.w, i_data1.w, i_data2.w), local = a_position * (size - vec3_splat(i_data3.w)) + a_normal * i_data3.w;
	vec3 world = i_data0.xyz * local.x + i_data1.xyz * local.y + i_data2.xyz * local.z + i_data3.xyz;
	v_world = world; v_local = local;
	v_normal = i_data0.xyz * a_normal.x + i_data1.xyz * a_normal.y + i_data2.xyz * a_normal.z;
	v_color = i_data4;
	v_shadow = mul(u_sunMtx, vec4(world + v_normal * 0.03, 1.0));
	gl_Position = mul(u_viewProj, vec4(world, 1.0));
}
