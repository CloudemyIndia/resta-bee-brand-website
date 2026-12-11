export function absoluteWebUrl(value: string | undefined) {
  if (
    !value ||
    !/^https?:\/\//i.test(value) ||
    /[\u0000-\u0020\u007f\\]/.test(value)
  )
    return undefined;
  const url = URL.parse(value);
  return url && !url.username && !url.password ? url : undefined;
}

export function isContentUrl(value: string, kind: "link" | "image") {
  if (!value || /[\u0000-\u0020\u007f\\]/.test(value)) return false;
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(value)?.[1]?.toLowerCase();
  if (!scheme) return !value.startsWith("//");
  if (scheme === "http" || scheme === "https") {
    return (
      Boolean(absoluteWebUrl(value)) && (kind === "link" || scheme === "https")
    );
  }
  return kind === "image"
    ? scheme === "https"
    : ["https", "http", "mailto", "tel"].includes(scheme);
}

interface AstroArticleNode {
  type?: string;
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  attrs?: Record<string, unknown>;
  content?: AstroArticleNode[];
}

function astroRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export const astroRichBlockPrefix = "[layer-block-v1]";

const tags = {
  paragraph: "p",
  blockquote: "blockquote",
  bulletList: "ul",
  orderedList: "ol",
  listItem: "li",
  table: "table",
  tableRow: "tr",
  tableCell: "td",
  tableHeader: "th",
} as const;
const blocks = new Set([
  "blockquote",
  "bulletList",
  "orderedList",
  "codeBlock",
  "horizontalRule",
  "heading",
  "image",
  "table",
]);

const nodeTypes = new Set([
  ...blocks,
  ...Object.keys(tags),
  "text",
  "hardBreak",
]);
const markTypes = new Set(["bold", "italic", "code", "strike", "link"]);

function validNode(value: unknown, depth = 0): value is AstroArticleNode {
  if (
    depth > 64 ||
    !astroRecord(value) ||
    typeof value.type !== "string" ||
    !nodeTypes.has(value.type)
  )
    return false;
  if (value.type === "text" && (typeof value.text !== "string" || !value.text))
    return false;
  if (value.attrs != null && !astroRecord(value.attrs)) return false;
  if (
    value.marks != null &&
    (!Array.isArray(value.marks) ||
      !value.marks.every(
        (mark) =>
          astroRecord(mark) &&
          typeof mark.type === "string" &&
          markTypes.has(mark.type),
      ))
  )
    return false;
  return (
    value.content == null ||
    (Array.isArray(value.content) &&
      value.content.every((child) => validNode(child, depth + 1)))
  );
}

export function readAstroRichBlock(
  value: unknown,
): AstroArticleNode | undefined {
  if (typeof value !== "string" || !value.startsWith(astroRichBlockPrefix))
    return;
  try {
    const node: unknown = JSON.parse(value.slice(astroRichBlockPrefix.length));
    if (validNode(node) && node.type && blocks.has(node.type)) return node;
  } catch {
    return;
  }
}

function escape(value: unknown) {
  return typeof value === "string"
    ? value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
    : "";
}

// Render a validated set of node types. Text and attributes are always escaped.
export function renderAstroRichBlock(
  node: AstroArticleNode,
  depth = 0,
): string {
  if (!node || typeof node !== "object" || depth > 64) return "";
  const children = Array.isArray(node.content) ? node.content : [];
  if (node.type === "text") {
    let result = escape(node.text);
    for (const mark of Array.isArray(node.marks) ? node.marks : []) {
      const tag =
        mark?.type === "bold"
          ? "strong"
          : mark?.type === "italic"
            ? "em"
            : mark?.type === "strike"
              ? "s"
              : mark?.type === "code"
                ? "code"
                : undefined;
      if (tag) result = `<${tag}>${result}</${tag}>`;
      else if (
        mark?.type === "link" &&
        typeof mark.attrs?.href === "string" &&
        isContentUrl(mark.attrs.href, "link")
      )
        result = `<a href="${escape(mark.attrs.href)}">${result}</a>`;
    }
    return result;
  }
  if (node.type === "hardBreak") return "<br>";
  if (node.type === "horizontalRule") return "<hr>";
  if (node.type === "image") {
    const src = node.attrs?.src;
    if (typeof src !== "string" || !isContentUrl(src, "image")) return "";
    return `<img src="${escape(src)}" alt="${escape(node.attrs?.alt)}">`;
  }
  if (node.type === "codeBlock") {
    const language = node.attrs?.language;
    const codeClass =
      typeof language === "string" && /^[a-z\d_+-]+$/i.test(language)
        ? ` class="language-${language}"`
        : "";
    return `<pre><code${codeClass}>${children.map((child) => escape(child?.text)).join("")}</code></pre>`;
  }
  const contents = children
    .map((child) => renderAstroRichBlock(child, depth + 1))
    .join("");
  if (node.type === "heading") {
    const level = node.attrs?.level;
    const tag = level === 4 || level === 5 || level === 6 ? `h${level}` : "h3";
    return `<${tag}>${contents}</${tag}>`;
  }
  if (typeof node.type !== "string" || !Object.hasOwn(tags, node.type))
    return "";
  const tag = tags[node.type as keyof typeof tags];
  const start = node.attrs?.start;
  const span = ["colspan", "rowspan"]
    .filter((name) => {
      const size = node.attrs?.[name];
      return (
        (tag === "td" || tag === "th") &&
        typeof size === "number" &&
        Number.isSafeInteger(size) &&
        size > 1
      );
    })
    .map((name) => ` ${name}="${node.attrs?.[name]}"`)
    .join("");
  const attrs =
    tag === "ol" &&
    typeof start === "number" &&
    Number.isSafeInteger(start) &&
    start !== 1
      ? ` start="${start}"`
      : span;
  return `<${tag}${attrs}>${tag === "table" ? "<tbody>" + contents + "</tbody>" : contents}</${tag}>`;
}
