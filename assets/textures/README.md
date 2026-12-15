# Textures Directory (`res://assets/textures/`)

All stylized low-poly 3D meshes share a single master color-ramp palette texture to minimize VRAM and draw calls (targeting < 60 draw calls and < 75 MB APK/AAB):

- `palette_bharat_256.png` — 256×256 sRGB gradient swatch atlas (Saffron `#FF7A1A`, Chai Amber `#C46A28`, Marigold `#F4B400`, Emerald `#16A34A`, Teal `#0E7490`, Royal Magenta `#B81D68`, Sandstone `#E6C29F`, Asphalt `#3B3F46`, Brass Gold `#EAB308`).
- `ui/` — Crisp SVG/PNG icons for ₹ Rupee, Gem, Founder Equity %, 7-Day Calendar, and Rewarded Ad badges (compressed with ETC2/ASTC on Android export).
- Assign `shaders/stylized_gradient_lit.gdshader` to all environment and character materials.
