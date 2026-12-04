import {createHmac,timingSafeEqual} from 'node:crypto'
import {database,Problem} from './core.mjs'

export const validOrderId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
export const cashfreeOrderId=id=>'izih_'+id
export const paise=amount=>Math.round(Number(amount)*100)

export function config(){
 const {CASHFREE_ENV:mode='sandbox',CASHFREE_APP_ID:appId,CASHFREE_SECRET_KEY:secret,SITE_URL:siteUrl}=process.env
 if(!appId||!secret||!siteUrl||!['sandbox','production'].includes(mode))throw new Problem(503,'Online payments are awaiting setup.')
 let origin
 try{const url=new URL(siteUrl);if(url.protocol==='https:')origin=url.origin}catch{}
 if(!origin)throw new Problem(503,'The checkout site URL needs setup.')
 return {mode,appId,secret,origin}
}

export async function cashfree(path,{payload,idempotencyKey}={}){
 const {mode,appId,secret}=config()
 const host=mode==='production'?'https://api.cashfree.com/pg/':'https://sandbox.cashfree.com/pg/'
 const headers={'x-client-id':appId,'x-client-secret':secret,'x-api-version':'2025-01-01','Content-Type':'application/json'}
 if(idempotencyKey)headers['x-idempotency-key']=idempotencyKey
 const response=await fetch(host+path,{method:payload?'POST':'GET',headers,body:payload?JSON.stringify(payload):undefined,signal:AbortSignal.timeout(8000)})
 if(response.status===409&&payload?.order_id)return cashfree('orders/'+payload.order_id)
 if(!response.ok)throw new Problem(502,'Cashfree checkout is temporarily unavailable.')
 return response.json()
}

export function validWebhook(request,raw){
 const timestamp=request.headers.get('x-webhook-timestamp')
 const signature=request.headers.get('x-webhook-signature')
 if(!timestamp||!signature)return false
 const expected=createHmac('sha256',config().secret).update(timestamp+raw).digest()
 const supplied=Buffer.from(signature,'base64')
 return expected.length===supplied.length&&timingSafeEqual(expected,supplied)
}

export async function confirmCashfreeOrder(record){
 if(record.payment_status==='paid')return 'paid'
 if(record.gateway_order!==cashfreeOrderId(record.id))return 'pending'
 const remote=await cashfree('orders/'+record.gateway_order)
 if(remote.order_id!==record.gateway_order||remote.order_currency!=='INR'||paise(remote.order_amount)!==record.total)throw new Problem(502,'The payment total could not be verified.')
 if(remote.order_status!=='PAID')return ['EXPIRED','TERMINATED'].includes(remote.order_status)?'expired':'pending'
 const payments=await cashfree('orders/'+record.gateway_order+'/payments')
 const paid=Array.isArray(payments)&&payments.find(p=>p.payment_status==='SUCCESS'&&p.payment_currency==='INR'&&paise(p.payment_amount)===record.total&&p.cf_payment_id!=null)
 if(!paid)return 'pending'
 const sql=database()
 const [row]=await sql`update izih.orders set payment_status='paid',gateway_payment=${'cashfree:'+String(paid.cf_payment_id)},paid_at=coalesce(paid_at,now())
  where id=${record.id} and total=${record.total} and gateway_order=${record.gateway_order}
  and (gateway_payment is null or gateway_payment=${'cashfree:'+String(paid.cf_payment_id)}) returning id`
 return row?'paid':'pending'
}
