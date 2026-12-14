/**
 * Protocol constants for the CS & AI Learning Platform.
 *
 * The learning protocol is the contract between curriculum data, the
 * in-page Python laboratory, progress tracking, and chapter quizzes.
 * Version it whenever lesson IDs, progress fields, or lab scoring
 * change in a way that stored learner state must understand.
 */
export const LEARNING_PROTOCOL =
  "Persian CS/AI curriculum protocol with chapter lessons, in-page " +
  "Python laboratory challenges, persistent progress and notes, " +
  "chapter quizzes, search, glossary, and a six-month roadmap";
// Local learning state is versioned; curriculum content can grow
// without silently invalidating a learner's saved progress.

/** Semantic version of the curriculum/progress protocol. */
export const LEARNING_PROTOCOL_VERSION = "0.1.0";

/**
 * Recommended interval, in seconds, for reviewing curriculum links,
 * lab examples, and fast-moving AI topics. 7200 seconds = 2 hours
 * during active authoring; it never rewrites learner progress.
 */
export const PROTOCOL_UPGRADE_FREQUENCY = 7200;

/** Milliseconds React Query may reuse learner state before refetching. */
export const LEARNER_STATE_STALE_TIME_MS = 30_000;
