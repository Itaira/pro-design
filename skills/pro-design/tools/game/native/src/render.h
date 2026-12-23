// Draws. Reads the rules, never changes them.
#pragma once
#include <string>
#include <SDL3/SDL.h>
#include <bgfx/bgfx.h>
#include <glm/glm.hpp>
#include "sim.h"
struct Camera { glm::vec3 eye{0, 9, 14}, at{0}; float fov = 44; };
class Render {
public:
  bool start(SDL_Window* window); void stop(); void resize(int w, int h);
  void world(const Sim& sim, float alpha, const Camera& cam);     // alpha: how far between the last two steps
  void text(const std::string& utf8, float x, float y, float size, uint32_t abgr, float anchor = 0);   // anchor 0 left, 0.5 middle, 1 right; any script
  void tools();                                                    // the ImGui frame
  void show(const char* screenshot = nullptr);
  int w = 0, h = 0; float scale = 1;
private:
  void flat(const std::vector<struct FlatVertex>& v, bgfx::TextureHandle t, bool mask);
};
