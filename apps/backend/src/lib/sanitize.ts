import DOMPurify from "isomorphic-dompurify";
import { EMBED_PROVIDER_HOSTS } from "@portfolio/shared-types";
import { Errors } from "./errors.js";

/**
 * HTML sanitization + embed/video URL allowlisting. Applied on WRITE (see
 * content-blocks service) so nothing dangerous is ever persisted, and mirrored
 * on READ in the public renderer as defense-in-depth. §16.6 / R10.
 */

// Conservative allowlist for `custom_html` and Tiptap `paragraph` html. DOMPurify
// already strips `<script>`, event handlers (on*), and `javascript:` URLs by
// default; we additionally forbid tags that load/execute external content —
// embeds have their own host-allowlisted block, so raw iframes/objects are not
// permitted here.
const HTML_CONFIG = {
  FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form", "input", "textarea", "base"],
  FORBID_ATTR: ["style"],
};

/** Sanitize rich-text / raw HTML for safe storage + rendering. */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, HTML_CONFIG);
}

/**
 * Sanitize SVG markup before it reaches Cloudinary. SVGs are executable (can
 * carry `<script>` / event handlers), so uploaded `image/svg+xml` buffers pass
 * through here first. §16.6 / R10.
 */
export function sanitizeSvg(buffer: Buffer): Buffer {
  const clean = DOMPurify.sanitize(buffer.toString("utf8"), {
    USE_PROFILES: { svg: true, svgFilters: true },
  });
  return Buffer.from(clean, "utf8");
}

/** Match `host` against an allowlisted host: exact or a subdomain of it. */
function hostAllowed(host: string, allowed: readonly string[]): boolean {
  const h = host.toLowerCase();
  return allowed.some((a) => h === a || h.endsWith(`.${a}`));
}

/**
 * Assert an embed URL's host is allowlisted for its provider. Throws
 * `Errors.badRequest` otherwise so the whole autosave PUT fails loudly. §16.6.
 */
export function assertEmbedUrlAllowed(provider: string, url: string): void {
  const allowed = EMBED_PROVIDER_HOSTS[provider];
  if (!allowed) throw Errors.badRequest("Unknown embed provider.", "provider");
  let host: string;
  try {
    host = new URL(url).hostname;
  } catch {
    throw Errors.badRequest("Embed URL is malformed.", "url");
  }
  if (!hostAllowed(host, allowed)) {
    throw Errors.badRequest(`Embed URL host is not allowed for ${provider}.`, "url");
  }
}

/**
 * Assert a video block's URL is allowlisted for its source. `upload` carries a
 * media id (not a URL) and is skipped; `youtube`/`vimeo` must point at their
 * allowlisted hosts.
 */
export function assertVideoUrlAllowed(source: string, urlOrMediaId: string): void {
  if (source === "upload") return;
  const allowed = EMBED_PROVIDER_HOSTS[source];
  if (!allowed) throw Errors.badRequest("Unknown video source.", "source");
  let host: string;
  try {
    host = new URL(urlOrMediaId).hostname;
  } catch {
    throw Errors.badRequest("Video URL is malformed.", "url");
  }
  if (!hostAllowed(host, allowed)) {
    throw Errors.badRequest(`Video URL host is not allowed for ${source}.`, "url");
  }
}
