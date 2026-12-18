// Holding the rim straight ahead gives a run after about a second. Turning slows the run; it picks up again once you are straight.
// Require forward progress so waiting against a wall cannot charge a sprint.
export const FOOT = 6.2, RUN_DELAY = .85;
export function runTime(me, input, indoor, swimming, dt) {
  if (indoor || swimming || me.veh || me.ride || me.slide || me.sit || me.busy > 0 ||
      me.fish || me.emote?.toy || me.speed < 4) return 0;
  // Once running, a turn keeps the run going: only easing off, letting go or pulling back ends it.
  if (me.runTime === RUN_DELAY) return Math.hypot(input.x, input.y) >= .7 && input.y > -.3 ? RUN_DELAY : 0;
  if (input.y < .88 || Math.abs(input.x) > .35) return 0;
  return Math.min(RUN_DELAY, (me.runTime || 0) + dt);
}
// How much faster than walking a runner goes: full speed straight ahead, eased through a turn.
export const TURN_BOOST = 1.45;
export function runBoost(input) { return input.y >= .88 && Math.abs(input.x) <= .45 ? 2 : TURN_BOOST; }
