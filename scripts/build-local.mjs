import {build} from 'vite';
await build({configFile:false,build:{ssr:'src/server/local-entry.ts',outDir:'dist-server',emptyOutDir:true,rollupOptions:{external:['node:sqlite','node:http','node:fs','node:path','node:stream']}}});
