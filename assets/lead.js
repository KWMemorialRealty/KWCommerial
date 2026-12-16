(function(){
  var form=document.getElementById('lead-form'); if(!form) return;
  var intent=form.querySelector('[name="intent"]');
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-intent]'); if(!a) return;
    var v=a.getAttribute('data-intent'); if(intent){ for(var i=0;i<intent.options.length;i++){ if(intent.options[i].value===v){ intent.selectedIndex=i; } } }
    setTimeout(function(){ var n=form.querySelector('[name="name"]'); if(n) n.focus({preventScroll:true}); },400);
  });
  var page=form.querySelector('[name="page"]'); if(page) page.value=location.pathname;
  var RR='https://script.google.com/macros/s/AKfycbzM5yhH-fbLkfMpLMMM8iPMxAkPM8xfQ0YYcmoyKgBtOxVWhRo40dNT136332vegrsa8w/exec', t0=Date.now();
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var btn=form.querySelector('button[type="submit"]'), msg=document.getElementById('lead-msg');
    btn.disabled=true; btn.textContent='Sending…'; msg.textContent='';
    var pt=form.querySelector('[name="property_type"]'), ar=form.querySelector('[name="area"]'), sj=form.querySelector('[name="_subject"]');
    if(sj) sj.value='COMMERCIAL WEBSITE LEAD – '+((pt&&pt.value)||'General inquiry')+' – '+((ar&&ar.value)||'Area not given');
    fetch(form.action,{method:'POST',body:new FormData(form),headers:{'Accept':'application/json'}})
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(){
        try{ var fd=new FormData(form); fd.append('_t',String(Date.now()-t0)); fetch(RR,{method:'POST',mode:'no-cors',body:fd}); }catch(err){}
        if(typeof gtag==='function') gtag('event','lead_form_submit',{intent:intent?intent.value:'',page_path:location.pathname});
        form.innerHTML='<p class="lead-thanks"><b>Thank you.</b> We received your request and a KW Commercial Texas advisor will get back to you within one business day. If it is urgent, call <a href="tel:+1-713-470-2100">713.470.2100</a>.</p>';
      })
      .catch(function(){
        btn.disabled=false; btn.textContent='Send';
        msg.innerHTML='Sorry, that did not go through. Please try again, call <a href="tel:+1-713-470-2100">713.470.2100</a> or email <a href="mailto:kwmcommercialtx@gmail.com">kwmcommercialtx@gmail.com</a>.';
      });
  });
})();
