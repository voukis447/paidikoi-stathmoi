import { afterEach, describe, expect, it } from "vitest";
import {
  getSupabaseAnonKey,
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
  hasSupabasePublicConfig,
  hasSupabaseServiceConfig,
} from "@/lib/supabase/env";

const KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_ANON_KEY",
  "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SUPABASE_SECRET_KEY",
] as const;

afterEach(() => {
  for (const key of KEYS) {
    delete process.env[key];
  }
});

describe("supabase env aliases", () => {
  it("prefers NEXT_PUBLIC_SUPABASE_URL", () => {
    process.env.SUPABASE_URL = "https://legacy.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://public.supabase.co";
    expect(getSupabaseUrl()).toBe("https://public.supabase.co");
  });

  it("accepts Marketplace publishable key", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://x.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "pk_test";
    expect(getSupabaseAnonKey()).toBe("pk_test");
    expect(hasSupabasePublicConfig()).toBe(true);
  });

  it("accepts Marketplace secret key as service role", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://x.supabase.co";
    process.env.SUPABASE_SECRET_KEY = "sk_test";
    expect(getSupabaseServiceRoleKey()).toBe("sk_test");
    expect(hasSupabaseServiceConfig()).toBe(true);
  });
});
