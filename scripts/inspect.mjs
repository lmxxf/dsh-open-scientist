import {inspectRun} from '../lib/index.js';
import {resolve} from 'node:path';
const run=process.argv[2];if(!run)throw Error('Usage: node scripts/inspect.mjs <run-id>');
console.log(JSON.stringify(await inspectRun(resolve(import.meta.dirname,'../outputs'),run),null,2));
