// Holding the rim straight ahead gives a run after about a second.
// Require forward progress so waiting against a wall cannot charge a sprint.
export const FOOT = 6.2, RUN_DELAY = .85;
export function runTime(me, input, indoor, swimming, dt) {
  // Once running, allow a little more drift so a wobble does not cancel it.
  const drift = me.runTime === RUN_DELAY ? .45 : .35;
  if (indoor || swimming || me.veh || me.ride || me.slide || me.sit || me.busy > 0 ||
      me.fish || me.emote?.toy || me.speed < 4 || input.y < .88 || Math.abs(input.x) > drift) return 0;
  return Math.min(RUN_DELAY, (me.runTime || 0) + dt);
}
