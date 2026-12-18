import { buildDamageString } from "../../../../lib/damage/buildDamageString.mjs";
import systemPath from "../../../../lib/systemPath.mjs";
import C_CONST from "../../../const.mjs";

/**
 * @import { DamageType, DamagePart} "../../../../_types"
 * @import {ApplicationFormConfiguration} from "@client/applications/_types.mjs"
 */

const { api } = foundry.applications;

export default class DamagePrompt extends api.HandlebarsApplicationMixin(
  api.ApplicationV2,
) {
  // Manually redefining for type def
  /**
   * The HTMLElement which renders this Application into the DOM.
   * @type {HTMLElement}
   */
  get element() {
    return super.element;
  }

  /** @inheritdoc */
  static DEFAULT_OPTIONS = {
    classes: ["celestus"],
    tag: "form",
    form: {
      submitOnChange: false,
      closeOnSubmit: true,
    },
    scrollY: [".sheet"],
    window: {
      resizable: true,
    },
    dragDrop: [{ dragSelector: ".draggable" }],
    position: {
      width: 400,
      height: "auto",
    },
  };

  static TABS = {
    primary: {
      tabs: [{ id: "overrides", label: "CELESTUS.SHEET.Labels.Tabs.info" }],
    },
  };

  static PARTS = {
    overrides: {
      template: systemPath(
        "templates/prompts/damage-type-select-prompt/damage-type-select-prompt.hbs",
      ),
    },
  };

  /**
   * @type {DamagePart[]}
   */
  damageParts = [];
  /**
   * @type {{ formula: string, current: DamageType }[]}
   */
  additionalDamage = [];
  /**
   * @type {({additionalDamage: DamagePart[], damageParts: DamagePart[] }) => unknown}
   */
  onSubmit = () => {};
  /**
   * @type {boolean}
   */
  overrideMode = false;

  /**
   * @inheritdoc
   */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);

    Object.assign(context, {
      gm: game.user.isGM,
      config: CELESTUS,
      sysId: C_CONST.systemID,
      damageParts: this.damageParts.map((part) => ({
        ...part,
        types: part.types.map((t) => ({ ...CELESTUS.damageTypes[t], key: t })),
      })),
      overrideMode: this.overrideMode,
      additionalDamage: this.additionalDamage,
    });

    return context;
  }

  /** @inheritdoc */
  async _onRender(context, options) {
    await super._onRender(context, options);

    this.element.querySelectorAll(".toggle-override").forEach((el) =>
      el.addEventListener("click", () => {
        this.overrideMode = !this.overrideMode;
        this.render();
      }),
    );
    this.element
      .querySelectorAll(".add-additional-damage")
      .forEach((el) =>
        el.addEventListener("click", () => this._addAdditionalDamage()),
      );
    this.element.querySelectorAll(".update-additional-damage").forEach((el) =>
      el.addEventListener("change", (ev) => {
        const key = ev.currentTarget.dataset.key;
        const index = ev.currentTarget.dataset.index;
        console.log("changing", { [key]: ev.currentTarget.value });
        this._updateAdditionalDamage(index, { [key]: ev.currentTarget.value });
      }),
    );
    this.element.querySelectorAll(".remove-additional-damage").forEach((el) =>
      el.addEventListener("click", (ev) => {
        const index = ev.currentTarget.dataset.index;
        this._removeAdditionalDamage(index);
      }),
    );
    this.element.querySelectorAll(".update-damage-part").forEach((el) =>
      el.addEventListener("change", (ev) => {
        const key = ev.currentTarget.dataset.key;
        const index = ev.currentTarget.dataset.index;
        console.log("changing", { [key]: ev.currentTarget.value });
        this._updateDamagePart(index, { [key]: ev.currentTarget.value });
      }),
    );
  }

  /**
   *
   * @param {ApplicationFormConfiguration} formConfig
   * @param {Event | SubmitEvent} event
   */
  async _onSubmitForm(formConfig, event) {
    this.onSubmit({
      additionalDamage: this.additionalDamage.map((part) => ({
        ...part,
        types: [part.current],
      })),
      damageParts: this.damageParts,
    });
    // event.preventDefault();
    await super._onSubmitForm(formConfig, event);
  }

  /**
   * Prompts user to customize damage parts before a roll
   * @param {DamagePart[]} damageParts
   * @returns {Promise<{
   *  damageParts: DamagePart[],
   *  additionalDamage: DamagePart[]
   * }>}
   */
  static async promptDamageParts(damageParts) {
    const parts = await new Promise((resolve) =>
      new DamagePrompt().promptWithOptions({
        damageParts,
        onSubmit: resolve,
      }),
    );
    const formula = buildDamageString(parts);
    await new foundry.dice.Roll(formula).toMessage();
  }

  /**
   *
   * @param {{
   *    damageParts: DamagePart[],
   *    onSubmit: (overrides: DamageType[]) => unknown,
   * }} options
   */
  async promptWithOptions(options) {
    this.damageParts =
      options?.damageParts?.map((part) => ({
        ...part,
        current: part.types[0],
      })) ?? [];
    this.onSubmit = options?.onSubmit;
    return this.render(true);
  }

  _addAdditionalDamage() {
    this.additionalDamage.push({ formula: "", current: "physical" });
    return this.render();
  }
  /**
   * Removes an entry from the bonus damage array
   * @param {number} index
   */
  _removeAdditionalDamage(index) {
    this.additionalDamage.splice(index, 1);
    return this.render();
  }
  /**
   * updates an entry from the bonus damage array
   * @param {number} index
   * @param {{formula?: string, current?: DamageType}} payload
   */
  _updateAdditionalDamage(index, payload) {
    console.log(index, this.additionalDamage[index]);
    if (!this.additionalDamage[index]) return;
    this.additionalDamage[index] = {
      ...this.additionalDamage[index],
      ...payload,
    };
    return this.render();
  } /**
   * updates an entry from the bonus damage array
   * @param {number} index
   * @param {{formula?: string, current?: DamageType}} payload
   */
  _updateDamagePart(index, payload) {
    console.log(index, this.damageParts[index]);
    if (!this.damageParts[index]) return;
    this.damageParts[index] = {
      ...this.damageParts[index],
      ...payload,
    };
    return this.render();
  }
}
