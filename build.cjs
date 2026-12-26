const fs=require('fs');
const read=f=>fs.readFileSync('client/'+f,'utf8');
const sheets=new Map();
const css=(read('style.css')+'\n'+read('workshop.css')).replace(/url\(assets\/(\w+)\.png\)/g,(_,name)=>{
 if(!sheets.has(name))sheets.set(name,'--sheet-'+name+':url(data:image/jpeg;base64,'+fs.readFileSync('client/assets/'+name+'.jpg').toString('base64')+')');
 return 'var(--sheet-'+name+')';
});
const style=':root{'+[...sheets.values()].join(';')+'}'+css;
const page=read('index.html').replace('<link rel="stylesheet" href="workshop.css">','').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+style+'</style>').replace(/<script src="([\w.]+\.js)"><\/script>/g,(_,file)=>file==='peerjs.min.js'?'':'<script>'+read(file)+'\n</script>');
fs.mkdirSync('dist/server', { recursive: true });
if (fs.existsSync('.openai/hosting.json')) {
  fs.mkdirSync('dist/.openai', { recursive: true });
  fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
}
fs.writeFileSync('dist/server/index.js',[read('kits.js'),read('engine.js'),read('duel.js'),'const page='+JSON.stringify(page)+';',fs.readFileSync('api.js','utf8')].join('\n'));
