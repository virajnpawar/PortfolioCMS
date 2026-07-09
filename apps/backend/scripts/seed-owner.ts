/**
 * One-time Owner bootstrap. Creates the first admin (role="owner") via Better Auth
 * using credentials from env. Refuses to run if an Owner already exists — there is
 * no public sign-up (§13.2 / A2). Run once at deploy time: `pnpm seed:owner`.
 */
import { auth } from "../src/lib/auth.js";
import { prisma } from "../src/lib/prisma.js";
import { env } from "../src/config/env.js";

async function main(): Promise<void> {
  if (!env.OWNER_EMAIL || !env.OWNER_PASSWORD) {
    throw new Error("Set OWNER_EMAIL and OWNER_PASSWORD in the environment first.");
  }

  const existingOwner = await prisma.user.findFirst({ where: { role: "owner" } });
  if (existingOwner) {
    // eslint-disable-next-line no-console
    console.log(`✔ An Owner already exists (${existingOwner.email}). Nothing to do.`);
    return;
  }

  // Create the account through Better Auth so the password is hashed correctly.
  await auth.api.signUpEmail({
    body: {
      name: env.OWNER_NAME ?? "Site Owner",
      email: env.OWNER_EMAIL,
      password: env.OWNER_PASSWORD,
    },
  });

  // Promote to Owner (role is not client-settable via the API).
  const owner = await prisma.user.update({
    where: { email: env.OWNER_EMAIL },
    data: { role: "owner", emailVerified: true },
  });

  // eslint-disable-next-line no-console
  console.log(`✅ Owner created: ${owner.email}`);
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error("❌ seed:owner failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
