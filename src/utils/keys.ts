// Compound keys so Subject + Chapter (+ Topic) form a unique identity.
// A chapter named "Vector" under Math is treated as a different entity from
// "Vector" under Physics. The same applies recursively for topics.
export const KEY_DELIM = '::';

export const chapterKey = (subject: string, chapter: string) => `${subject}${KEY_DELIM}${chapter}`;

export const topicKey = (subject: string, chapter: string, topic: string) =>
  `${subject}${KEY_DELIM}${chapter}${KEY_DELIM}${topic}`;

export interface ParsedChapterKey {
  subject: string;
  chapter: string;
}

export interface ParsedTopicKey {
  subject: string;
  chapter: string;
  topic: string;
}

// We parse with a fixed split count so chapter / topic names that themselves
// contain "::" remain intact.
export const parseChapterKey = (key: string): ParsedChapterKey => {
  const idx = key.indexOf(KEY_DELIM);
  if (idx === -1) return { subject: '', chapter: key };
  return { subject: key.slice(0, idx), chapter: key.slice(idx + KEY_DELIM.length) };
};

export const parseTopicKey = (key: string): ParsedTopicKey => {
  const first = key.indexOf(KEY_DELIM);
  if (first === -1) return { subject: '', chapter: '', topic: key };
  const second = key.indexOf(KEY_DELIM, first + KEY_DELIM.length);
  if (second === -1) {
    return { subject: key.slice(0, first), chapter: key.slice(first + KEY_DELIM.length), topic: '' };
  }
  return {
    subject: key.slice(0, first),
    chapter: key.slice(first + KEY_DELIM.length, second),
    topic: key.slice(second + KEY_DELIM.length)
  };
};
