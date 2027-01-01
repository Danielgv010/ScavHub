import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";

async function discord(path: string, token: string) {
  const res = await fetch(`https://discord.com/api/v10${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  return res.ok ? res.json() : null;
}

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  account: { encryptOAuthTokens: true },
  // Stops users from editing their own username or membership.
  disabledPaths: ["/update-user"],
  user: {
    // Filled from Discord. "input: false" would also drop the values Discord sends.
    additionalFields: {
      username: { type: "string", required: false },
      guildMember: { type: "boolean", required: false },
    },
    deleteUser: { enabled: true },
  },
  socialProviders: {
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      scope: ["guilds"],
      overrideUserInfoOnSignIn: true,
      // Non-members can sign in too, but wait for an admin (see access.ts).
      // Returning null rejects the sign-in, so a Discord error never removes someone's membership.
      async getUserInfo({ accessToken }) {
        if (!accessToken) return null;
        const [me, guilds] = await Promise.all([
          discord("/users/@me", accessToken),
          discord("/users/@me/guilds", accessToken),
        ]);
        if (!me || !Array.isArray(guilds)) return null;
        const isMember = guilds.some((g) => g.id === process.env.DISCORD_GUILD_ID);
        return {
          user: {
            id: me.id,
            name: me.global_name ?? me.username,
            username: me.username,
            guildMember: isMember,
            email: me.email ?? `${me.id}@discord.invalid`,
            emailVerified: Boolean(me.verified),
            image: me.avatar
              ? `https://cdn.discordapp.com/avatars/${me.id}/${me.avatar}.png`
              : undefined,
          },
          data: me,
        };
      },
    },
  },
  plugins: [nextCookies()],
});
