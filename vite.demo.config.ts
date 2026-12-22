import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {sep} from 'node:path';

// Independent static entry; never load the authenticated app or its API client.
export default defineConfig({
 root:fileURLToPath(new URL('./demo/',import.meta.url)),
 build:{outDir:fileURLToPath(new URL('./dist-demo/',import.meta.url)),emptyOutDir:true,modulePreload:false},
 server:{host:'127.0.0.1'},
 plugins:[{
  name:'demo-source-boundary',
  generateBundle(_options,bundle){
   const src=fileURLToPath(new URL('./src/',import.meta.url)).split(sep).join('/');
   const allowed=new Set(['demo-main.tsx','demo-data.ts','demo.css','domain.ts']);
   for(const asset of Object.values(bundle)){
    if(asset.type!=='chunk')continue;
    for(const id of Object.keys(asset.modules)){
     const normalized=id.split(sep).join('/');
     if(normalized.startsWith(src)&&!allowed.has(normalized.slice(src.length).split('?')[0])){
      this.error('Private or unexpected source module in public demo: '+id);
     }
    }
   }
  },
 }],
});
