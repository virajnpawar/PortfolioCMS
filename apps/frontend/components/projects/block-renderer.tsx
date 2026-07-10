import { type ReactNode } from "react";
import DOMPurify from "isomorphic-dompurify";
import { codeToHtml } from "shiki";
import { EMBED_PROVIDER_HOSTS, type Block } from "@portfolio/shared-types";

/**
 * Public renderer for the block-based case-study body. Server component. §16.2
 * Defense-in-depth: HTML is sanitized on read (it's already sanitized on write),
 * embeds/videos render only for allowlisted hosts, code is highlighted by Shiki.
 */
export async function BlockRenderer({ blocks }: { blocks: Block[] }) {
  if (!blocks?.length) return null;
  const rendered = await Promise.all(blocks.map((b) => renderBlock(b)));
  return (
    <div className="flex flex-col gap-lg">
      {blocks.map((b, i) => (
        <div key={b.id}>{rendered[i]}</div>
      ))}
    </div>
  );
}

const SANITIZE = {
  FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form", "input", "textarea", "base"],
  FORBID_ATTR: ["style"],
};

function clean(html: string): string {
  return DOMPurify.sanitize(html, SANITIZE);
}

function hostAllowed(url: string, allowed: readonly string[]): boolean {
  try {
    const h = new URL(url).hostname.toLowerCase();
    return allowed.some((a) => h === a || h.endsWith(`.${a}`));
  } catch {
    return false;
  }
}

/** Best-effort conversion of a share URL to an embeddable iframe src. */
function toEmbedSrc(provider: string, url: string): string | null {
  const allowed = EMBED_PROVIDER_HOSTS[provider];
  if (!allowed || !hostAllowed(url, allowed)) return null;
  try {
    const u = new URL(url);
    if (provider === "youtube") {
      const id = u.hostname.includes("youtu.be") ? u.pathname.slice(1) : u.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : url;
    }
    if (provider === "vimeo") {
      const id = u.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}` : url;
    }
    return url; // figma / codepen / spotify accept their share/embed URLs in an iframe
  } catch {
    return null;
  }
}

async function renderBlock(block: Block): Promise<ReactNode> {
  const d = block.data;
  switch (d.type) {
    case "title":
      return <h1 className="font-display text-display-2 text-foreground">{d.text}</h1>;

    case "heading": {
      const Tag = (`h${d.level}` as "h2" | "h3" | "h4");
      const size = d.level === 2 ? "text-heading-1" : d.level === 3 ? "text-heading-2" : "text-heading-3";
      return <Tag className={`font-display ${size} text-foreground`}>{d.text}</Tag>;
    }

    case "paragraph":
      return <div className="text-body-md text-foreground [&_a]:text-link [&_a]:underline" dangerouslySetInnerHTML={{ __html: clean(d.html) }} />;

    case "image":
      return d.url ? (
        <figure className="flex flex-col gap-xs">
          <img src={d.url} alt={d.alt ?? ""} className="w-full rounded-lg border border-border" />
          {d.caption && <figcaption className="text-caption text-ink-muted">{d.caption}</figcaption>}
        </figure>
      ) : null;

    case "gallery": {
      const urls = d.urls ?? [];
      if (urls.length === 0) return null;
      // Carousel deferred → both layouts render as a responsive grid for now.
      return (
        <div className="grid grid-cols-2 gap-sm md:grid-cols-3">
          {urls.map((u, i) => (
            <img key={i} src={u} alt="" className="w-full rounded-md border border-border object-cover" />
          ))}
        </div>
      );
    }

    case "video":
      if (d.source === "upload") {
        return d.urlOrMediaId ? <video src={d.urlOrMediaId} controls className="w-full rounded-lg border border-border" /> : null;
      } else {
        const src = toEmbedSrc(d.source, d.urlOrMediaId);
        return src ? (
          <div className="aspect-video overflow-hidden rounded-lg border border-border">
            <iframe src={src} className="h-full w-full" allowFullScreen title="video" />
          </div>
        ) : null;
      }

    case "embed": {
      const src = toEmbedSrc(d.provider, d.url);
      return src ? (
        <div className="aspect-video overflow-hidden rounded-lg border border-border">
          <iframe src={src} className="h-full w-full" allowFullScreen title={`${d.provider} embed`} />
        </div>
      ) : null;
    }

    case "code": {
      let html: string;
      try {
        html = await codeToHtml(d.code, { lang: d.language || "text", theme: "github-dark" });
      } catch {
        html = `<pre class="shiki"><code>${escapeHtml(d.code)}</code></pre>`;
      }
      return <div className="overflow-x-auto rounded-lg text-body-sm [&_pre]:p-md" dangerouslySetInnerHTML={{ __html: html }} />;
    }

    case "quote":
      return (
        <blockquote className="border-l-4 border-primary pl-md text-body-md italic text-foreground">
          <p>{d.text}</p>
          {d.attribution && <cite className="mt-xs block text-caption not-italic text-ink-muted">— {d.attribution}</cite>}
        </blockquote>
      );

    case "divider":
      return <hr className={`border-t border-border ${d.style === "dashed" ? "border-dashed" : "border-solid"}`} />;

    case "button":
      return d.url ? (
        <div>
          <a
            href={d.url}
            className={
              d.style === "primary"
                ? "inline-block rounded-md bg-primary px-lg py-sm text-button text-white hover:bg-primary-active"
                : "inline-block rounded-md border border-border px-lg py-sm text-button text-foreground hover:border-primary"
            }
          >
            {d.label || "Learn more"}
          </a>
        </div>
      ) : null;

    case "spacer":
      return <div style={{ height: `${d.heightPx}px` }} aria-hidden />;

    case "custom_html":
      return <div dangerouslySetInnerHTML={{ __html: clean(d.html) }} />;
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] ?? c);
}
