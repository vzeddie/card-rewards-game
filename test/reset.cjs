// Run the packaged game against a disposable save. No browser profile is touched.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');
const code=readFileSync(join(__dirname,'../dist/index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const other=[['another-game','keep'],['perk-mart-run-010','keep']];
const data=new Map(other);
const localStorage={
 getItem:key=>data.get(key)??null,
 setItem:(key,value)=>data.set(key,value),
 removeItem:key=>data.delete(key)
};
function boot(){
 let reloads=0;
 const element={querySelector:()=>({focus(){}}),showModal(){this.open=true},close(){this.open=false}};
 const elements={seed:{value:'RESET'},app:{...element},panel:{...element},notice:{}};
 const document={getElementById:id=>elements[id],addEventListener(){},createTreeWalker:()=>({nextNode:()=>false})};
 const window={location:{reload(){reloads++}},scrollTo(){},addEventListener(){}};
 const input=runInNewContext(code+'\ninput',{localStorage,document,window,NodeFilter:{},setTimeout(){},clearTimeout(){}});
 return {...elements,get reloads(){return reloads},input};
}
const fresh=boot().app.innerHTML;
for(const menu of ['menu','learn:options']){
 const game=boot(),act=game.input;
 act('learn:restart:3');
 act('learn:exit');act('mode:custom');act('start');
 act('layout:list');
 act('sound');
 for(let i=1;i<=4;i++){act('finish');if(i<4)act('next:-1')}
 assert.equal(JSON.parse(data.get('perk-mart-run-01-recent')).length,1);
 if(menu==='learn:options')act('learn:resume');
 data.set('perk-mart-run-01-tutorial-v1','{"active":false}');
 assert.equal(data.size,other.length+7);
 const before=new Map(data);
 act(menu);
 assert.match(game.panel.innerHTML,/Reset Everything/);
 act('ask-reset');
 assert.match(game.panel.innerHTML,/Erase & restart/);
 act('close');
 assert.deepEqual(data,before);
 assert.equal(game.reloads,0);
 act(menu);act('ask-reset');act('reset-all');
 assert.equal(game.reloads,1);
 assert.deepEqual(data,new Map(other));
 assert.equal(boot().app.innerHTML,fresh);
}
console.log('Both reset paths, cancellation, unrelated data and first launch passed');
