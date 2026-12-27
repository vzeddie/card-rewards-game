const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {join}=require('node:path');
const src=f=>readFileSync(join(__dirname,f),'utf8');
runInNewContext(require('../scripts/engine.cjs')+'\n'+src('../src/brands.js')+'\n'+src(process.argv.includes('--simulate')?'route.js':'rules.js'),{require,console});
