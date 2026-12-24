import rollDamage from "../../../lib/damage/roll-damage.mjs";
import { DamagePartsSchema } from "./lib/damage-parts-schema.mjs";

/**
 * @import CelestusActor from "../../documents/actor/actor.mjs";
 * @import ChatMessage from "@client/documents/chat-message.mjs";
 */

const {
  HTMLField,
  StringField,
  ArrayField,
  BooleanField,
  NumberField,
  SchemaField,
} = foundry.data.fields;

/**
 * Basic data model for items with no mechanical impact
 */
export default class SkillModel extends foundry.abstract.TypeDataModel {
  /** @inheritdoc */
  static defineSchema() {
    return {
      description: new HTMLField(),
      type: new StringField(),
      subtypes: new ArrayField(new StringField()),
      actions: new NumberField({ initial: 0, required: true }),
      focus: new NumberField({ initial: 0, required: true }),
      damageParts: DamagePartsSchema(),
      tags: new SchemaField({
        weapon: new BooleanField(),
        exhaust: new BooleanField({ initial: true }),
      }),
      exhausted: new BooleanField(),
    };
  }

  /** @type {string} */
  description = this.description;
  /** @type {'Magic' | 'Martial' | string} */
  type = this.type;
  /** @type {string[]} */
  subtypes = this.subtypes;
  /** @type {number} */
  actions = this.actions;
  /** @type {number} */
  focus = this.focus;
  /** @type {import("../../../_types").DamagePart[]} */
  damageParts = this.damageParts;
  /**
   * @type {{
   *  weapon: boolean;
   *  exhaust: boolean;
   * }}
   * */
  tags = this.tags;
  /** @type {boolean} */
  exhausted = this.exhausted;

  /** @returns {import("../../../_types").DamagePart[]} */
  get damage() {
    if (!this.tags.weapon) {
      return this.damageParts;
    }

    /** @type {CelestusActor} */
    const actor = this.parent?.parent;
    if (!actor) {
      console.warn("Attempting to get damage roll for item without actor.");
      return [];
    }

    return actor.system.weaponDamage;
  }

  /**
   * roll damage for skill
   * @param {import("../../../_types").DamageRollOptions} options
   * @returns {Promise<ChatMessage|undefined>}
   */
  rollDamage(options) {
    return rollDamage(this.damage, options);
  }
}
