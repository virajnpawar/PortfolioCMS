import { Readable } from "node:stream";
import type { UploadApiResponse } from "cloudinary";
import type { Media } from "@portfolio/shared-types";
import { MEDIA_LIMITS } from "@portfolio/shared-types";
import { prisma } from "../../lib/prisma.js";
import { getCloudinary } from "../../lib/cloudinary.js";
import { Errors } from "../../lib/errors.js";
import { sanitizeSvg } from "../../lib/sanitize.js";

type UploadedFile = Express.Multer.File;

/** Reject unsupported MIME types and oversized files before hitting Cloudinary. */
function assertFileAllowed(file: UploadedFile): "image" | "video" {
  const isImage = (MEDIA_LIMITS.imageMimeTypes as readonly string[]).includes(file.mimetype);
  const isVideo = (MEDIA_LIMITS.videoMimeTypes as readonly string[]).includes(file.mimetype);
  if (!isImage && !isVideo) {
    throw Errors.badRequest("Unsupported media type.", "file");
  }
  const maxBytes = isVideo ? MEDIA_LIMITS.videoMaxBytes : MEDIA_LIMITS.imageMaxBytes;
  if (file.size > maxBytes) {
    throw Errors.badRequest("File exceeds the size limit.", "file");
  }
  return isVideo ? "video" : "image";
}

/** Promise-wrapped Cloudinary upload_stream over an in-memory buffer. */
function uploadBuffer(buffer: Buffer, options: Record<string, unknown>) {
  return new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = getCloudinary().uploader.upload_stream(options, (error, result) => {
      if (error || !result) reject(error ?? new Error("Cloudinary upload failed."));
      else resolve(result);
    });
    Readable.from(buffer).pipe(stream);
  });
}

/** Build a browser-ready thumbnail URL (Cloudinary on-the-fly transformation). */
function thumbnailFor(publicId: string, resourceType: "image" | "video"): string {
  if (resourceType === "video") {
    return getCloudinary().url(publicId, {
      resource_type: "video",
      format: "jpg",
      transformation: [{ width: 600, height: 600, crop: "limit" }],
    });
  }
  return getCloudinary().url(publicId, { transformation: [{ width: 600, height: 600, crop: "limit" }] });
}

function toMediaDTO(m: Media & { id: string }): Media {
  return {
    id: m.id,
    url: m.url,
    thumbnailUrl: m.thumbnailUrl,
    originalFilename: m.originalFilename,
    mimeType: m.mimeType,
    resourceType: m.resourceType,
    format: m.format,
    sizeBytes: m.sizeBytes,
    width: m.width,
    height: m.height,
    altText: m.altText,
    createdAt: m.createdAt,
  };
}

export const mediaService = {
  /** Upload a buffer to Cloudinary and persist a Media record. §16.6 / B2. */
  async uploadMedia(file: UploadedFile, adminId: string): Promise<Media> {
    const resourceType = assertFileAllowed(file);
    // SVGs are executable markup — strip scripts/handlers before they reach
    // Cloudinary (and later the browser). §16.6 / R10.
    const buffer =
      file.mimetype === "image/svg+xml" ? sanitizeSvg(file.buffer) : file.buffer;
    const result = await uploadBuffer(buffer, {
      folder: "portfolio/projects",
      resource_type: "auto",
      // Cloudinary returns a transformed thumbnail for images; videos get a
      // poster frame derived below.
      ...(resourceType === "image"
        ? { transformation: [{ width: 600, height: 600, crop: "limit" }] }
        : {}),
    });

    const media = await prisma.media.create({
      data: {
        storageKey: result.public_id,
        url: result.secure_url,
        thumbnailUrl: thumbnailFor(result.public_id, resourceType),
        originalFilename: file.originalname,
        mimeType: file.mimetype,
        resourceType,
        format: result.format ?? null,
        sizeBytes: result.bytes,
        width: result.width ?? null,
        height: result.height ?? null,
        uploadedById: adminId,
      },
    });
    return toMediaDTO(media as Media & { id: string });
  },

  /** Destroy the asset in Cloudinary, then delete the record. */
  async deleteMedia(id: string, _adminId: string): Promise<{ id: string }> {
    const media = await prisma.media.findUnique({ where: { id } });
    if (!media) throw Errors.notFound("Media");
    await getCloudinary().uploader.destroy(media.storageKey, {
      resource_type: media.resourceType === "video" ? "video" : "image",
    });
    await prisma.media.delete({ where: { id } });
    return { id };
  },
};
