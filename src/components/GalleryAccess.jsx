import { useEffect, useState } from 'react'
import { GFG_PHOTOS } from '../content/gfg.js'
import { JOBFAIR_KEY } from '../content/jobfair.js'

const storage='gfg-gallery-session'
export const authHeader=()=>({'x-gallery-session':sessionStorage.getItem(storage)||''})
const errors={company_only:'Use your work email from one of the participating companies.',sender_pending:'The gallery is private. Email sign-in is being set up. Please check back shortly.',delivery_failed:'We could not send the code. Please try again later.',slow_down:'Please wait before requesting another code.',invalid_code:'That code is incorrect or has expired. Check your email or request a new code.'}
async function post(body){
 const res=await fetch(GFG_PHOTOS,{method:'POST',headers:{apikey:JOBFAIR_KEY,Authorization:'Bearer '+JOBFAIR_KEY,'Content-Type':'application/json',...authHeader()},body:JSON.stringify(body)})
 const data=await res.json(); if(!data.ok)throw new Error(data.error);return data
}
export default function GalleryAccess({children}){
 const [ok,setOk]=useState(false),[email,setEmail]=useState(''),[code,setCode]=useState(''),[sent,setSent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('')
 function clear(){sessionStorage.removeItem(storage);setOk(false);setSent(false);setCode('')}
 useEffect(()=>{let mounted=true;if(sessionStorage.getItem(storage))post({action:'session'}).then(()=>{if(mounted)setOk(true)}).catch(()=>{if(mounted)clear()})
 window.addEventListener('gallery-expired',clear);return()=>{mounted=false;window.removeEventListener('gallery-expired',clear)}},[])
 async function submit(e,resend=false){e.preventDefault();if(busy)return;setBusy(true);setError('')
 try{if(!sent||resend){await post({action:'otp_send',email});setSent(true);setCode('')}else{const out=await post({action:'otp_verify',email,code});sessionStorage.setItem(storage,out.token);setOk(true)}}catch(e){setError(errors[e.message]||'Could not connect. Please try again.')}finally{setBusy(false)}}
 if(ok)return <>{children}<div className="container-x pb-8"><button className="btn-outline" onClick={()=>{clear();window.location.reload()}}>Sign out of photos</button></div></>
 return <section className="min-h-screen bg-paper2 px-5 pb-12 pt-32"><form onSubmit={submit} className="mx-auto max-w-md rounded-xl border border-sand bg-white p-6 shadow-soft">
 <p className="text-sm font-bold text-teal-deep">Games for Good 2026</p><h1 className="my-3 font-display text-3xl font-bold">{sent?'Check your work email':'Access event photos'}</h1>
 <p className="mb-5 text-ink-2">{sent?'Enter the six-digit code sent to '+email+'. It expires in 10 minutes.':'Use your participating company email. No password needed.'}</p>
 <label className="block font-semibold">{sent?'One-time code':'Work email'}{sent?<input key="code" autoFocus autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e=>setCode(e.target.value)} className="mt-2 block w-full rounded border p-3"/>:<input key="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 block w-full rounded border p-3"/>}</label>
 {error&&<p role="alert" className="mt-4 text-clay-deep">{error}</p>}
 <button className="btn-primary mt-5 w-full" disabled={busy}>{busy?'Please wait':sent?'Verify and open photos':'Email me a code'}</button>
 {sent&&<div className="mt-4 flex justify-between"><button type="button" disabled={busy} onClick={e=>submit(e,true)}>Resend code</button><button type="button" onClick={()=>{setSent(false);setError('')}}>Change email</button></div>}</form></section>
}
