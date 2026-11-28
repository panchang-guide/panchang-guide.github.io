/* Keep the site noindex during development. Use `node tools/set-indexing.cjs enable` only after final QA. */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const action = process.argv[2];
if (!['enable','disable'].includes(action)) {
  console.error('Usage: node tools/set-indexing.cjs <enable|disable>');
  process.exit(1);
}
function walk(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
    const f=path.join(dir,e.name);
    if(e.isDirectory()) return e.name==='tools'||e.name==='.github'?[]:walk(f);
    return e.isFile()&&e.name.toLowerCase()==='index.html'?[f]:[];
  });
}
const content=action==='enable'?'index,follow,max-image-preview:large':'noindex,follow,max-image-preview:large';
let changed=0;
for(const f of walk(root)){
 let s=fs.readFileSync(f,'utf8');
 if(/<meta[^>]+name=["']robots["']/i.test(s)) s=s.replace(/<meta[^>]+name=["']robots["'][^>]*>/i,`<meta name="robots" content="${content}">`);
 else s=s.replace('</head>',`<meta name="robots" content="${content}"></head>`);
 fs.writeFileSync(f,s); changed++;
}
console.log(`${action==='enable'?'Indexing enabled':'Indexing disabled'} for ${changed} HTML pages. Commit and redeploy this change.`);
