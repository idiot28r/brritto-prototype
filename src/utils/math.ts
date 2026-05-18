import katex from 'katex';
import 'katex/dist/katex.min.css';

export const cleanText = (t: string) => {
  if (!t) return "";
  return t.replace(/^[\d\u09E6-\u09EF]+[\s.\u0964\)]+\s*/, "").trim();
};

export const renderMath = (text: string) => {
  if (!text) return "";
  const cleaned = cleanText(text);
  let res = cleaned.replace(/\$\$(.*?)\$\$/gs, (_, m) => katex.renderToString(m, { displayMode: true, throwOnError: false }));
  res = res.replace(/\\\[(.*?)\\\]/gs, (_, m) => katex.renderToString(m, { displayMode: true, throwOnError: false }));
  res = res.replace(/\$(.*?)\$/g, (_, m) => katex.renderToString(m, { displayMode: false, throwOnError: false }));
  res = res.replace(/\\\((.*?)\\\)/g, (_, m) => katex.renderToString(m, { displayMode: false, throwOnError: false }));
  return res;
};
