import type { GameMeta } from "@/types/game";

export const GAMES_CATALOG: GameMeta[] = [
  {
    id: "traydor",
    title: "Sino ang Traydor?",
    subtitle: "Impostor with a Twist",
    emoji: "🎭",
    badge: "Deception",
    minPlayersHint: "Best with 3+ players",
    description:
      "Most players get the secret word. One Traydor gets nothing—and a twist makes giving clues extra spicy.",
    howToPlay: [
      "Tap and hold your secret card to peek at your word (or see if you are the Traydor).",
      "Go around giving live clues out loud while obeying the Round Twist.",
      "Vote secretly on your phone to catch the Traydor before time runs out!",
    ],
    accentGradient: "from-rose-500 to-orange-500",
  },
  {
    id: "laglagan",
    title: "Laglagan sa GC",
    subtitle: "Most Likely To",
    emoji: "💬",
    badge: "Banter",
    minPlayersHint: "2+ players",
    description:
      "Spill the barkada tea! Vote for who fits the prompt best and expose the results live.",
    howToPlay: [
      "Read the barkada prompt aloud.",
      "Secretly vote for the friend who fits the prompt best.",
      "Reveal the vote counts and defend yourselves!",
    ],
    accentGradient: "from-amber-500 to-pink-500",
  },
  {
    id: "buzzer_trivia",
    title: "Barkada Buzzer Trivia",
    subtitle: "Fastest Thumb Wins",
    emoji: "🚨",
    badge: "Speed",
    minPlayersHint: "2+ players (Host is Quizmaster)",
    description:
      "The Host reads the trivia and sees the answer. Everyone else races to slam the giant BUZZ button first!",
    howToPlay: [
      "Host reads the trivia question out loud (only Host sees the answer).",
      "First player to slam BUZZ locks in and answers out loud.",
      "Host marks Correct (+2 pts) or Wrong (re-opens buzzer for others).",
    ],
    accentGradient: "from-cyan-500 to-blue-600",
  },
  {
    id: "hot_potato",
    title: "Hot Potato Bomb",
    subtitle: "Hidden Fuse Timer",
    emoji: "💣",
    badge: "Panic",
    minPlayersHint: "2+ players",
    description:
      "Say a valid item from the category out loud and slam PASS before the unpredictable bomb explodes on your phone!",
    howToPlay: [
      "Check the category at the top of the screen.",
      "If your phone has the bomb, shout a valid answer out loud and tap PASS!",
      "Everyone who survives when the hidden timer booms gets +1 point.",
    ],
    accentGradient: "from-red-600 to-amber-500",
  },
  {
    id: "two_truths",
    title: "Two Truths, One Lie",
    subtitle: "Spotlight Bluff",
    emoji: "🤥",
    badge: "Bluffing",
    minPlayersHint: "2+ players",
    description:
      "One player takes the mic and shares 3 statements out loud. Everyone else guesses which statement is the lie!",
    howToPlay: [
      "The spotlighted player speaks 3 statements out loud (2 truths, 1 lie).",
      "Everyone else votes Statement 1, 2, or 3 on their phone.",
      "The speaker reveals the real lie—correct guessers and great bluffers score!",
    ],
    accentGradient: "from-violet-500 to-fuchsia-500",
  },
  {
    id: "closest_guess",
    title: "Pinakamalapit Panalo",
    subtitle: "Closest Guess Wins",
    emoji: "🎯",
    badge: "Trivia",
    minPlayersHint: "2+ players",
    description:
      "Lock in your best numerical guess. Closest to the real answer takes the points!",
    howToPlay: [
      "Read the numerical trivia question.",
      "Type your number guess secretly and submit.",
      "Reveal everyone's guesses side-by-side with the real answer!",
    ],
    accentGradient: "from-emerald-500 to-teal-600",
  },
  {
    id: "reverse_headbands",
    title: "Hulaan Mo Ako",
    subtitle: "Reverse Headbands",
    emoji: "🤯",
    badge: "Charades / Q&A",
    minPlayersHint: "2+ players",
    description:
      "Everyone sees the secret word EXCEPT the guesser! Ask fast Yes/No questions before the 60s timer runs out.",
    howToPlay: [
      "Everyone except the guesser sees the secret word on their phone.",
      "The guesser fires Yes/No questions out loud against the 60-second clock.",
      "Host taps Got It! (+2 pts) or Skip to keep the streak moving.",
    ],
    accentGradient: "from-indigo-500 to-purple-600",
  },
  {
    id: "snakes_ladders",
    title: "Bardagulan Snakes & Ladders",
    subtitle: "1-to-30 Party Board Race",
    emoji: "🐍",
    badge: "Board Race",
    minPlayersHint: "2+ players",
    description:
      "Roll dice on your phone in a chaotic 30-tile sprint packed with ladders, snakes, and Bardagulan Trap Tiles!",
    howToPlay: [
      "Take turns tapping Roll Dice on your phone.",
      "Climb ladders, dodge snakes, and watch out for ⚡ Trap Tiles.",
      "Trap Tiles trigger a live dare or let you push another player back 2 spaces!",
    ],
    accentGradient: "from-lime-500 to-emerald-600",
  },
];

export interface TraydorWordItem {
  word: string;
  category: string;
}

export const TRAYDOR_WORDS: TraydorWordItem[] = [
  { word: "Jollibee Chickenjoy", category: "Pagkain" },
  { word: "Jeepney", category: "Commute" },
  { word: "Videoke", category: "Tambay" },
  { word: "Halo-Halo", category: "Pagkain" },
  { word: "Brownout", category: "Pinoy Life" },
  { word: "Shopee Rider", category: "Everyday" },
  { word: "Boracay", category: "Travel" },
  { word: "Samgyupsal", category: "Pagkain" },
  { word: "EDSA Traffic", category: "Commute" },
  { word: "GCash", category: "Finance" },
  { word: "Balut", category: "Street Food" },
  { word: "Taho", category: "Street Food" },
  { word: "Milk Tea", category: "Drinks" },
  { word: "Ukay-Ukay", category: "Shopping" },
  { word: "Baguio", category: "Travel" },
  { word: "Tricycle", category: "Commute" },
  { word: "Lumpia Shanghai", category: "Pagkain" },
  { word: "Karinderya", category: "Pagkain" },
  { word: "Siargao", category: "Travel" },
  { word: "Overtime sa Work", category: "Adulting" },
];

export const TRAYDOR_TWISTS: string[] = [
  "One-Word Clue Only! (Isang salita lang pwedeng sabihin)",
  "Bawal ang Letter 'A'! (Your clue cannot contain the letter A)",
  "Whisper Mode! (Ibulong lang ang clue mo)",
  "No English Words! (Pure Tagalog/Filipino clues only)",
  "Act It Out! (Bawal magsalita—charades clue lang!)",
  "Two-Word Max! (Dalawang salita lang, bawal mag-explain)",
  "Sound Effects Only? No—One Sound + One Word!",
  "3-Second Limit! (Say your clue within 3 seconds when called)",
];

export const LAGLAGAN_PROMPTS: string[] = [
  "Pinakamalamang ma-late ng 1 hour kahit pinakamalapit nakatira",
  "Pinakamalamang mag-reply ng 'OTW' kahit nasa banyo pa",
  "Pinakamalamang ma-scam sa online shopping budol",
  "Pinakamalamang mag-backread ng chat tapos mag-react ng 2 weeks later",
  "Pinakamalamang umiyak o mag-drama kapag lasing",
  "Pinakamalamang mag-aya ng 'drawing' na lakad tapos siya pa hindi sasama",
  "Pinakamalamang makatulog sa gitna ng movie night",
  "Pinakamalamang umorder ng pinakamahal sa menu tapos 'hatian na lang guys'",
  "Pinakamalamang ma-fall sa taong red flag",
  "Pinakamalamang mag-live sell or maging vlogger bigla",
  "Pinakamalamang makalimot ng wallet kapag kainan na",
  "Pinakamalamang mag-send ng screenshot sa maling GC",
  "Pinakamalamang mag-overthink sa simpleng 'K' na reply",
  "Pinakamalamang kumain ng tira ng lahat sa table",
  "Pinakamalamang hindi na makauwi dahil naubusan ng battery",
  "Pinakamalamang tumawa sa seryosong sitwasyon",
];

export interface BuzzerTriviaItem {
  category: string;
  question: string;
  answer: string;
}

export const BUZZER_TRIVIA_QUESTIONS: BuzzerTriviaItem[] = [
  {
    category: "Pinoy Pop Culture",
    question: "Anong pangalan ng sikat na bee mascot ng Jollibee?",
    answer: "Jollibee",
  },
  {
    category: "Philippine Geography",
    question: "Ano ang pinakamataas na bundok sa Pilipinas?",
    answer: "Mount Apo",
  },
  {
    category: "OPM Hits",
    question: "Sinong banda ang kumanta ng 'Ang Huling El Bimbo'?",
    answer: "Eraserheads",
  },
  {
    category: "Pinoy Food",
    question: "Saang probinsya o lungsod sikat ang 'Sisig' ni Aling Lucing?",
    answer: "Angeles City, Pampanga",
  },
  {
    category: "World Trivia",
    question: "Anong planeta ang pinakamalapit sa Araw (Sun)?",
    answer: "Mercury",
  },
  {
    category: "Science",
    question: "Ano ang chemical symbol ng Gold sa periodic table?",
    answer: "Au",
  },
  {
    category: "Philippine History",
    question: "Sinong bayani ang tinaguriang 'Utak ng Katipunan'?",
    answer: "Emilio Jacinto",
  },
  {
    category: "Movies & TV",
    question: "Sa pelikulang 'One More Chance', ano ang pangalan ng character ni John Lloyd Cruz?",
    answer: "Popoy",
  },
  {
    category: "Pinoy Snacks",
    question: "Anong kulay ng packaging ng original Boy Bawang Cornick?",
    answer: "Red / Pula (with yellow)",
  },
  {
    category: "General Knowledge",
    question: "Ilang strings meron ang isang standard acoustic guitar?",
    answer: "6 strings",
  },
  {
    category: "Sports",
    question: "Ilang players ng isang basketball team ang nasa loob ng court habang naglalaro?",
    answer: "5 players",
  },
  {
    category: "Pinoy TV",
    question: "Anong pangalan ng character ni Coco Martin sa 'FPJ's Ang Probinsyano'?",
    answer: "Cardo Dalisay",
  },
  {
    category: "Tech",
    question: "Ano ang ibig sabihin ng 'URL'?",
    answer: "Uniform Resource Locator",
  },
  {
    category: "Food & Drinks",
    question: "Anong prutas ang pangunahing sangkap sa paggawa ng guacamole?",
    answer: "Avocado",
  },
];

export const HOT_POTATO_CATEGORIES: string[] = [
  "Mga Ulam sa Karinderya",
  "Mga Dahilan Bakit Ka Late",
  "OPM Singers o Bands",
  "Fast Food Chains sa Pilipinas",
  "Mga Bagay sa Loob ng Bag Mo",
  "Mga Bansa sa Asia",
  "Mga Hayop na May Apat na Paa",
  "Filipino Street Food",
  "Mga Movie Genres o Title ng Pelikula",
  "Mga Prutas na Matamis",
  "Mga Sikat na Tourist Spots sa Pinas",
  "Mga Apps sa Phone Mo Ngayon",
  "Mga Bagay na Kulay Pula",
  "Mga Trabaho / Professions",
];

export interface ClosestGuessItem {
  question: string;
  unit: string;
  actualAnswer: number;
  funFact: string;
}

export const CLOSEST_GUESS_QUESTIONS: ClosestGuessItem[] = [
  {
    question: "Ilang official islands meron ang Pilipinas?",
    unit: "islands",
    actualAnswer: 7641,
    funFact: "NAMRIA updated the official Philippine island count from 7,107 to 7,641!",
  },
  {
    question: "Anong taon binuksan ang pinakaunang Jollibee ice cream parlor sa Cubao?",
    unit: "year",
    actualAnswer: 1975,
    funFact: "Tony Tan Caktiong opened the Magnolia Ice Cream parlor in 1975 before rebranding to Jollibee in 1978!",
  },
  {
    question: "Ilang lungsod at munisipalidad (cities + municipality) meron sa Metro Manila?",
    unit: "LGUs",
    actualAnswer: 17,
    funFact: "Metro Manila has 16 cities and 1 municipality (Pateros) — 17 in total.",
  },
  {
    question: "Ilang cards meron sa isang standard Uno deck?",
    unit: "cards",
    actualAnswer: 108,
    funFact: "A classic Uno deck contains exactly 108 cards.",
  },
  {
    question: "Ilang bones meron sa katawan ng isang adult human?",
    unit: "bones",
    actualAnswer: 206,
    funFact: "Babies are born with around 270 bones, which fuse into 206 by adulthood.",
  },
  {
    question: "Ilang minutes meron sa isang buong araw (24 hours)?",
    unit: "minutes",
    actualAnswer: 1440,
    funFact: "24 hours × 60 minutes = 1,440 minutes per day.",
  },
  {
    question: "Ilang taon ang haba ng EDSA sa Metro Manila (in kilometers, rounded)?",
    unit: "km",
    actualAnswer: 24,
    funFact: "Epifanio de los Santos Avenue (EDSA) stretches roughly 23.8 km (~24 km).",
  },
  {
    question: "Anong taon na-release ang pinakaunang iPhone ni Steve Jobs?",
    unit: "year",
    actualAnswer: 2007,
    funFact: "The original iPhone was announced and released in 2007.",
  },
  {
    question: "Ilang keys meron ang isang standard full-size piano?",
    unit: "keys",
    actualAnswer: 88,
    funFact: "A standard piano has 52 white keys and 36 black keys = 88 keys total.",
  },
  {
    question: "Ilang degrees Celsius ang boiling point ng tubig at sea level?",
    unit: "°C",
    actualAnswer: 100,
    funFact: "Pure water boils at 100°C (212°F) at standard atmospheric pressure.",
  },
  {
    question: "Ilang stripes meron sa bandila ng Pilipinas (blue + red combined)?",
    unit: "stripes",
    actualAnswer: 2,
    funFact: "Two horizontal stripes: royal blue and scarlet red (plus the white triangle).",
  },
  {
    question: "Anong taon naganap ang EDSA People Power Revolution?",
    unit: "year",
    actualAnswer: 1986,
    funFact: "The historic EDSA People Power Revolution happened in February 1986.",
  },
];

export interface HeadbandsWordItem {
  word: string;
  category: string;
}

export const HEADBANDS_WORDS: HeadbandsWordItem[] = [
  { word: "Vice Ganda", category: "Celebrity" },
  { word: "Manny Pacquiao", category: "Sports Icon" },
  { word: "Jollibee Mascot", category: "Mascot" },
  { word: "Darna", category: "Pinoy Superhero" },
  { word: "SpongeBob SquarePants", category: "Cartoon" },
  { word: "Taylor Swift", category: "Music" },
  { word: "Jose Rizal", category: "History" },
  { word: "Cardo Dalisay", category: "TV Character" },
  { word: "Pikachu", category: "Anime / Game" },
  { word: "Spider-Man", category: "Superhero" },
  { word: "Naruto Uzumaki", category: "Anime" },
  { word: "Air Fryer", category: "Appliance" },
  { word: "Jeepney Driver", category: "Profession" },
  { word: "Buhawi / Typhoon", category: "Nature" },
  { word: "Lumpia", category: "Food" },
  { word: "Karaoke Mic", category: "Party Item" },
  { word: "Bruno Mars", category: "Music" },
  { word: "Catriona Gray", category: "Miss Universe" },
];

export const SNAKES_LADDERS_LADDERS: Record<number, number> = {
  3: 11,
  8: 17,
  15: 24,
  20: 27,
};

export const SNAKES_LADDERS_SNAKES: Record<number, number> = {
  13: 5,
  19: 9,
  25: 16,
  29: 21,
};

export const SNAKES_LADDERS_TRAPS: Record<number, "dare" | "sabotage"> = {
  6: "dare",
  12: "sabotage",
  18: "dare",
  23: "sabotage",
  28: "sabotage",
};

export const BARDAGULAN_DARES: string[] = [
  "Kumanta ng 10 seconds ng kahit anong videoke classic right now!",
  "I-open ang last photo sa camera roll mo at i-describe (or ipakita) sa barkada!",
  "Mag-plank o wall-sit for 15 seconds habang nagche-cheer sila!",
  "Sabihin ang pinaka-embarrassing childhood nickname mo!",
  "Mag-deliver ng dramatic teleserye line kay katabi!",
  "Gumawa ng 10 squats habang binibilang ng barkada!",
  "Mag-impersonate ng isang member ng barkada for 10 seconds!",
  "I-send ang random 'Miss u' emoji sa GC (or do 5 push-ups instead)!",
];

export const AVATAR_COLORS = [
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#10b981",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
];
