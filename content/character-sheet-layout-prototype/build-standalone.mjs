// Builds standalone.html from artifact/Main.dc.html.
//
// Main.dc.html only renders inside the claude.ai Design canvas, because its
// runtime (support.js) lives there. This script keeps the template and the
// logic verbatim and swaps that runtime for the small one below, so the result
// opens directly in a browser.
//
// Usage: node content/character-sheet-layout-prototype/build-standalone.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, "artifact", "Main.dc.html"), "utf8");

const pick = (pattern, label) => {
  const match = pattern.exec(source);
  if (!match) throw new Error(`Main.dc.html: ${label} not found`);
  return match;
};

const title = pick(/<title>([\s\S]*?)<\/title>/, "title")[1];
const lang = pick(/<html lang="([^"]+)">/, "lang")[1];
const component = pick(/<x-dc>([\s\S]*?)<\/x-dc>/, "<x-dc> template")[1];
const helmet = pick(/<helmet>([\s\S]*?)<\/helmet>/, "<helmet>")[1].trim();
const template = component.replace(/<helmet>[\s\S]*?<\/helmet>/, "").trim();
const script = pick(
  /<script type="text\/x-dc" data-dc-script data-props='([^']*)'>([\s\S]*?)<\/script>/,
  "logic script",
);
const props = JSON.parse(script[1]);
const logic = script[2].trim();

// Each declared tweak contributes its default; `$preview` is canvas metadata.
const defaults = Object.fromEntries(
  Object.entries(props)
    .filter(([name]) => !name.startsWith("$"))
    .map(([name, config]) => [name, config.default]),
);

const runtime = String.raw`
// Minimal stand-in for the Design canvas runtime: {{holes}}, <sc-for>, <sc-if>,
// event and ref attributes, and a setState that re-renders.
class DCLogic {
  constructor(props) {
    this.props = props || {};
  }
  setState(patch) {
    const next = typeof patch === "function" ? patch(this.state) : patch;
    this.state = { ...this.state, ...next };
    this.__render();
  }
  forceUpdate() {
    this.__render();
  }
}

function mountComponent(Component, props) {
  const root = document.getElementById("dc-root");
  const template = document.getElementById("dc-template").content;
  const WHOLE = /^\s*\{\{([^}]+)\}\}\s*$/;
  const HOLE = /\{\{([^}]+)\}\}/g;

  const lookup = (path, scope) => {
    const key = path.trim();
    if (key === "true") return true;
    if (key === "false") return false;
    if (key === "null") return null;
    if (/^-?\d+(\.\d+)?$/.test(key)) return Number(key);
    let value = scope;
    for (const part of key.split(".")) {
      if (value == null) return undefined;
      value = value[part];
    }
    return value;
  };
  const interpolate = (text, scope) =>
    text.replace(HOLE, (_, path) => {
      const value = lookup(path, scope);
      return value == null ? "" : String(value);
    });

  const build = (node, scope, parent) => {
    if (node.nodeType === Node.TEXT_NODE) {
      parent.appendChild(document.createTextNode(interpolate(node.nodeValue, scope)));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const tag = node.localName;
    if (tag === "sc-for") {
      const list = lookup(WHOLE.exec(node.getAttribute("list"))[1], scope) || [];
      const name = node.getAttribute("as");
      list.forEach((item, index) => {
        const inner = Object.create(scope);
        inner[name] = item;
        inner.$index = index;
        for (const child of node.childNodes) build(child, inner, parent);
      });
      return;
    }
    if (tag === "sc-if") {
      const match = WHOLE.exec(node.getAttribute("value") || "");
      if (match && lookup(match[1], scope)) {
        for (const child of node.childNodes) build(child, scope, parent);
      }
      return;
    }
    const element = document.createElementNS(node.namespaceURI, tag);
    for (const attribute of node.attributes) {
      const name = attribute.name;
      if (name.startsWith("hint-")) continue;
      const match = WHOLE.exec(attribute.value);
      if (!match) {
        element.setAttribute(name, interpolate(attribute.value, scope));
        continue;
      }
      const value = lookup(match[1], scope);
      if (name.startsWith("on")) {
        if (typeof value === "function") element.addEventListener(name.slice(2), value);
      } else if (name === "ref") {
        if (typeof value === "function") value(element);
      } else if (typeof value === "boolean") {
        if (name.startsWith("aria-")) element.setAttribute(name, String(value));
        else if (value) element.setAttribute(name, "");
      } else if (value != null) {
        element.setAttribute(name, String(value));
      }
    }
    for (const child of node.childNodes) build(child, scope, element);
    parent.appendChild(element);
  };

  // A re-render rebuilds the tree, so scroll offsets and focus are carried over.
  const pathOf = (element) => {
    const path = [];
    for (let node = element; node && node !== root; node = node.parentNode) {
      path.unshift(Array.prototype.indexOf.call(node.parentNode.children, node));
    }
    return path;
  };
  const atPath = (path) => path.reduce((node, index) => node && node.children[index], root);

  const instance = new Component(props);
  instance.__render = () => {
    const scrolled = [];
    for (const element of root.querySelectorAll("*")) {
      if (element.scrollTop || element.scrollLeft) {
        scrolled.push({ path: pathOf(element), tag: element.localName, top: element.scrollTop, left: element.scrollLeft });
      }
    }
    const active = root.contains(document.activeElement) ? pathOf(document.activeElement) : null;

    const fragment = document.createDocumentFragment();
    const scope = instance.renderVals();
    for (const child of template.childNodes) build(child, scope, fragment);
    root.replaceChildren(fragment);

    for (const entry of scrolled) {
      const element = atPath(entry.path);
      if (element && element.localName === entry.tag) {
        element.scrollTop = entry.top;
        element.scrollLeft = entry.left;
      }
    }
    if (active) {
      const element = atPath(active);
      if (element && typeof element.focus === "function") element.focus({ preventScroll: true });
    }
  };
  instance.__render();
  return instance;
}
`.trim();

const output = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<!-- Generated from artifact/Main.dc.html by build-standalone.mjs. Do not edit by hand. -->
${helmet}
</head>
<body>
<div id="dc-root"></div>
<template id="dc-template">
${template}
</template>
<script>
${runtime}

${logic}

mountComponent(Component, ${JSON.stringify(defaults)});
</script>
</body>
</html>
`;

writeFileSync(join(here, "standalone.html"), output);
console.log(`standalone.html written (${output.length} bytes)`);
