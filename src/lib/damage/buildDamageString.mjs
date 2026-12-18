/**
 * @import { DamagePart, DamageType } from "../../_types"
 */

/**
 * Generates a roll string from damage parts
 * @param {{ damageParts: DamagePart[], additionalDamage?: DamagePart[] }} options
 * @returns {string}
 */
export function buildDamageString(options) {
  const damageParts = options.damageParts;
  const additionalDamage = options.additionalDamage ?? [];

  let res = "";

  const parts = [...damageParts, ...additionalDamage];

  for (const i in parts) {
    if (i !== "0") res += " + ";

    const part = damageParts[i];
    const damageType = part.current ?? part.types[0];

    res += part.formula.replace(
      /[0-9]*d[0-9]+/gi,
      (val) => val + `[${damageType}]`,
    );
  }

  return res;
}
