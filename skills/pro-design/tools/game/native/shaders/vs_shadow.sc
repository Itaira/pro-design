$input a_position, a_normal, i_data0, i_data1, i_data2, i_data3, i_data4
#include <bgfx_shader.sh>
void main() {
	vec3 size = vec3(i_data0.w, i_data1.w, i_data2.w), local = a_position * (size - vec3_splat(i_data3.w)) + a_normal * i_data3.w;
	gl_Position = mul(u_viewProj, vec4(i_data0.xyz * local.x + i_data1.xyz * local.y + i_data2.xyz * local.z + i_data3.xyz, 1.0));
}
