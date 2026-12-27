const fs=require('fs');
const read=f=>fs.readFileSync('client/'+f,'utf8');
const sheets=new Map();
const css=(read('style.css')+'\n'+read('workshop.css')+'\n'+read('research.css')).replace(/url\(assets\/(\w+)\.png\)/g,(_,name)=>{
 if(!sheets.has(name))sheets.set(name,'--sheet-'+name+':url(data:image/jpeg;base64,'+fs.readFileSync('client/assets/'+name+'.jpg').toString('base64')+')');
 return 'var(--sheet-'+name+')';
});
const style=':root{'+[...sheets.values()].join(';')+'}'+css;
const core=name=>fs.readFileSync('engine/'+name+'.js','utf8');
const page=read('index.html').replace('<link rel="stylesheet" href="research.css">','').replace(/<script src="\.\.\/engine\/(kits|rules)\.js"><\/script>/g,(_,name)=>'<script>'+core(name)+'\n</script>').replace('<link rel="stylesheet" href="workshop.css">','').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+style+'</style>').replace(/<script src="([\w.]+\.js)"><\/script>/g,(_,file)=>'<script>'+read(file)+'\n</script>');
fs.mkdirSync('dist/server', { recursive: true });
if (fs.existsSync('.openai/hosting.json')) {
  fs.mkdirSync('dist/.openai', { recursive: true });
  fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
}
fs.writeFileSync('dist/server/index.js',[core('kits'),core('rules'),core('duel'),
 'const rules=createRules(createKits()); const {kits,balanced,validDeck}=rules; const Duel=createDuelClass(rules);','const page='+JSON.stringify(page)+';',fs.readFileSync('api.js','utf8')].join('\n'));
const arenaRead = file => fs.readFileSync('arena/' + file, 'utf8');
const arena = arenaRead('index.html')
  .replace('<link rel="stylesheet" href="arena.css">', () => '<style>' + arenaRead('arena.css') + '</style>')
  .replace(/<script src="([\w./-]+)"><\/script>/g, (_, file) =>
    '<script>' + arenaRead(file).replace(/<\/script/gi, '<\\/script') + '</script>');
fs.writeFileSync('dist/Runevow-3D.html', '<!--\n' + arenaRead('vendor/THREE-LICENSE.txt') + '-->\n' + arena);
