export interface LockQuestion {
  id: number;
  title: string;
  lead?: string;
  prompt: string;
  placeholder: string;
  inputMode?: 'text' | 'numeric';
  digit: string;
  hint: string;
  correctReply: string;
  acceptedAnswers: string[];
  /** Optional numeric match (e.g. "09" or "9" both match 9) */
  numericAnswer?: number;
}

/**
 * Central config for the 4-question mystery lock.
 * Final combination: 9578 (revealed one digit at a time, never shown upfront).
 */
export const LOCK_QUESTIONS: LockQuestion[] = [
  {
    id: 1,
    title: 'A Little Math Challenge',
    lead: "Lets check aap me dimaag hai kya..😂",
    prompt: 'What is 12 × 3 − 27?',
    placeholder: 'Type your answer...',
    inputMode: 'numeric',
    digit: '9',
    hint: 'Try solving the multiplication first, then subtract.',
    correctReply: 'Ahhaa , kyaa baat hai bachha , math aati hai aapko..😂 , unexpected',
    acceptedAnswers: ['9', 'nine'],
    numericAnswer: 9,
  },
  {
    id: 2,
    title: 'A Little Space Fact',
    prompt: 'Jupiter is the _____ planet in the solar system.',
    placeholder: 'enter position of jupiter',
    inputMode: 'text',
    digit: '5',
    hint: 'Think about the order of the planets.',
    correctReply: 'Ohoo , well played akansha..😘',
    acceptedAnswers: ['5', '5th', '5th planet', 'fifth', 'fifth planet'],
    numericAnswer: 5,
  },
  {
    id: 3,
    title: 'A Little Name Game',
    prompt: 'How many letters in AKANSHA?',
    placeholder: 'Count carefully...',
    inputMode: 'numeric',
    digit: '7',
    hint: 'Count every single letter in her name.',
    correctReply: 'Uk naa thats my fav name..😘',
    acceptedAnswers: ['7', 'seven', '7 letters', 'seven letters'],
    numericAnswer: 7,
  },
  {
    id: 4,
    title: 'A Little Personal Secret',
    prompt: "what is the ones digit in My favourite person's birthday DATE?",
    placeholder: 'The last digit...',
    inputMode: 'numeric',
    digit: '8',
    hint: 'No hint , khud kaa bday yaad nahi..?',
    correctReply: 'Letsss gooo janemann..😘',
    acceptedAnswers: ['8', 'eight', 'number 8', 'digit 8'],
    numericAnswer: 8,
  },
];

export const LOCK_COPY = {
  leadIn: 'Answer four tiny riddles to reveal the golden heart combination.',
  wrongFeedback: 'Not quite, little detective! Try again ♡',
  emptyFeedback: 'Type your answer first, little detective.',
  submitButton: 'Submit Answer',
  hintButton: 'Need a hint?',
  unlockedHeadline: 'All four digits aligned!',
  unlockedSubtext: 'Opening the secret letter saved just for you...',
};

export function validateLockAnswer(question: LockQuestion, rawInput: string): boolean {
  const cleaned = rawInput
    .trim()
    .toLowerCase()
    .replace(/[.!?,]/g, '')
    .replace(/\s+/g, ' ');

  if (!cleaned) return false;

  if (question.acceptedAnswers.includes(cleaned)) {
    return true;
  }

  // Accept clean numeric equivalents like "09" or "9.0" when numericAnswer is set
  if (question.numericAnswer !== undefined) {
    const numMatch = cleaned.match(/^-?\d+(\.\d+)?$/);
    if (numMatch && Number(cleaned) === question.numericAnswer) {
      return true;
    }
  }

  return false;
}
