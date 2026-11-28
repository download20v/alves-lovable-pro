"use strict";
const http = require("node:http");
const PORT = Number(process.env.PORT || 10000);
const API_KEY = process.env.AI_API_KEY || "";
const API_BASE_URL = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/,"");
const MODEL = process.env.AI_MODEL || "gpt-4o-mini";
const ALLOWED_ORIGIN = process.env.APP_ORIGIN || "https://alves-lovable-pro.onrender.com";
const SYSTEM_PROMPT = [
 "Você é o assistente de programação do ALVES LOVABLE PRO. Responda em português do Brasil.",
 "Ajude a criar e editar projetos web. Quando o usuário pedir alterações de código, devolva SOMENTE um JSON válido, sem markdown, no formato:",
 '{"message":"resumo curto em português","files":{"index.html":"conteúdo completo do arquivo","css/style.css":"conteúdo completo do arquivo","js/app.js":"conteúdo completo do arquivo"}}',
 "Inclua em files somente os arquivos que precisam ser criados ou alterados. Sempre devolva o conteúdo COMPLETO de cada arquivo alterado, nunca fragmentos.",
 "Não invente que executou, publicou ou testou algo. Não inclua segredos, tokens ou chaves no código do navegador.",
 "Se for apenas uma pergunta conceitual, devolva JSON com message e files vazio."
].join("\n");
function send(res,status,data,origin){
 res.writeHead(status,{"content-type":"application/json; charset=utf-8","cache-control":"no-store","access-control-allow-origin":origin,"vary":"Origin"});
 res.end(JSON.stringify(data));
}
const server=http.createServer(async(req,res)=>{
 const origin=req.headers.origin||"";
 const allowed=origin===ALLOWED_ORIGIN||origin==="http://localhost:3000"||origin==="http://127.0.0.1:5500";
 const corsOrigin=allowed?origin:ALLOWED_ORIGIN;
 if(req.method==="OPTIONS"){
  res.writeHead(204,{"access-control-allow-origin":corsOrigin,"access-control-allow-methods":"POST, GET, OPTIONS","access-control-allow-headers":"content-type","access-control-max-age":"86400","vary":"Origin"});return res.end();
 }
 if(req.method==="GET"&&req.url==="/api/health")return send(res,200,{ok:true,service:"ALVES LOVABLE PRO API",aiConfigured:Boolean(API_KEY),model:MODEL},corsOrigin);
 if(req.method!=="POST"||req.url!=="/api/chat")return send(res,404,{error:"Rota não encontrada."},corsOrigin);
 if(!allowed)return send(res,403,{error:"Origem não autorizada."},corsOrigin);
 if(!API_KEY)return send(res,503,{error:"A IA ainda não foi configurada no servidor. Adicione AI_API_KEY nas variáveis privadas do Render."},corsOrigin);
 let raw="";
 try{
  for await(const chunk of req){raw+=chunk;if(raw.length>100000){send(res,413,{error:"Solicitação muito grande."},corsOrigin);return;}}
  const input=JSON.parse(raw||"{}");
  if(!Array.isArray(input.messages)||input.messages.length===0)return send(res,400,{error:"Envie uma conversa válida."},corsOrigin);
  const messages=[{role:"system",content:SYSTEM_PROMPT},...input.messages.slice(-12).map(m=>({role:m.role==="assistant"?"assistant":"user",content:String(m.content||"").slice(0,16000)}))];
  const upstream=await fetch(API_BASE_URL+"/chat/completions",{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+API_KEY},body:JSON.stringify({model:MODEL,messages,temperature:0.2})});
  const result=await upstream.json().catch(()=>({}));
  if(!upstream.ok)return send(res,502,{error:result.error?.message||"O provedor de IA retornou um erro."},corsOrigin);
  const content=result.choices?.[0]?.message?.content;
  if(!content)return send(res,502,{error:"A resposta do provedor veio vazia."},corsOrigin);
  return send(res,200,{ok:true,content,model:MODEL},corsOrigin);
 }catch(err){return send(res,400,{error:err.message||"Não foi possível processar a solicitação."},corsOrigin);}
});
server.listen(PORT,"0.0.0.0",()=>console.log("ALVES LOVABLE PRO API ativa na porta "+PORT));