import type { SearchHit } from './types.js';

/**
 * A hit's score as shown on a card: a short text and a sentence that names what the number is.
 * Each kind gets its own form because the numbers mean different things.
 */
export function formatScore(hit: Pick<SearchHit, 'score' | 'scoreKind' | 'scoreMax'>): { text: string; explanation: string } {
  const { score, scoreKind, scoreMax } = hit;
  if (scoreKind === 'rrf' && scoreMax) {
    const percent = Math.round((score / scoreMax) * 100);
    return {
      text: `${percent}%`,
      explanation: `Hybrid rank fusion: ${percent}% of the best possible (first in both the keyword and meaning lists). Raw ${score.toPrecision(3)}.`,
    };
  }
  if (scoreKind === 'cosine') return { text: score.toFixed(2), explanation: `Cosine similarity ${score.toFixed(3)}` };
  const text = String(Number(score.toPrecision(2)));
  if (scoreKind === 'local') return { text, explanation: `Local match score ${score.toPrecision(3)}` };
  if (scoreKind === 'rrf') return { text, explanation: `Hybrid rank fusion, raw ${score.toPrecision(3)}` };
  return { text, explanation: `Keyword rank (unbounded) ${score.toPrecision(3)}` };
}
