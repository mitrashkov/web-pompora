import { NextResponse } from "next/server"

import { getSchema } from "better-auth/db"
import { getCloudflareContext } from "@opennextjs/cloudflare"
import { D1Dialect } from "kysely-d1"
import { Kysely, sql } from "kysely"
import { createAuthConfig } from "@/lib/auth"

function mapSqliteType(field: any, fieldName: string) {
  const type = field?.type
  if (fieldName === "id" || field?.references?.field === "id") {
    if (field?.bigint) return "bigint"
    return "text"
  }
  if (type === "string") return "text"
  if (type === "number") return field?.bigint ? "bigint" : "integer"
  if (type === "boolean") return "integer"
  if (type === "date") return "date"
  if (type === "json") return "text"
  if (type === "string[]") return "text"
  if (type === "number[]") return "text"
  return "text"
}

async function bootstrapSchema(d1: any, dialect: D1Dialect) {
  const db = new Kysely<any>({ dialect })
  try {
    const config = createAuthConfig({ dialect, type: "sqlite" })
    const schema = getSchema(config) as Record<string, { fields: Record<string, any>; order?: number }>
    const tables = Object.entries(schema).sort((a, b) => (a[1].order ?? Infinity) - (b[1].order ?? Infinity))

    for (const [tableName, table] of tables) {
      let builder = db.schema.createTable(tableName).ifNotExists()
      builder = builder.addColumn("id", "text", (col) => col.primaryKey().notNull())

      for (const [fieldName, field] of Object.entries(table.fields)) {
        const columnType = mapSqliteType(field, fieldName)
        builder = builder.addColumn(fieldName, columnType as any, (col) => {
          col = field.required !== false ? col.notNull() : col
          if (field.references) {
            col = col
              .references(`${field.references.model}.${field.references.field}`)
              .onDelete(field.references.onDelete || "cascade")
          }
          if (field.unique) col = col.unique()
          if (field.type === "date" && typeof field.defaultValue === "function") {
            col = col.defaultTo(sql`CURRENT_TIMESTAMP`)
          }
          return col
        })
      }

      await builder.execute()
    }
  } finally {
    await db.destroy()
  }
}

export async function POST(request: Request) {
  try {
    const header = request.headers.get("authorization") || ""
    const expected = process.env.BETTER_AUTH_MIGRATE_SECRET

    if (!expected) {
      return NextResponse.json({ error: "misconfigured" }, { status: 500 })
    }

    if (header !== `Bearer ${expected}`) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    const { env } = await getCloudflareContext({ async: true })
    const d1 = (env as any).POMPORA_AUTH
    if (!d1) {
      return NextResponse.json({ error: "misconfigured" }, { status: 500 })
    }

    const dialect = new D1Dialect({ database: d1 })

    const existingTables = await d1
      .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
      .all()

    const tableNames = ((existingTables as any)?.results || []).map((r: any) => r.name).filter(Boolean)
    const nonSystemTables = tableNames.filter((n: string) => !n.startsWith("sqlite_"))

    if (nonSystemTables.length === 0 || (nonSystemTables.length === 1 && nonSystemTables[0] === "_cf_KV")) {
      await bootstrapSchema(d1, dialect)
      return NextResponse.json({ ok: true, message: "bootstrapped" })
    }

    return NextResponse.json({
      ok: true,
      message: "already_initialized",
      tables: nonSystemTables,
    })
  } catch (e) {
    return NextResponse.json(
      { error: "internal_error", details: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    )
  }
}
