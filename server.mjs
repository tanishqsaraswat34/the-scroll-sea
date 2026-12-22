import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {handleDirector} from './lib/director.mjs';
const base=fileURLToPath(new URL('./public/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.txt':'text/plain; charset=utf-8'};
export const security={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"};
const budgets=new Map();
export function createServer(env=process.env,deps={}){return http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://'+req.headers.host);
 if(url.pathname==='/api/director'){
  const request=new Request(url,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:req,duplex:'half'}:{})});
  const response=await handleDirector(request,env,{ip:req.socket.remoteAddress,claimBudget:async limit=>{const day=new Date().toISOString().slice(0,10),n=(budgets.get(day)||0)+1;budgets.set(day,n);return n<=limit},...deps});res.writeHead(response.status,{...security,...Object.fromEntries(response.headers)});res.end(Buffer.from(await response.arrayBuffer()));return;
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
 let name=decodeURIComponent(url.pathname);if(name==='/')name='/index.html';if(name.split('/').some(s=>s.startsWith('.')||s==='..')||name.includes('\\'))throw Error();const full=path.resolve(base,'.'+name);if(!full.startsWith(base))throw Error();if(!(await stat(full)).isFile())throw Error();const bytes=await readFile(full);res.writeHead(200,{...security,'Content-Type':types[path.extname(full)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:bytes);
 }catch{res.writeHead(404,security);res.end('Not found')}})}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const port=Number(process.env.PORT)||4178;createServer().listen(port,'127.0.0.1',()=>console.log('The Scroll Sea: http://127.0.0.1:'+port))}
