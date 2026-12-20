export default function toSentenceCase(str) {
  const string = String(str);
  if (!string.length) return 0;
  return string[0].toUpperCase() + string.slice(1);
}
