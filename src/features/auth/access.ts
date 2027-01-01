type Access = { isAdmin: boolean; guildMember: boolean; approval: "pending" | "approved" | "rejected" };

/** Server members, approved users and admins can use the app. */
export const hasAccess = (u: Access) => u.isAdmin || u.guildMember || u.approval === "approved";
