document.querySelectorAll('.carousel-rgt').forEach(c=>{
  const t=c.querySelector('.track');
  c.querySelector('.prev').onclick=()=>t.scrollBy({left:-t.clientWidth*.8});
  c.querySelector('.next').onclick=()=>t.scrollBy({left:t.clientWidth*.8});
});
const copyBtn=document.getElementById('copyPhone');
if(copyBtn){copyBtn.onclick=()=>{
  navigator.clipboard.writeText(document.getElementById('phoneNumber').textContent.trim()).then(()=>{
    copyBtn.innerHTML='<i class="bi bi-check2 me-2"></i>Copié !';
    setTimeout(()=>copyBtn.innerHTML='<i class="bi bi-clipboard me-2"></i>Copier le numéro',2000);
  });
};}