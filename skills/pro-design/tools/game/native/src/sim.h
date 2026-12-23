// The rules. No window, no drawing, no clock: input and a fixed step go in, events and poses come out.
// The same seed and input always give the same result, so bots can play it and a bug can be repeated.
#pragma once
#include <cstdint>
#include <functional>
#include <memory>
#include <string>
#include <variant>
#include <vector>
#include <glm/glm.hpp>
#include <glm/gtc/quaternion.hpp>

constexpr float STEP = 1.0f / 60.0f;

// Every number that shapes the feel. The tuning panel edits this while you play.
struct Tuning { float push = 30, topSpeed = 13, brake = 1.6f, jump = 6.2f, gravity = 19, coyote = 0.10f, buffer = 0.13f, ballWeight = 1500, blockWeight = 60; };

struct Input { glm::vec2 move{0}; bool jump = false; };             // jump: pressed since the last step

// What happened. Camera, sound and effects each decide what to do about it.
struct Hit { glm::vec3 at; float force; };
struct Jumped { glm::vec3 at; };
struct Toppled { int count, total; };
struct Cleared { float seconds; };
using Event = std::variant<Hit, Jumped, Toppled, Cleared>;

enum class Form { Box, Ball };
struct Pose { glm::vec3 at{0}, wasAt{0}; glm::quat turn{1, 0, 0, 0}, wasTurn{1, 0, 0, 0}; };
struct Look { Form form = Form::Box; glm::vec3 half{1}; glm::vec4 color{1}; };  // color.a: 0 stone, 1 metal

class Sim {
public:
  explicit Sim(uint64_t seed, Tuning& tuning);
  ~Sim();
  void step(const Input& in);
  void each(const std::function<void(const Pose&, const Look&)>& draw) const;
  std::vector<Event> take();                                         // the events since the last call
  glm::vec3 ball() const; glm::vec3 nearest() const;                 // nearest: a block still standing, for bots
  int standing() const; float seconds() const; uint64_t hash() const;
private:
  struct Inside; std::unique_ptr<Inside> in;
};
