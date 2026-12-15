shader_type spatial;
render_mode diffuse_toon, specular_schlick_ggx;

uniform vec4 albedo_top : source_color = vec4(0.98, 0.72, 0.25, 1.0);
uniform vec4 albedo_bottom : source_color = vec4(0.76, 0.34, 0.14, 1.0);
uniform float gradient_height = 2.4;
uniform float roughness_val : hint_range(0.0, 1.0) = 0.72;
uniform float rim_strength : hint_range(0.0, 1.0) = 0.22;
uniform vec4 rim_color : source_color = vec4(1.0, 0.90, 0.68, 1.0);

varying float v_local_y;

void vertex() {
	v_local_y = clamp(VERTEX.y / max(gradient_height, 0.01), 0.0, 1.0);
}

void fragment() {
	vec3 grad_col = mix(albedo_bottom.rgb, albedo_top.rgb, v_local_y);
	float fresnel = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	ALBEDO = grad_col;
	ROUGHNESS = roughness_val;
	EMISSION = rim_color.rgb * fresnel * rim_strength;
}
