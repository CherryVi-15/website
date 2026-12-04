const attemptKey='izih-cashfree-attempt'
const cartKey='izih-cart-v2'
let memoryAttempt

function attempt(){
 try{return JSON.parse(sessionStorage.getItem(attemptKey))||memoryAttempt}catch{return memoryAttempt}
}
function saveAttempt(value){
 memoryAttempt=value
 try{if(value)sessionStorage.setItem(attemptKey,JSON.stringify(value));else sessionStorage.removeItem(attemptKey)}catch{}
}

async function readResponse(response){
 const data=await response.json().catch(()=>null)
 if(!response.ok||!data)throw new Error(data?.error||'Checkout is temporarily unavailable. Please try again.')
 return data
}

export async function startPayment(items,form){
 if(typeof window.Cashfree!=='function'||!globalThis.crypto?.subtle)throw new Error('Cashfree could not load. Open the deployed HTTPS store and try again.')
 const {name,email,phone,address,pincode}=Object.fromEntries(new FormData(form))
 const shipping={name:name.trim(),email:email.trim(),phone:phone.trim(),address:address.trim(),pin:pincode.trim()}
 const lines=items.map(({id,quantity})=>({id,qty:quantity}))
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify({shipping,lines})))
 const fingerprint=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('')
 let saved=attempt()
 if(saved?.fingerprint!==fingerprint){
  saved={id:crypto.randomUUID(),fingerprint,lines}
  saveAttempt(saved)
 }
 const order=await readResponse(await fetch('/api/orders',{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:saved.id,shipping,items:lines})
 }))
 if(order.paid){location.assign('/?order_id='+encodeURIComponent(saved.id)+'#/confirmation');return}
 if(order.expired){saveAttempt(null);throw new Error('This checkout expired. Click Pay with Cashfree to start a new payment.')}
 const result=await window.Cashfree({mode:order.mode}).checkout({paymentSessionId:order.sessionId,redirectTarget:'_self'})
 if(result?.error)throw new Error(result.error.message||'Cashfree checkout could not open.')
}

function clearPurchasedCart(id){
 const saved=attempt()
 if(saved?.id!==id)return
 try{
  const cart=JSON.parse(localStorage.getItem(cartKey))||{}
  if(saved.lines.every(({id,qty})=>cart[id]===qty)&&Object.keys(cart).length===saved.lines.length){
   localStorage.removeItem(cartKey)
   const count=document.querySelector('[data-count]')
   if(count)count.textContent='0'
  }
 }catch{}
 saveAttempt(null)
}

export function bindPaymentStatus(main,signal){
 const message=main.querySelector('[data-payment-status]')
 if(!message)return
 const button=main.querySelector('[data-check-payment]')
 const id=new URLSearchParams(location.search).get('order_id')
 if(!id){
  message.textContent='There is no payment to check. Open checkout from your cart.'
  button.hidden=true
  return
 }
 async function check(){
  button.disabled=true
  try{
   const data=await readResponse(await fetch('/api/payment-status?order_id='+encodeURIComponent(id),{cache:'no-store',signal}))
   if(data.status==='paid'){
    clearPurchasedCart(id)
    message.textContent='Payment received. Your IZIH order reference is '+id+'.'
    button.hidden=true
   }else if(data.status==='expired'){
    if(attempt()?.id===id)saveAttempt(null)
    message.textContent='This payment session expired. Return to your cart to start again.'
    button.hidden=true
   }else{
    message.textContent='Payment is still unconfirmed. If you already paid, check again before making another payment.'
   }
  }catch(error){
   if(!signal.aborted)message.textContent=error.message
  }finally{button.disabled=false}
 }
 button.addEventListener('click',check,{signal})
 check()
}
