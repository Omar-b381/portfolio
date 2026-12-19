(function(){
  var btn=document.querySelector(".theme-toggle");
  function current(){return document.documentElement.getAttribute("data-theme")==="dark"?"dark":"light";}
  function sync(){
    if(!btn)return;
    var dark=current()==="dark";
    btn.setAttribute("aria-pressed",dark?"true":"false");
    var ar=document.documentElement.lang==="ar";
    btn.textContent=dark?(ar?"فاتح":"Light"):(ar?"داكن":"Dark");
    btn.setAttribute("aria-label",dark?(ar?"التبديل إلى الوضع الفاتح":"Switch to light mode"):(ar?"التبديل إلى الوضع الداكن":"Switch to dark mode"));
  }
  if(btn){btn.addEventListener("click",function(){
    var next=current()==="dark"?"light":"dark";
    document.documentElement.setAttribute("data-theme",next);
    try{localStorage.setItem("omar-theme",next);}catch(e){}
    sync();
  });}
  sync();
})();
