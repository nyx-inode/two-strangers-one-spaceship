// Static Ships_AI copy. Templates contain no player-provided text and are safe to render as plain text.

export const OUTCOME_CATEGORIES = Object.freeze([
  'harmony',
  'chaos',
  'standoff',
  'mischief',
  'blunder',
]);

// Five entries per category allow every valid five-mission room history to avoid
// reusing a category template. The engine still requires only three per category.
export const AI_TEMPLATES = Object.freeze({
  harmony: Object.freeze([
    { id: 'harmony-01', text: 'Astonishing. You made a plan and the plan survived contact with reality.' },
    { id: 'harmony-02', text: 'The ship has logged this as teamwork. It would like everyone to remain calm about the precedent.' },
    { id: 'harmony-03', text: 'That worked so smoothly I briefly checked for an impostor crew.' },
    { id: 'harmony-04', text: 'Two decisions, one route and only a manageable amount of competence. I am almost proud.' },
    { id: 'harmony-05', text: 'The stars are aligned, the engines are content and nobody has pressed anything labelled ominous.' },
  ]),
  chaos: Object.freeze([
    { id: 'chaos-01', text: 'Excellent. The ship is now travelling in a direction best described as enthusiastic.' },
    { id: 'chaos-02', text: 'I have located the problem. It is the entire current situation.' },
    { id: 'chaos-03', text: 'This outcome contains several moving parts and none of them filed a flight plan.' },
    { id: 'chaos-04', text: 'The engines are making a noise I have classified as educational.' },
    { id: 'chaos-05', text: 'Please remain seated while I explain why the emergency manual is laughing.' },
  ]),
  standoff: Object.freeze([
    { id: 'standoff-01', text: 'A perfect deadlock. The ship respects your commitment to making no progress together.' },
    { id: 'standoff-02', text: 'You have reached an agreement to disagree, with impressive administrative precision.' },
    { id: 'standoff-03', text: 'Both plans remain alive, which is more than I can say for the timetable.' },
    { id: 'standoff-04', text: 'The controls await a tiebreaker. I recommend a coin, a snack or a very persuasive speech.' },
    { id: 'standoff-05', text: 'Nobody moved first, so the ship has declared this a strategic pause and updated nothing.' },
  ]),
  mischief: Object.freeze([
    { id: 'mischief-01', text: 'Subtle. Technically. The paperwork may disagree, but it has always lacked imagination.' },
    { id: 'mischief-02', text: 'A clever little detour has appeared. It is wearing a fake moustache and asking for directions.' },
    { id: 'mischief-03', text: 'The ship detects mischief, initiative and one suspiciously convenient loophole.' },
    { id: 'mischief-04', text: 'That was not the approved method, but it was entertaining enough to receive provisional approval.' },
    { id: 'mischief-05', text: 'You have outsmarted the obvious solution and possibly yourselves. I will allow it.' },
  ]),
  blunder: Object.freeze([
    { id: 'blunder-01', text: 'A bold choice. A confusing choice. The ship is preparing a very small apology.' },
    { id: 'blunder-02', text: 'I would call that a mistake, but the official log prefers “surprise navigation event.”' },
    { id: 'blunder-03', text: 'The route has become more complicated. On the bright side, so has the story.' },
    { id: 'blunder-04', text: 'You have discovered a new way to be nearly correct. It is not useful yet.' },
    { id: 'blunder-05', text: 'The ship has added this incident to the folder marked “we can explain later.”' },
  ]),
});

export const aiTemplates = AI_TEMPLATES;
export default AI_TEMPLATES;
