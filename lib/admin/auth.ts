import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/admin/session";

export {
  ADMIN_COOKIE,
  adminPasswordConfigured,
  verifyAdminPassword,
  signAdminSession,
  verifyAdminSession,
  sessionCookieOptions,
} from "@/lib/admin/session";

export async function isAdminAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  return verifyAdminSession(jar.get(ADMIN_COOKIE)?.value);
}
