import toSentenceCase from "../../../../lib/string/to-sentence-case.mjs";
import { numberToWordHBS } from "./format.mjs";
import { add, div, invert, mul, sub } from "./math.mjs";

const helpers = {
  invert,
  add,
  sub,
  mul,
  div,
  toWord: numberToWordHBS,
  toSentenceCase,
};

export default function registerHbsHelpers() {
  for (const [name, fn] of Object.entries(helpers)) {
    Handlebars.registerHelper(name, fn);
  }
}
