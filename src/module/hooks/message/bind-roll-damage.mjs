/**
 * @import { documents } from "@client/_module.mjs";
 */

/**
 *
 * @param {documents.ChatMessage} _message
 * @param {HTMLElement} html
 * @param {object?} context
 */
// eslint-disable-next-line no-unused-vars
function renderChatMessageHTML(_message, html, context) {
  html.querySelectorAll(".roll-damage").forEach((el) =>
    el.addEventListener("click", async (event) => {
      const uuid = event.currentTarget?.dataset.itemUuid;
      const damageMode = event.currentTarget?.dataset.damageMode || undefined;
      const item = await fromUuid(uuid);
      if (!item)
        return ui.notifications.warn("Unable to find item with uuid " + uuid);
      return item.system.rollDamage(damageMode);
    }),
  );
}

export default function bindRollDamage() {
  Hooks.on("renderChatMessageHTML", renderChatMessageHTML);
}
