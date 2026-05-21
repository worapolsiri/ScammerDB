/**
 * Seed helper for the Supabase `reports` table.
 *
 * Supabase JS client cannot run arbitrary multi-statement SQL, so this script:
 *   1. Sanity-checks that env vars are set and the `reports` table is reachable.
 *   2. Prints supabase/seed.sql so you can paste it into the SQL editor.
 *
 * Usage:
 *   1. Run `supabase/schema.sql` in the Supabase SQL editor first.
 *   2. Ensure NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are exported
 *      (or run with `node --env-file=.env`).
 *   3. `npm run seed`
 *   4. Paste the printed SQL into the Supabase SQL editor.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
    console.error('Tip: run `node --env-file=.env --import tsx scripts/seed.ts`');
    process.exit(1);
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const { count, error } = await supabase
    .from('reports')
    .select('*', { count: 'exact', head: true });
  if (error) {
    console.error('Cannot reach `reports` table — did you run supabase/schema.sql?');
    console.error(error.message);
    process.exit(1);
  }
  console.log(`✅ reachable. Current row count: ${count ?? 0}\n`);

  const sql = readFileSync(path.join(process.cwd(), 'supabase', 'seed.sql'), 'utf8');
  console.log('--- copy everything below into the Supabase SQL editor ---\n');
  console.log(sql);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
