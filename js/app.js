(() => {
"use strict";
const defaults = {
 "index.html": `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Meu projeto</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main class="hero">
  <span class="tag">MEU PRIMEIRO PROJETO</span>
  <h1>Olá, mundo!</h1>
  <p>Este é seu espaço para transformar ideias em experiências digitais.</p>
  <button id="helloButton">Clique para começar</button>
</main>
<script src="app.js"><\/script>
</body>
</html>`,
 "style.css": `*{box-sizing:border-box}
body{margin:0;font-family:Arial,sans-serif;background:#101827;color:#f4f7fb}
.hero{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px}
.tag{color:#0d9b70;font-size:12px;font-weight:bold;letter-spacing:2px}
h1{font-size:clamp(42px,8vw,76px);margin:16px 0}
p{color:#aab8ca;max-width:520px;line-height:1.7}
button{margin-top:18px;padding:13px 20px;border:0;border-radius:9px;background:#37d69a;color:#062015;font-weight:bold;cursor:pointer}`,
 "app.js": `document.getElementById('helloButton')?.addEventListener('click',()=>{alert('Seu projeto está funcionando!')});`
};
const files = {...defaults};
let current = "index.html";
const editor = document.getElementById("codeEditor");
const lineNumbers = document.getElementById("lineNumbers");
const frame = document.getElementById("previewFrame");
const saveState = document.getElementById("saveState");
const titles = {"index.html":"index.html","style.css":"style.css","app.js":"app.js"};
const storageKey = "alvesLovableProProjectV1";
function load(){
 try { const saved=JSON.parse(localStorage.getItem(storageKey)||"null"); if(saved&&saved.files) Object.assign(files,saved.files); } catch(e){}
}
function persist(){
 try { localStorage.setItem(storageKey,JSON.stringify({files,updatedAt:new Date().toISOString()})); saveState.textContent="● Salvo neste dispositivo"; }
 catch(e){ saveState.textContent="● Não foi possível salvar"; }
}
function showFile(name){
 if(!Object.prototype.hasOwnProperty.call(files,name))return;
 current=name; editor.value=files[name]||""; document.getElementById("fileTitle").textContent=titles[name]||name;
 document.querySelectorAll(".file").forEach(b=>b.classList.toggle("active",b.dataset.file===name));
 updateLines();
}
function updateLines(){
 const count=editor.value.split("\n").length;
 lineNumbers.textContent=Array.from({length:count},(_,i)=>i+1).join("\n");
}
function preview(){
 const html=files["index.html"]||"";
 const css=files["style.css"]||"";
 const js=files["app.js"]||"";
 const injected=html.includes("</head>")?html.replace("</head>",'<style>'+css.replace(/<\/style/gi,"<\\/style")+'</style></head>'):html;
 const finalHtml=injected.replace(/<link[^>]+href=["']style\.css["'][^>]*>/i,"").replace(/<script[^>]+src=["']app\.js["'][^>]*><\/script>/i,"");
 const withScript=finalHtml.replace("</body>",'<script>'+js.replace(/<\/script/gi,"<\\/script")+'<\/script></body>');
 frame.srcdoc=withScript;
}
function download(name,content,type="text/plain"){
 const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportSingleHtml(){
 const html=files["index.html"].replace(/<link[^>]+href=["']style\.css["'][^>]*>/i,'<style>'+files["style.css"]+'</style>').replace(/<script[^>]+src=["']app\.js["'][^>]*><\/script>/i,'<script>'+files["app.js"]+'<\/script>');
 download("alves-lovable-pro.html",html,"text/html");
}
function crc32(bytes){
 let c=0xffffffff;
 for(let i=0;i<bytes.length;i++){c^=bytes[i];for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}
 return (c^0xffffffff)>>>0;
}
function zipStore(entries){
 const enc=new TextEncoder(), local=[], central=[];let offset=0;
 const now=new Date(), dosTime=(now.getHours()<<11)|(now.getMinutes()<<5)|(Math.floor(now.getSeconds()/2)), dosDate=((Math.max(1980,now.getFullYear())-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
 for(const entry of entries){
  const name=enc.encode(entry.name), data=enc.encode(entry.content), crc=crc32(data);
  const lh=new Uint8Array(30+name.length),lv=new DataView(lh.buffer);
  lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0,true);lv.setUint16(8,0,true);lv.setUint16(10,dosTime,true);lv.setUint16(12,dosDate,true);lv.setUint32(14,crc,true);lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);lv.setUint16(26,name.length,true);lv.setUint16(28,0,true);lh.set(name,30);
  local.push(lh,data);
  const ch=new Uint8Array(46+name.length),cv=new DataView(ch.buffer);
  cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0,true);cv.setUint16(10,0,true);cv.setUint16(12,dosTime,true);cv.setUint16(14,dosDate,true);cv.setUint32(16,crc,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);cv.setUint16(28,name.length,true);cv.setUint16(30,0,true);cv.setUint16(32,0,true);cv.setUint16(34,0,true);cv.setUint16(36,0,true);cv.setUint32(38,0,true);cv.setUint32(42,offset,true);ch.set(name,46);
  central.push(ch);offset+=lh.length+data.length;
 }
 const centralSize=central.reduce((n,b)=>n+b.length,0),end=new Uint8Array(22),ev=new DataView(end.buffer);
 ev.setUint32(0,0x06054b50,true);ev.setUint16(4,0,true);ev.setUint16(6,0,true);ev.setUint16(8,entries.length,true);ev.setUint16(10,entries.length,true);ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);ev.setUint16(20,0,true);
 return new Blob([...local,...central,end],{type:"application/zip"});
}
function backupProject(){
 const payload={format:"alves-lovable-pro",version:1,exportedAt:new Date().toISOString(),files};
 download("alves-lovable-pro-projeto.json",JSON.stringify(payload,null,2),"application/json");
}
function importProjectFile(file){
 const reader=new FileReader();
 reader.onload=()=>{
  try{
   const payload=JSON.parse(String(reader.result||""));
   if(payload.format!=="alves-lovable-pro"||!payload.files||typeof payload.files!=="object"||Array.isArray(payload.files))throw new Error("Arquivo de projeto inválido.");
   const imported={};
   for(const [name,value] of Object.entries(payload.files)){
    if(!/^[a-zA-Z0-9._-]+$/.test(name)||typeof value!=="string")continue;
    imported[name]=value;
   }
   if(!Object.keys(imported).length)throw new Error("Nenhum arquivo válido foi encontrado.");
   if(!confirm("Abrir este projeto? Os arquivos atuais serão substituídos."))return;
   Object.keys(files).forEach(k=>delete files[k]);Object.assign(files,imported);
   Object.keys(titles).forEach(k=>delete titles[k]);Object.keys(files).forEach(k=>titles[k]=k);
   const preferred=files["index.html"]?"index.html":Object.keys(files)[0];
   document.querySelectorAll(".file").forEach(b=>b.remove());
   for(const name of Object.keys(files)){
    const b=document.createElement("button");b.className="file";b.dataset.file=name;b.innerHTML="<span>FILE</span><span></span>";b.lastElementChild.textContent=name;
    document.getElementById("newFileBtn").before(b);
   }
   bindFileButtons();showFile(preferred);persist();preview();alert("Projeto aberto com sucesso.");
  }catch(err){alert(err.message||"Não foi possível abrir o projeto.");}
 };
 reader.readAsText(file);
}
document.getElementById("backupBtn").addEventListener("click",backupProject);
document.getElementById("importBtn").addEventListener("click",()=>document.getElementById("importFile").click());
document.getElementById("importFile").addEventListener("change",e=>{const f=e.target.files&&e.target.files[0];if(f)importProjectFile(f);e.target.value="";});
document.getElementById("deleteFileBtn").addEventListener("click",()=>{
 if(["index.html","style.css","app.js"].includes(current)){alert("Os três arquivos principais não podem ser excluídos.");return;}
 if(!confirm("Excluir "+current+"?"))return;
 delete files[current];delete titles[current];const button=document.querySelector('.file[data-file="'+CSS.escape(current)+'"]');if(button)button.remove();
 showFile("index.html");persist();preview();
});
function exportProject(){
 const entries=Object.entries(files).map(([name,content])=>({name,content}));
 entries.push({name:"README-ALVES-LOVABLE-PRO.txt",content:"ALVES LOVABLE PRO\\nProduzido por Francisco Alves\\n\\nProjeto exportado do editor.\\n"});
 const blob=zipStore(entries),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="alves-lovable-pro-projeto.zip";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
load();showFile(current);preview();
editor.addEventListener("input",()=>{files[current]=editor.value;updateLines();persist();});
editor.addEventListener("scroll",()=>{lineNumbers.scrollTop=editor.scrollTop;});
function bindFileButtons(){document.querySelectorAll(".file").forEach(b=>{if(!b.dataset.bound){b.dataset.bound="1";b.addEventListener("click",()=>showFile(b.dataset.file));}});}
bindFileButtons();
document.getElementById("newFileBtn").addEventListener("click",()=>{
 const name=prompt("Nome do novo arquivo (ex.: contato.html, imagens.css ou funcoes.js):");
 if(!name)return;
 const clean=name.trim();
 const allowed=[".html",".css",".js",".json",".txt",".md"].some(ext=>clean.toLowerCase().endsWith(ext));
 if(!clean||clean.includes("/")||clean.includes("\\")||clean.includes(" ")||!allowed){alert("Use um nome simples, sem pastas ou espaços, com extensão .html, .css, .js, .json, .txt ou .md.");return;}
 if(Object.prototype.hasOwnProperty.call(files,clean)){alert("Esse arquivo já existe.");return;}
 files[clean]="";titles[clean]=clean;
 const b=document.createElement("button");b.className="file";b.dataset.file=clean;b.innerHTML="<span>FILE</span><span></span>";b.lastElementChild.textContent=clean;
 document.getElementById("newFileBtn").before(b);bindFileButtons();showFile(clean);persist();
});
document.getElementById("runBtn").addEventListener("click",()=>{files[current]=editor.value;persist();preview();switchView("preview");});
document.getElementById("refreshPreview").addEventListener("click",()=>{files[current]=editor.value;preview();});
document.getElementById("exportBtn").addEventListener("click",exportProject);
document.getElementById("exportHtmlBtn").addEventListener("click",exportSingleHtml);
document.getElementById("resetBtn").addEventListener("click",()=>{if(confirm("Restaurar os arquivos de exemplo?")){Object.assign(files,defaults);showFile(current);persist();preview();}});
function switchView(view){
 document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===view+"View"));
 document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 if(view==="preview")preview();
}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
const chatLog=document.getElementById("chatLog");
function addMessage(text,who){const el=document.createElement("div");el.className="chat-msg "+who;el.textContent=text;chatLog.appendChild(el);chatLog.scrollTop=chatLog.scrollHeight;}
function answerPrompt(prompt){
 const p=prompt.toLowerCase();
 if(p.includes("formulário")||p.includes("formulario")) return "Posso adicionar um formulário HTML com nome, e-mail e mensagem. Abra index.html no editor e inclua os campos <form>, <input> e <textarea>. Para receber mensagens de verdade, será necessário conectar um backend ou serviço de formulários.";
 if(p.includes("responsiv")) return "Para adaptar o site a celulares, use CSS com @media (max-width: 600px), larguras em %, max-width: 100% e unidades flexíveis como rem e vw. Posso ajudar a escrever as regras para o seu layout.";
 if(p.includes("apresentação")||p.includes("apresentacao")||p.includes("landing")) return "Uma página de apresentação normalmente tem cabeçalho com marca, título principal, descrição, botão de ação, seção de benefícios e contato. O editor já tem um exemplo inicial que você pode modificar.";
 if(p.includes("cor")||p.includes("visual")||p.includes("design")) return "Edite style.css para alterar cores, fontes, espaçamentos e layout. Recomendo centralizar as cores em variáveis CSS dentro de :root para manter a identidade visual consistente.";
 return "Entendi sua solicitação: “"+prompt+"”. Esta versão inicial possui assistente guiado local, sem conexão com um modelo de IA. Para gerar e alterar arquivos automaticamente com IA real, precisamos configurar um provedor e um backend seguro; isso não consome créditos do Lovable.";
}
const AI_API="https://alves-lovable-pro-api.onrender.com";
const aiStatus=document.getElementById("aiStatus");
async function checkAI(){
 try{const r=await fetch(AI_API+"/api/health");const d=await r.json();if(d.aiConfigured){aiStatus.textContent="IA conectada · "+d.model;aiStatus.className="ai-status ready";}else{aiStatus.textContent="Backend ativo · falta configurar a chave privada";aiStatus.className="ai-status offline";}}
 catch(e){aiStatus.textContent="Backend de IA iniciando ou indisponível";aiStatus.className="ai-status offline";}
}
function addProjectFile(name,code){
 const allowed=[".html",".css",".js",".json",".txt",".md"].some(ext=>name.toLowerCase().endsWith(ext));
 if(!allowed||name.includes("/")||name.includes("\\")||name.includes("..")||name.startsWith(".")||name.includes(" "))return false;
 files[name]=code;titles[name]=name;
 if(!document.querySelector('.file[data-file="'+CSS.escape(name)+'"]')){
  const b=document.createElement("button");b.className="file";b.dataset.file=name;b.innerHTML="<span>FILE</span><span></span>";b.lastElementChild.textContent=name;
  document.getElementById("newFileBtn").before(b);bindFileButtons();
 }
 return true;
}
async function sendToAI(prompt){
 files[current]=editor.value;
 const context=Object.entries(files).slice(0,12).map(([name,code])=>"\\n--- "+name+" ---\\n"+code).join("");
 try{
  aiStatus.textContent="IA processando sua solicitação…";aiStatus.className="ai-status";
  const response=await fetch(AI_API+"/api/chat",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({messages:[{role:"user",content:"Pedido: "+prompt+"\\n\\nArquivos atuais do projeto:"+context}]})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Falha no serviço de IA (HTTP "+response.status+").");
  let parsed;try{parsed=JSON.parse(data.content);}catch(e){addMessage(data.content||"Resposta vazia.","bot");return;}
  const changes=parsed.files&&typeof parsed.files==="object"?parsed.files:{};
  let count=0;
  for(const [name,code] of Object.entries(changes).slice(0,12)){if(typeof code==="string"&&code.length<150000&&addProjectFile(name,code))count++;}
  if(count){const first=Object.keys(changes).find(n=>files[n]);showFile(first||current);persist();preview();addMessage((parsed.message||"Alterações aplicadas.")+" Arquivos modificados: "+count+". Confira o editor e a prévia.","bot");}
  else addMessage(parsed.message||"A IA respondeu sem alterações de arquivos.","bot");
  aiStatus.textContent="IA conectada · resposta recebida";aiStatus.className="ai-status ready";
 }catch(err){
  aiStatus.textContent="IA não configurada ou indisponível";aiStatus.className="ai-status offline";
  addMessage(err.message+" Para ativar a IA, configure AI_API_KEY nas variáveis privadas do serviço alves-lovable-pro-api no Render. A chave fica somente no servidor; não a coloque no GitHub nem no editor.","bot");
 }
}
document.getElementById("promptForm").addEventListener("submit",async e=>{e.preventDefault();const input=document.getElementById("promptInput");const value=input.value.trim();if(!value)return;addMessage(value,"user");input.value="";await sendToAI(value);});
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>{document.getElementById("promptInput").value=b.textContent;document.getElementById("promptInput").focus();}));
let installPrompt;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;const btn=document.getElementById("installBtn");btn.hidden=false;btn.addEventListener("click",async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;btn.hidden=true;},{once:true});});
checkAI();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
})();