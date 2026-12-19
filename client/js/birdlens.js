// Tap a detail on a field print the player has already found. Nothing is scored or saved.
// Ring centres are in illustrate()'s 400 by 228 coordinates. Keep the circles well apart,
// even after a phone shrinks the print and the touch targets stop shrinking.
const bill = ['Bill', 96, 88], wing = ['Wing', 232, 119], feet = ['Feet', 186, 174];
const tail = ['Tail', 295, 150], crest = ['Crest', 174, 41], head = ['Head', 151, 67];
const fork = ['Tail', 291, 130, 101], face = ['Face', 169, 76, 112], legs = ['Legs', 185, 172];
const pointedBill = ['Bill', 81, 88], shell = ['Shell', 204, 124];
const neck = ['Neck', 145, 91], longBill = ['Bill', 80, 57];

// The answer is a part, not its position in the list. Labels also make the
// same question playable without having to see the picture.
function clue(parts, answer, ask, hint, explain) {
  return { parts, answer, ask, hint, explain };
}

export const CLOSE_UPS = {
  'Mockingbird': clue([bill, wing, feet], wing,
    'Where do white patches flash when I fly?', 'Find the feathers folded against my side.',
    'I sometimes spread my wings in quick flashes, even on the ground.'),
  'Northern Cardinal': clue([bill, wing, tail], bill,
    'What can crack a sunflower seed?', 'Look for a strong triangle near my eye.',
    'My thick bill splits the shell so I can eat the seed inside.'),
  'Blue Jay': clue([feet, tail, crest], crest,
    'Which feathers can I lift like a tiny crown?', 'Look above my eye.',
    'That tuft is called a crest. I can raise it or lay it flat.'),
  'Carolina Chickadee': clue([tail, head, feet], head,
    'Where do I wear a little black cap?', 'Look just above my white cheek.',
    'Bird watchers call the dark feathers on top of my head a cap.'),
  'Red-tailed Hawk': clue([head, wing, tail], tail,
    'What part gives this hawk its name?', 'Look behind the wing.',
    'Adult red-tailed hawks often have a rusty red tail. Young ones have stripes instead.'),
  'Roadrunner': clue([feet, bill, tail], feet,
    'What pushes me along when I race on the ground?', 'Find where I touch the branch.',
    'Each foot has two toes pointing forward and two pointing back. My tracks look like Xs!'),
  'Scissor-tailed Flycatcher': clue([head, fork, feet], fork,
    'What opens like scissors when I chase bugs?', 'Look for two long tips behind me.',
    'I twist and spread my forked tail as I turn in the air.'),
  'Painted Bunting': clue([wing, feet, head], head,
    'Where does this male wear a blue hood?', 'Look around my eye.',
    'An adult male has a blue head and a red belly. Females are mostly green.'),
  'Barn Owl': clue([face, feet, tail], face,
    'What gathers sound and guides it to my ears?', 'Look for a heart around my eyes.',
    'The feathers around my face help me hear tiny sounds in the dark.'),
  'Mallard': clue([wing, bill, tail], bill,
    'What scoops tiny bits of food out of water?', 'Look for a flat scoop under my eye.',
    'Tiny combs inside my bill let water out and keep bits of food in.'),
  'Great Egret': clue([longBill, wing, legs], legs,
    'What helps me wade in shallow water?', 'Look for two long, thin stilts.',
    'My long legs let me step through water while my body stays dry.'),
  'Great Blue Heron': clue([neck, wing, feet], neck,
    'What can curl up like the letter S?', 'Look between my head and my body.',
    'I can fold my long neck when I fly and stretch it out to catch a fish.'),
  'Belted Kingfisher': clue([crest, pointedBill, feet], pointedBill,
    'What grabs a fish when I dive headfirst?', 'Look for a long point near my eye.',
    'I carry a fish back to my perch in my bill.'),
  'Osprey': clue([head, tail, feet], feet,
    'What goes into the water first when I dive for fish?', 'Find my sharp, curved claws.',
    'The claws on my feet are called talons. They grip slippery fish.'),
  'Turtle on a Log': clue([['Head', 115, 136], shell], shell,
    'What protects my back like a shield?', 'Look for the big, round dome.',
    'My shell is part of my skeleton. I grow with it!'),
};
