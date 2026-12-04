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
   const rawCode=typeof error?.code==='string'?error.code:''
   const code=/^[A-Z0-9_]{2,48}$/.test(rawCode)?rawCode:'UNKNOWN'
   console.error('IZIH checkout failure', {route:new URL(request.url).pathname,code})
   if(new URL(request.url).pathname==='/api/orders'){
    const hint={
     '28P01':'The Supabase database password was rejected. Check the Production database connection in Vercel.',
     '28000':'The Supabase database login was rejected. Check the user and password in the Production connection.',
     '42P01':'The connected Supabase database is missing the order tables.',
     '3F000':'The connected Supabase database is missing the order schema.',
     '23514':'The connected database has an order rule that rejected this cart.',
     '42501':'The database login does not have permission to save orders.',
     'ENOTFOUND':'The Supabase database hostname could not be reached. Check the Production connection.',
     'CONNECT_TIMEOUT':'The connection to Supabase timed out. Check the transaction pooler connection.',
     'ERR_INVALID_URL':'The database connection URL is invalid. Copy the full transaction pooler URL.'
    }[code]
    if(hint)return Response.json({error:hint+' ('+code+')'},{status:503})
   }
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

