const STYLE_ID = "screenshot-mode-plusplus-editor-style";
const HOST_ATTRIBUTE = "data-screenshot-editor";

function createStyleText(scope: string): string {
  const prefix = scope === "" ? "" : `${scope} `;
  const rootSelector =
    scope === ""
      ? ".c-editor-http-request,\n.c-editor-http-response"
      : `${scope}.c-editor-http-request,\n${scope} .c-editor-http-request,\n${scope}.c-editor-http-response,\n${scope} .c-editor-http-response`;

  return `
${rootSelector} {
  height: 100% !important;
  border-radius: 0 !important;
}
${prefix}.c-card {
  display: flex !important;
  flex-direction: column !important;
  width: 100% !important;
  height: 100% !important;
}
${prefix}.c-card__header,
${prefix}.c-editor-http-request__header,
${prefix}.c-editor-http-response__header {
  display: none !important;
}
${prefix}.c-card__footer,
${prefix}.c-editor-http-request__footer,
${prefix}.c-editor-http-response__footer {
  display: none !important;
}
${prefix}.c-card__body {
  display: flex !important;
  flex: 1 1 0% !important;
  min-height: 0 !important;
}
${prefix}.c-editor-http-request__body,
${prefix}.c-editor-http-response__body {
  flex: 1 1 0% !important;
  min-height: 0 !important;
  width: 100% !important;
  height: 100% !important;
}`;
}

function createStyle(scope: string): HTMLStyleElement {
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = createStyleText(scope);
  return style;
}

export function mountEditor(
  container: HTMLElement,
  element: HTMLElement,
): void {
  element.style.height = "100%";
  element.style.width = "100%";
  container.replaceChildren(element);

  const root = element.shadowRoot;
  if (root === null) {
    element.setAttribute(HOST_ATTRIBUTE, "");
    container.appendChild(createStyle(`[${HOST_ATTRIBUTE}]`));
    return;
  }

  if (root.getElementById(STYLE_ID) === null) {
    root.appendChild(createStyle(""));
  }
}
