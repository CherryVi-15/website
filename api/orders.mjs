import {body,database,endpoint,hash,json,Problem} from '../server/core.mjs'
import {cashfree,cashfreeOrderId,config,paise,validOrderId} from '../server/cashfree.mjs'
import {products,deliveryPins,orderTotals} from '../public/catalog.mjs'

const catalog=new Map(products.map(product=>[product.id,product]))

export function validateOrder(input){
 if(!validOrderId(input?.id))throw new Problem(400,'Invalid order reference.')
 if(!Array.isArray(input.items)||!input.items.length||input.items.length>catalog.size)throw new Problem(400,'Check your cart items.')
 const seen=new Set()
 const items=input.items.map(item=>{
  const product=catalog.get(item?.id)
  if(!product||seen.has(item.id)||!Number.isInteger(item.qty)||item.qty<1||item.qty>99)throw new Problem(400,'Check your cart items.')
  seen.add(item.id)
  return {flavor:item.id,pack:product.pack ?? (Number(product.id.split('-').at(-1)) || 1),quantity:item.qty,unit_price:paise(product.price)}
 }).sort((a,b)=>a.flavor.localeCompare(b.flavor))
 const shipping={city:'Indore',state:'Madhya Pradesh'}
 for(const [key,limit] of Object.entries({name:80,email:120,phone:10,address:140,pin:6})){
  const value=input.shipping?.[key]
  if(typeof value!=='string'||!value.trim()||value.trim().length>limit)throw new Problem(400,'Check your shipping details.')
  shipping[key]=value.trim()
 }
 if(!deliveryPins.includes(shipping.pin))throw new Problem(400,'We do not deliver to that PIN code yet.')
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email)||!(/^[6-9]\d{9}$/).test(shipping.phone))throw new Problem(400,'Check your email and phone number.')
 const subtotal=items.reduce((sum,item)=>sum+item.unit_price*item.quantity,0)
 return {id:input.id,shipping,items,subtotal,delivery:paise(orderTotals(subtotal/100).delivery)}
}

export const POST=endpoint(async request=>{
 const order=validateOrder(json(await body(request)))
 const {mode,origin}=config()
 const sql=database()
 const fingerprint=hash(order)
 const gatewayOrder=cashfreeOrderId(order.id)
 await sql.begin(async tx=>{
  const inserted=await tx`insert into izih.orders (id,request_hash,shipping,subtotal,delivery,gateway_order)
   values (${order.id},${fingerprint},${tx.json(order.shipping)},${order.subtotal},${order.delivery},${gatewayOrder})
   on conflict(id) do nothing returning id`
  if(inserted.length){
   const rows=order.items.map(item=>({order_id:order.id,...item}))
   await tx`insert into izih.order_items ${tx(rows,'order_id','flavor','pack','quantity','unit_price')}`
  }
 })
 const [record]=await sql`select id,request_hash,total,gateway_order,payment_status from izih.orders where id=${order.id}`
 if(record.request_hash!==fingerprint||record.gateway_order!==gatewayOrder)throw new Problem(409,'Cart details changed. Start checkout again.')
 if(record.payment_status==='paid')return {id:order.id,paid:true}
 const remote=await cashfree('orders',{idempotencyKey:order.id,payload:{
  order_id:gatewayOrder,order_amount:record.total/100,order_currency:'INR',
  customer_details:{customer_id:order.id,customer_name:order.shipping.name,customer_email:order.shipping.email,customer_phone:order.shipping.phone},
  order_meta:{return_url:origin+'/?order_id='+order.id,notify_url:origin+'/api/cashfree-webhook'}
 }})
 if(remote.order_id===gatewayOrder&&['EXPIRED','TERMINATED'].includes(remote.order_status))return {id:order.id,expired:true}
 if(remote.order_id!==gatewayOrder||remote.order_currency!=='INR'||paise(remote.order_amount)!==record.total||typeof remote.payment_session_id!=='string')throw new Problem(502,'Could not open Cashfree checkout.')
 return {id:order.id,mode,sessionId:remote.payment_session_id}
})

