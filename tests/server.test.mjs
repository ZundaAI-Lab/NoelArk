import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createStaticServer} from '../server.mjs';

let server,port;
before(async()=>{
 server=createStaticServer();
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 port=server.address().port;
});
after(()=>new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve())));
function request(path,method='GET'){
 return new Promise((resolve,reject)=>{
  const req=http.request({host:'127.0.0.1',port,path,method,agent:false},response=>{
   let body='';response.setEncoding('utf8');response.on('data',chunk=>body+=chunk);
   response.on('end',()=>resolve({status:response.statusCode,headers:response.headers,body}));
   response.on('error',reject);
  }).on('error',reject);
  req.end();
 });
}

for(const path of ['/%00','/index.html%00.js','/%E0%A4%A']){
 test(`rejects ${path} and continues serving subsequent requests`,async()=>{
  assert.equal((await request(path)).status,400);
  const response=await request('/');
  assert.equal(response.status,200);assert.match(response.body,/NOËL/);
 });
}
test('blocks encoded traversal outside the public directory',async()=>{
 assert.equal((await request('/..%2fpackage.json')).status,403);
 assert.equal((await request('/..%5cpackage.json')).status,403);
});
test('serves modules with correct headers and returns 404 for missing files',async()=>{
 const response=await request('/gifts.js');
 assert.equal(response.status,200);
 assert.equal(response.headers['content-type'],'text/javascript; charset=utf-8');
 assert.equal(response.headers['cache-control'],'no-cache');
 assert.equal((await request('/missing-file.txt')).status,404);
});

test('only GET and HEAD are accepted; HEAD has headers but no body',async()=>{
 for(const method of ['POST','PUT','DELETE']){
  const response=await request('/',method);
  assert.equal(response.status,405);assert.equal(response.headers.allow,'GET, HEAD');
 }
 const get=await request('/'),head=await request('/','HEAD');
 assert.equal(head.status,200);assert.equal(head.body,'');
 assert.equal(head.headers['content-length'],get.headers['content-length']);
});
test('text files are readable as text and responses disable MIME sniffing',async()=>{
 const response=await request('/vendor/THREE-LICENSE.txt');
 assert.equal(response.status,200);assert.equal(response.headers['content-type'],'text/plain; charset=utf-8');
 assert.equal(response.headers['x-content-type-options'],'nosniff');
 assert.equal((await request('/missing-file.txt')).headers['x-content-type-options'],'nosniff');
});
test('occupied port has an actionable error without an unhandled stack trace',async()=>{
 const url=new URL('../server.mjs',import.meta.url).href;
 const child=spawn(process.execPath,['--input-type=module','--eval',`import {startLocalServer} from ${JSON.stringify(url)};startLocalServer(${port});`],{windowsHide:true,stdio:['ignore','pipe','pipe']});
 let stderr='';child.stderr.on('data',chunk=>stderr+=chunk);
 const [code]=await once(child,'close');
 assert.equal(code,1);assert.match(stderr,/使用中/);
 assert.doesNotMatch(stderr,/Unhandled|node:events| at /);
});

// Inject only filesystem/path behavior to exercise POSIX paths and access errors
// on Windows as well. HTTP behavior above uses the actual local server.
function simulate(pathImpl,url,errorCode){
 const source=fs.readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 let handler,status,body,reads=0;
 const code=source.replace(/^import .*;\r?\n/gm,'').replace(/^const defaultRoot=.*;\r?\n/m,'const defaultRoot="/virtual/dist";\n').replaceAll('export function','function').split('// Importing the factory')[0]+'\ncreateStaticServer();';
 vm.runInNewContext(code,{URL,path:pathImpl,http:{createServer:fn=>{handler=fn;}},fs:{readFile:(_,cb)=>{reads++;cb(Object.assign(new Error(errorCode),{code:errorCode}));}}});
 handler({url,method:'GET'},{setHeader(){},writeHead:n=>status=n,end:value=>body=value});
 return {status,body,reads};
}
test('encoded backslashes are rejected identically with POSIX and Windows path rules',()=>{
 for(const pathImpl of [path.posix,path.win32]){
  assert.deepEqual(simulate(pathImpl,'/..%5cpackage.json','ENOENT'),{status:403,body:'Forbidden',reads:0});
 }
});
test('filesystem failures distinguish missing files from server errors',()=>{
 for(const code of ['ENOENT','ENOTDIR','EISDIR'])assert.equal(simulate(path.posix,'/index.html',code).status,404);
 for(const code of ['EACCES','EPERM','EIO']){
  const response=simulate(path.posix,'/index.html',code);
  assert.equal(response.status,500);assert.equal(response.body,'Internal server error');
 }
});
