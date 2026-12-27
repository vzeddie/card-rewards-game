const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const engine=['src/game.js','src/tutorial.js','src/practice-help.js'].map(read).join('\n');
const limits=vm.runInThisContext('(()=>{\n'+engine+'\n'+read('scripts/practice-limits.js')+'\nreturn compilePracticeLimits('+process.argv.includes('--verify')+')})()');
module.exports=engine+'\nconst practiceLimits='+JSON.stringify(limits)+';\n';
