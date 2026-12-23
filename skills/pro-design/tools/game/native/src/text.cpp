#include "text.h"
#include <algorithm>
#include <cmath>
#include <map>
#include <ft2build.h>
#include FT_FREETYPE_H
#include <hb.h>
namespace {
FT_Library ft; FT_Face face; hb_font_t* font; hb_blob_t* blob; constexpr int BASE = 72;   // drawn once at this size, scaled when used
struct Cell { float u0, v0, u1, v1; int w, h, left, top; }; std::map<unsigned, Cell> cells; int penX = 2, penY = 2, row = 0;
bool rtl(char32_t c) { return (c >= 0x590 && c <= 0x8FF) || (c >= 0xFB1D && c <= 0xFDFF) || (c >= 0xFE70 && c <= 0xFEFF); }
bool strong(char32_t c) { return rtl(c) || (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || (c >= 0xC0 && c < 0x590) || c >= 0x900; }
bool digit(char32_t c) { return c >= '0' && c <= '9'; }
std::u32string wide(const std::string& s) { std::u32string o; for (size_t i = 0; i < s.size();) { unsigned char c = s[i]; int n = c < 0x80 ? 1 : c < 0xE0 ? 2 : c < 0xF0 ? 3 : 4; char32_t v = n == 1 ? c : c & (0xFF >> (n + 1)); for (int k = 1; k < n && i + k < s.size(); k++) v = (v << 6) | (s[i + k] & 0x3F); o += v; i += n; } return o; }
}
bool Text::open(const std::vector<std::string>& fonts) {
  FT_Init_FreeType(&ft); for (auto& f : fonts) if (!FT_New_Face(ft, f.c_str(), 0, &face)) { FT_Set_Pixel_Sizes(face, 0, BASE); blob = hb_blob_create_from_file(f.c_str()); hb_face_t* h = hb_face_create(blob, 0); font = hb_font_create(h); hb_font_set_scale(font, BASE * 64, BASE * 64); used = f; return true; } return false; }
std::vector<Glyph> Text::layout(const std::string& utf8, float px, float& width) {
  std::vector<Glyph> out; width = 0; if (!font) return out; const std::u32string s = wide(utf8); const float k = px / BASE;
  // Split into stretches of one direction. Spaces and signs follow their neighbors; numbers always read left to right. For whole paragraphs, use a full bidi library.
  bool base = false; for (char32_t c : s) if (strong(c)) { base = rtl(c); break; }
  struct Run { size_t a, b; bool r; }; std::vector<Run> runs; std::vector<bool> dir(s.size(), base); for (size_t i = 0; i < s.size(); i++) if (strong(s[i])) dir[i] = rtl(s[i]); else if (digit(s[i])) dir[i] = false;
  for (size_t i = 0; i < s.size(); i++) if (!strong(s[i]) && !digit(s[i])) { size_t a = i, b = i; while (a > 0 && !strong(s[a]) && !digit(s[a])) a--; while (b + 1 < s.size() && !strong(s[b]) && !digit(s[b])) b++; dir[i] = dir[a] == dir[b] ? bool(dir[a]) : base; }
  for (size_t i = 0; i < s.size(); i++) { if (runs.empty() || runs.back().r != dir[i]) runs.push_back({i, i + 1, dir[i]}); else runs.back().b = i + 1; } if (base) std::reverse(runs.begin(), runs.end());
  for (auto& r : runs) { hb_buffer_t* buf = hb_buffer_create(); hb_buffer_add_utf32(buf, (const uint32_t*)s.data(), int(s.size()), unsigned(r.a), int(r.b - r.a)); hb_buffer_guess_segment_properties(buf); hb_buffer_set_direction(buf, r.r ? HB_DIRECTION_RTL : HB_DIRECTION_LTR); hb_shape(font, buf, nullptr, 0);
    unsigned n; auto* info = hb_buffer_get_glyph_infos(buf, &n); auto* pos = hb_buffer_get_glyph_positions(buf, &n);
    for (unsigned i = 0; i < n; i++) { unsigned id = info[i].codepoint; auto it = cells.find(id);
      if (it == cells.end()) { FT_Load_Glyph(face, id, FT_LOAD_RENDER | FT_LOAD_NO_HINTING); auto& b = face->glyph->bitmap; int w = int(b.width), h = int(b.rows); if (penX + w + 2 > SIZE) { penX = 2; penY += row + 2; row = 0; } if (penY + h + 2 > SIZE) continue; for (int y = 0; y < h; y++) std::copy_n(b.buffer + y * b.pitch, w, pixels.data() + (penY + y) * SIZE + penX);
        it = cells.emplace(id, Cell{penX / float(SIZE), penY / float(SIZE), (penX + w) / float(SIZE), (penY + h) / float(SIZE), w, h, face->glyph->bitmap_left, face->glyph->bitmap_top}).first; penX += w + 2; row = std::max(row, h); dirty = true; }
      const Cell& c = it->second; if (c.w) out.push_back({width + (pos[i].x_offset / 64.f + c.left) * k, (-pos[i].y_offset / 64.f - c.top) * k, c.w * k, c.h * k, c.u0, c.v0, c.u1, c.v1}); width += pos[i].x_advance / 64.f * k; }
    hb_buffer_destroy(buf); }
  return out;
}
