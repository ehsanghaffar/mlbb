"use client";

import { Fragment, type ReactNode } from "react";
import { cn } from "@mlbb/shared/utils";

/**
 * Lightweight Markdown → React renderer for chat bubbles.
 *
 * Safe by construction: every text run is emitted as a React text node, so
 * React escapes it and no `dangerouslySetInnerHTML` path exists. Supports the
 * subset the assistant is prompted to use: headings, lists, emphasis, code,
 * quotes, links.
 */

/** Nesting cap for emphasis; guards against pathological `***…***` input. */
const MAX_INLINE_DEPTH = 3;

function renderInline(text: string, keyPrefix: string, depth = 0): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Links, inline code, bold, italic — applied left-to-right
  const pattern =
    /(`[^`]+`)|(\*\*[^*]+\*\*)|(__[^_]+__)|(\*[^*]+\*)|(_[^_]+_)|(\[[^\]]+\]\([^)]+\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let part = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`${keyPrefix}-t-${part++}`}>
          {text.slice(lastIndex, match.index)}
        </Fragment>,
      );
    }

    const [full, code, boldA, boldB, italicA, italicB, link] = match;
    const canNest = depth < MAX_INLINE_DEPTH;

    if (code) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${part++}`}
          className="rounded bg-dc-raised px-1.5 py-0.5 font-mono text-[0.85em] text-dc-amber"
          dir="ltr"
        >
          {code.slice(1, -1)}
        </code>,
      );
    } else if (boldA || boldB) {
      const inner = (boldA ?? boldB)!.slice(2, -2);
      nodes.push(
        <strong
          key={`${keyPrefix}-b-${part++}`}
          className="font-semibold text-dc-sand"
        >
          {canNest
            ? renderInline(inner, `${keyPrefix}-bi-${part}`, depth + 1)
            : inner}
        </strong>,
      );
    } else if (italicA || italicB) {
      const inner = (italicA ?? italicB)!.slice(1, -1);
      nodes.push(
        <em key={`${keyPrefix}-i-${part++}`} className="italic text-dc-sand/90">
          {canNest
            ? renderInline(inner, `${keyPrefix}-ii-${part}`, depth + 1)
            : inner}
        </em>,
      );
    } else if (link) {
      const linkMatch = link.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const label = linkMatch[1]!;
        const href = linkMatch[2]!;
        const safe =
          href.startsWith("http://") ||
          href.startsWith("https://") ||
          href.startsWith("/");
        if (safe) {
          nodes.push(
            <a
              key={`${keyPrefix}-a-${part++}`}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="text-dc-amber underline underline-offset-2 hover:text-dc-amber-deep"
            >
              {label}
            </a>,
          );
        } else {
          nodes.push(
            <Fragment key={`${keyPrefix}-u-${part++}`}>{full}</Fragment>,
          );
        }
      }
    }

    lastIndex = match.index + full.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <Fragment key={`${keyPrefix}-t-${part++}`}>
        {text.slice(lastIndex)}
      </Fragment>,
    );
  }

  return nodes;
}

type Block =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "code"; lang: string; code: string }
  | { type: "quote"; text: string }
  | { type: "hr" };

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]!;

    if (line.trim() === "") {
      i += 1;
      continue;
    }

    if (/^---+$/.test(line.trim()) || /^\*\*\*+$/.test(line.trim())) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const lang = fence[1] ?? "";
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i]!.startsWith("```")) {
        codeLines.push(lines[i]!);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: "code", lang, code: codeLines.join("\n") });
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1]!.length as 1 | 2 | 3,
        text: heading[2]!.trim(),
      });
      i += 1;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i]!)) {
        quoteLines.push(lines[i]!.replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ type: "quote", text: quoteLines.join("\n") });
      continue;
    }

    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i]!)) {
        items.push(lines[i]!.replace(/^[-*•]\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i]!)) {
        items.push(lines[i]!.replace(/^\d+[.)]\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const para: string[] = [line];
    i += 1;
    while (
      i < lines.length &&
      lines[i]!.trim() !== "" &&
      !/^#{1,3}\s+/.test(lines[i]!) &&
      !/^```/.test(lines[i]!) &&
      !/^>\s?/.test(lines[i]!) &&
      !/^[-*•]\s+/.test(lines[i]!) &&
      !/^\d+[.)]\s+/.test(lines[i]!) &&
      !/^---+$/.test(lines[i]!.trim())
    ) {
      para.push(lines[i]!);
      i += 1;
    }
    blocks.push({ type: "paragraph", text: para.join("\n") });
  }

  return blocks;
}

const headingClass: Record<1 | 2 | 3, string> = {
  1: "text-base font-bold text-dc-sand",
  2: "text-[0.95rem] font-bold text-dc-sand",
  3: "text-sm font-semibold text-dc-sand",
};

export function ChatMarkdown({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  const blocks = parseBlocks(content.trim());

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div
      dir="auto"
      className={cn(
        "chat-md space-y-2.5 text-sm leading-7 text-dc-sand/90",
        className,
      )}
    >
      {blocks.map((block, index) => {
        const key = `b-${index}`;

        switch (block.type) {
          case "heading": {
            const Tag = `h${block.level}` as "h1" | "h2" | "h3";
            return (
              <Tag
                key={key}
                className={cn("mt-1 first:mt-0", headingClass[block.level])}
              >
                {renderInline(block.text, key)}
              </Tag>
            );
          }
          case "paragraph":
            return (
              <p key={key} className="whitespace-pre-wrap">
                {renderInline(block.text, key)}
              </p>
            );
          case "ul":
            return (
              <ul
                key={key}
                className="list-disc space-y-1.5 pe-1 ps-5 marker:text-dc-amber"
              >
                {block.items.map((item, itemIndex) => (
                  <li key={`${key}-${itemIndex}`}>
                    {renderInline(item, `${key}-${itemIndex}`)}
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol
                key={key}
                className="list-decimal space-y-1.5 pe-1 ps-5 marker:text-dc-amber"
              >
                {block.items.map((item, itemIndex) => (
                  <li key={`${key}-${itemIndex}`}>
                    {renderInline(item, `${key}-${itemIndex}`)}
                  </li>
                ))}
              </ol>
            );
          case "code":
            return (
              <pre
                key={key}
                dir="ltr"
                className="overflow-x-auto border border-dc-line bg-dc-surface p-3 text-start font-mono text-[0.8rem] leading-6 text-dc-sand"
              >
                <code>{block.code}</code>
              </pre>
            );
          case "quote":
            return (
              <blockquote
                key={key}
                className="border-e-2 border-dc-amber/60 pe-3 text-dc-muted"
              >
                {renderInline(block.text, key)}
              </blockquote>
            );
          case "hr":
            return <hr key={key} className="border-dc-line" />;
          default:
            return null;
        }
      })}
    </div>
  );
}
