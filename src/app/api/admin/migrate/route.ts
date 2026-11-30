import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import postgres from "postgres";

export const runtime = "nodejs";

function authorized(req: Request): boolean {
  const secret = process.env.MIGRATE_SECRET?.trim();
  if (!secret) return false;
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  return token.length > 0 && token === secret;
}

function connectionString(): string | undefined {
  return (
    process.env.POSTGRES_URL_NON_POOLING?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    undefined
  );
}

/**
 * One-shot schema apply for Marketplace Supabase (agent cannot decrypt store secrets locally).
 * Remove this route after a successful migrate.
 */
export async function POST(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const url = connectionString();
  if (!url) {
    return NextResponse.json(
      { ok: false, error: "missing_postgres_url" },
      { status: 500 },
    );
  }

  const sql = postgres(url, { max: 1, prepare: false, ssl: "require" });

  try {
    const existing = await sql<{ exists: boolean }[]>`
      select exists (
        select 1
        from information_schema.tables
        where table_schema = 'public' and table_name = 'centres'
      ) as exists
    `;

    if (existing[0]?.exists) {
      return NextResponse.json({
        ok: true,
        applied: false,
        reason: "already_present",
        tables: ["centres"],
      });
    }

    const schemaPath = path.join(
      process.cwd(),
      "supabase",
      "migrations",
      "001_schema.sql",
    );
    const schemaSql = await readFile(schemaPath, "utf8");
    await sql.unsafe(schemaSql);

    const verify = await sql<{ exists: boolean }[]>`
      select exists (
        select 1
        from information_schema.tables
        where table_schema = 'public' and table_name = 'centres'
      ) as exists
    `;

    return NextResponse.json({
      ok: true,
      applied: true,
      centres: Boolean(verify[0]?.exists),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("migrate failed", message);
    return NextResponse.json(
      { ok: false, error: "migrate_failed", message },
      { status: 500 },
    );
  } finally {
    await sql.end({ timeout: 5 });
  }
}
