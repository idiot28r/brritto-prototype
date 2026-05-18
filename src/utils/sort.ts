import { Question } from '../types/question';

export function sortQuestions(qs: Question[]): Question[] {
  return [...qs].sort((a, b) => {
    if (a.institution !== b.institution) return String(a.institution || '').localeCompare(String(b.institution || ''));
    const yearA = Number(String(a.year || '').split('-')[0]);
    const yearB = Number(String(b.year || '').split('-')[0]);
    if (yearA !== yearB) return yearB - yearA;
    if (a.subject !== b.subject) return String(a.subject || '').localeCompare(String(b.subject || ''));
    if (a.type !== b.type) return String(a.type || '').localeCompare(String(b.type || ''));
    return Number(a.serial || 0) - Number(b.serial || 0);
  });
}
