// The Kv port over Forge KVS (@forge/kvs). get/set/delete pass through; list = key query `beginsWith(prefix)`, one page.
import { kvs, WhereConditions } from "@forge/kvs";
import type { Kv } from "../core/ports";

export const forgeKv: Kv = {
  get: (key) => kvs.get(key),
  set: (key, value) => kvs.set(key, value as never),
  delete: (key) => kvs.delete(key),
  async list<T>(prefix: string, limit: number, cursor?: string) {
    let q = kvs.query().where("key", WhereConditions.beginsWith(prefix)).limit(limit);
    if (cursor) q = q.cursor(cursor);
    const page = await q.getMany<T>();
    return { entries: page.results.map((r) => ({ key: r.key, value: r.value })), cursor: page.nextCursor };
  },
};
