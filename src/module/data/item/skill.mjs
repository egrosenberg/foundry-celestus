import { DamagePartsSchema } from "./lib/damage-parts-schema.mjs";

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
        weapon: new BooleanField({}),
        exhaust: new BooleanField({ initial: true }),
      }),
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
}
