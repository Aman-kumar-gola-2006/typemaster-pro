import {
  easyWords,
  mediumWords,
  hardWords,
  sentences,
  paragraphs,
  quotes,
  programmingSnippets,
  numberSets,
  mixedSets
} from '../data/paragraphs';
import { TestCategory, TestDifficulty, TestMode } from '../types';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getWordPool(difficulty: TestDifficulty): string[] {
  switch (difficulty) {
    case 'easy':
      return easyWords;
    case 'hard':
      return hardWords;
    case 'medium':
    default:
      return mediumWords;
  }
}

/**
 * Generate random words with given count
 */
export function generateRandomWords(count: number, difficulty: TestDifficulty): string {
  const pool = getWordPool(difficulty);
  const result: string[] = [];
  
  while (result.length < count) {
    const shuffled = shuffleArray(pool);
    for (const w of shuffled) {
      result.push(w);
      if (result.length >= count) break;
    }
  }
  
  return result.join(' ');
}

/**
 * Generate text for the test based on mode, difficulty, and category
 */
export function generateTestText(options: {
  mode: TestMode;
  difficulty: TestDifficulty;
  category: TestCategory;
  wordCount?: number;
  durationSeconds?: number;
}): string {
  const { mode, difficulty, category, wordCount = 25, durationSeconds = 60 } = options;

  // Approximate target words needed
  const targetWords = mode === 'words' 
    ? wordCount 
    : Math.max(60, Math.ceil((durationSeconds / 60) * 120)); // ~120 wpm buffer

  switch (category) {
    case 'sentences': {
      const shuffled = shuffleArray(sentences);
      const selected: string[] = [];
      let totalWords = 0;
      let i = 0;
      while (totalWords < targetWords) {
        const sentence = shuffled[i % shuffled.length];
        selected.push(sentence);
        totalWords += sentence.split(' ').length;
        i++;
      }
      return selected.join(' ');
    }

    case 'paragraphs': {
      const shuffled = shuffleArray(paragraphs);
      const selected: string[] = [];
      let totalWords = 0;
      let i = 0;
      while (totalWords < targetWords) {
        const p = shuffled[i % shuffled.length];
        selected.push(p);
        totalWords += p.split(' ').length;
        i++;
      }
      return selected.join(' ');
    }

    case 'quotes': {
      const shuffled = shuffleArray(quotes);
      const selected: string[] = [];
      let totalWords = 0;
      let i = 0;
      while (totalWords < targetWords) {
        const q = shuffled[i % shuffled.length];
        const formatted = `"${q.text}" — ${q.author}`;
        selected.push(formatted);
        totalWords += formatted.split(' ').length;
        i++;
      }
      return selected.join(' ');
    }

    case 'programming': {
      const shuffled = shuffleArray(programmingSnippets);
      // Clean snippet formatting into standard readable spaces
      const snippet = shuffled[0];
      // Normalize line breaks or keep clean spaces
      const cleanSnippet = snippet.replace(/\r\n/g, '\n').trim();
      return cleanSnippet;
    }

    case 'numbers': {
      const shuffled = shuffleArray(numberSets);
      const selected: string[] = [];
      let totalWords = 0;
      let i = 0;
      while (totalWords < targetWords) {
        const numSet = shuffled[i % shuffled.length];
        selected.push(numSet);
        totalWords += numSet.split(' ').length;
        i++;
      }
      return selected.join(' ');
    }

    case 'mixed': {
      const shuffled = shuffleArray(mixedSets);
      const selected: string[] = [];
      let totalWords = 0;
      let i = 0;
      while (totalWords < targetWords) {
        const m = shuffled[i % shuffled.length];
        selected.push(m);
        totalWords += m.split(' ').length;
        i++;
      }
      return selected.join(' ');
    }

    case 'random':
    default:
      return generateRandomWords(targetWords, difficulty);
  }
}

/**
 * Append more text seamlessly if user approaches end in time mode
 */
export function appendMoreText(currentText: string, category: TestCategory, difficulty: TestDifficulty): string {
  if (category === 'programming') {
    const shuffled = shuffleArray(programmingSnippets);
    return `${currentText}\n\n${shuffled[0]}`;
  }
  const additional = generateRandomWords(40, difficulty);
  return `${currentText} ${additional}`;
}
