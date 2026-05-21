import { normalizeValue } from './normalize';
import type { ReportType } from './types';
import { MOCK_REPORTS, type MockReport } from './mock-data';

// In-memory store shared across all Next.js route modules via globalThis.
// Without this, each API route gets its own module instance and inserts are invisible to other routes.
const g = globalThis as typeof globalThis & { __scammerdbStore?: MockReport[] };
if (!g.__scammerdbStore) g.__scammerdbStore = MOCK_REPORTS.map(r => ({ ...r }));
const store = g.__scammerdbStore;

type Filter =
  | { op: 'eq';  col: string; val: unknown }
  | { op: 'gte'; col: string; val: unknown };

interface QueryResult<T> {
  data: T | null;
  error: null;
  count?: number;
}

class MockQueryBuilder<T = MockReport> implements PromiseLike<QueryResult<T>> {
  private filters: Filter[] = [];
  private orderCol: string | null = null;
  private orderAsc = true;
  private limitN: number | null = null;
  private headOnly = false;
  private countMode = false;
  private singleMode = false;
  private insertPayload: Record<string, unknown> | null = null;

  // ── chainable methods ──────────────────────────────────────────────────────

  select(_cols?: string, opts?: { count?: string; head?: boolean }) {
    if (opts?.count === 'exact') this.countMode = true;
    if (opts?.head) this.headOnly = true;
    return this;
  }

  insert(data: Record<string, unknown>) {
    this.insertPayload = data;
    return this;
  }

  eq(col: string, val: unknown) {
    this.filters.push({ op: 'eq', col, val });
    return this;
  }

  gte(col: string, val: unknown) {
    this.filters.push({ op: 'gte', col, val });
    return this;
  }

  order(col: string, opts?: { ascending?: boolean }) {
    this.orderCol = col;
    this.orderAsc = opts?.ascending ?? true;
    return this;
  }

  limit(n: number) {
    this.limitN = n;
    return this;
  }

  single() {
    this.singleMode = true;
    return this;
  }

  // ── PromiseLike ────────────────────────────────────────────────────────────

  then<R1 = QueryResult<T>, R2 = never>(
    onfulfilled?: ((v: QueryResult<T>) => R1 | PromiseLike<R1>) | null,
    onrejected?: ((r: unknown) => R2 | PromiseLike<R2>) | null
  ): Promise<R1 | R2> {
    return Promise.resolve(this._execute() as QueryResult<T>).then(
      onfulfilled ?? undefined,
      onrejected ?? undefined
    ) as Promise<R1 | R2>;
  }

  // ── execution ──────────────────────────────────────────────────────────────

  private _execute(): QueryResult<unknown> {
    if (this.insertPayload !== null) {
      return this._doInsert();
    }

    let rows = [...store];

    for (const f of this.filters) {
      if (f.op === 'eq') {
        rows = rows.filter(r => (r as unknown as Record<string, unknown>)[f.col] === f.val);
      } else {
        rows = rows.filter(r => (r as unknown as Record<string, unknown>)[f.col]! >= (f.val as string));
      }
    }

    const total = rows.length;

    if (this.orderCol) {
      const col = this.orderCol;
      const asc = this.orderAsc;
      rows.sort((a, b) => {
        const av = (a as unknown as Record<string, unknown>)[col] as string;
        const bv = (b as unknown as Record<string, unknown>)[col] as string;
        return asc ? (av < bv ? -1 : av > bv ? 1 : 0) : (av > bv ? -1 : av < bv ? 1 : 0);
      });
    }

    if (this.limitN !== null) rows = rows.slice(0, this.limitN);

    if (this.headOnly) return { data: null, error: null, count: total };
    if (this.singleMode) return { data: rows[0] ?? null, error: null };
    return { data: rows, error: null, count: total };
  }

  private _doInsert(): QueryResult<MockReport> {
    const p = this.insertPayload!;
    const type = p['type'] as ReportType;
    const value = p['value'] as string;
    const record: MockReport = {
      id: crypto.randomUUID(),
      type,
      value,
      value_normalized: normalizeValue(type, value),
      description: (p['description'] as string) ?? null,
      scam_category: p['scam_category'] as MockReport['scam_category'],
      risk_score: (p['risk_score'] as number) ?? 50,
      evidence_url: (p['evidence_url'] as string) ?? null,
      verified: false,
      created_at: new Date().toISOString(),
    };
    store.push(record);
    const data = this.singleMode ? record : [record];
    return { data: data as unknown as MockReport, error: null };
  }
}

// Stub for Supabase storage — returns a local data URL so upload "works" in dev.
const mockStorage = {
  from(_bucket: string) {
    return {
      async upload(_path: string, _buf: unknown, _opts?: unknown) {
        return { error: null };
      },
      getPublicUrl(path: string) {
        return { data: { publicUrl: `/mock-storage/${path}` } };
      },
    };
  },
};

export function createMockClient() {
  return {
    from(_table: string) {
      return new MockQueryBuilder();
    },
    storage: mockStorage,
  };
}
