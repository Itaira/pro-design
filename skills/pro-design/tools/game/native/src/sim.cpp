#include <Jolt/Jolt.h>
#include <Jolt/Core/Factory.h>
#include <Jolt/Core/JobSystemThreadPool.h>
#include <Jolt/Core/TempAllocator.h>
#include <Jolt/Physics/Body/BodyCreationSettings.h>
#include <Jolt/Physics/Collision/CastResult.h>
#include <Jolt/Physics/Collision/RayCast.h>
#include <Jolt/Physics/Collision/Shape/BoxShape.h>
#include <Jolt/Physics/Collision/Shape/SphereShape.h>
#include <Jolt/Physics/PhysicsSystem.h>
#include <Jolt/RegisterTypes.h>
#include <algorithm>
#include <cstring>
#include <random>
#include <thread>
#include <flecs.h>
#include "sim.h"
using namespace JPH;

namespace {
constexpr ObjectLayer STILL = 0, MOVES = 1;
struct Layers final : BroadPhaseLayerInterface {
  uint GetNumBroadPhaseLayers() const override { return 2; }
  BroadPhaseLayer GetBroadPhaseLayer(ObjectLayer l) const override { return BroadPhaseLayer(BroadPhaseLayer::Type(l)); }
#if defined(JPH_EXTERNAL_PROFILE) || defined(JPH_PROFILE_ENABLED)
  const char* GetBroadPhaseLayerName(BroadPhaseLayer) const override { return "layer"; }
#endif
};
struct Broad final : ObjectVsBroadPhaseLayerFilter { bool ShouldCollide(ObjectLayer a, BroadPhaseLayer b) const override { return a == MOVES || b == BroadPhaseLayer(MOVES); } };
struct Pairs final : ObjectLayerPairFilter { bool ShouldCollide(ObjectLayer a, ObjectLayer b) const override { return a == MOVES || b == MOVES; } };
// Jolt wants one setup for the whole program.
struct Engine { Engine() { RegisterDefaultAllocator(); Factory::sInstance = new Factory(); RegisterTypes(); } ~Engine() { UnregisterTypes(); delete Factory::sInstance; } };
Engine& engine() { static Engine e; return e; }
Vec3 to(glm::vec3 v) { return {v.x, v.y, v.z}; }
glm::vec3 from(Vec3Arg v) { return {v.GetX(), v.GetY(), v.GetZ()}; }
glm::quat from(QuatArg q) { return {q.GetW(), q.GetX(), q.GetY(), q.GetZ()}; }
struct Solid { BodyID id; };
struct Block { bool down = false; };
struct Player { float ground = 0, wish = 0; Vec3 speed = Vec3::sZero(); };
constexpr float RADIUS = 0.9f;
}

struct Sim::Inside {
  Engine& e = engine(); Tuning& t; Layers layers; Broad broad; Pairs pairs; PhysicsSystem world; TempAllocatorImpl temp{16 * 1024 * 1024};
  JobSystemThreadPool jobs{cMaxPhysicsJobs, cMaxPhysicsBarriers, int(std::clamp(std::thread::hardware_concurrency(), 2u, 5u)) - 1};
  flecs::world ecs; flecs::entity me; Input input; std::vector<Event> events; std::mt19937_64 dice; float time = 0; int total = 0, down = 0; bool done = false;
  explicit Inside(uint64_t seed, Tuning& tuning) : t(tuning), dice(seed) {}
  float roll(float a, float b) { return a + (b - a) * float(dice() >> 11) / float(1ull << 53); }   // the same on every compiler, unlike std's

  flecs::entity add(const Look& look, glm::vec3 at, float mass, glm::quat turn = {1, 0, 0, 0}) {
    ShapeRefC shape = look.form == Form::Ball ? ShapeRefC(new SphereShape(look.half.x)) : ShapeRefC(new BoxShape(to(look.half), 0.04f));
    BodyCreationSettings s(shape, RVec3(to(at)), Quat(turn.x, turn.y, turn.z, turn.w), mass > 0 ? EMotionType::Dynamic : EMotionType::Static, mass > 0 ? MOVES : STILL);
    if (mass > 0) { s.mOverrideMassProperties = EOverrideMassProperties::CalculateInertia; s.mMassPropertiesOverride.mMass = mass; }
    s.mFriction = 0.7f; s.mRestitution = 0.05f; if (look.form == Form::Ball) s.mMotionQuality = EMotionQuality::LinearCast;
    BodyID id = world.GetBodyInterface().CreateAndAddBody(s, mass > 0 ? EActivation::Activate : EActivation::DontActivate);
    return ecs.entity().set(Pose{at, at, turn, turn}).set(look).set(Solid{id});
  }
  void build() {
    world.Init(4096, 0, 8192, 4096, layers, broad, pairs);
    add({Form::Box, {160, 1, 160}, {0.43f, 0.33f, 0.26f, 0}}, {0, -1, 0}, 0);
    // Broken walls in a ring around the player: something to read, aim at and knock over.
    for (int w = 0; w < 7; w++) {
      float a = w * 6.28318f / 7 + roll(-0.2f, 0.2f), r = roll(8.5f, 15.5f); int wide = 3 + int(roll(0, 3)), high = 3 + int(roll(0, 4)); glm::quat turn = glm::angleAxis(-a + 1.5708f + roll(-0.35f, 0.35f), glm::vec3(0, 1, 0)); glm::vec3 mid(std::cos(a) * r, 0, std::sin(a) * r);
      for (int y = 0; y < high; y++) for (int x = 0; x < wide - (y > high - 2 ? 1 + int(roll(0, 2)) : 0); x++) {
        float tone = roll(-0.05f, 0.05f), off = (y % 2) * 0.72f; Look l{Form::Box, {0.70f, 0.42f, 0.44f}, {0.56f + tone, 0.47f + tone, 0.38f + tone * 0.8f, 0}};
        add(l, mid + turn * glm::vec3((x - wide * 0.5f) * 1.44f + off, 0.42f + y * 0.845f, 0), t.blockWeight, turn).set(Block{}); total++; } }
    me = add({Form::Ball, {RADIUS, RADIUS, RADIUS}, {0.16f, 0.17f, 0.19f, 1}}, {0, RADIUS + 0.02f, 0}, t.ballWeight).set(Player{});
    world.OptimizeBroadPhase();

    // Systems run in this order, every step.
    ecs.system<Player, Solid>("steer").each([this](Player& p, Solid& s) {
      auto& b = world.GetBodyInterface(); Vec3 v = b.GetLinearVelocity(s.id); RVec3 at = b.GetPosition(s.id); Vec3 want(input.move.x, 0, input.move.y); if (want.LengthSq() > 1) want = want.Normalized();
      RayCastResult hit; RRayCast ray(at, Vec3(0, -RADIUS - 0.18f, 0)); IgnoreSingleBodyFilter notMe(s.id); bool ground = world.GetNarrowPhaseQuery().CastRay(ray, hit, {}, {}, notMe);
      p.ground = ground ? t.coyote : p.ground - STEP; p.wish = input.jump ? t.buffer : p.wish - STEP;             // forgive a late jump and an early one
      Vec3 flat(v.GetX(), 0, v.GetZ()); Vec3 pull = want * t.push - flat * (want.IsNearZero() ? t.brake : t.push / t.topSpeed); b.AddForce(s.id, pull * t.ballWeight * (ground ? 1.0f : 0.45f), EActivation::Activate);
      if (p.wish > 0 && p.ground > 0) { v.SetY(t.jump); b.SetLinearVelocity(s.id, v); p.wish = p.ground = 0; events.push_back(Jumped{from(Vec3(at))}); }
    });
    ecs.system("physics").run([this](flecs::iter&) { world.SetGravity(Vec3(0, -t.gravity, 0)); world.Update(STEP, 1, &temp, &jobs); });
    ecs.system<Pose, const Solid>("poses").each([this](Pose& p, const Solid& s) { p.wasAt = p.at; p.wasTurn = p.turn; RVec3 at; Quat q; world.GetBodyInterface().GetPositionAndRotation(s.id, at, q); p.at = from(Vec3(at)); p.turn = from(q); });
    ecs.system<Player, const Solid>("impacts").each([this](Player& p, const Solid& s) { Vec3 v = world.GetBodyInterface().GetLinearVelocity(s.id); float jolt = (v - p.speed).Length() - t.gravity * STEP; if (jolt > 1.4f && !(v.GetY() > t.jump * 0.9f)) events.push_back(Hit{from(Vec3(world.GetBodyInterface().GetPosition(s.id))), jolt}); p.speed = v; });
    ecs.system<Block, const Pose>("toppled").each([this](Block& b, const Pose& p) { if (!b.down && time > 0.5f && (p.turn * glm::vec3(0, 1, 0)).y < 0.8f) { b.down = true; events.push_back(Toppled{++down, total}); } });
  }
};

Sim::Sim(uint64_t seed, Tuning& t) : in(std::make_unique<Inside>(seed, t)) { in->build(); }
Sim::~Sim() = default;
void Sim::step(const Input& i) { in->input = i; in->time += STEP; in->ecs.progress(STEP); if (!in->done && in->down * 10 >= in->total * 9) { in->done = true; in->events.push_back(Cleared{in->time}); } }
void Sim::each(const std::function<void(const Pose&, const Look&)>& f) const { in->ecs.each([&](const Pose& p, const Look& l) { f(p, l); }); }
std::vector<Event> Sim::take() { return std::exchange(in->events, {}); }
glm::vec3 Sim::ball() const { return in->me.get<Pose>().at; }
glm::vec3 Sim::nearest() const { glm::vec3 best{0}; float d = 1e9f; in->ecs.each([&](const Block& b, const Pose& p) { float k = glm::distance(p.at, ball()); if (!b.down && k < d) { d = k; best = p.at; } }); return best; }
int Sim::standing() const { return in->total - in->down; }
float Sim::seconds() const { return in->time; }
uint64_t Sim::hash() const { uint64_t h = 1469598103934665603ull; in->ecs.each([&](const Pose& p, const Solid&) { uint32_t w[7]; std::memcpy(w, &p.at, 12); std::memcpy(w + 3, &p.turn, 16); for (uint32_t x : w) h = (h ^ x) * 1099511628211ull; }); return h; }
