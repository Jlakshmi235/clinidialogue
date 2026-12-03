import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
const root=process.cwd();
const types={html:'text/html',css:'text/css',js:'text/javascript',mov:'video/quicktime',mp4:'video/mp4',webm:'video/webm'};
http.createServer(async(req,res)=>{
  try {
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!file.startsWith(root+path.sep))throw Error();
    const stat=await fs.stat(file);
    if(!stat.isFile())throw Error();
    res.setHeader('Content-Type',types[file.split('.').pop().toLowerCase()]||'application/octet-stream');
    res.setHeader('Accept-Ranges','bytes');
    let start=0,end=stat.size-1;
    if(req.headers.range){
      const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if(match&&(match[1]||match[2])){
        start=match[1]?Number(match[1]):Math.max(0,stat.size-Number(match[2]));
        end=match[1]&&match[2]?Math.min(Number(match[2]),end):end;
      }else start=-1;
      if(start<0||start>=stat.size||end<start){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`});res.end();return;}
      res.statusCode=206;
      res.setHeader('Content-Range',`bytes ${start}-${end}/${stat.size}`);
    }
    res.setHeader('Content-Length',end-start+1);
    if(req.method==='HEAD'){res.end();return;}
    const stream=createReadStream(file,{start,end});
    stream.on('error',()=>res.destroy());
    stream.pipe(res);
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(5187,'127.0.0.1',()=>console.log('Local: http://localhost:5187'));
