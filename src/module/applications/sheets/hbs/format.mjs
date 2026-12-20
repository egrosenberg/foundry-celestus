import { numberToWord } from "../../../../lib/number/number-to-word.mjs";

export function numberToWordHBS(n) {
  const number = Number(n);
  if (isNaN(number)) return "";
  return numberToWord(n);
}
