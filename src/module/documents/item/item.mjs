import systemPath from "../../../lib/system-path.mjs";

const TextEditor = foundry.applications.ux.TextEditor.implementation;

export default class CelestusItem extends foundry.documents.Item {
  async roll() {
    const path = systemPath(`templates/rolls/${this.type}-roll.hbs`);
    const fallbackPath = systemPath("templates/rolls/default-item-roll.hbs");
    const msgData = {
      owner: this.parent?.name,
      ownerPortrait: this.parent?.prototypeToken?.texture.src,
      user: game.user.name,
      name: this.name,
      flavor: this.system.description,
      portrait: this.img,
      item: this,
      system: this.system,
      config: CONFIG.CELESTUS,
    };
    let msg = "";
    try {
      msg = await foundry.applications.handlebars.renderTemplate(path, msgData);
    } catch {
      msg = await foundry.applications.handlebars.renderTemplate(
        fallbackPath,
        msgData,
      );
    }
    // do text enrichment
    msg = await TextEditor.enrichHTML(msg, {
      // Only show secret blocks to owner
      secrets: this.isOwner,
      async: true,
      rollData: this.getRollData(),
    });
    const chatMessageData = {
      content: msg,
      system: {
        type: "roll",
        actorID: this.parent?.uuid,
      },
    };

    await ChatMessage.create(
      ChatMessage.applyMode(
        chatMessageData,
        game.settings.get("core", "messageMode"),
      ),
    );
  }

  /**
   * prepare data object for rolls
   * @override
   */
  getRollData() {
    // populate with system data
    const rollData = { ...super.getRollData() };
    rollData.config = CELESTUS;

    // add actor's roll data
    if (this.actor) {
      rollData.actor = this.actor.getRollData();
    }

    return rollData;
  }
}
