import Shell from "../components/shell";
import { ToastProvider } from "../components/toast-provider";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const authCookies = ["fasco_access_token", "fasco_refresh_token"];
export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const hasSession = authCookies.some((name) => Boolean(cookieStore.get(name)?.value));

  if (!hasSession) {
    redirect("/login");
  }

  return <ToastProvider><Shell>{children}</Shell></ToastProvider>;
}
