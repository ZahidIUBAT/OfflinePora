// Class 6 English · Unit 1 · Going to a New School · Congratulations! Well Done! · At a Railway Station (book pp. 1–8).
// The whole lesson is in English (user rule 2026-12-02). Book texts are kept as printed, except where a note says otherwise.
// Straight apostrophes only: the clip keys and the printed lines must match word for word.

export const OUTCOMES = [
  'read and understand texts, forms and short dialogues',
  'talk about people, places and familiar objects in short and simple sentences',
  'ask and answer questions, and respond to good news or bad news',
  'read and understand written instructions',
  'write short paragraphs about yourself and your day',
];

// Intro: the three stops of the unit, one card each (tap to hear).
export const STOPS = [
  { ic: 'bag', title: 'New school', say: 'Stop one. Tarun is going to a new school. He fills in a form and reads about his first day.' },
  { ic: 'trophy', title: 'Good news, bad news', say: 'Stop two. Learn what to say to a friend when something good or bad happens.' },
  { ic: 'train', title: 'At a railway station', say: 'Stop three. Find opposite words, look at a busy station and describe what you see.' },
];

export const HERO_LINE = 'Hello! I am Monik the kingfisher. Today we visit three places: a new school, a talk about good and bad news, and a railway station.';

// Lesson 1 · A: the form Tarun filled in (book p.1), read line by line.
export const INTRO_A = 'Tarun has moved to a new city with his parents. He is going to a new school and his new teacher has given him the following form to fill out. His teacher wants to know more about him.';
export const FORM_PROMPT = 'Read the form and see what Tarun has written about himself.';
export const FORM_LINES = [
  'My name is Tarun Chowdhury.',
  'I am 11 years old.',
  'I have brown eyes, brown hair, and I am 4 feet, 3 inches tall.',
  'I am good at playing football and drawing.',
  'My hobbies are collecting stamps and reading.',
  'I like to read comic books and eat peanuts.',
  "I really don't like any kind of soft drinks.",
];
// A1 (book p.2): the same form about you. Blanks are typed in; there is no right answer.
export const A1_ROWS = [
  ['My name is', null, '.'],
  ['I am', null, 'years old.'],
  ['I have', null, 'eyes,', null, 'hair, and I am', null, ',', null, 'tall.'],
  ['I am good at', null, 'and', null, '.'],
  ['My hobbies are', null, 'and', null, '.'],
  ['I like to', null, 'and', null, '.'],
  ["I really don't like", null, '.'],
];

// Lesson 1 · B (book p.2): the passage, sentence by sentence.
export const PASSAGE_TITLE = "Tarun's first day at the new school";
export const PASSAGE = [
  'My first day at the new school was interesting.',
  'I was going to school with my father in a rickshaw.',
  'We reached school after fifteen minutes.',
  'My father said goodbye and left me at the school gate.',
  'I went in and found that everyone had gone to class.',
  'I walked into my classroom and found a seat.',
  'After some time a teacher came and warmly greeted us.',
  'I found the students very friendly in my new class.',
];
export const CHOOSE_Q = {
  q: 'The passage is about',
  opts: [
    ['who took Tarun to school on the first day.', false],
    ['how Tarun felt on the first day in school and why he felt so.', true],
    ['what happened in the school on the first day.', false],
  ],
};
// B2 (book p.3): match a word from Column A with a word from Column B with a similar meaning.
export const SYNONYMS = [
  ['interesting', 'amusing'],
  ['frightened', 'afraid'],
  ['happy', 'glad'],
  ['excited', 'thrilled'],
  ['warmly', 'lovingly'],
];
// B3–B4 (book p.3): talk about your first day, then write a paragraph (our model sentences; a girl reads them).
export const FEELS = [
  { w: 'happy', say: 'On my first day at school I felt happy because my teacher was kind.' },
  { w: 'frightened', say: 'On my first day at school I felt frightened because I did not know anyone.' },
  { w: 'thrilled', say: 'On my first day at school I felt thrilled because the classroom was new and big.' },
  { w: 'shy', say: 'On my first day at school I felt shy because I was new in the class.' },
];
export const PARA_CHECKS = [
  { id: 'time', t: 'starts with a time phrase, such as On my first day', re: /\b(first|new|today|yesterday|morning)\b/i },
  { id: 'feel', t: 'uses one feeling word: happy, frightened, thrilled or shy', re: /\b(happy|frightened|thrilled|shy|excited|glad|afraid)\b/i },
  { id: 'why', t: 'gives a reason with because', re: /\bbecause\b/i },
  { id: 'three', t: 'has at least three sentences', re: null },
];

// Lesson 1 · C (book p.3): the poem, four lines in two-line stanzas.
export const POEM_TITLE = "Let's Play";
export const POEM_BY = 'Kate Greenaway';
export const POEM = [
  ['School is over,', 'Oh, what fun!'],
  ['Lessons finished,', 'Play begun.'],
  ["Who'll run fastest,", 'You or I?'],
  ["Who'll laugh loudest?", 'Let us try.'],
];
// C1: why each mark is used (our answers; the book asks the question, it has no key).
export const PUNCT = [
  { line: 'Oh, what fun!', mark: '!', opts: ['It shows a strong feeling of joy.', 'It asks a question.', 'It ends a plain statement.'], a: 0 },
  { line: "Who'll run fastest, You or I?", mark: '?', opts: ['It shows a strong feeling.', 'It asks a question.', 'It shows a list of names.'], a: 1 },
  { line: 'Let us try.', mark: '.', opts: ['It shows a strong feeling.', 'It asks a question.', 'It ends a short statement or suggestion.'], a: 2 },
];

// Lesson 2 · A (book pp.4–5): good news. Each dialogue: roles (who the child can be) and the lines as printed.
export const GOOD_INTRO = 'We often use some routine expressions in our everyday conversations. Read the conversations and see some of the different ways in which we can respond to good or bad news.';
export const DIALOGUES_GOOD = [
  {
    id: 'lily', title: 'i) Lily and her father', intro: "Lily goes to a school in Dhaka and her parents live in a small town in Tangail district. Lily is talking to her father over telephone.",
    roles: ['Lily', 'Baba'],
    lines: [
      ['Lily', 'girl', 'Hello, Baba!'],
      ['Baba', 'man', 'Lily? How are you?'],
      ['Lily', 'girl', "Fine, Baba. I just got my exam result. I've got an A in my English test!"],
      ['Baba', 'man', "Well done, daughter! I'm so proud of you!"],
      ['Lily', 'girl', "Thanks, Baba. By the way, I have to go now. I'll call you again."],
      ['Baba', 'man', 'Bye, daughter. Take care.'],
      ['Lily', 'girl', "You too, Baba. Bye!"],
    ],
  },
  {
    id: 'nina', title: 'ii) Nina and Rahul', intro: 'Rahul is a good singer. He loves to sing folk songs and is quite popular with the young generation. His new album has just come out.',
    roles: ['Nina', 'Rahul'],
    lines: [
      ['Nina', 'girl', 'Hello, Rahul! You look very happy today!'],
      ['Rahul', 'boy', "I am happy. I just heard that my new album of Lalon's songs has been a hit!"],
      ['Nina', 'girl', 'Oh, great! Congratulations!'],
      ['Rahul', 'boy', "Thanks, Nina. I can't tell you how happy I am!"],
    ],
  },
  {
    id: 'raj', title: 'iii) Raj and Manzoor', intro: 'Manzoor is a student of class six in a government high school in Rajbari. Recently there was an inter-school essay competition on the occasion of our Independence Day. Manzoor had participated and got a prize.',
    roles: ['Raj', 'Manzoor'],
    lines: [
      ['Raj', 'boy', "Hello, Manzoor! What's the matter?"],
      ['Raj', 'boy', 'You look excited!'],
      ['Manzoor', 'boy', 'Do you remember the competition I took part in?'],
      ['Raj', 'boy', 'Yes, I do. What happened?'],
      ['Manzoor', 'boy', "I am happy that I've won the competition!"],
      ['Manzoor', 'boy', "In fact, I've won the first prize!"],
      ['Raj', 'boy', "Oh, that's marvelous! Congratulations!"],
      ['Manzoor', 'boy', 'Thanks, Raj.'],
    ],
  },
];
// Lesson 2 · A1 (book p.5): words with more than one meaning. Our meanings, spoken by the teacher.
export const WORDS_MEAN = [
  { w: 'generation', m: 'A generation is a group of people who were born at about the same time.' },
  { w: 'album', m: 'An album is a set of songs or photos kept together.' },
  { w: 'hit', m: 'A hit is a great success. It can also mean a blow that strikes something.' },
];
export const LANG_GOOD = "When we are glad or happy to hear about any good news, we usually express our happiness with these expressions: Congratulations! Well done! That's marvelous! That's wonderful! Great!, etc. In return, the other person usually says, 'Thanks' or 'Thank you'.";

// Lesson 2 · B (book pp.6): bad news.
export const BAD_INTRO = "Let's now see what we say when we hear about something not good or not happy. Read the following dialogues.";
export const DIALOGUES_BAD = [
  {
    id: 'bobby', title: 'i) Bobby and Sujan', intro: '',
    roles: ['Bobby', 'Sujan'],
    lines: [
      ['Bobby', 'boy', "Hi, Sujan! Why didn't you come to school last week?"],
      ['Sujan', 'boy', 'I had the flu. I was in bed most of the time.'],
      ['Bobby', 'boy', "Oh, I'm sorry to hear that. How do you feel now?"],
    ],
  },
  {
    id: 'shakil', title: 'ii) Shakil and Manik', intro: '',
    roles: ['Shakil', 'Manik'],
    lines: [
      ['Shakil', 'boy', 'Hello, Manik! Why are you so quiet today?'],
      ['Manik', 'boy', "Did you see that pen my father gave me? I've lost it. It was very dear to me!"],
      ['Shakil', 'boy', "Oh, I'm so sorry! How did you lose it?"],
      ['Manik', 'boy', "I don't know! I think I dropped it somewhere."],
    ],
  },
  {
    id: 'shanu', title: 'iii) Shanu and Munira', intro: '',
    roles: ['Shanu', 'Munira'],
    lines: [
      ['Shanu', 'boy', 'Hi, Munira! Have you seen the result?'],
      ['Munira', 'girl', "Yes. I've failed in my math test."],
      ['Shanu', 'boy', "Oh, that's bad luck!"],
      ['Munira', 'girl', "I don't know how to tell my parents."],
      ['Shanu', 'boy', 'I think they will understand.'],
      ['Shanu', 'boy', "I know you'll do better next time."],
    ],
  },
];
export const LANG_BAD = "When we hear about any bad news, we say, 'I'm sorry to hear that' or 'That's bad luck', etc. In response, the other person usually doesn't say anything.";
// B2 (book p.6): what would you say? One right reply per situation (our answers; check with your teacher).
export const REPLIES = [
  { k: 'a', q: 'has won a lottery', opts: [["I'm sorry to hear that.", false], ["Congratulations! That's wonderful!", true], ["That's bad luck.", false]] },
  { k: 'b', q: 'has lost a football match', opts: [["Congratulations! That's wonderful!", false], ["That's bad luck!", true], ['Well done!', false]] },
  { k: 'c', q: 'has just congratulated you on your good result', opts: [["I'm sorry to hear that.", false], ['Thanks, that is very kind of you.', true], ['Well done!', false]] },
  { k: 'd', q: 'has been ill', opts: [["Congratulations! That's marvelous!", false], ['I am sorry to hear that. How do you feel now?', true], ['Well done!', false]] },
  { k: 'e', q: 'has been selected for a music programme on TV', opts: [["I'm sorry to hear that.", false], ["That's bad luck.", false], ["Congratulations! That's wonderful!", true]] },
];

// Lesson 3 · A (book p.7): the railway station passage, sentence by sentence.
export const STATION = [
  'My friend Sajjad and I were sitting at the railway station.',
  'I came to see him off.',
  "Sajjad was going to Dhaka to his elder sister's house.",
  'It was very crowded in the station.',
  'There was a long line of people at the ticket counter.',
  'A woman was standing in the queue.',
  "She was holding her child's hand tightly.",
  'A group of young people was talking loudly and drinking tea in front of a tea stall.',
  'An old couple was trying to find a quiet place to sit down and rest.',
  'The waiting room was crowded, too.',
  'I saw a man who was trying to carry three heavy suitcases.',
  'A young lady was sitting on a bench with her luggage at one corner.',
  'She was reading a magazine.',
  'My friend and I stood near a newspaper stall talking and watching the crowd around.',
  "Soon my friend's train started to leave.",
  'As the train whistled, he picked up his suitcase and we said goodbye to each other.',
];
export const STATION_A1 = 'Talk about what the speaker saw and did at the railway station. Use your own words.';
// A2 (book p.7): match each word in Column A with its opposite in Column B. The first pair is done.
export const OPPOSITES = [
  ['see off', 'receive'],
  ['quiet', 'busy'],
  ['heavy', 'light'],
  ['pick up', 'drop'],
];
export const DONE_PAIR = ['long', 'short'];

// A3 (book p.8): the platform picture. Each hotspot says one sentence (our answers).
export const HOTS = [
  { id: 'family', say: 'A woman is holding a child by the hand.' },
  { id: 'porter', say: 'A man is carrying a big load on his head.' },
  { id: 'train', say: 'The doors of the train are open and people are getting on.' },
  { id: 'crowd', say: 'People are walking quickly along the platform with their bags.' },
];
// A4 (book p.8): describe one of three places. Model sentences (ours).
export const PLACES = [
  { k: 'shop', t: 'A shopping place', say: 'At the shopping place I saw many shops. People were buying clothes and food. I bought a small notebook.' },
  { k: 'bus', t: 'A bus station', say: "At the bus station I saw many buses. People were waiting in a long line. I got on a bus to my grandmother's house." },
  { k: 'fair', t: 'A fair', say: 'At the fair I saw many stalls and rides. Children were laughing and eating sweets. I went on the big wheel with my friends.' },
];

export const STAMP_LABEL = 'Signal lamps';

// Quiz (10 questions, our questions based on the three lessons; the teacher reads them).
export const QUIZ = [
  { q: 'How did Tarun go to school on his first day?', opts: ['by bus', 'in a rickshaw with his father', 'on foot', 'by train'], a: 1 },
  { q: 'Which word means the same as happy?', opts: ['afraid', 'amusing', 'glad', 'lovingly'], a: 2 },
  { q: 'Which expression do we use to congratulate someone on good news?', opts: ['Well done!', "I'm sorry to hear that.", "That's bad luck."], a: 0 },
  { q: 'Lily got an A in her English test. What does her father say?', opts: ['Bye, take care.', "Well done, daughter! I'm so proud of you!", "I'm sorry to hear that."], a: 1 },
  { q: 'What do we say when we hear about bad news?', opts: ['Great!', "I'm sorry to hear that.", 'Congratulations!'], a: 1 },
  { q: 'What prize did Manzoor win in the essay competition?', opts: ['the second prize', 'the first prize', 'a book', 'nothing'], a: 1 },
  { q: 'What is the opposite of heavy?', opts: ['long', 'busy', 'light', 'receive'], a: 2 },
  { q: 'What is the opposite of pick up?', opts: ['drop', 'quiet', 'short', 'see off'], a: 0 },
  { q: 'Why is there an exclamation mark after Oh, what fun?', opts: ['It asks a question.', 'It shows a strong feeling.', 'It ends a plain statement.'], a: 1 },
  { q: 'Where was there a long line of people at the station?', opts: ['at the ticket counter', 'at the newspaper stall', 'in the classroom', 'on the train'], a: 0 },
];

// Word wall: single words, tap to hear.
export const WALL = ['interesting', 'frightened', 'thrilled', 'shy', 'congratulations', 'marvelous', 'album', 'generation', 'opposite', 'queue'];

export const SUMMARY = [
  "For good news say Congratulations! or Well done! and in return the other person says Thanks.",
  "For bad news say I'm sorry to hear that or That's bad luck.",
  'Opposites: long and short, quiet and busy, heavy and light, pick up and drop, see off and receive.',
  'Similar words: happy and glad, frightened and afraid, interesting and amusing, excited and thrilled, warmly and lovingly.',
  'An exclamation mark shows a strong feeling, a question mark asks, and a full stop ends a statement.',
  'A good paragraph has a time phrase, a feeling word, a reason with because and at least three sentences.',
];

// Book errors (taught correctly, noted on the page): see notes file.
export const BOOK_NOTE_COMPETITION = 'The book prints "the competition I took part?"; we teach "the competition I took part in?" (took part in).';
