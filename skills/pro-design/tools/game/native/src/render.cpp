#include "render.h"
#include <algorithm>
#include <cmath>
#include <cstring>
#include <glm/gtc/matrix_transform.hpp>
#include <glm/gtc/type_ptr.hpp>
#include <imgui.h>
#include <spdlog/spdlog.h>
#include "text.h"
// Compiled shaders, one copy for each graphics system.
#if defined(__APPLE__)
#include "metal/fs_flat.sc.bin.h"
#include "metal/fs_shadow.sc.bin.h"
#include "metal/fs_solid.sc.bin.h"
#include "metal/vs_flat.sc.bin.h"
#include "metal/vs_shadow.sc.bin.h"
#include "metal/vs_solid.sc.bin.h"
#define MTL(n) case bgfx::RendererType::Metal: return make(n##_mtl, sizeof(n##_mtl));
#else
#define MTL(n)
#include "glsl/fs_flat.sc.bin.h"
#include "glsl/fs_shadow.sc.bin.h"
#include "glsl/fs_solid.sc.bin.h"
#include "glsl/vs_flat.sc.bin.h"
#include "glsl/vs_shadow.sc.bin.h"
#include "glsl/vs_solid.sc.bin.h"
#endif
#if defined(_WIN32)
#include "dxbc/fs_flat.sc.bin.h"
#include "dxbc/fs_shadow.sc.bin.h"
#include "dxbc/fs_solid.sc.bin.h"
#include "dxbc/vs_flat.sc.bin.h"
#include "dxbc/vs_shadow.sc.bin.h"
#include "dxbc/vs_solid.sc.bin.h"
#include "dxil/fs_flat.sc.bin.h"
#include "dxil/fs_shadow.sc.bin.h"
#include "dxil/fs_solid.sc.bin.h"
#include "dxil/vs_flat.sc.bin.h"
#include "dxil/vs_shadow.sc.bin.h"
#include "dxil/vs_solid.sc.bin.h"
#define DX(n) case bgfx::RendererType::Direct3D11: return make(n##_dxbc, sizeof(n##_dxbc)); case bgfx::RendererType::Direct3D12: return make(n##_dxil, sizeof(n##_dxil));
#else
#define DX(n)
#endif
#include "spirv/fs_flat.sc.bin.h"
#include "spirv/fs_shadow.sc.bin.h"
#include "spirv/fs_solid.sc.bin.h"
#include "spirv/vs_flat.sc.bin.h"
#include "spirv/vs_shadow.sc.bin.h"
#include "spirv/vs_solid.sc.bin.h"
#if defined(__APPLE__)
#define GL(n)
#else
#define GL(n) case bgfx::RendererType::OpenGL: return make(n##_glsl, sizeof(n##_glsl));
#endif
#define SHADER(n) [] { switch (bgfx::getRendererType()) { MTL(n) DX(n) GL(n) default: return make(n##_spv, sizeof(n##_spv)); } }()

struct FlatVertex { float x, y, u, v; uint32_t color; };
namespace {
bgfx::ShaderHandle make(const uint8_t* d, size_t n) { return bgfx::createShader(bgfx::makeRef(d, uint32_t(n))); }
struct Solid { float px, py, pz, nx, ny, nz; }; struct Copy { glm::vec4 x, y, z, at, color; };
bgfx::VertexLayout solidLayout, flatLayout; bgfx::VertexBufferHandle vb; bgfx::IndexBufferHandle ib; bgfx::ProgramHandle solid, shadow, flatP; bgfx::FrameBufferHandle sunView; bgfx::TextureHandle letters;
bgfx::UniformHandle uSun, uEye, uFlip, uSunMtx, uMode, sShadow, sTex; Text type; uint32_t flags = 0; constexpr int SHADOW = 2048; constexpr bgfx::ViewId V_SHADOW = 0, V_WORLD = 1, V_FLAT = 2;

struct Report final : bgfx::CallbackI {
  void fatal(const char* f, uint16_t l, bgfx::Fatal::Enum, const char* s) override { spdlog::critical("{}:{} {}", f, l, s); std::abort(); }
  void traceVargs(const char*, uint16_t, const char*, va_list) override {}
  void screenShot(const char* path, uint32_t w, uint32_t h, uint32_t pitch, bgfx::TextureFormat::Enum f, const void* data, uint32_t, bool flip) override {
    SDL_Surface* s = SDL_CreateSurfaceFrom(int(w), int(h), f == bgfx::TextureFormat::RGBA8 ? SDL_PIXELFORMAT_RGBX32 : SDL_PIXELFORMAT_BGRX32, const_cast<void*>(data), int(pitch)); if (flip) SDL_FlipSurface(s, SDL_FLIP_VERTICAL);
    SDL_Surface* o = SDL_ConvertSurface(s, SDL_PIXELFORMAT_RGB24); if (SDL_SavePNG(o, path)) spdlog::info("picture saved: {}", path); else spdlog::error("picture failed: {}", SDL_GetError()); SDL_DestroySurface(o); SDL_DestroySurface(s); }
} report;
}

bool Render::start(SDL_Window* win) {
  SDL_GetWindowSizeInPixels(win, &w, &h); scale = SDL_GetWindowPixelDensity(win); bgfx::Init init; auto p = SDL_GetWindowProperties(win);
#if defined(__APPLE__)
  init.swapChain.nwh = SDL_GetPointerProperty(p, SDL_PROP_WINDOW_COCOA_WINDOW_POINTER, nullptr);
#elif defined(_WIN32)
  init.swapChain.nwh = SDL_GetPointerProperty(p, SDL_PROP_WINDOW_WIN32_HWND_POINTER, nullptr);
#else
  if (void* wl = SDL_GetPointerProperty(p, SDL_PROP_WINDOW_WAYLAND_SURFACE_POINTER, nullptr)) { init.swapChain.nwh = wl; init.swapChain.ndt = SDL_GetPointerProperty(p, SDL_PROP_WINDOW_WAYLAND_DISPLAY_POINTER, nullptr); init.platformData.type = bgfx::NativeWindowHandleType::Wayland; }
  else { init.swapChain.nwh = (void*)uintptr_t(SDL_GetNumberProperty(p, SDL_PROP_WINDOW_X11_WINDOW_NUMBER, 0)); init.swapChain.ndt = SDL_GetPointerProperty(p, SDL_PROP_WINDOW_X11_DISPLAY_POINTER, nullptr); }
#endif
  init.swapChain.width = uint32_t(w); init.swapChain.height = uint32_t(h); init.swapChain.flags = BGFX_SWAP_CHAIN_MSAA_X4 | BGFX_SWAP_CHAIN_HIDPI; init.reset = BGFX_RESET_VSYNC; init.callback = &report;
  bgfx::renderFrame();                                            // before init: keeps drawing on this thread, which windows need
  if (!bgfx::init(init)) return false; spdlog::info("drawing with {}", bgfx::getRendererName(bgfx::getRendererType()));
  solidLayout.begin().add(bgfx::Attrib::Position, 3, bgfx::AttribType::Float).add(bgfx::Attrib::Normal, 3, bgfx::AttribType::Float).end();
  flatLayout.begin().add(bgfx::Attrib::Position, 2, bgfx::AttribType::Float).add(bgfx::Attrib::TexCoord0, 2, bgfx::AttribType::Float).add(bgfx::Attrib::Color0, 4, bgfx::AttribType::Uint8, true).end();
  std::vector<Solid> v; std::vector<uint16_t> ix; constexpr int M = 7, S = M * 2;                 // M steps around half an edge
  for (int face = 0; face < 6; face++) { int a = face / 2, b = (a + 1) % 3, c = (a + 2) % 3; float side = face % 2 ? 1.f : -1.f; auto base = uint16_t(v.size());
    for (int j = 0; j < S; j++) for (int i = 0; i < S; i++) { auto at = [](int k) { return k < M ? std::tan((k / float(M - 1) - 1) * 0.785398f) : std::tan((k - M) / float(M - 1) * 0.785398f); }; glm::vec3 corner, n; corner[a] = side; corner[b] = i < M ? -1.f : 1.f; corner[c] = j < M ? -1.f : 1.f; n[a] = side; n[b] = at(i); n[c] = at(j); n = glm::normalize(n); v.push_back({corner.x, corner.y, corner.z, n.x, n.y, n.z}); }
    for (int j = 0; j < S - 1; j++) for (int i = 0; i < S - 1; i++) { auto q = uint16_t(base + j * S + i); uint16_t t[6] = {q, uint16_t(q + 1), uint16_t(q + S), uint16_t(q + 1), uint16_t(q + S + 1), uint16_t(q + S)}; if (side < 0) { std::swap(t[1], t[2]); std::swap(t[4], t[5]); } ix.insert(ix.end(), t, t + 6); } }
  vb = bgfx::createVertexBuffer(bgfx::copy(v.data(), uint32_t(v.size() * sizeof(Solid))), solidLayout); ib = bgfx::createIndexBuffer(bgfx::copy(ix.data(), uint32_t(ix.size() * 2)));
  solid = bgfx::createProgram(SHADER(vs_solid), SHADER(fs_solid), true); shadow = bgfx::createProgram(SHADER(vs_shadow), SHADER(fs_shadow), true); flatP = bgfx::createProgram(SHADER(vs_flat), SHADER(fs_flat), true);
  auto st = bgfx::createTexture2D(SHADOW, SHADOW, false, 1, bgfx::TextureFormat::D32F, BGFX_TEXTURE_RT | BGFX_SAMPLER_COMPARE_LEQUAL | BGFX_SAMPLER_UVW_CLAMP); sunView = bgfx::createFrameBuffer(1, &st, true);
  auto V4 = bgfx::UniformType::Vec4; uSun = bgfx::createUniform("u_sun", V4); uEye = bgfx::createUniform("u_eye", V4); uFlip = bgfx::createUniform("u_flip", V4); uMode = bgfx::createUniform("u_mode", V4); uSunMtx = bgfx::createUniform("u_sunMtx", bgfx::UniformType::Mat4); sShadow = bgfx::createUniform("s_shadow", bgfx::UniformType::Sampler); sTex = bgfx::createUniform("s_tex", bgfx::UniformType::Sampler);
  // Put your own font first. The rest are fonts the system already has, so the first run shows letters, Hebrew included.
  if (type.open({"assets/font.ttf", "assets/font.otf", "/System/Library/Fonts/Supplemental/Arial Unicode.ttf", "C:/Windows/Fonts/arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/TTF/DejaVuSans.ttf"})) spdlog::info("font: {}", type.used); else spdlog::warn("no font found, add assets/font.ttf");
  letters = bgfx::createTexture2D(Text::SIZE, Text::SIZE, false, 1, bgfx::TextureFormat::R8, BGFX_SAMPLER_UVW_CLAMP); type.dirty = true; ImGui::GetIO().BackendFlags |= ImGuiBackendFlags_RendererHasTextures | ImGuiBackendFlags_RendererHasVtxOffset; return true;
}
void Render::resize(int nw, int nh) { if (nw < 1 || nh < 1) return; w = nw; h = nh; bgfx::SwapChain s; s.nwh = nullptr; auto win = SDL_GetWindows(nullptr); if (win && win[0]) {
#if defined(__APPLE__)
    s.nwh = SDL_GetPointerProperty(SDL_GetWindowProperties(win[0]), SDL_PROP_WINDOW_COCOA_WINDOW_POINTER, nullptr);
#elif defined(_WIN32)
    s.nwh = SDL_GetPointerProperty(SDL_GetWindowProperties(win[0]), SDL_PROP_WINDOW_WIN32_HWND_POINTER, nullptr);
#endif
  } SDL_free(win); s.width = uint32_t(w); s.height = uint32_t(h); s.flags = BGFX_SWAP_CHAIN_MSAA_X4 | BGFX_SWAP_CHAIN_HIDPI; bgfx::reset(BGFX_RESET_VSYNC, &s); }

void Render::world(const Sim& sim, float alpha, const Camera& cam) {
  std::vector<Copy> list; sim.each([&](const Pose& p, const Look& l) { glm::vec3 at = glm::mix(p.wasAt, p.at, alpha); glm::mat3 m = glm::mat3_cast(glm::slerp(p.wasTurn, p.turn, alpha)); float edge = l.form == Form::Ball ? l.half.x : std::min(0.09f, l.half.y); list.push_back({{m[0], l.half.x}, {m[1], l.half.y}, {m[2], l.half.z}, {at, edge}, l.color}); });
  const bool gl = bgfx::getCaps()->homogeneousDepth; glm::vec3 sun = glm::normalize(glm::vec3(-0.62f, 0.52f, -0.38f)); const float R = 24;
  glm::mat4 sv = glm::lookAt(sun * 40.f, glm::vec3(0), glm::vec3(0, 1, 0)), sp = gl ? glm::orthoRH_NO(-R, R, -R, R, 5.f, 80.f) : glm::orthoRH_ZO(-R, R, -R, R, 5.f, 80.f), v = glm::lookAt(cam.eye, cam.at, glm::vec3(0, 1, 0)), p = gl ? glm::perspectiveRH_NO(glm::radians(cam.fov), w / float(h), 0.1f, 300.f) : glm::perspectiveRH_ZO(glm::radians(cam.fov), w / float(h), 0.1f, 300.f), sm = sp * sv;
  bgfx::setViewFrameBuffer(V_SHADOW, sunView); bgfx::setViewRect(V_SHADOW, 0, 0, SHADOW, SHADOW); bgfx::setViewClear(V_SHADOW, BGFX_CLEAR_DEPTH); bgfx::setViewTransform(V_SHADOW, &sv, &sp); bgfx::setViewRect(V_WORLD, 0, 0, uint16_t(w), uint16_t(h)); bgfx::setViewClear(V_WORLD, BGFX_CLEAR_COLOR | BGFX_CLEAR_DEPTH, 0xe0c9afff); bgfx::setViewTransform(V_WORLD, &v, &p); bgfx::touch(V_WORLD);
  bgfx::InstanceDataBuffer id; uint32_t n = bgfx::getAvailInstanceDataBuffer(uint32_t(list.size()), sizeof(Copy)); bgfx::allocInstanceDataBuffer(&id, n, sizeof(Copy)); std::memcpy(id.data, list.data(), n * sizeof(Copy));
  bgfx::setVertexBuffer(0, vb); bgfx::setIndexBuffer(ib); bgfx::setInstanceDataBuffer(&id); bgfx::setState(BGFX_STATE_WRITE_Z | BGFX_STATE_DEPTH_TEST_LESS); bgfx::submit(V_SHADOW, shadow);
  glm::vec4 s4(sun, 3.4f), e4(cam.eye, 46), f4(bgfx::getCaps()->originBottomLeft ? 1.f : 0.f, 0, 0, 0); bgfx::setUniform(uSun, &s4); bgfx::setUniform(uEye, &e4); bgfx::setUniform(uFlip, &f4); bgfx::setUniform(uSunMtx, &sm); bgfx::setTexture(0, sShadow, bgfx::getTexture(sunView));
  bgfx::setVertexBuffer(0, vb); bgfx::setIndexBuffer(ib); bgfx::setInstanceDataBuffer(&id); bgfx::setState(BGFX_STATE_WRITE_RGB | BGFX_STATE_WRITE_A | BGFX_STATE_WRITE_Z | BGFX_STATE_DEPTH_TEST_LESS | BGFX_STATE_MSAA); bgfx::submit(V_WORLD, solid);
  glm::mat4 one(1), o = gl ? glm::orthoRH_NO(0.f, float(w), float(h), 0.f, -1.f, 1.f) : glm::orthoRH_ZO(0.f, float(w), float(h), 0.f, -1.f, 1.f); bgfx::setViewRect(V_FLAT, 0, 0, uint16_t(w), uint16_t(h)); bgfx::setViewTransform(V_FLAT, &one, &o); bgfx::setViewMode(V_FLAT, bgfx::ViewMode::Sequential); bgfx::touch(V_FLAT);
}
constexpr uint64_t BLEND = BGFX_STATE_WRITE_RGB | BGFX_STATE_BLEND_FUNC(BGFX_STATE_BLEND_SRC_ALPHA, BGFX_STATE_BLEND_INV_SRC_ALPHA) | BGFX_STATE_MSAA;
void Render::flat(const std::vector<FlatVertex>& v, bgfx::TextureHandle t, bool mask) { if (v.empty()) return; bgfx::TransientVertexBuffer tv; if (bgfx::getAvailTransientVertexBuffer(uint32_t(v.size()), flatLayout) < v.size()) return; bgfx::allocTransientVertexBuffer(&tv, uint32_t(v.size()), flatLayout); std::memcpy(tv.data, v.data(), v.size() * sizeof(FlatVertex)); glm::vec4 m(mask ? 1.f : 0.f); bgfx::setUniform(uMode, &m); bgfx::setTexture(0, sTex, t); bgfx::setVertexBuffer(0, &tv); bgfx::setState(BLEND); bgfx::submit(V_FLAT, flatP); }
void Render::text(const std::string& s, float x, float y, float size, uint32_t c, float anchor) {
  float width; auto g = type.layout(s, size, width); if (type.dirty) { bgfx::updateTexture2D(letters, 0, 0, 0, 0, Text::SIZE, Text::SIZE, bgfx::copy(type.pixels.data(), uint32_t(type.pixels.size()))); type.dirty = false; }
  std::vector<FlatVertex> v; x -= width * anchor; for (auto& q : g) { float a = x + q.x, b = y + q.y, r = a + q.w, d = b + q.h; FlatVertex f[4] = {{a, b, q.u0, q.v0, c}, {r, b, q.u1, q.v0, c}, {r, d, q.u1, q.v1, c}, {a, d, q.u0, q.v1, c}}; for (int i : {0, 1, 2, 0, 2, 3}) v.push_back(f[i]); } flat(v, letters, true); }

void Render::tools() {
  ImGui::Render(); ImDrawData* d = ImGui::GetDrawData(); if (d->Textures) for (ImTextureData* t : *d->Textures) {
    if (t->Status == ImTextureStatus_WantCreate) { auto h = bgfx::createTexture2D(uint16_t(t->Width), uint16_t(t->Height), false, 1, bgfx::TextureFormat::RGBA8, 0); bgfx::updateTexture2D(h, 0, 0, 0, 0, uint16_t(t->Width), uint16_t(t->Height), bgfx::copy(t->GetPixels(), uint32_t(t->GetSizeInBytes()))); t->SetTexID(ImTextureID(h.idx + 1)); t->SetStatus(ImTextureStatus_OK); }
    else if (t->Status == ImTextureStatus_WantUpdates) { bgfx::updateTexture2D({uint16_t(t->TexID - 1)}, 0, 0, 0, 0, uint16_t(t->Width), uint16_t(t->Height), bgfx::copy(t->GetPixels(), uint32_t(t->GetSizeInBytes()))); t->SetStatus(ImTextureStatus_OK); }
    else if (t->Status == ImTextureStatus_WantDestroy && t->UnusedFrames > 2) { bgfx::destroy(bgfx::TextureHandle{uint16_t(t->TexID - 1)}); t->SetTexID(ImTextureID_Invalid); t->SetStatus(ImTextureStatus_Destroyed); } }
  glm::vec2 k(d->FramebufferScale.x, d->FramebufferScale.y); for (ImDrawList* l : d->CmdLists) for (auto& c : l->CmdBuffer) { std::vector<FlatVertex> v; v.reserve(c.ElemCount); for (unsigned i = 0; i < c.ElemCount; i++) { auto& q = l->VtxBuffer[int(c.VtxOffset + l->IdxBuffer[int(c.IdxOffset + i)])]; v.push_back({q.pos.x * k.x, q.pos.y * k.y, q.uv.x, q.uv.y, q.col}); }
    int x = std::max(0, int(c.ClipRect.x * k.x)), y = std::max(0, int(c.ClipRect.y * k.y)); bgfx::setScissor(uint16_t(x), uint16_t(y), uint16_t(std::max(0.f, c.ClipRect.z * k.x - x)), uint16_t(std::max(0.f, c.ClipRect.w * k.y - y))); flat(v, {uint16_t(c.GetTexID() - 1)}, false); } }
void Render::show(const char* path) { if (path) bgfx::requestScreenShot(BGFX_INVALID_HANDLE, path); bgfx::frame(); }
void Render::stop() { for (ImTextureData* t : ImGui::GetPlatformIO().Textures) if (t->TexID != ImTextureID_Invalid) { bgfx::destroy(bgfx::TextureHandle{uint16_t(t->TexID - 1)}); t->SetTexID(ImTextureID_Invalid); t->SetStatus(ImTextureStatus_Destroyed); } bgfx::destroy(vb); bgfx::destroy(ib); bgfx::destroy(solid); bgfx::destroy(shadow); bgfx::destroy(flatP); bgfx::destroy(sunView); bgfx::destroy(letters); for (auto u : {uSun, uEye, uFlip, uSunMtx, uMode, sShadow, sTex}) bgfx::destroy(u); bgfx::shutdown(); }
