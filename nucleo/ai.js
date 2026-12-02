import {initializeApp} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import {initializeAppCheck,ReCaptchaEnterpriseProvider} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app-check.js";
import {getAI,getGenerativeModel,GoogleAIBackend} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-ai.js";
const SITE_KEY="6LeVJjAuAAAAALohBWmgF4b1txHuqirD_fmk-gwT";
const MODELOS=["gemini-3.5-flash-lite","gemini-3.1-flash-lite","gemini-3.8-flash"];
const cfg={apiKey:"AIzaSyB6bmMJ3vWM4URR2ogP47b3eM2YgnB51rI",authDomain:"ambar-tarefas.firebaseapp.com",projectId:"ambar-tarefas",storageBucket:"ambar-tarefas.firebasestorage.app",messagingSenderId:"44051055618",appId:"1:44051055618:web:14d5b1b8efa63f9e34531b"};
if(SITE_KEY&&!SITE_KEY.startsWith("__")){
  const app=initializeApp(cfg,"ia");
  initializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider(SITE_KEY),isTokenAutoRefreshEnabled:true});
  const ai=getAI(app,{backend:new GoogleAIBackend()});
  const b64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]);r.onerror=no;r.readAsDataURL(blob)});
  let idx=0;
  window.__ambarAI={
    limits:async()=>({images:true}),
    json:async(prompt,o={})=>{
      const parts=[prompt];for(const im of (o.images||[]))parts.push({inlineData:{data:await b64(im),mimeType:im.type||"image/jpeg"}});
      let last,quota=0;const ini=idx;
      for(let n=0;n<MODELOS.length;n++){
        const i=(ini+n)%MODELOS.length;
        try{
          const m=getGenerativeModel(ai,{model:MODELOS[i],generationConfig:{responseMimeType:"application/json",temperature:0}});
          const r=await m.generateContent(parts);
          const t=r.response.text().trim().replace(/^```(?:json)?\s*|\s*```$/g,"");
          idx=i;return JSON.parse(t);
        }catch(e){last=e;console.error("IA",MODELOS[i],e);
          const s=String(e&&(e.message||e.code)||"");
          if(/not.?found|404|not supported|unsupported model/i.test(s))continue;
          if(/quota|429|resource.?exhausted|rate/i.test(s)){quota++;continue}
          const err=new Error(s);
          err.userMsg=/app.?check|attestation|recaptcha|401|403|unauthenticated|permission/i.test(s)?"A leitura por IA foi bloqueada pela verificação do Firebase (App Check). Confira a configuração do reCAPTCHA.":"Erro na leitura por IA: "+s.slice(0,160);
          throw err}
      }
      const err=new Error(String(last&&last.message||last));
      const pre=/prepayment|prepay|credits are depleted/i.test(String(last&&last.message||""));
      err.userMsg=pre?"A leitura por IA está sem crédito: depois que o projeto Firebase passou para o plano Blaze, o Google passou a cobrar a IA e exige crédito pré-pago. Um administrador precisa adicionar crédito em aistudio.google.com (projeto ambar-tarefas → Billing). Enquanto isso, preencha os campos à mão.":quota?"Nenhum modelo de IA com cota disponível agora ("+MODELOS.join(", ")+"). Detalhe: "+String(last&&last.message||"").slice(0,160):"Nenhum modelo de IA disponível. Detalhe: "+String(last&&last.message||"").slice(0,160);
      throw err;
    }
  };
}
