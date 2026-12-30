// When should an idea come back? The gap grows each time you remember it
// and drops back to a day when you don't. No page or storage code in here,
// so `node --test` can check it.

const DAY = 24 * 60 * 60 * 1000;
const GAPS = [1, 3, 7, 16, 35, 90]; // days

// history: [{ id, rating: 'remembered' | 'revisit', at }], oldest first.
// exploredAt: when the idea was first explored, or 0 if that wasn't recorded.
function memoryOf(id, history, exploredAt = 0) {
  let level = 0;
  let last = exploredAt;
  for (const check of history) {
    if (check.id !== id) continue;
    const wasDue = check.at >= last + GAPS[level] * DAY;
    if (check.rating === 'revisit') level = 0;
    // Remembering something you read five minutes ago shouldn't count.
    else if (wasDue) level = Math.min(level + 1, GAPS.length - 1);
    else continue;
    last = check.at;
  }
  return { level, dueAt: last + GAPS[level] * DAY };
}

if (typeof module !== 'undefined') module.exports = { memoryOf, GAPS, DAY };
