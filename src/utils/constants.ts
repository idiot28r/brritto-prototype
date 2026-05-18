export const SUBJECT_COLORS: Record<string, { bg: string; text: string; accent: string }> = {
  Physics:   { bg: 'rgba(66, 165, 245, 0.16)', text: '#90caf9', accent: '#42a5f5' },
  Chemistry: { bg: 'rgba(102, 187, 106, 0.16)', text: '#a5d6a7', accent: '#66bb6a' },
  Math:      { bg: 'rgba(255, 167, 38, 0.16)', text: '#ffcc80', accent: '#ffa726' },
  Biology:   { bg: 'rgba(236, 64, 122, 0.16)', text: '#f48fb1', accent: '#ec407a' },
  English:   { bg: 'rgba(139, 92, 246, 0.18)', text: '#c4b5fd', accent: '#8b5cf6' },
  Bengali:   { bg: 'rgba(244, 114, 182, 0.16)', text: '#f9a8d4', accent: '#ec4899' },
  GK:        { bg: 'rgba(148, 163, 184, 0.18)', text: '#cbd5e1', accent: '#94a3b8' },
  Science:   { bg: 'rgba(34, 211, 238, 0.16)', text: '#a5f3fc', accent: '#22d3ee' }
};

export const FALLBACK_SUBJECT_COLOR = { bg: 'rgba(148, 163, 184, 0.18)', text: '#cbd5e1', accent: '#94a3b8' };

export const subjectColor = (subject?: string) => {
  if (!subject) return FALLBACK_SUBJECT_COLOR;
  return SUBJECT_COLORS[subject] || FALLBACK_SUBJECT_COLOR;
};

export const QUESTION_TYPE_OPTIONS = ['MCQ', 'SQ'];
