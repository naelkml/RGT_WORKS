(function(){
const TO='khamallahnael25@gmail.com',API='https://formsubmit.co/ajax/'+TO,TEL='06 41 95 19 68';
const css=document.createElement('link');css.rel='stylesheet';css.href='forms.css';document.head.appendChild(css);
const Y=new Date().getFullYear()+1;
const field=(label,name,o={})=>{
  const t=o.type||'text',req=o.req!==false,col=o.col||'col-12',a=o.attrs||'',ph=o.ph||'';
  const inp=t==='textarea'
    ?`<textarea class="form-control" name="${name}" rows="${o.rows||5}" placeholder="${ph}" ${req?'required':''}></textarea>`
    :`<input class="form-control" type="${t}" name="${name}" placeholder="${ph}" ${req?'required':''} ${a}>`;
  return `<div class="${col}"><label class="form-label">${label}${req?' *':''}</label>${inp}</div>`;
};
const contact=field('Prénom','Prénom',{col:'col-6',attrs:'autocomplete="given-name"'})
 +field('Nom','Nom',{col:'col-6',attrs:'autocomplete="family-name"'})
 +field('Téléphone','Téléphone',{type:'tel',col:'col-12 col-sm-6',attrs:'autocomplete="tel" inputmode="tel"',ph:'06 00 00 00 00'})
 +field('E-mail','E-mail',{type:'email',req:false,col:'col-12 col-sm-6',attrs:'autocomplete="email"',ph:'nom@exemple.fr'});
const title=t=>`<div class="col-12"><h3 class="fs-5 mb-0 mt-2">${t}</h3></div>`;
const years=()=>{let s='<option value="">Année</option>';for(let y=Y;y>=1970;y--)s+=`<option>${y}</option>`;return s;};
const fmt=n=>Number(n).toLocaleString('fr-FR').replace(/\s/g,' ');
const toggle=(i,on)=>{i.classList.toggle('d-none',!on);i.disabled=!on;i.required=on;if(!on)i.value='';};

const CFG={
devis:{
  title:'Demande de devis / réparations',
  body:`<div class="row g-3">${contact}${title('Votre véhicule')}
  ${field('Marque','Marque',{col:'col-6',ph:'Ex : BMW'})}
  ${field('Modèle','Modèle',{col:'col-6',ph:'Ex : M3 E46'})}
  ${field('Année','Année',{type:'number',col:'col-6',attrs:`min="1900" max="${Y}" inputmode="numeric"`,ph:'Ex : 2008'})}
  ${field('Immatriculation','Immatriculation',{col:'col-6',attrs:'autocapitalize="characters"',ph:'AB-123-CD'})}
  ${title('Votre demande')}
  ${field('Travaux souhaités','Travaux souhaités',{type:'textarea',rows:6,ph:'Ex : distribution, révision, freins avant…'})}
  <div class="col-12"><div class="form-check">
    <input class="form-check-input" type="checkbox" name="Prise en charge" value="Oui" id="pickup">
    <label class="form-check-label" for="pickup">Je veux que mon véhicule soit pris en charge sur mon lieu de travail ou mon domicile</label></div></div>
  <div class="col-12 d-none pickup-in" data-pickup>${field('Adresse de prise en charge','Adresse de prise en charge',{type:'textarea',rows:2,col:'p-0',attrs:'',ph:'N°, rue, code postal, ville (et précisions utiles : étage, code, horaires…)'})}</div></div>`,
  init(f){
    const cb=f.elements['Prise en charge'],box=f.querySelector('[data-pickup]'),a=f.elements['Adresse de prise en charge'];
    const upd=()=>{box.classList.toggle('d-none',!cb.checked);a.disabled=!cb.checked;a.required=cb.checked;if(!cb.checked)a.value='';};
    cb.addEventListener('change',upd);upd();
  },
  prepare:d=>{
    const pick=d['Prise en charge']==='Oui';
    return {subject:`DEVIS / REPARATIONS ${d['Marque']} ${d['Modèle']}`,fields:{
      'Prénom':d['Prénom'],'Nom':d['Nom'],'Téléphone':d['Téléphone'],'E-mail':d['E-mail'],
      'Marque':d['Marque'],'Modèle':d['Modèle'],'Année':d['Année'],'Immatriculation':d['Immatriculation'],
      'Travaux souhaités':d['Travaux souhaités'],
      'Prise en charge du véhicule':pick?'Oui (lieu de travail ou domicile)':'Non',
      'Adresse de prise en charge':pick?d['Adresse de prise en charge']:'—'}};
  }
},
import:{
  title:'Demande d’import',
  body:`<div class="row g-3">${contact}${title('Véhicule recherché')}
  <div class="col-12 col-sm-6"><label class="form-label">Marque *</label>
    <select class="form-select" name="Marque" required></select>
    <input class="form-control mt-2 d-none" name="Autre marque" placeholder="Précisez la marque" disabled></div>
  <div class="col-12 col-sm-6"><div data-model><label class="form-label">Modèle *</label>
    <select class="form-select" name="Modèle" required disabled><option value="">Choisissez d’abord une marque</option></select></div>
    <input class="form-control mt-2 d-none" name="Autre modèle" placeholder="Précisez le modèle" disabled></div>
  <div class="col-12"><label class="form-label">Période souhaitée *</label>
    <div class="row g-2"><div class="col-6"><select class="form-select" name="Année min" required>${years()}</select></div>
    <div class="col-6"><select class="form-select" name="Année max" required>${years()}</select></div></div>
    <div class="form-text text-white-50">De l’année la plus ancienne à la plus récente.</div></div>
  <div class="col-12"><label class="form-label">Kilométrage souhaité *</label>
    <div class="row g-2"><div class="col-6"><input class="form-control" type="number" inputmode="numeric" min="0" step="1000" name="Km min" placeholder="Min (ex : 90000)" required></div>
    <div class="col-6"><input class="form-control" type="number" inputmode="numeric" min="0" step="1000" name="Km max" placeholder="Max (ex : 150000)" required></div></div></div>
  <div class="col-12"><label class="form-label d-block">Conduite * <span class="fw-light">(plusieurs choix possibles)</span></label>
    <div class="form-check form-check-inline"><input class="form-check-input" type="checkbox" name="Conduite" value="RHD (volant à droite)" id="rhd"><label class="form-check-label" for="rhd">RHD (volant à droite)</label></div>
    <div class="form-check form-check-inline"><input class="form-check-input" type="checkbox" name="Conduite" value="LHD (volant à gauche)" id="lhd"><label class="form-check-label" for="lhd">LHD (volant à gauche)</label></div></div>
  ${field('Description du véhicule souhaité','Description',{type:'textarea',req:false,rows:4,ph:'Options, couleur, motorisation, budget… (facultatif)'})}</div>`,
  init(f){
    const V=window.VOITURES||{},b=f.elements['Marque'],m=f.elements['Modèle'],ab=f.elements['Autre marque'],am=f.elements['Autre modèle'];
    const brands=Object.keys(V).sort((x,y)=>x.localeCompare(y,'fr'));
    b.innerHTML='<option value="">Choisir…</option>'+brands.map(x=>`<option>${x}</option>`).join('')+'<option value="__autre__">Autre marque…</option>';
    const upd=()=>{
      const v=b.value,other=v==='__autre__';
      toggle(ab,other);
      m.parentElement.classList.toggle('d-none',other);
      m.required=!other;m.disabled=other||!v;
      if(other){m.value='';toggle(am,true);return;}
      m.innerHTML=!v?'<option value="">Choisissez d’abord une marque</option>'
        :'<option value="">Choisir…</option>'+V[v].split(',').map(x=>`<option>${x}</option>`).join('')+'<option value="__autre__">Autre modèle…</option>';
      toggle(am,false);
    };
    b.addEventListener('change',upd);
    m.addEventListener('change',()=>toggle(am,m.value==='__autre__'));
  },
  check(f){
    const g=n=>f.elements[n].value;
    if(g('Année min')&&g('Année max')&&+g('Année min')>+g('Année max'))return 'Période incorrecte : l’année de début doit être inférieure ou égale à l’année de fin.';
    if(g('Km min')!==''&&g('Km max')!==''&&+g('Km min')>+g('Km max'))return 'Kilométrage incorrect : le minimum doit être inférieur ou égal au maximum.';
    if(!f.querySelector('[name="Conduite"]:checked'))return 'Choisissez au moins un type de conduite (RHD, LHD ou les deux).';
    return true;
  },
  prepare:d=>{
    const marque=d['Marque']==='__autre__'?d['Autre marque']:d['Marque'];
    const modele=(d['Modèle']==='__autre__'||!d['Modèle'])?d['Autre modèle']:d['Modèle'];
    return {subject:`IMPORT ${marque} ${modele}`,fields:{
      'Prénom':d['Prénom'],'Nom':d['Nom'],'Téléphone':d['Téléphone'],'E-mail':d['E-mail'],
      'Marque':marque,'Modèle':modele,
      'Période souhaitée':`${d['Année min']} - ${d['Année max']}`,
      'Kilométrage souhaité':`${fmt(d['Km min'])} - ${fmt(d['Km max'])} km`,
      'Conduite':d['Conduite'],'Description':d['Description']}};
  }
}};

function build(key){
  const c=CFG[key],el=document.createElement('div');
  el.className='modal fade';el.tabIndex=-1;el.setAttribute('aria-hidden','true');
  el.innerHTML=`<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg modal-fullscreen-sm-down"><form class="modal-content modal-rgt" novalidate>
  <div class="modal-header border-0 pb-0"><h2 class="modal-title fs-4">${c.title}</h2><button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Fermer"></button></div>
  <div class="modal-body">${c.body}<input type="text" name="_honey" class="d-none" tabindex="-1" autocomplete="off"><p class="text-danger mt-3 mb-0 d-none" data-err></p></div>
  <div class="modal-footer border-0 pt-0"><button type="submit" class="btn btn-rgt w-100">Envoyer</button></div></form></div>`;
  document.body.appendChild(el);
  const form=el.querySelector('form'),err=form.querySelector('[data-err]'),btn=form.querySelector('[type=submit]');
  let sent=false;
  if(c.init)c.init(form);
  const showErr=t=>{err.textContent=t;err.classList.remove('d-none');};
  form.addEventListener('submit',async e=>{
    e.preventDefault();err.classList.add('d-none');
    const extra=c.check?c.check(form):true;
    form.classList.add('was-validated');
    if(!form.checkValidity()||extra!==true){
      if(typeof extra==='string')showErr(extra);
      const bad=form.querySelector(':invalid');if(bad)bad.focus();
      return;
    }
    if(form.elements['_honey'].value)return;
    const raw=new FormData(form);raw.delete('_honey');
    const d={};raw.forEach((v,k)=>{v=String(v).trim();d[k]=d[k]?d[k]+', '+v:v;});
    const {subject,fields}=c.prepare(d);
    const body={_subject:subject,_template:'table',_captcha:'false'};
    Object.keys(fields).forEach(k=>body[k]=fields[k]||'—');
    btn.disabled=true;btn.innerHTML='<span class="spinner-border spinner-border-sm me-2"></span>Envoi…';
    try{
      const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body)});
      const j=await r.json().catch(()=>({}));
      if(!r.ok||String(j.success)==='false')throw new Error(j.message||'Erreur');
      sent=true;
      form.querySelector('.modal-body').innerHTML='<div class="text-center py-4"><i class="bi bi-check-circle fs-1"></i><h3 class="fs-4 mt-3">Merci !</h3><p class="fw-light mb-0">Votre demande a bien été envoyée. Nous vous recontactons très vite.</p></div>';
      form.querySelector('.modal-footer').innerHTML='<button type="button" class="btn btn-rgt w-100" data-bs-dismiss="modal">Fermer</button>';
    }catch(x){
      showErr('L’envoi a échoué. Réessayez ou appelez-nous au '+TEL+'.');
      btn.disabled=false;btn.textContent='Envoyer';
    }
  });
  el.addEventListener('hidden.bs.modal',()=>{if(sent){el.remove();delete cache[key];}});
  return el;
}
const cache={};
document.querySelectorAll('[data-rgt-form]').forEach(b=>b.addEventListener('click',()=>{
  const k=b.dataset.rgtForm;if(!CFG[k])return;
  if(!cache[k])cache[k]=build(k);
  bootstrap.Modal.getOrCreateInstance(cache[k]).show();
}));
})();
