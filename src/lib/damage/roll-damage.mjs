import DamagePrompt from "../../module/applications/dialogs/damage/damage-prompt.mjs";
import systemPath from "../system-path.mjs";

const { renderTemplate } = foundry.applications.handlebars;

/**
 * @import { Roll } from "@client/dice/_module.mjs";
 * @import ChatMessage from "@client/documents/chat-message.mjs";
 */

/**
 * Helper function to resolve damage part's current type
 * @param {import("../../_types").DamagePart} part
 */
function damageType(part) {
  return part.current ?? part.types[0];
}

/**
 *
 * @param {import("../../_types").DamagePart[]} damageParts
 * @param {import("../../_types").DamageRollOptions} options
 * @returns {Promise<ChatMessage|undefined>}
 */
export default async function rollDamage(damageParts, options) {
  /** @type {import("../../_types").DamageType[]} */
  if (options?.prompt !== false) {
    const damageInfo = await DamagePrompt.promptDamageParts(damageParts);
    damageParts = [...damageInfo.damageParts, ...damageInfo.additionalDamage];
  }

  // Merge all damage types
  /** @type {Map<import("../../_types").DamageType, import("../../_types").DamagePart[]} */
  const partsByType = new Map();
  for (const part of damageParts) {
    const existing = partsByType.get(damageType(part));
    if (existing) {
      existing.push(part.formula);
    } else {
      partsByType.set(damageType(part), [part.formula]);
    }
  }

  const allDiceParts = [];

  // Create rolls and evaluate rolls for each damage type
  /** @type {Roll} */
  const rolls = [];
  for (const [damageType, formulas] of partsByType.entries()) {
    const partString = formulas.reduce(
      (res, curr, index) =>
        index === 0 ? `${res}${curr}` : `${res} + ${curr}`,
      "",
    );

    const typeMeta = CELESTUS.damageTypes[damageType];

    const localizedType = CELESTUS.damageTypes[damageType]?.label
      ? _loc(CELESTUS.damageTypes[damageType]?.label)
      : damageType;

    // still want to assign damage type to rolls for integrations like dice so nice
    const stringWithRollTypes = partString.replace(
      /[0-9]*d\w+/g,
      (val) => val + `[${localizedType}]`,
    );
    const roll = await new Roll(stringWithRollTypes).evaluate();
    const parts = roll.dice.map((d) => d.getTooltipData());
    allDiceParts.push(...parts);
    const tooltip = await renderTemplate("templates/dice/tooltip.hbs", {
      parts,
    });
    rolls.push({
      roll,
      type: damageType,
      typeLabel: localizedType,
      typeMeta,
      tooltip,
    });
  }

  const tooltip = await renderTemplate("templates/dice/tooltip.hbs", {
    parts: allDiceParts,
  });

  const total = rolls.reduce((res, r) => res + r.roll._total, 0);
  const context = {
    rolls: rolls,
    total,
    totalFormula: rolls.map((roll) => roll.roll.formula).join(" + "),
    tooltip,
  };

  try {
    const content = await renderTemplate(
      systemPath("templates/rolls/damage/damage-breakdown.hbs"),
      context,
    );

    const chatMessageData = {
      rolls: rolls.map((roll) => roll.roll),
      content,
    };

    return ChatMessage.create(
      ChatMessage.applyMode(
        chatMessageData,
        game.settings.get("core", "messageMode"),
      ),
    );
  } catch (err) {
    console.error(err);
  }
}
