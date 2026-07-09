import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.js";
import { Errors } from "./errors.js";

/**
 * Cloudinary client (replaces the Cloudflare R2 stub). Configured lazily from
 * env so the API boots without media credentials in dev — uploads throw a clear
 * 503 only when actually attempted without config. §16.6 / B1.
 */
let configured = false;

function configure(): void {
  if (configured) return;
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw Errors.serviceUnavailable("Cloudinary media storage");
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export function getCloudinary() {
  configure();
  return cloudinary;
}
