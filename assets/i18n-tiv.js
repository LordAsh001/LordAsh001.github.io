/* Tiv interface for shagbaor.com.
   Approved by Shagbaor Hycent Amool, 22 Dec 2026.
   To change a translation, edit the right-hand side of a line below.
   Only the menu, headings and buttons are translated; other text stays in English.
   Spelling follows the Tiv Bible. Technical terms are described in Tiv, not borrowed. */
(function(){
  var STR = {
    /* Menu */
    'Home':'Ya',
    'Research':'Tom u Keren Kwagh',
    'Publications':'Akaa a M Nger',
    'Resources':'Akaa a Wasen',
    'Open resources':'Akaa a Wasen',
    'Experience':'Tom u M Er',
    'Recognition':'Icivir',
    'Contact':'Lam a Mo',
    'Off the Clock':'Shighe u Mem',
    /* Sub-sections */
    'Work':'Tom',
    'Teaching & talks':'Ityesen man Mkaanem',
    'Path':'Gbenda',
    'Awards':'Yua',
    'Prizes, memberships and toolkit':'Yua',
    'Kind words':'Mkaanem ma Doon',
    'Popular writing':'Ngeren sha ci u Ior Cii',
    'Poems':'Atsam',
    'Research questions':'Mpin ma Tom u Keren Kwagh',
    'Research pathway':'Gbenda u Tom u Keren Kwagh',
    /* Buttons and labels */
    'Language':'Zwa',
    'Search':'Keren',
    'Search the site':'Keren kwagh ken ijiir ne',
    'Search the site (Ctrl+K)':'Keren kwagh ken ijiir ne (Ctrl+K)',
    'Search (Ctrl+K)':'Keren (Ctrl+K)',
    'No results. Try another word.':'I zua a kwagh ga. Nôngo ishember igen.',
    'Open menu':'Bugh ajiir',
    'Close menu':'Kusu ajiir',
    'Switch to dark theme':'Gema sha ime',
    'Switch to light theme':'Gema sha iwanger',
    'Skip to content':'Kar sha kwagh u hemban',
    'On this page':'Ken takerada ne',
    'Explore':'Nenge akaa',
    'More':'Agen',
    'All':'Cii',
    'New':'Ihe',
    'Latest':'Ahura a Hegen',
    'By the numbers':'Sha iyenge',
    'In plain language':'Ken zwa u wanger',
    'Abstract':'Mkur u kwagh',
    'Keywords:':'Mkaanem ma hemban:',
    'Open tool':'Bugh kwagh u tom ne',
    'Ongoing':'Ngu zan hemen',
    'Completed':'Kure',
    'Planned':'I ver',
    'Play':'Hii',
    'Pause':'Mem',
    'Reset':'Hide sha hiihii',
    'Book a meeting':'Ver shighe u zuan',
    'Get email updates':'Ngohol ahura sha washika',
    'Email updates':'Ngohol ahura sha washika',
    'Your email address':'Ape i tindin u washika',
    'Please enter a valid email address.':'Nger ape i tindin u washika sha mimi.',
    'Subscribe':'Ngohol ahura',
    'Download CV':'Tôô takerada u pasen tom wam',
    'Copy':'Nger ugen',
    'Copied':'I nger ugen kure',
    'Copy citation':'Nger iti i ngeren ne ugen',
    'View as image':'Nenge er ikyav',
    'Open licences':'Ian i yaren tom a akaa'
  };
  var HTML = {
    'Turning wastewater into materials worth keeping.':'Gemen mngerem ma bo hingir <em>akaa</em> a doo u koson.'
  };
  var ATTRS = ['aria-label','placeholder','title'];

  function pick(){
    var q = (location.search.match(/[?&]lang=(en|tiv)\b/) || [])[1];
    try{ if(q) localStorage.setItem('lang', q); return q || localStorage.getItem('lang') || 'en'; }
    catch(e){ return q || 'en'; }
  }
  var LANG = window.__lang = pick() === 'tiv' ? 'tiv' : 'en';

  function key(s){ return s.replace(/\s+/g,' ').trim(); }
  function doText(n){
    var k = key(n.nodeValue); if(!k || !STR.hasOwnProperty(k)) return;
    var p = n.parentNode; if(!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName)) return;
    var lead = n.nodeValue.match(/^\s*/)[0], tail = n.nodeValue.match(/\s*$/)[0];
    var sp = document.createElement('span'); sp.setAttribute('lang','tiv'); sp.textContent = STR[k];
    if(lead) p.insertBefore(document.createTextNode(lead), n);
    p.insertBefore(sp, n);
    if(tail) p.insertBefore(document.createTextNode(tail), n);
    p.removeChild(n);
  }
  function doAttrs(el){
    for(var i=0;i<ATTRS.length;i++){
      var v = el.getAttribute && el.getAttribute(ATTRS[i]);
      if(v && STR.hasOwnProperty(key(v))) el.setAttribute(ATTRS[i], STR[key(v)]);
    }
  }
  function doHtml(el){
    if(!/^H[1-3]$/.test(el.nodeName)) return;
    var k = key(el.textContent);
    if(HTML.hasOwnProperty(k)){ el.innerHTML = HTML[k]; el.setAttribute('lang','tiv'); }
  }
  function walk(root){
    if(root.nodeType === 3){ doText(root); return; }
    if(root.nodeType !== 1) return;
    if(root.closest && root.closest('.site-lang')) return;
    doHtml(root); doAttrs(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT), list = [], n;
    while((n = tw.nextNode())) list.push(n);
    list.forEach(function(x){
      if(x.closest ? x.closest('.site-lang') : (x.parentNode && x.parentNode.closest && x.parentNode.closest('.site-lang'))) return;
      if(x.nodeType === 3) doText(x); else { doHtml(x); doAttrs(x); }
    });
  }

  function wire(){
    document.querySelectorAll('.site-lang button').forEach(function(b){
      b.setAttribute('aria-pressed', String(b.getAttribute('data-site-lang') === LANG));
      b.addEventListener('click', function(){
        var to = b.getAttribute('data-site-lang'); if(to === LANG) return;
        try{ localStorage.setItem('lang', to); }catch(e){}
        var u = new URL(location.href); u.searchParams.delete('lang');
        if(to === 'tiv') u.searchParams.set('lang','tiv');
        location.href = u.toString();
      });
    });
    if(LANG !== 'tiv') return;
    document.documentElement.classList.add('lang-tiv');
    walk(document.body);
    new MutationObserver(function(ms){
      ms.forEach(function(m){
        if(m.type === 'attributes') doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:ATTRS});
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
