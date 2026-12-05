import 'dotenv/config';
import { dedupeAll } from '../pipeline/deduper.js';
import { closePool } from '../db/pool.js';

const result = await dedupeAll();
console.log(JSON.stringify(result, null, 2));
await closePool();