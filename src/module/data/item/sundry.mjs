const { HTMLField } = foundry.data.fields;

/**
 * Basic data model for items with no mechanical impact
 */
export default class SundryModel extends foundry.abstract.TypeDataModel {
  /** @inheritdoc */
  static defineSchema() {
    return {
      description: new HTMLField(),
    };
  }

  /**
   * @type {string}
   */
  description = this.description;
}
