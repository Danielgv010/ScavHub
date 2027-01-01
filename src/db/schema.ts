import { boolean, date, integer, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

const time = (name: string) => timestamp(name, { withTimezone: true });
const stamps = () => ({
  createdAt: time("created_at").notNull().defaultNow(),
  updatedAt: time("updated_at").notNull().defaultNow(),
});
const owner = () => text("user_id").notNull().references(() => user.id, { onDelete: "cascade" });

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  username: text("username"),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  // Refreshed from Discord at every sign-in. The other two are only changed by admins.
  guildMember: boolean("guild_member").notNull().default(false),
  approval: text("approval", { enum: ["pending", "approved", "rejected"] }).notNull().default("pending"),
  isAdmin: boolean("is_admin").notNull().default(false),
  ...stamps(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  userId: owner(),
  token: text("token").notNull().unique(),
  expiresAt: time("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  ...stamps(),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  userId: owner(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: time("access_token_expires_at"),
  refreshTokenExpiresAt: time("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  ...stamps(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: time("expires_at").notNull(),
  ...stamps(),
});

export const placeMark = pgTable(
  "place_mark",
  { userId: owner(), code: text("code").notNull(), status: text("status").notNull() },
  (t) => [primaryKey({ columns: [t.userId, t.code] })],
);

export const trip = pgTable("trip", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  duration: integer("duration"),
  lockedStart: date("locked_start"),
  createdBy: text("created_by").notNull().references(() => user.id, { onDelete: "cascade" }),
  ...stamps(),
});

export const tripMember = pgTable(
  "trip_member",
  {
    tripId: text("trip_id").notNull().references(() => trip.id, { onDelete: "cascade" }),
    userId: owner(),
    role: text("role").notNull(),
  },
  (t) => [primaryKey({ columns: [t.tripId, t.userId] })],
);

const tripId = () => text("trip_id").notNull().references(() => trip.id, { onDelete: "cascade" });

export const availability = pgTable(
  "availability",
  { tripId: tripId(), userId: owner(), day: date("day").notNull() },
  (t) => [primaryKey({ columns: [t.tripId, t.userId, t.day] })],
);

export const dateVote = pgTable(
  "date_vote",
  { tripId: tripId(), userId: owner(), start: date("start").notNull(), value: integer("value").notNull() },
  (t) => [primaryKey({ columns: [t.tripId, t.userId, t.start] })],
);
