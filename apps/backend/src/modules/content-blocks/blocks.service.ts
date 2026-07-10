import type { Prisma } from "@prisma/client";
import type { Block, BlockData } from "@portfolio/shared-types";
import { blockSchema } from "@portfolio/shared-types";
import { prisma } from "../../lib/prisma.js";
import { Errors } from "../../lib/errors.js";
import { assertEmbedUrlAllowed, assertVideoUrlAllowed, sanitizeHtml } from "../../lib/sanitize.js";

/**
 * Blocks are an embedded ordered array on the Project document, so this module is
 * a thin read-modify-write over `project.blocks`. One PUT covers add/edit/delete/
 * reorder/duplicate — those are all client-side array ops. §16.2
 */

/**
 * Validate, sanitize-on-write, and re-sequence positions from array order. Pure
 * (no DB) so it can be unit-tested directly. Array order is authoritative:
 * `position` is overwritten with the index. Throws on non-allowlisted embed/video
 * hosts or an unknown block shape.
 */
export function normalizeBlocks(blocks: Block[]): Block[] {
  return blocks.map((raw, index) => {
    // Defensive re-parse: the `validate` middleware already ran on the HTTP path,
    // but the service must stay safe when called directly (tests, duplicate()).
    const block = blockSchema.parse(raw);
    let data: BlockData = block.data;

    switch (data.type) {
      case "custom_html":
      case "paragraph":
        // Sanitize on write so nothing dangerous is ever persisted.
        data = { ...data, html: sanitizeHtml(data.html) };
        break;
      case "embed":
        // Skip the check for a still-empty URL (incomplete draft block).
        if (data.url) assertEmbedUrlAllowed(data.provider, data.url);
        break;
      case "video":
        if (data.source !== "upload" && data.urlOrMediaId) {
          assertVideoUrlAllowed(data.source, data.urlOrMediaId);
        }
        break;
    }

    return { ...block, position: index, data };
  });
}

async function getBlocks(projectId: string): Promise<Block[]> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, blocks: true },
  });
  if (!project) throw Errors.notFound("Project");
  return (project.blocks as Block[] | null) ?? [];
}

async function replaceBlocks(projectId: string, blocks: Block[]): Promise<Block[]> {
  const existing = await prisma.project.findUnique({ where: { id: projectId }, select: { id: true } });
  if (!existing) throw Errors.notFound("Project");

  const normalized = normalizeBlocks(blocks);
  await prisma.project.update({
    where: { id: projectId },
    data: { blocks: normalized as unknown as Prisma.InputJsonValue },
  });
  return normalized;
}

export const blocksService = { getBlocks, replaceBlocks, normalizeBlocks };
