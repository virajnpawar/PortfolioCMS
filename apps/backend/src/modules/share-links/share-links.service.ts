import type { ShareLink } from "@prisma/client";
import type { CreateShareLinkResult, ShareLinkDTO } from "@portfolio/shared-types";
import { prisma } from "../../lib/prisma.js";
import { Errors } from "../../lib/errors.js";
import { generateToken, hashIp, hashToken, isValid } from "../../lib/share-token.js";
import { projectInclude, toProjectDTO } from "../projects/projects.mapper.js";

/**
 * Share Links — a thin service over the ShareLink/ShareLinkView collections. The
 * resolver (`resolve`) is the only unauthenticated path and returns an identical
 * generic 404 for every failure so it never leaks whether a token exists. §7.3 / R10
 */

/** View + unique-visitor counts for one link. */
async function counts(shareLinkId: string): Promise<{ viewCount: number; uniqueVisitors: number }> {
  const [viewCount, distinct] = await Promise.all([
    prisma.shareLinkView.count({ where: { shareLinkId } }),
    prisma.shareLinkView.findMany({ where: { shareLinkId }, select: { ipHash: true }, distinct: ["ipHash"] }),
  ]);
  return { viewCount, uniqueVisitors: distinct.length };
}

function toDTO(link: ShareLink, viewCount: number, uniqueVisitors: number): ShareLinkDTO {
  return {
    id: link.id,
    projectId: link.projectId,
    expiresAt: link.expiresAt,
    isDisabled: link.isDisabled,
    lastAccessedAt: link.lastAccessedAt,
    createdAt: link.createdAt,
    viewCount,
    uniqueVisitors,
  };
}

function expiryFrom(expiresInDays: number | null): Date | null {
  return expiresInDays === null ? null : new Date(Date.now() + expiresInDays * 86_400_000);
}

async function create(projectId: string, adminId: string, expiresInDays: number | null): Promise<CreateShareLinkResult> {
  const project = await prisma.project.findUnique({ where: { id: projectId }, select: { id: true } });
  if (!project) throw Errors.notFound("Project");

  const token = generateToken();
  const link = await prisma.shareLink.create({
    data: { projectId, createdById: adminId, tokenHash: hashToken(token), expiresAt: expiryFrom(expiresInDays) },
  });
  return { ...toDTO(link, 0, 0), token };
}

async function list(projectId: string): Promise<ShareLinkDTO[]> {
  const project = await prisma.project.findUnique({ where: { id: projectId }, select: { id: true } });
  if (!project) throw Errors.notFound("Project");

  const links = await prisma.shareLink.findMany({ where: { projectId }, orderBy: { createdAt: "desc" } });
  return Promise.all(
    links.map(async (l) => {
      const c = await counts(l.id);
      return toDTO(l, c.viewCount, c.uniqueVisitors);
    }),
  );
}

async function update(id: string, action: "disable" | "enable" | "regenerate"): Promise<ShareLinkDTO & { token?: string }> {
  const existing = await prisma.shareLink.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw Errors.notFound("Share link");

  let token: string | undefined;
  const data =
    action === "regenerate"
      ? { tokenHash: hashToken((token = generateToken())), isDisabled: false }
      : { isDisabled: action === "disable" };

  const link = await prisma.shareLink.update({ where: { id }, data });
  const c = await counts(id);
  // `token` is the raw regenerated token (shown once); omitted for disable/enable.
  return { ...toDTO(link, c.viewCount, c.uniqueVisitors), ...(token ? { token } : {}) };
}

async function remove(id: string): Promise<void> {
  const existing = await prisma.shareLink.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw Errors.notFound("Share link");
  // ShareLinkView has onDelete: Cascade (emulated on Mongo) → views go with it.
  await prisma.shareLink.delete({ where: { id } });
}

async function getAnalytics(id: string): Promise<ShareLinkDTO> {
  const link = await prisma.shareLink.findUnique({ where: { id } });
  if (!link) throw Errors.notFound("Share link");
  const c = await counts(id);
  return toDTO(link, c.viewCount, c.uniqueVisitors);
}

/** Public resolver. Generic 404 on any failure — never distinguishes cause. */
async function resolve(rawToken: string, ip: string | undefined, userAgent: string | undefined) {
  const link = await prisma.shareLink.findUnique({ where: { tokenHash: hashToken(rawToken) } });
  if (!link || !isValid(link)) throw Errors.notFound();

  await prisma.shareLink.update({ where: { id: link.id }, data: { lastAccessedAt: new Date() } });
  await prisma.shareLinkView.create({
    data: { shareLinkId: link.id, ipHash: ip ? hashIp(ip) : null, userAgent: userAgent ?? null },
  });

  const project = await prisma.project.findUnique({ where: { id: link.projectId }, include: projectInclude });
  if (!project) throw Errors.notFound();
  // Token grants access regardless of status/isPrivate — that's the whole point.
  return toProjectDTO(project);
}

export const shareLinksService = { create, list, update, remove, getAnalytics, resolve };
