export interface SubjectTokens {
  /** Strong accent — used for inline Q-number, header pip, links */
  accent: string;
  /** Solid card background = surface-2 mixed with 10% of the subject color */
  cardBg: string;
  /** Faint chip background (15% of accent on dark) */
  bg: string;
  /** Readable text color for the subject chip */
  text: string;
}

// surface-2 = #161821
const SURFACE2 = { r: 0x16, g: 0x18, b: 0x21 };

function rgbFromHex(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16)
  };
}

function mix(hex: string, alpha: number): string {
  const c = rgbFromHex(hex);
  return `rgb(${Math.round(SURFACE2.r * (1 - alpha) + c.r * alpha)},${Math.round(
    SURFACE2.g * (1 - alpha) + c.g * alpha
  )},${Math.round(SURFACE2.b * (1 - alpha) + c.b * alpha)})`;
}

function lighten(hex: string, amount: number): string {
  const { r, g, b } = rgbFromHex(hex);
  const t = (c: number) => Math.round(c + (255 - c) * amount);
  return `rgb(${t(r)},${t(g)},${t(b)})`;
}

function alpha(hex: string, a: number): string {
  const { r, g, b } = rgbFromHex(hex);
  return `rgba(${r},${g},${b},${a})`;
}

const make = (accent: string): SubjectTokens => ({
  accent,
  cardBg: mix(accent, 0.1),
  bg: alpha(accent, 0.15),
  text: lighten(accent, 0.45)
});

// Hue-rotated palette — same as before but exposed via the new `cardBg` token.
export const SUBJECT_COLORS: Record<string, SubjectTokens> = {
  Physics: make('#60A5FA'),
  Chemistry: make('#34D399'),
  Math: make('#FBBF24'),
  Mathematics: make('#FBBF24'),
  Biology: make('#F472B6'),
  English: make('#A78BFA'),
  Bangla: make('#FB7185'),
  Bengali: make('#FB7185'),
  GK: make('#94A3B8'),
  Science: make('#22D3EE'),
  Accounting: make('#84CC16'),
  Business: make('#FACC15'),
  'Business Entrepreneurship': make('#EAB308'),
  Civics: make('#C084FC'),
  Economics: make('#06B6D4'),
  'Finance and Banking': make('#0EA5E9'),
  Geography: make('#14B8A6'),
  History: make('#F97316'),
  ICT: make('#818CF8'),
  Values: make('#EF4444')
};

export const FALLBACK_SUBJECT_COLOR: SubjectTokens = make('#94A3B8');

export const subjectColor = (subject?: string): SubjectTokens => {
  if (!subject) return FALLBACK_SUBJECT_COLOR;
  return SUBJECT_COLORS[subject] || FALLBACK_SUBJECT_COLOR;
};

export const QUESTION_TYPE_OPTIONS = ['MCQ', 'SQ'];
