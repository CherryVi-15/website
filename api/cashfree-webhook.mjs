import {body,database,endpoint,json,Problem} from '../server/core.mjs'
import {confirmCashfreeOrder,validOrderId,validWebhook} from '../server/cashfree.mjs'
import {sendOrderConfirmation} from '../server/order-email.mjs'

export const POST=endpoint(async request=>{
 const raw=await body(request)
 if(!validWebhook(request,raw))throw new Problem(401,'Invalid webhook signature.')
 const event=json(raw)
 if(event.type!=='PAYMENT_SUCCESS_WEBHOOK')return {ok:true}
 const gatewayOrder=event.data?.order?.order_id
 if(typeof gatewayOrder!=='string'||!gatewayOrder.startsWith('izih_')||!validOrderId(gatewayOrder.slice(5)))return {ok:true}
 const sql=database()
 const [record]=await sql`select id,total,gateway_order,payment_status from izih.orders where gateway_order=${gatewayOrder}`
 if(!record)return {ok:true}
 if(await confirmCashfreeOrder(record)!=='paid')throw new Problem(503,'Payment verification is pending.')
 await sendOrderConfirmation(record.id)
 return {ok:true}
})
