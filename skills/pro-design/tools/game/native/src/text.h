// Letters: HarfBuzz picks and places them, FreeType draws them into one texture. Works for Hebrew and Arabic mixed with English.
#pragma once
#include <string>
#include <vector>
struct Glyph { float x, y, w, h, u0, v0, u1, v1; };
class Text { public: bool open(const std::vector<std::string>& fonts); std::vector<Glyph> layout(const std::string& utf8, float px, float& width); bool dirty = false; static constexpr int SIZE = 1024; std::vector<unsigned char> pixels = std::vector<unsigned char>(SIZE * SIZE); std::string used; };
