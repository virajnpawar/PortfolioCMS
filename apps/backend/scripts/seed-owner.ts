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

  // The public sign-up route is disabled (`disableSignUp: true`, A2), so we cannot
  // use `auth.api.signUpEmail` here. Instead we go through Better Auth's internal
  // context — the same password hashing + createUser/linkAccount sequence the
  // sign-up handler runs — so the credential account is byte-identical to a real
  // sign-up (login will work) while the no-public-registration policy stays intact.
  const ctx = await auth.$context;
  const passwordHash = await ctx.password.hash(env.OWNER_PASSWORD);

  const createdUser = await ctx.internalAdapter.createUser({
    name: env.OWNER_NAME ?? "Site Owner",
    email: env.OWNER_EMAIL,
    emailVerified: true,
  });

  await ctx.internalAdapter.linkAccount({
    userId: createdUser.id,
    providerId: "credential",
    accountId: createdUser.id,
    password: passwordHash,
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
