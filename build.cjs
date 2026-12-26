const fs=require('fs');
const read=f=>fs.readFileSync('client/'+f,'utf8');
const style=read('style.css').replace(/assets\/\w+\.png/g,f=>'data:image/jpeg;base64,'+fs.readFileSync('client/'+f.replace('.png','.jpg')).toString('base64'));
const page=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+style+'</style>').replace(/<script src="([\w.]+\.js)"><\/script>/g,(_,file)=>file==='peerjs.min.js'?'':'<script>'+read(file)+'\n</script>');
fs.mkdirSync('dist/server', { recursive: true });
if (fs.existsSync('.openai/hosting.json')) {
  fs.mkdirSync('dist/.openai', { recursive: true });
  fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
}
fs.writeFileSync('dist/server/index.js',[read('kits.js'),read('engine.js'),read('duel.js'),'const page='+JSON.stringify(page)+';',fs.readFileSync('api.js','utf8')].join('\n'));
