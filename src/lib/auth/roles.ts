export type AccountRole = "reader" | "author" | "admin";
export type AccountStatus = "active" | "suspended";

export type AccountProfile = {
  id: string;
  role: AccountRole;
  status: AccountStatus;
  display_name: string | null;
};

export function homeForRole(role: AccountRole) {
  if (role === "admin") return "/preview/admin";
  if (role === "author") return "/preview/creator";
  return "/preview/reader";
}

export function mayEnterWorkspace(role: AccountRole, workspace: AccountRole) {
  if (workspace === "reader") return role === "reader" || role === "author";
  return role === workspace;
}
