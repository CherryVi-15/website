import postgres from 'postgres'
import {createHash} from 'node:crypto'

let db
export function database(){
 if(!process.env.POSTGRES_URL) throw new Problem(503,'Order storage is awaiting setup.')
 return db ??= postgres(process.env.POSTGRES_URL,{max:1,prepare:false,connect_timeout:8})
}
export class Problem extends Error {
 constructor(status,message){super(message);this.status=status}
}
export function endpoint(handler){
 return async request=>{
  try{return Response.json(await handler(request),{headers:{'Cache-Control':'no-store'}})}
  catch(error){
   if(error instanceof Problem)return Response.json({error:error.message},{status:error.status})
   return Response.json({error:'Checkout is temporarily unavailable. Please try again.'},{status:503})
  }
 }
}
export async function body(request){
 if(Number(request.headers.get('content-length'))>16000)throw new Problem(413,'Request too large.')
 const raw=await request.text()
 if(Buffer.byteLength(raw)>16000)throw new Problem(413,'Request too large.')
 return raw
}
export function json(raw){
 try{return JSON.parse(raw)}catch{throw new Problem(400,'Invalid request.')}
}
export const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')

