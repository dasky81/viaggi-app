import { build } from 'esbuild';
await build({entryPoints:['scripts/supabase-client.js'],bundle:true,format:'esm',minify:true,outfile:'vendor/supabase.js'});
