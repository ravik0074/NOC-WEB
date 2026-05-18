import type { VoiceDestination, VoiceResult } from '../types'

// ─── Keyword Lists ────────────────────────────────────────────────────────────

const GROCERY_KEYWORDS = [
  'buy', 'groceries', 'grocery', 'store', 'shop', 'shopping', 'milk', 'eggs',
  'bread', 'butter', 'cheese', 'vegetables', 'fruits', 'fruit', 'meat', 'chicken',
  'beef', 'fish', 'rice', 'pasta', 'cereal', 'coffee', 'tea', 'juice', 'water',
  'snacks', 'chips', 'yogurt', 'cream', 'oil', 'sugar', 'salt', 'pepper',
  'sauce', 'ketchup', 'mustard', 'mayo', 'soap', 'shampoo', 'toothpaste',
  'toilet paper', 'detergent', 'get', 'pick up', 'grab', 'purchase',
]

const FITNESS_KEYWORDS = [
  'workout', 'exercise', 'gym', 'fitness', 'run', 'running', 'jog', 'jogging',
  'walk', 'walking', 'hike', 'hiking', 'swim', 'swimming', 'bike', 'cycling',
  'lift', 'weights', 'strength', 'cardio', 'yoga', 'stretch', 'pilates',
  'crossfit', 'hiit', 'training', 'train', 'sets', 'reps', 'squats', 'pushups',
  'pull-ups', 'pullups', 'lunges', 'plank', 'abs', 'core', 'leg day',
  'chest', 'back', 'shoulders', 'biceps', 'triceps', 'miles', 'kilometers',
  'pr', 'personal record', 'protein', 'calories', 'macro',
]

const PROJECT_KEYWORDS = [
  'project', 'idea', 'build', 'create', 'make', 'develop', 'launch', 'start',
  'business', 'app', 'website', 'product', 'service', 'startup', 'company',
  'brand', 'design', 'feature', 'implement', 'code', 'program',
]

const BRAINSTORM_KEYWORDS = [
  'vision', 'dream', 'goal', 'inspire', 'motivation', 'quote', 'mantra',
  'affirmation', 'manifesto', 'believe', 'aspire', 'imagine', 'envision',
  'board', 'brainstorm', 'idea', 'concept', 'thought', 'philosophy',
  'mindset', 'focus', 'clarity', 'purpose', 'mission',
]

// ─── Text Cleaning ────────────────────────────────────────────────────────────

function cleanText(raw: string): string {
  return raw
    .replace(/\b(add|note|remind me to|reminder|remember to|log|record|capture)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    // capitalize first letter
    .replace(/^./, (c) => c.toUpperCase())
}

// ─── Classifier ───────────────────────────────────────────────────────────────

function scoreKeywords(text: string, keywords: string[]): number {
  const lower = text.toLowerCase()
  let score = 0
  for (const kw of keywords) {
    if (lower.includes(kw)) {
      // longer keyword matches score higher
      score += kw.split(' ').length
    }
  }
  return score
}

export function classifyVoiceInput(rawText: string): VoiceResult {
  const groceryScore = scoreKeywords(rawText, GROCERY_KEYWORDS)
  const fitnessScore = scoreKeywords(rawText, FITNESS_KEYWORDS)
  const projectScore = scoreKeywords(rawText, PROJECT_KEYWORDS)
  const brainstormScore = scoreKeywords(rawText, BRAINSTORM_KEYWORDS)

  const scores: { dest: VoiceDestination; score: number }[] = [
    { dest: 'groceries', score: groceryScore },
    { dest: 'workout', score: fitnessScore },
    { dest: 'vision-quote', score: Math.max(projectScore, brainstormScore) },
    { dest: 'task', score: 0.5 }, // default baseline
  ]

  scores.sort((a, b) => b.score - a.score)
  const winner = scores[0]

  const destination: VoiceDestination =
    winner.score > 0 ? winner.dest : 'task'

  return {
    text: rawText,
    destination,
    cleaned: cleanText(rawText),
  }
}
