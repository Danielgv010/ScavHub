export const ROLES = ["organizer", "contributor", "viewer"] as const;
export type Role = (typeof ROLES)[number];
// The creator isn't stored as a member: trip.createdBy marks them.
export type Access = Role | "creator";
export type Permission = "view" | "edit" | "delete" | "manage";

// The one place to change what each role can do. Add new permissions as features arrive.
const PERMISSIONS: Record<Access, readonly Permission[]> = {
  creator: ["view", "edit", "delete", "manage"],
  organizer: ["view", "edit", "delete", "manage"],
  contributor: ["view", "edit"],
  viewer: ["view"],
};

export const can = (access: Access, permission: Permission) => PERMISSIONS[access].includes(permission);
