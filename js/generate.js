'use strict';

const TASTES = [
  { id: 'calm', label: 'Calm', hint: 'quiet, slow, still' },
  { id: 'wise', label: 'Wise', hint: 'clear, honest thought' },
  { id: 'romantic', label: 'Romantic', hint: 'soft, close, warm' },
  { id: 'mystery', label: 'Mystery', hint: 'a question in the dark' },
  { id: 'adventure', label: 'Adventure', hint: 'motion, risk, weather' },
  { id: 'dark', label: 'Dark', hint: 'shadow, edge, night' },
  { id: 'wonder', label: 'Wonder', hint: 'strange, bright, new' },
  { id: 'honest', label: 'Honest', hint: 'plain, true, lived' }
];

const BANK = {
  calm: {
    names: ['Iona', 'Eli', 'Mira', 'Noah'],
    places: ['a kitchen at first light', 'a bench above the river', 'a room with one window'],
    objects: ['a ceramic cup', 'an unopened letter', 'a folded coat']
  },
  wise: {
    names: ['Soren', 'Ada', 'Leah', 'Pavel'],
    places: ['a quiet office after hours', 'a stone path', 'a table with one lamp'],
    objects: ['a notebook', 'a worn key', 'a small clock']
  },
  romantic: {
    names: ['Clara', 'Jules', 'Elena', 'Theo'],
    places: ['a stairwell that smells of rain', 'a late tram', 'a balcony with two chairs'],
    objects: ['a scarf', 'a ticket stub', 'a second cup still warm']
  },
  mystery: {
    names: ['Rowan', 'Iris', 'Cass', 'Quinn'],
    places: ['a locked side door', 'an alley behind the bakery', 'a hallway of numbered rooms'],
    objects: ['a matchbook', 'a photograph with a corner torn', 'a key that fits nothing yet']
  },
  adventure: {
    names: ['Marlow', 'Kit', 'Sable', 'Reed'],
    places: ['a harbour before dawn', 'a ridge in hard wind', 'a train that does not stop long'],
    objects: ['a map with no names', 'a compass that ticks', 'a pack already too light']
  },
  dark: {
    names: ['Vesper', 'Ash', 'Lark', 'Moth'],
    places: ['a house with one light left on', 'a cellar stair', 'a street that forgets its name'],
    objects: ['a black ribbon', 'a cracked mirror', 'a door that was not there yesterday']
  },
  wonder: {
    names: ['Lumen', 'Piper', 'Wren', 'Sol'],
    places: ['a garden that should not be blooming', 'a roof under unusual stars', 'a shop that opens only once'],
    objects: ['a glass bird', 'a seed that hums', 'a coin from no country']
  },
  honest: {
    names: ['Sam', 'June', 'Chris', 'Dana'],
    places: ['a bus stop in ordinary weather', 'a shared kitchen', 'the walk home'],
    objects: ['a grocery list', 'a cracked phone', 'a pair of shoes by the door']
  }
};

function mulberry(n) {
  let t = (n + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function blendBank(tastes) {
  const ids = tastes && tastes.length ? tastes : ['calm'];
  const names = [];
  const places = [];
  const objects = [];
  ids.forEach((id) => {
    const b = BANK[id] || BANK.calm;
    names.push.apply(names, b.names);
    places.push.apply(places, b.places);
    objects.push.apply(objects, b.objects);
  });
  return { names: names, places: places, objects: objects, ids: ids };
}

function moodLine(ids) {
  return TASTES.filter((t) => ids.indexOf(t.id) !== -1)
    .map((t) => t.label.toLowerCase())
    .join(', ');
}

/**
 * Original six-paragraph story. No book text. Seeded so the same id repeats.
 */
function generateStory(tastes, seed) {
  const ids = tastes && tastes.length ? tastes.slice() : ['calm'];
  const s = Number(seed) || Date.now();
  let n = s;
  const rng = function () {
    n += 1;
    return mulberry(n);
  };
  const bank = blendBank(ids);
  const name = pick(rng, bank.names);
  const place = pick(rng, bank.places);
  const thing = pick(rng, bank.objects);
  const hour = pick(rng, ['early', 'late', 'the blue hour', 'the hour nobody claims']);
  const mood = moodLine(ids) || 'quiet';
  const want = pick(rng, [
    'to stay one minute longer',
    'to leave before the feeling cooled',
    'to tell the truth without decorating it',
    'to follow the small pull in the chest'
  ]);
  const turn = pick(rng, [
    'a sound that did not belong',
    'a message with no name',
    'a stranger who already knew the way',
    'a choice so small it looked like nothing'
  ]);
  const close = pick(rng, [
    'Nothing was solved. Something was kept.',
    'The day went on. That was the point.',
    'They did not become someone else. They arrived.',
    'The habit was this: return, and read the next line of the living day.'
  ]);

  const paragraphs = [
    'It was ' +
      hour +
      ' when ' +
      name +
      ' stood in ' +
      place +
      '. The air had that ' +
      mood +
      ' quality people pretend not to notice. ' +
      name +
      ' had come here without a speech prepared, only the wish ' +
      want +
      '.',
    'There was ' +
      thing +
      ' within reach. It was ordinary, which made it honest. ' +
      name +
      ' turned it once, as if the object might remember a sentence they had forgotten to live.',
    'Then came ' +
      turn +
      '. Not a miracle. A hinge. The kind of thing a reading habit trains you to catch: a line that changes the page without raising its voice.',
    name +
      ' did not run. They stayed long enough to feel the fear and the curiosity sit in the same chair. Outside, the world kept its appointments. Inside, a quieter appointment was being kept.',
    'What followed was not a plot from a famous book. It was a private plot: a walk, a pause, a word said or unsaid. The ' +
      mood +
      ' in the room thickened, then thinned, like weather that belongs to one person only.',
    close +
      ' ' +
      name +
      ' put down ' +
      thing +
      ' and went toward the next ordinary hour. That is how a reading life is built—one page of attention, then another, until the days remember you.'
  ];

  const title = pick(rng, [
    'The hour that stayed',
    'A small appointment',
    'What the room kept',
    'The next ordinary page',
    'A story with no famous name'
  ]);

  return {
    id: 'story-' + s,
    title: title,
    author: 'Written for you',
    mood: mood,
    tastes: ids,
    paragraphs: paragraphs,
    createdAt: Date.now()
  };
}

function storyById(stories, id) {
  if (!stories || !stories.length) return null;
  return stories.filter(function (s) {
    return s.id === id;
  })[0] || stories[0];
}
