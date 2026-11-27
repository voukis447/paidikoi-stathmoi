"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { createClient, hasSupabaseConfig } from "@/lib/supabase/client";

export function LogoutButton() {
  const t = useTranslations("nav");
  const router = useRouter();

  async function logout() {
    if (!hasSupabaseConfig()) {
      router.push("/");
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      className="focus-ring rounded-full border border-card-border px-3 py-1.5 text-sm font-semibold"
    >
      {t("logout")}
    </button>
  );
}
