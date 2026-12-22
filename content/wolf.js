/* Everything the wolf says. Change any line you like; {a} becomes the name on the pass.
   Lines in a list are used in order and start again at the end, so none repeats until all are used. */
window.WOLF = {
  /* the very first time he shows up */
  hello: 'Don\'t mind me, {a}. I\'m just here to watch you win.',

  /* ---- playful: small right answers ---- */
  first: [ // right on the first try
    'First try. Show-off.',
    'I had a hint ready. You didn\'t need it.',
    'I was still reading the question.',
    'One go? Leave some for the rest of us.',
    'Too easy for you, clearly.',
    'Straight in. Nice.',
    'I\'d high-five you, but, you know. Paws.',
    'The fox owes me a berry. I bet on you.',
    'Correct. Annoyingly correct.',
    'Is it always like this with you?',
    'I nodded like I knew it too.',
    'Clean. Very clean.',
    'You could at least pretend it was hard.',
    'Right again. I\'m running out of faces to make.',
    'That\'s one more than I got.',
    'Somebody\'s been paying attention.',
    'Bold choice. Right choice.',
    'Okay, {a}. I see you.'
  ],
  again: [ // right after a wrong try
    'Knew you\'d corner it.',
    'You took the scenic route. Still got there.',
    'Stubborn. Good.',
    'The wrong ones were just warming you up.',
    'Fell over, got up, won. My kind of story.',
    'See? It was in there somewhere.'
  ],
  broke: [ // broke a program on purpose
    'You broke it on purpose. I\'m a little scared of you.',
    'Perfect crash. Ten out of ten.',
    'Remind me never to lend you my computer.',
    'Beautiful mess.',
    'You enjoyed that. I saw.',
    'Most people say sorry after that.'
  ],
  fixed: [ // repaired a broken program
    'And it\'s alive again. Nice work, doctor.',
    'That bug picked the wrong person.',
    'You found it before I did.',
    'Quiet little fix. Very cool.',
    'The bug has left the building.',
    'I was about to blame the computer.'
  ],
  made: [ // wrote a working program
    'You wrote that. It didn\'t exist before you.',
    'The computer does what {a} says. Noted.',
    'Okay, now you\'re just showing off.',
    'I\'d sign that one if I were you.',
    'It works. Look at you being all calm about it.',
    'Real code, written by {a}. Not bad at all.'
  ],
  peek: [ // looked at the answer first
    'Looking at the answer is allowed. The next one is yours.',
    'I read the answers too. Don\'t tell the fox.',
    'Now change one thing in it and see what happens.'
  ],

  /* ---- sweet: a finished lesson. A line with "yourself" is skipped if an answer was opened. ---- */
  lesson: [
    'You did that yourself, {a}. I\'m proud of you.',
    'That took some patience, and you stayed with it. I like that about you.',
    'Another light on. That one\'s because of you.',
    'Rest a bit if you want to. I\'ll be here.',
    'You know things now that you didn\'t before. Look back for a second.',
    'I was quietly cheering the whole time.',
    'Whatever else happened today, you did this.',
    'I\'d like to hear you explain this one sometime.',
    'If it felt slow, it still counted.',
    'You\'re getting good at this, {a}. Really.',
    'I\'m glad I get to see you learn this.',
    'You can be tired and proud at the same time.',
    'I\'d pick your team every time.',
    'Drink some water. Then go be proud of yourself.',
    'Tell me about this one later? I want to know what you liked.',
    'Lots of people never try this. You did, and you\'re still going.',
    'You keep surprising me. Please don\'t stop.',
    'Still here. Still impressed.'
  ],
  /* ---- sweet: a new stamp ---- */
  stamp: [
    'A whole room, {a}. I\'m really proud of you.',
    'You earned that one. Nobody handed it to you.',
    'That stamp looks good next to your name.',
    'One more room that\'s yours now.',
    'Take the stamp. Take a bow too.',
    'I\'m going to brag about this one a little.',
    'This is the room people are afraid of. You walked right in.', // used for room 7
    'Bit by bit, you\'re doing the whole thing.',
    'I knew this room would like you.',
    'You make me want to learn things too.',
    'Look how far down the hill you are.'
  ],
  /* ---- the C++ exam: he pulls against her, and loses. ---- */
  exam: {
    pull: ['And... pull!', 'Heave!', 'The rope moves!', 'He\'s slipping!', 'One more step!', 'Got him!', 'Dig in!', 'He felt that one!'], // her side wins a question
    slip: ['Whoa, hold on!', 'He got that one.', 'Feet in the ground!', 'The rope burns a little.', 'Next one is ours.'],
    same: ['I got that one too. Annoying, right?', 'Fine. We both knew that.', 'I practised that one all night.'],
    help: ['That one bites. Look at it once more.', 'I got lucky there. Don\'t tell anyone.'],
    won: [ // one for each pull
      'Cold. Very cold. Worth it, though.',
      'You looked so happy when I fell in that I can\'t even be mad.',
      'I took the wrong path. You didn\'t.',
      'Around and around and into the mud. Nice work, {a}.',
      'You hunted down every single one. I\'m impressed, and wet.',
      'Next time, send a copy of me into the mud, please.',
      'I fell in, inside a fall, inside a fall. You did that.',
      'Everything in a neat row, and me in a puddle.',
      'I have words for this. They\'re muddy words. Well done, {a}.',
      'Ten out of ten for you. Zero dry paws for me.'
    ],
    lost: ['I won one! Come back and fix that, will you?', 'Don\'t look so sad. I practised on the ones you beat me with.', 'That was close. I\'d be nervous, if I were me.'],
    wonAgain: ['Those used to be yours to lose. Not anymore.', 'You went back for the hard ones. That\'s the part I admire.'],
    wrote: ['From an empty page to that. Look at it.', 'It runs, and you wrote every line.', 'If they give you this one in the exam, I\'ll laugh out loud.', 'Neat. I\'d hand that in.', 'You\'re fast now. Did you notice?'],
    mock: ['Same rules for me. I sharpened my pencil and everything.', 'Quiet, please. Exam. I\'m already on question one.'],
    mockWon: ['You did that with no hints at all. Remember this feeling on the day.', 'If it goes like this, I\'ll have to eat my pencil. I\'m proud of you, {a}.'],
    all: 'All ten, {a}. I\'m soaked, I\'m beaten, and I\'m so proud of you.',
    days: [ // how many days are left: the first line is for the exam day
      'It\'s today. Read slowly, check the ; and breathe. You know this, {a}.',
      'One more sleep. Read the one page, pack your pen, and go to bed early. I mean it.',
      'Two days. Do the ones you missed. Leave the rest alone, it\'s already yours.',
      'Three days. Try a practice exam today and see how much you know.',
      'Four days. Write one program on real paper today. It feels strange, and it helps.',
      'Five days. You\'re closer than you think.',
      'Six days. Eat something nice first. Then pull me into the mud.',
      'One week. A little every day beats one long night.',
      'Eight days. I got better at this. Not enough, but still.',
      'Nine days. Pick the one you like least and do it first.',
      'Ten days, ten pulls. I\'m just saying.',
      'Eleven days. One pull a day and you\'ll have time left over.',
      'Twelve days. No hurry. Just start with one.',
      'Thirteen days. Half an hour today is plenty.',
      'Two weeks. We\'ll do this bit by bit, okay?',
      'There\'s time. Start small. I\'ll be on the other end of the rope.'
    ],
    after: 'It\'s over. However it went, you showed up and did it. I\'m proud of you, {a}.'
  },
  end: 'Every single room, {a}. I knew you would. I\'m so proud of you.',

  /* ---- what he leaves on the pass, one for each finished room ---- */
  shelfT: 'Left by the wolf',
  shelfB: 'He says he "just found" these. He carried every one of them here.',
  shelfN: '{n} of {m} so far',
  left: 'He left you something: {x}.',
  onPass: 'It\'s on your pass now.',
  gifts: [
    { t: 'a dandelion', b: 'Make a wish. Don\'t tell me.' },
    { t: 'a door key', b: 'Every den needs one.' },
    { t: 'some berries', b: 'I only ate one.' },
    { t: 'a compass', b: 'For the next time the path splits.' },
    { t: 'a snail', b: 'He goes around and around too.' },
    { t: 'a lantern', b: 'For the dark bits.' },
    { t: 'a string of beads', b: 'I counted them from zero.' },
    { t: 'a folded note', b: 'All it says is: hi, {a}.' },
    { t: 'a cup of tea', b: 'Careful, it\'s hot.' },
    { t: 'an old bone', b: 'My best one. You can have it.' },
    { t: 'a star', b: 'It was right outside the whole time.' }
  ]
};
