/* حساب العميل: دخول بجوجل + تأكيد الرقم على واتساب */
(function(){
if(!window.FB_CFG) return;
const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const load=n=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=V+n+'-compat.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const h=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const css='width:100%;box-sizing:border-box;padding:12px;margin:6px 0;border-radius:10px;font:inherit;font-weight:700;border:1px solid #cfd8cc;display:block;text-align:center;text-decoration:none';
const btn=(t,f,green=true)=>h('button',{type:'button',textContent:t,onclick:f,style:css+(green?';background:#2e7d32;color:#fff':';background:#fff;color:#222')});
const inp=(ph,v,type='text')=>h('input',{placeholder:ph,value:v||'',type,style:css+';text-align:right;font-weight:400;background:#fff;color:#222'});
const p=t=>h('p',{textContent:t,style:'margin:8px 0;line-height:1.7'});
load('app').then(()=>Promise.all([load('auth'),load('firestore')])).then(()=>{
  firebase.initializeApp(FB_CFG);
  const auth=firebase.auth(), db=firebase.firestore();
  let user=null, data=null;
  const body=h('div'), box=h('div',{hidden:true,style:'position:fixed;inset:0;z-index:9999;background:#0008;display:flex;align-items:flex-end;justify-content:center'},
    h('div',{dir:'rtl',style:'background:#fff;color:#222;width:100%;max-width:440px;max-height:90%;overflow:auto;border-radius:18px 18px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom))'},body));
  const close=()=>{box.hidden=true;box.style.display='none'};
  const open=()=>{box.hidden=false;box.style.display='flex';draw()};
  close(); document.body.append(box);
  const top=h('button',{type:'button',className:'ib',textContent:'👤',onclick:open});
  top.setAttribute('aria-label','حسابي');
  const cart=document.getElementById('hdCart'); cart&&cart.before(top);
  const fill=()=>{ if(!data)return; if(!cname)cname=data.name; if(!cphone)cphone=data.phone; };
  function draw(msg){
    body.replaceChildren(h('h2',{textContent:'حسابي',style:'margin:0 0 8px'}));
    if(msg) body.append(p(msg));
    if(!user){
      if(/FBAN|FBAV|Instagram|; wv\)/.test(navigator.userAgent)) body.append(p('افتح المتجر في Chrome أو Safari عشان تقدر تسجل دخول.'));
      else body.append(btn('الدخول بحساب جوجل',()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(()=>draw('الدخول ما تمش، جرب تاني.'))));
      body.append(btn('اطلب كضيف',close,false));
    } else if(!data || data.edit){
      const n=inp('الاسم',data?data.name:user.displayName), ph=inp('رقم الموبايل 01XXXXXXXXX',data&&data.phone,'tel'), ad=inp('العنوان',data&&data.address);
      body.append(n,ph,ad,btn('حفظ',()=>{
        const num=ph.value.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\-+()]/g,'').replace(/^(0020|20)(?=1)/,'0').replace(/^00(?=1)/,'0');
        if(!n.value.trim()||!/^01[0125]\d{8}$/.test(num)) return alert('اكتب الاسم ورقم موبايل صحيح');
        const d={name:n.value.trim(),phone:num,address:ad.value.trim(),email:user.email,verified:false,
          code:String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)};
        db.collection('users').doc(user.uid).set(d).then(()=>{data=d;cname=d.name;cphone=d.phone;draw();
          const i=document.getElementById('inst'), go=document.getElementById('instGo');
          if(i&&go&&go.onclick&&!matchMedia('(display-mode: standalone)').matches) i.hidden=false;
        }).catch(()=>alert('الحفظ ما تمش، جرب تاني.'));
      }));
    } else {
      body.append(p(data.name+' — '+data.phone));
      if(data.verified) body.append(p('✅ رقمك متأكد'));
      else{
        const wa=String((typeof S!=='undefined'&&S.phone)||'').replace(/\D/g,'');
        body.append(p('رمز التأكيد: '+data.code+'. ابعته لنا من نفس رقمك المسجل.'),
          h('a',{href:'https://wa.me/'+wa+'?text='+encodeURIComponent('تأكيد حساب سوق الخضار\nالرمز: '+data.code+'\nرقمي: '+data.phone),target:'_blank',rel:'noopener',textContent:'أكّد على واتساب',style:css+';background:#25d366;color:#fff'}));
      }
      body.append(btn('تعديل بياناتي',()=>{data.edit=true;draw()},false),btn('تسجيل الخروج',()=>auth.signOut(),false));
    }
    body.append(btn('إغلاق',close,false));
  }
  let off=null;
  auth.onAuthStateChanged(u=>{
    user=u; data=null; off&&off(); off=null;
    if(u) off=db.collection('users').doc(u.uid).onSnapshot(s=>{data=s.data()||null;fill();if(!box.hidden)draw()});
    else if(!box.hidden) draw();
  });
}).catch(()=>{});
})();
