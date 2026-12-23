// Wires the parts: window, hands, clock, rules, camera, sound, picture.
//   game                                   play.  F1 opens the tuning panel, R starts over, Esc quits.
//   game --test 3600 --seed 7              no window: a bot plays 3600 steps twice and the results must match
//   game --shot out.png --at 300 --seed 7  let the bot play 300 steps, save a picture, quit.  --hebrew, --panel
#include <SDL3/SDL.h>
#include <algorithm>
#include <chrono>
#include <cmath>
#include <random>
#include <fmt/format.h>
#include <imgui.h>
#include <imgui_impl_sdl3.h>
#include <spdlog/spdlog.h>
#include "render.h"
#include "sim.h"

namespace {
Input bot(const Sim& s) { glm::vec3 d = s.nearest() - s.ball(); Input i; if (glm::length(d) > 0.01f) i.move = glm::normalize(glm::vec2(d.x, d.z)); i.jump = int(s.seconds() * 60) % 240 == 200; return i; }

int test(uint64_t seed, int steps) {
  uint64_t got[2]; int left = 0, hits = 0; auto t0 = std::chrono::steady_clock::now();
  for (auto& g : got) { Tuning t; Sim s(seed, t); hits = 0; for (int i = 0; i < steps; i++) { s.step(bot(s)); for (auto& e : s.take()) hits += std::holds_alternative<Hit>(e); } g = s.hash(); left = s.standing(); }
  double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count() / (2.0 * steps); bool ok = got[0] == got[1];
  spdlog::info("{} steps twice, {:.3f} ms a step, {} hits, {} blocks standing, results {}", steps, ms, hits, left, ok ? "match" : "DIFFER"); return ok ? 0 : 1; }

// A thud made on the spot: a falling tone for the weight, a burst of noise for the stone. Never the same twice.
struct Sound { SDL_AudioStream* out = nullptr; std::minstd_rand dice; std::vector<float> mix;
  void start() { SDL_AudioSpec s{SDL_AUDIO_F32, 1, 48000}; out = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &s, nullptr, nullptr); if (out) SDL_ResumeAudioStreamDevice(out); else spdlog::warn("no sound: {}", SDL_GetError()); }
  void thud(float force) { if (!out) return; float v = std::min(1.f, force / 9), f = 74 * std::uniform_real_distribution<float>(0.88f, 1.12f)(dice), y = 0, ph = 0; size_t n = size_t(48000 * (0.16f + v * 0.3f)); if (mix.size() < n) mix.resize(n); for (size_t i = 0; i < n; i++) { float t = i / 48000.f, r = std::uniform_real_distribution<float>(-1, 1)(dice); y += (r - y) * (0.06f + 0.4f * std::exp(-t * 60)); ph += f * (0.6f + 0.9f * std::exp(-t * 28)) / 48000; mix[i] += v * (0.55f * std::sin(ph * 6.28318f) * std::exp(-t * 11) + 0.5f * y * std::exp(-t * 22)); } }
  void feed() { if (!out) return; int want = 48000 / 25 - SDL_GetAudioStreamQueued(out) / 4; if (want <= 0) return; mix.resize(std::max(mix.size(), size_t(want))); for (int i = 0; i < want; i++) mix[i] = std::tanh(mix[i]); SDL_PutAudioStreamData(out, mix.data(), want * 4); mix.erase(mix.begin(), mix.begin() + want); } };

void panel(Tuning& t, float& speed, float frameMs) {
  ImGui::SetNextWindowPos({16, 90}, ImGuiCond_FirstUseEver); ImGui::SetNextWindowSize({330, 0}, ImGuiCond_FirstUseEver); ImGui::Begin("Tuning"); ImGui::Text("%.1f ms a frame", frameMs);
  ImGui::SliderFloat("push", &t.push, 5, 80); ImGui::SliderFloat("top speed", &t.topSpeed, 3, 25); ImGui::SliderFloat("brake", &t.brake, 0, 8); ImGui::SliderFloat("jump", &t.jump, 2, 14); ImGui::SliderFloat("gravity", &t.gravity, 5, 45); ImGui::SliderFloat("late jump, s", &t.coyote, 0, 0.3f); ImGui::SliderFloat("early jump, s", &t.buffer, 0, 0.3f); ImGui::SliderFloat("time", &speed, 0.05f, 2);
  if (ImGui::Button("Copy numbers")) ImGui::SetClipboardText(fmt::format("push = {}, topSpeed = {}, brake = {}f, jump = {}f, gravity = {}, coyote = {}f, buffer = {}f", t.push, t.topSpeed, t.brake, t.jump, t.gravity, t.coyote, t.buffer).c_str()); ImGui::End(); }
}

int main(int argc, char** argv) {
  uint64_t seed = 7; int at = 300, steps = 0; const char* shot = nullptr; bool hebrew = false, tune = false;
  for (int i = 1; i < argc; i++) { std::string a = argv[i]; auto next = [&] { return i + 1 < argc ? argv[++i] : "0"; }; if (a == "--seed") seed = std::strtoull(next(), nullptr, 10); else if (a == "--test") steps = std::atoi(next()); else if (a == "--shot") shot = next(); else if (a == "--at") at = std::atoi(next()); else if (a == "--hebrew") hebrew = true; else if (a == "--panel") tune = true; }
  if (steps > 0) return test(seed, steps);
  if (!SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO | SDL_INIT_GAMEPAD)) { spdlog::critical("SDL: {}", SDL_GetError()); return 1; }
  SDL_Window* win = SDL_CreateWindow("The yard", 1280, 800, SDL_WINDOW_RESIZABLE | SDL_WINDOW_HIGH_PIXEL_DENSITY); ImGui::CreateContext(); ImGui::GetIO().IniFilename = nullptr; ImGui_ImplSDL3_InitForOther(win); Render view; if (!win || !view.start(win)) { spdlog::critical("no window or graphics: {}", SDL_GetError()); return 1; }
  Sound sound; if (!shot) sound.start(); Tuning tuning; auto sim = std::make_unique<Sim>(seed, tuning); Camera cam; glm::vec3 follow{0}; SDL_Gamepad* pad = nullptr; float acc = 0, shake = 0, hold = 0, speed = 1, clock = 0, frameMs = 16, won = 0; bool jump = false, run = true, away = false, moved = false; int frames = 0; uint64_t last = SDL_GetTicksNS();
  while (run) {
    for (SDL_Event e; SDL_PollEvent(&e);) { ImGui_ImplSDL3_ProcessEvent(&e); switch (e.type) {
      case SDL_EVENT_QUIT: run = false; break;
      case SDL_EVENT_KEY_DOWN: if (e.key.repeat) break; if (e.key.scancode == SDL_SCANCODE_SPACE) jump = true; else if (e.key.scancode == SDL_SCANCODE_F1) tune = !tune; else if (e.key.scancode == SDL_SCANCODE_ESCAPE) run = false; else if (e.key.scancode == SDL_SCANCODE_R) { sim = std::make_unique<Sim>(++seed, tuning); won = 0; } break;
      case SDL_EVENT_GAMEPAD_ADDED: if (!pad) pad = SDL_OpenGamepad(e.gdevice.which); break;
      case SDL_EVENT_GAMEPAD_REMOVED: if (pad && SDL_GetGamepadID(pad) == e.gdevice.which) { SDL_CloseGamepad(pad); pad = nullptr; } break;
      case SDL_EVENT_GAMEPAD_BUTTON_DOWN: if (e.gbutton.button == SDL_GAMEPAD_BUTTON_SOUTH) jump = true; break;
      case SDL_EVENT_WINDOW_FOCUS_LOST: away = !shot; break; case SDL_EVENT_WINDOW_FOCUS_GAINED: away = false; break;
      case SDL_EVENT_WINDOW_PIXEL_SIZE_CHANGED: view.resize(e.window.data1, e.window.data2); break; } }
    uint64_t now = SDL_GetTicksNS(); float dt = std::min(0.1f, float(now - last) * 1e-9f); last = now; frameMs += (dt * 1000 - frameMs) * 0.05f; clock += dt;   // a long pause never turns into a burst of steps
    Input in; const bool* k = SDL_GetKeyboardState(nullptr); in.move = {float(k[SDL_SCANCODE_D] || k[SDL_SCANCODE_RIGHT]) - float(k[SDL_SCANCODE_A] || k[SDL_SCANCODE_LEFT]), float(k[SDL_SCANCODE_S] || k[SDL_SCANCODE_DOWN]) - float(k[SDL_SCANCODE_W] || k[SDL_SCANCODE_UP])};
    if (pad) { glm::vec2 s(SDL_GetGamepadAxis(pad, SDL_GAMEPAD_AXIS_LEFTX) / 32767.f, SDL_GetGamepadAxis(pad, SDL_GAMEPAD_AXIS_LEFTY) / 32767.f); float l = glm::length(s); if (l > 0.18f) in.move += s / l * std::min(1.f, (l - 0.18f) / 0.78f); }
    if (glm::length(in.move) > 0) moved = true;
    auto step = [&](Input i) { sim->step(i); for (auto& e : sim->take()) { if (auto* hit = std::get_if<Hit>(&e)) { shake = std::min(1.f, shake + hit->force * 0.045f); hold = std::max(hold, std::min(0.06f, hit->force * 0.005f)); sound.thud(hit->force); } else if (std::holds_alternative<Cleared>(e)) won = std::get<Cleared>(e).seconds; } };
    if (shot) { if (!frames) for (int i = 0; i < at; i++) step(bot(*sim)); acc = 0; hold = 0; shake = 0; }
    else if (!away) { if (hold > 0) hold -= dt; else for (acc += dt * speed; acc >= STEP; acc -= STEP) { in.jump = std::exchange(jump, false); step(in); } }
    shake = std::max(0.f, shake - dt * 1.9f); float q = shake * shake; follow += (sim->ball() - follow) * (shot ? 1.f : 1 - std::exp(-dt * 5)); glm::vec3 j(std::sin(clock * 71) * q * 0.4f, std::sin(clock * 83 + 2) * q * 0.35f, 0); cam.at = follow * glm::vec3(0.75f, 0.4f, 0.75f) + glm::vec3(0, 0.6f, -1.5f) + j; cam.eye = follow * glm::vec3(0.75f, 0.2f, 0.75f) + glm::vec3(0, 8.4f, 15.5f) + j * 1.4f;
    view.world(*sim, shot ? 1.f : acc / STEP, cam); float u = std::min(view.h / 800.f, view.w / 700.f), m = 44 * u; const uint32_t ink = 0xff1c2430; int n = sim->standing();
    if (hebrew) { view.text(fmt::format("נשארו {} אבנים", n), view.w - m, 74 * u, 42 * u, ink, 1); view.text("מגלגלים עם החצים, קופצים עם Space.", view.w - m, view.h - 40 * u, 22 * u, ink, 1); }
    else { view.text(won > 0 ? fmt::format("Cleared in {:.0f} seconds", won) : fmt::format("{} stones left", n), m, 74 * u, 42 * u, ink); if (!moved || won > 0) view.text(won > 0 ? "R for another yard." : "Roll with the arrows or a stick. Space to jump.", m, view.h - 40 * u, 22 * u, ink); }
    ImGui_ImplSDL3_NewFrame(); ImGui::NewFrame(); if (tune) panel(tuning, speed, frameMs); view.tools(); sound.feed(); frames++; view.show(shot && frames == 8 ? shot : nullptr); if (shot && frames > 14) run = false;
  }
  sim.reset(); view.stop(); ImGui_ImplSDL3_Shutdown(); ImGui::DestroyContext(); SDL_DestroyWindow(win); SDL_Quit(); return 0;
}
