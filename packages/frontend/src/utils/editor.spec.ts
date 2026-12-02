import { afterEach, describe, expect, it, vi } from "vitest";

import { mountEditor } from "./editor";

interface FakeStyleElement {
  id: string;
  textContent: HTMLStyleElement["textContent"];
}

interface FakeShadowRoot {
  children: FakeStyleElement[];
  getElementById: (
    id: string,
  ) => FakeStyleElement | ReturnType<ShadowRoot["getElementById"]>;
  appendChild: (node: FakeStyleElement) => FakeStyleElement;
}

interface FakeElement {
  style: { height: string; width: string };
  shadowRoot: FakeShadowRoot | HTMLElement["shadowRoot"];
  attributes: Record<string, string>;
  setAttribute: (name: string, value: string) => void;
}

interface FakeContainer {
  children: unknown[];
  replaceChildren: (...nodes: unknown[]) => void;
  appendChild: (node: unknown) => unknown;
}

function createFakeContainer(): FakeContainer {
  const container: FakeContainer = {
    children: [],
    replaceChildren: (...nodes: unknown[]) => {
      container.children = [...nodes];
    },
    appendChild: (node: unknown) => {
      container.children.push(node);
      return node;
    },
  };
  return container;
}

function createFakeShadowRoot(): FakeShadowRoot {
  const root: FakeShadowRoot = {
    children: [],
    getElementById: (id: string) =>
      root.children.find((child) => child.id === id) ?? null,
    appendChild: (node: FakeStyleElement) => {
      root.children.push(node);
      return node;
    },
  };
  return root;
}

function createFakeElement(shadowRoot?: FakeShadowRoot): FakeElement {
  const element: FakeElement = {
    style: { height: "", width: "" },
    shadowRoot: shadowRoot ?? null,
    attributes: {},
    setAttribute: (name: string, value: string) => {
      element.attributes[name] = value;
    },
  };
  return element;
}

describe("mountEditor", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("injects shadow DOM styles hiding both Caido 0.60+ and legacy editor headers and footers", () => {
    vi.stubGlobal("document", {
      createElement: () => ({ id: "", textContent: "" }),
    });

    const container = createFakeContainer();
    const shadowRoot = createFakeShadowRoot();
    const element = createFakeElement(shadowRoot);

    mountEditor(
      container as unknown as HTMLElement,
      element as unknown as HTMLElement,
    );

    expect(element.style.height).toBe("100%");
    expect(element.style.width).toBe("100%");
    expect(container.children).toEqual([element]);
    expect(shadowRoot.children).toHaveLength(1);

    const css = shadowRoot.children[0]?.textContent ?? "";
    expect(css).toContain(".c-card__header");
    expect(css).toContain(".c-editor-http-request__header");
    expect(css).toContain(".c-editor-http-response__header");
    expect(css).toContain(".c-card__footer");
    expect(css).toContain(".c-editor-http-request__footer");
    expect(css).toContain(".c-editor-http-response__footer");
    expect(css).toContain("display: none !important;");
    expect(css).toContain("border-radius: 0 !important;");
    expect(css).not.toContain(":host");

    mountEditor(
      container as unknown as HTMLElement,
      element as unknown as HTMLElement,
    );
    expect(shadowRoot.children).toHaveLength(1);
  });

  it("scopes injected styles to the host attribute when no shadowRoot exists", () => {
    vi.stubGlobal("document", {
      createElement: () => ({ id: "", textContent: "" }),
    });

    const container = createFakeContainer();
    const element = createFakeElement();

    mountEditor(
      container as unknown as HTMLElement,
      element as unknown as HTMLElement,
    );

    expect(element.attributes["data-screenshot-editor"]).toBe("");
    expect(container.children).toHaveLength(2);

    const style = container.children[1] as FakeStyleElement;
    const css = style.textContent ?? "";
    expect(css).toContain(
      "[data-screenshot-editor] .c-editor-http-request__header",
    );
    expect(css).toContain(
      "[data-screenshot-editor] .c-editor-http-response__header",
    );
    expect(css).toContain(
      "[data-screenshot-editor] .c-editor-http-request__footer",
    );
    expect(css).toContain(
      "[data-screenshot-editor] .c-editor-http-response__footer",
    );
    expect(css).toContain("[data-screenshot-editor].c-editor-http-request");
    expect(css).toContain("[data-screenshot-editor].c-editor-http-response");
  });
});
