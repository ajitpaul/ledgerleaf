import {build} from 'vite';
await build({configFile:false,build:{target:'node22',ssr:'src/server/local-entry.ts',outDir:'dist-server',emptyOutDir:true,rollupOptions:{external:['node:sqlite','node:http','node:fs','node:path','node:stream']}}});
