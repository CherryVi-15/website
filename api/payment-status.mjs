import {database,endpoint,Problem} from '../server/core.mjs'
import {cashfreeOrderId,confirmCashfreeOrder,validOrderId} from '../server/cashfree.mjs'

export const GET=endpoint(async request=>{
 const id=new URL(request.url).searchParams.get('order_id')
 if(!validOrderId(id))throw new Problem(400,'Invalid order reference.')
 const sql=database()
 const [record]=await sql`select id,total,gateway_order,payment_status from izih.orders where id=${id} and gateway_order=${cashfreeOrderId(id)}`
 if(!record)throw new Problem(404,'Order reference was not found.')
 return {status:await confirmCashfreeOrder(record)}
})
