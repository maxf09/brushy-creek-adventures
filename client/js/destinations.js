// The map and the Cybercab share these stops. Keep the short names unique and
// at most 16 characters so older passengers can still read them on the ride.
const stops = new Map([
  ['Brushy Creek Lake Park', 'Lake Park'],
  ['Champion Park', 'Champion Park'],
  ['Brushy Creek Community Center', 'Community Center'],
  ['Great Oaks Elementary School', 'Great Oaks'],
  ['H-E-B', 'H-E-B'],
  ['Cedar Valley Middle School', 'Cedar Valley'],
  ['Sam Bass Fire Department Station 2', 'Fire Station 2'],
  ['Granite for the State Capitol', 'Capitol Granite'],
  ['Cat Hollow Park', 'Cat Hollow Park'],
  ['Brushy Creek Sports Park', 'Sports Park'],
  ['Olson Meadows Park', 'Olson Meadows'],
  ['Creekside Park', 'Creekside Park'],
  ['Brushy Creek Community Park', 'Community Park'],
]);
export const PLACES = [...stops.keys()];

// The cab also offers a ride back to spawn or to the driver's own pin.
const codes = new Map([...stops, ['the lake', 'the lake'], ['your pin', 'a map pin']]);
const names = new Map();
for (const [name, code] of codes) {
  const label = name === 'your pin' ? 'a map pin' : name;
  names.set(code, label);
  // Old drivers send clipped names. Don't guess when two stops look alike.
  const old = name.length > 16 ? name.slice(0, 15) + '…' : name;
  if (old !== code) names.set(old, names.has(old) ? '' : label);
}
export const destinationCode = name => codes.get(name) || 0;
export const destinationName = code => names.get(code) || '';
