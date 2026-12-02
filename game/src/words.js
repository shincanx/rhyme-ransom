// words.js — the word lists Rhyme Ransom plays with.
//
// A round gives the player one TARGET word. A rhyme is any English word that
// sounds like the target: every target below carries its own list of rhymes
// (curated by hand), and the tail rule in state.js also accepts any other
// word that ends in the same letters, so a good rhyme the list forgot still
// counts. The HOSTAGE words are the funny phrases the kidnapper holds: one
// letter of the hostage is freed for every rhyme the player finds.

export const TARGETS = [
  { word: 'LIGHT', tail: 'ight', rhymes: ['night', 'right', 'bright', 'flight', 'sight', 'tight', 'might', 'white', 'kite', 'bite', 'height', 'quite', 'blight', 'alright', 'delight', 'midnight', 'twilight', 'insight'] },
  { word: 'CAT', tail: 'at', rhymes: ['hat', 'bat', 'mat', 'rat', 'sat', 'flat', 'chat', 'pat', 'fat', 'splat', 'brat', 'scat', 'gnat', 'combat', 'acrobat', 'doormat'] },
  { word: 'BLUE', tail: 'ue', rhymes: ['true', 'clue', 'glue', 'shoe', 'flew', 'grew', 'new', 'few', 'drew', 'stew', 'through', 'threw', 'blew', 'chew', 'screw', 'venue'] },
  { word: 'DAY', tail: 'ay', rhymes: ['say', 'play', 'way', 'stay', 'may', 'pay', 'gray', 'hay', 'lay', 'ray', 'bay', 'spray', 'tray', 'sway', 'birthday', 'highway'] },
  { word: 'KING', tail: 'ing', rhymes: ['sing', 'ring', 'wing', 'thing', 'spring', 'swing', 'bring', 'sting', 'string', 'fling', 'darling', 'morning', 'evening', 'something'] },
  { word: 'MOON', tail: 'oon', rhymes: ['soon', 'noon', 'spoon', 'croon', 'balloon', 'typhoon', 'raccoon', 'afternoon', 'cartoon', 'saloon', 'cocoon', 'baboon'] },
  { word: 'FIRE', tail: 'ire', rhymes: ['higher', 'wire', 'tire', 'liar', 'buyer', 'dire', 'hire', 'sire', 'choir', 'entire', 'bonfire', 'vampire', 'inspire', 'retire'] },
  { word: 'CAKE', tail: 'ake', rhymes: ['bake', 'lake', 'make', 'take', 'snake', 'shake', 'fake', 'wake', 'rake', 'steak', 'break', 'mistake', 'pancake', 'cupcake', 'earthquake'] },
  { word: 'STAR', tail: 'ar', rhymes: ['car', 'far', 'bar', 'jar', 'guitar', 'tar', 'scar', 'spar', 'mar', 'cigar', 'bizarre', 'superstar', 'avatar', 'jaguar'] },
  { word: 'LOVE', tail: 'ove', rhymes: ['dove', 'glove', 'above', 'shove', 'beloved'] },
  { word: 'GAME', tail: 'ame', rhymes: ['same', 'name', 'fame', 'flame', 'shame', 'tame', 'came', 'frame', 'blame', 'nickname', 'surname', 'video-game'] },
  { word: 'BALL', tail: 'all', rhymes: ['call', 'fall', 'tall', 'wall', 'small', 'hall', 'mall', 'crawl', 'stall', 'install', 'basketball', 'waterfall', 'eyeball', 'snowball'] },
];

export const HOSTAGES = [
  'PURPLE MONKEY',
  'DANCING TACO',
  'SECRET SAUCE',
  'BANANA SPLIT',
  'WIZARD PANTS',
  'PICKLE JUICE',
  'MOON CHEESE',
  'GOLDEN GOOSE',
  'SLEEPY PIRATE',
  'CHOCOLATE RAIN',
  'RUBBER DUCK',
  'SPAGHETTI YETI',
];

export const ROUND_SECONDS = 60;
export const ROUNDS_PER_GAME = 3;
export const HOSTAGE_BONUS = 30;
export const HINT_COST = 5;
