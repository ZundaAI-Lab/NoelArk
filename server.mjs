import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const defaultRoot=fileURLToPath(new URL('./dist/',import.meta.url));
const contentTypes={
  '.html':'text/html; charset=utf-8',
  '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8',
  '.json':'application/json',
  '.txt':'text/plain; charset=utf-8'
};

export function createStaticServer(directory=defaultRoot){
  const root=path.resolve(directory);
  return http.createServer((req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    if(req.method!=='GET'&&req.method!=='HEAD'){
      res.setHeader('Allow','GET, HEAD');
      res.writeHead(405);
      res.end('Method not allowed');
      return;
    }
    let filePath;
    try{
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if(pathname.includes('\0'))throw new Error('Invalid path');
      // URL paths use forward slashes on every host OS.
      if(pathname.includes('\\')){
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      filePath=path.resolve(root,'.'+pathname);
    }catch{
      res.writeHead(400);
      res.end('Bad request');
      return;
    }
    if(filePath!==root&&!filePath.startsWith(root+path.sep)){
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    if(filePath===root)filePath=path.join(root,'index.html');
    fs.readFile(filePath,(error,contents)=>{
      if(error){
        const missing=['ENOENT','ENOTDIR','EISDIR'].includes(error.code);
        res.writeHead(missing?404:500);
        res.end(missing?'Not found':'Internal server error');
        return;
      }
      res.setHeader('Content-Type',contentTypes[path.extname(filePath)]||'application/octet-stream');
      res.setHeader('Cache-Control','no-cache');
      res.setHeader('Content-Length',contents.length);
      res.end(req.method==='HEAD'?undefined:contents);
    });
  });
}

export function startLocalServer(port=4173){
  const server=createStaticServer();
  server.on('error',error=>{
    console.error(error.code==='EADDRINUSE'
      ?`ポート${port}は使用中です。既存のサーバーを終了してから、もう一度起動してください。`
      :`サーバーを起動できませんでした: ${error.code||error.message}`);
    process.exitCode=1;
  });
  server.listen(port,'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${server.address().port}`));
  return server;
}

// Importing the factory in tests must not start the user's game server.
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  startLocalServer();
}
