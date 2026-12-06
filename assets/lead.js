(function(){
  var form=document.getElementById('lead-form'); if(!form) return;
  var intent=form.querySelector('[name="intent"]');
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-intent]'); if(!a) return;
    var v=a.getAttribute('data-intent'); if(intent){ for(var i=0;i<intent.options.length;i++){ if(intent.options[i].value===v){ intent.selectedIndex=i; } } }
    setTimeout(function(){ var n=form.querySelector('[name="name"]'); if(n) n.focus({preventScroll:true}); },400);
  });
  var page=form.querySelector('[name="page"]'); if(page) page.value=location.pathname;
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var btn=form.querySelector('button[type="submit"]'), msg=document.getElementById('lead-msg');
    btn.disabled=true; btn.textContent='Sending…'; msg.textContent='';
    fetch(form.action,{method:'POST',body:new FormData(form),headers:{'Accept':'application/json'}})
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(){
        if(typeof gtag==='function') gtag('event','lead_form_submit',{intent:intent?intent.value:'',page_path:location.pathname});
        form.innerHTML='<p class="lead-thanks"><b>Thank you.</b> We received your request and a KW Commercial Texas advisor will get back to you within one business day. If it is urgent, call <a href="tel:+1-713-470-2100">713.470.2100</a>.</p>';
      })
      .catch(function(){
        btn.disabled=false; btn.textContent='Send';
        msg.innerHTML='Sorry, that did not go through. Please try again, call <a href="tel:+1-713-470-2100">713.470.2100</a> or email <a href="mailto:kwmcommercialtx@gmail.com">kwmcommercialtx@gmail.com</a>.';
      });
  });
})();
