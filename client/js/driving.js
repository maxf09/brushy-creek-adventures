// The motor rides steer relative to their nose. Small rides still move
// toward the stick, like walking. The cab follows its own route.
export function isDriver(type) {
  return type === 'car' || type === 'bus' || type === 'firetruck' || type === 'cart';
}

function axis(value) {
  return Math.sign(value) * Math.max(0, Math.abs(value) - .12) / .88;
}

export function drive(me, input, top, turn, dt) {
  const throttle = axis(input.y), steer = axis(input.x);
  const velocity = me.reversing ? -me.speed : me.speed;
  const braking = throttle * velocity < 0;
  // First brake to a full stop, then back up at walking speed. Letting
  // go also stops the ride, without a long drift or a tiny residual speed.
  const target = braking ? 0 : throttle * (throttle < 0 ? 5 : top);
  const step = dt * top * (braking ? 4 : !throttle ? 2.4 : 1.6);
  const delta = target - velocity;
  const next = Math.abs(delta) <= step + 1e-10 ? target : velocity + Math.sign(delta) * step;
  me.speed = Math.abs(next);
  me.reversing = next < 0;
  // Allow a slow turn on the spot so a child can steer away from a fence.
  const rate = turn * (.45 + .55 * Math.min(1, me.speed / 4));
  me.h += steer * rate * dt * (me.reversing ? 1 : -1);
}

// Compact labels for the round button, in the scrapbook's action order.
const buttons = {
  bike: ['Bell', 'Wheelie'], scooter: ['Hop', 'Tailwhip'], board: ['Ollie', 'Kickflip'],
  trolley: ['Hop on', 'Spin'], kayak: ['Splash', 'Spin'], cart: ['Honk', 'Lights'],
  car: ['Honk', 'Lights', 'Frunk', 'Camp'], horn: ['Helmet', 'Spray', 'Ladder'],
  bus: ['Driver', 'Song'],
};
export function rideLabel(kind, index) { return buttons[kind][index]; }
