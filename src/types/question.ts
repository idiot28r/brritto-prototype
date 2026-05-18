export interface Question {
  id: string;
  serial?: string | number;
  type: 'mcq' | 'sq';
  institution: string;
  year: string | number;
  subject: string;
  topic?: string;
  question?: string;
  options?: string[];
  answer_index?: number;
  explanation?: string;
  stimulus?: string;
  parts?: { label: string; question: string; mark: number }[];
  solution?: string;
  hidden?: boolean;
}
