const $=id=>document.getElementById(id);
$('year').textContent=new Date().getFullYear();
function message(text,error=false){const el=$('message');el.textContent=text;el.classList.remove('hidden','error');if(error)el.classList.add('error');}
function setLoggedIn(on){$('loginPanel').classList.toggle('hidden',on);$('editorPanel').classList.toggle('hidden',!on);}
function renderFields(sources=[]){
 $('sourceFields').innerHTML='';
 for(let i=0;i<3;i++){
  const s=sources[i]||{},wrap=document.createElement('div');wrap.className='source-row';
  wrap.innerHTML=`<h3>المصدر ${i+1}</h3><div class="field"><label>اسم المصدر</label><input class="src-name" maxlength="40" placeholder="مثال: المصدر الأول"></div><div class="field"><label>رابط المصدر (HTTPS)</label><input class="src-url" type="url" placeholder="https://example.com/..."></div><div class="field"><label>نوع المصدر</label><select class="src-type"><option value="iframe">تضمين مشغل خارجي</option><option value="video">فيديو MP4 / HLS</option></select></div>`;
  wrap.querySelector('.src-name').value=s.name||'';wrap.querySelector('.src-url').value=s.url||'';wrap.querySelector('.src-type').value=s.type||'iframe';$('sourceFields').append(wrap);
 }
}
async function request(url,options={}){const r=await fetch(url,{...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||'حدث خطأ في الطلب');return d;}
async function checkSession(){try{await request('/api/admin-session');setLoggedIn(true);renderFields();}catch{setLoggedIn(false);}}
$('loginBtn').addEventListener('click',async()=>{try{await request('/api/admin-session',{method:'POST',body:JSON.stringify({password:$('password').value})});$('password').value='';setLoggedIn(true);renderFields();message('تم تسجيل الدخول.');}catch(e){message(e.message,true);}});
$('password').addEventListener('keydown',e=>{if(e.key==='Enter')$('loginBtn').click();});
$('logoutBtn').addEventListener('click',async()=>{try{await request('/api/admin-session',{method:'DELETE'});}finally{setLoggedIn(false);message('تم تسجيل الخروج.');}});
$('loadBtn').addEventListener('click',async()=>{const id=$('fixtureId').value.trim();if(!/^\d+$/.test(id)){message('أدخل رقم مباراة صحيحًا.',true);return;}try{const d=await request('/api/sources?fixture='+encodeURIComponent(id));renderFields(d.sources||[]);message('تم تحميل المصادر المحفوظة.');}catch(e){message(e.message,true);}});
$('saveBtn').addEventListener('click',async()=>{
 const id=$('fixtureId').value.trim();if(!/^\d+$/.test(id)){message('أدخل رقم مباراة صحيحًا.',true);return;}
 const rows=[...$('sourceFields').querySelectorAll('.source-row')],sources=[];
 for(const row of rows){const name=row.querySelector('.src-name').value.trim(),url=row.querySelector('.src-url').value.trim(),type=row.querySelector('.src-type').value;if(!name&&!url)continue;if(!name||!url){message('أكمل اسم ورابط كل مصدر بدأت بإضافته.',true);return;}sources.push({name,url,type});}
 try{await request('/api/sources',{method:'PUT',body:JSON.stringify({fixtureId:id,sources})});message('تم حفظ المصادر بنجاح.');}catch(e){message(e.message,true);}
});
renderFields();checkSession();
