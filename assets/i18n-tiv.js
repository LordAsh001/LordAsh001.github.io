/* Tiv interface for shagbaor.com and its tools.
   Word lists for each tool or page live in /assets/tiv-<page>.js (LARA and the Market Atlas keep theirs in their own folders).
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
  /* Text built into the page itself, Goal names and plain-language notes */
  var MORE = {
    "Reading as": "M ngu ôron er",
    "Read": "Ôr",
    "Pick a section. Each one opens on its own page.": "Tsua ijiir i môm. Hanma ijiir ngu a takerada na.",
    "Email, profiles, booking a meeting and the speaker & press kit.": "Washika, ajiir a pasen mo, ver shighe u zuan man akaa a orlamen man mbangeren ahura.",
    "Get in touch": "Zua a mo",
    "An occasional email when I release a new free tool, publish a paper or give a talk. No spam; unsubscribe in one click.": "Washika ken shighe shighe zum u m bugh kwagh u tom u he u gratis yô, m nger takerada yô, shin m lam ken mkohol yô. Washika u kwagh gbilin ga; ú fatyô u duen sha mnyôron môm.",
    "You will get an email asking you to confirm.": "Ú zua a washika u pinen u ér ú lumun.",
    "You will get an email asking you to confirm. Sign-ups are handled by Brevo; see the": "Ú zua a washika u pinen u ér ú lumun. Brevo ka a kura iti i ior; nenge",
    "privacy notice": "kwagh u kuran akaa a ou",
    "Join the community": "Nyôr ken ikpelaior",
    "Newsletter sign-up": "Nger iti sha u ngohol ahura",
    "Sending…": "I lu tindin…",
    "Takeaway:": "Kwagh u hemban:",
    "In class:": "Ken klas:",
    "Open licence:": "Ian i yaren tom a mi:",
    "Reuse or adapt": "Yar tom a mi shin gema u",
    "Cite with DOI": "Ver iti na sha DOI",
    "All levels": "Ityôkyaa cii",
    "Free to reuse and adapt with credit": "Ú fatyô u yaren tom a mi man u geman u gratis, aluer u ver iti i orngeren yô",
    "Archived on Zenodo; this DOI always points to the latest version": "I koso u sha Zenodo; DOI ne ka u tese kwagh u he u hemban cii hanma shighe",
    "Filter by type": "Tsua sha inja",
    "Search tools": "Keren akaa a tom",
    "Show tools for": "Tese akaa a tom sha ci u",
    "Filter tools by kind": "Tsua akaa a tom sha inja",
    "For anyone": "Sha ci u or cii",
    "Search tools, publications, projects, talks…": "Keren akaa a tom, akaa a m nger, ityom, mkaanem…",
    "Close search": "Kusu mkeren",
    "Back to top": "Hide sha hiihii u takerada",
    "Plain-language note": "Mpase ken zwa u wanger",
    "Language of the abstract": "Zwa u mkur u kwagh",
    "Last revised": "I gema hemen",
    "Profiles": "Ajiir a pasen mo",
    "Details": "Akaa a ker",
    "Visit": "Za nenge",
    "Other tools": "Akaa a tom agen",
    "Interactive tool": "Kwagh u tom u ú fatyô u tumen a mi",
    "Expand to full screen": "Seer u iv ijiir cii",
    "Return to page": "Hide sha takerada",
    "Select & copy": "Tsua man nger ugen",
    "Copy this bio": "Nger mkaanem ma pasen mo ne ugen",
    "Download headshot": "Tôô foto wam",
    "Copy email": "Nger washika wam ugen",
    "Watch a 1-minute welcome": "Nenge vidio u minti môm u dughun a we",
    "Speaker & press kit": "Akaa a orlamen man mbangeren ahura",
    "Correspondence:": "Mlam a mo:",
    "Year": "Inyom",
    "Type": "Inja",
    "Item": "Kwagh",
    "Section": "Ijiir",
    "Résumé": "Mkur u kwagh",
    "Anaerobic feeding": "Nan kwaghyan iôôn ga",
    "Aeration": "Veren iôôn",
    "Settling": "Den ishange i gba shin ijime",
    "Decant": "Dughun mngerem",
    "Poem": "Atsam",
    "Enlarge photo": "Seer foto ne",
    "Live from YouTube": "Hegen ken YouTube",
    "Animated cycle of an aerobic granular sludge sequencing batch reactor: anaerobic feeding from the bottom through the settled granule bed, aeration that mixes the reactor while ammonium and phosphate fall, a short settling phase in which granules settle and flocs stay up, and decanting through a mid-height port that removes the treated water and the unsettled flocs.": "Ikyav i i zenden i tesen ityôkyaa i ityô i wanger mngerem sha ishange ishange i akaa a uma a kiriki: i nan kwaghyan shin ijime iôôn kpaa lu ga, i veren iôôn i ngeegh mngerem shighe u amonia man fosfeti a lu kpeghen yô, i den ishange i gba shin ijime kpuaa man atsar a tile sha, man i dughun mngerem ma i wanger la kua atsar la hen atô u ityô la.",
    "No poverty": "Ican i inyaregh i̱ kure",
    "Zero hunger": "Ijen i̱ bee",
    "Good health and well-being": "Mkpeyol man uma u doon",
    "Quality education": "Ihenen i doon",
    "Gender equality": "Mlu u ikyar ikyar hen nomsoor man kwase",
    "Clean water and sanitation": "Mngerem ma wanger man mwanger u ijiir",
    "Affordable and clean energy": "Lantar u a lu kpuaa u yamen man u a vihi tar ga yô",
    "Decent work and economic growth": "Tom u doon man mseer u inyaregh",
    "Industry, innovation and infrastructure": "Ajiir a eren akaa, akaa a he man akaa a i maa sha ci u ior cii",
    "Reduced inequalities": "Kpeghen mlu u kposo kposo hen ior",
    "Sustainable cities and communities": "Ugar man ityar i i tile gbem",
    "Responsible consumption and production": "Yan man eren akaa sha mkav",
    "Climate action": "Tom sha mgem u ayôôso a sha",
    "Life below water": "Uma u shin mngerem",
    "Life on land": "Uma u sha tar",
    "Peace, justice and strong institutions": "Bem, perapera man ajiir a hemen a a taver",
    "Partnerships for the goals": "Mzough sha ci u akaa a ishima",
    "Wastewater-treating microbes that grow as dense, sand-like grains instead of loose flakes. The grains sink quickly, so the treatment tank can be much smaller.": "Akaa a uma a kiriki a a wanger mngerem ma bo yô, a a kohol ayol hingir ishange i ngohor er ishange i inyaagh nahan, ka a lu yough yough ga. Ishange la ka i gba shin ijime fese, nahan ityô i wangeren mngerem la ia fatyô u lun kiriki kpishi.",
    "Wastewater-treating microbes that grow as dense, sand-like grains instead of loose flakes.": "Akaa a uma a kiriki a a wanger mngerem ma bo yô, a a kohol ayol hingir ishange i ngohor er ishange i inyaagh nahan, ka a lu yough yough ga.",
    "A gel-forming sugar made by bacteria (a β-1,3-glucan). It is used as a thickener and gelling agent in food, and is being studied for medical and materials uses.": "Sukur u akaa a uma a kiriki a eren yô, u a ngohor er ivom nahan (β-1,3-glucan). I yaren tom a mi sha u nan kwaghyan a ngohor, man i ngu keren er una wase ken ibee angev man akaa a maan yô.",
    "A large, useful molecule made by living things — starch, cellulose and curdlan are all biopolymers.": "Kwagh u inja u akaa a uma a eren yô; starch, cellulose man curdlan cii ka akaa ne.",
    "The sticky mix of sugars and proteins that microbes build around themselves. It is what holds a granule together.": "Sukur man protein a a nyianyian a akaa a uma a kiriki a ngir ayol a ve a mi yô. Ka kwagh ne a kohol ishange imôngo ye.",
    "Extracellular polymeric substances: the sticky mix of sugars and proteins microbes build around themselves, which holds a granule together.": "Extracellular polymeric substances: sukur man protein a a nyianyian a akaa a uma a kiriki a ngir ayol a ve a mi yô, a kohol ishange imôngo.",
    "Loose, fluffy clumps of microbes in wastewater. They settle slowly, which is why granules are so useful.": "Atsar a akaa a uma a kiriki a a lu yough yough ken mngerem ma bo yô. Ka a gba shin ijime vaanaa, ka sha ci u nahan man ishange i lu a inja tsung ye.",
    "Blowing air through the tank. It feeds the microbes oxygen and keeps everything mixed.": "Veren iôôn ken ityô la. Ka i na akaa a uma a kiriki oxygen, shi i ngeegh akaa cii.",
    "Keeping materials in use — repairing, reusing and recovering them — instead of making, using and throwing away.": "Yaren tom a akaa hanma shighe: sôron a, hiden yaren tom a mi man dughun akaa a inja ker; ka eren, yaren tom a mi maa kenden kera ga.",
    "Getting something useful back out of a waste stream instead of paying to dispose of it.": "Dughun kwagh u inja ken akaa a i kende kera, ka u nan inyaregh sha u kenden a kera ga.",
    "An arrangement where one factory's waste, heat or by-product becomes the raw material for another.": "Gbenda u kwagh u ijiir i eren akaa i môm i kende kera yô, shin usu na, ka a hingir kwagh u ijiir igen i yar tom a mi yô.",
    "Cutting greenhouse gas emissions as far as possible, then balancing what is left by removing the same amount from the air.": "Kpeghen ijuul i i vihin ayôôso a sha zan zan er i fatyô yô, maa dughun iyenge i i shi la ken iôôn sha er i̱ kure ikyar yô.",
    "A method for adding up the environmental effects of a product across its whole life, from raw material to disposal.": "Gbenda u kaan er kwagh una vihi tar ken uma na cii yô, hii sha akaa a i maa u a mi zan zan u kenden u kera.",
    "A formal study of how a planned project would affect people and the environment, usually required before it can be approved.": "Mkaren u er tom u i ver ishima u eren una er ior man tar yô; ka i soo u cii man i lumun tom la ga.",
    "A study of whether a technology can pay for itself: what it costs to build and run, and what it brings in.": "Mkaren u fan aluer kwagh u he una na inyaregh i ia gema ia pine inyaregh i i ver sha mi yô: inyaregh i maan u man i eren tom a mi, man inyaregh i una va a mi yô.",
    "Farming that raises yields while coping with a changing climate and cutting emissions where it can.": "Sule u a seer sunda, a tile ken mgem u ayôôso a sha, shi a kpeghen ijuul i vihin ayôôso a sha zan zan er a fatyô yô.",
    "A research paper shared publicly before peer review is finished.": "Takerada i keren kwagh i i na ior cii man mbafanyô ve kar i ve kure ga yô.",
    "Checking by independent experts in the same field before a paper is published.": "Mkaren u mbafanyô mba tom la môm ve er sha takerada cii man i na i ior ga yô.",
    "An industrial estate designed so that businesses share energy, water and by-products with each other.": "Ijiir i ajiir a eren akaa kpishi i i maa sha er akasua vea karen ayol a ve lantar, mngerem man akaa a ve kende kera yô."
};
  var MORE2 = {"Degree": "Takerada u makeranta", "Nominee": "I tsough", "Prize": "Yua", "Scholarship": "Iwasen i makeranta", "Institution fabrication project supervised": "Tom u maan kwagh u makeranta u m hemen", "Interactive database · free": "Akaa a i nger a ú fatyô u tumen a mi · gratis", "Interactive map · free": "Ikyav i tar i ú fatyô u tumen a mi · gratis", "Interactive tool · free": "Kwagh u tom u ú fatyô u tumen a mi · gratis", "Beginner": "Or u hiin", "Beginner → advanced": "Or u hiin → or u fan", "Intermediate": "Ken atô", "Online": "Sha intanet", "hybrid": "sha intanet man ken ijiir", "Distinction": "Icivir i hemban (Distinction)", "First Class": "First Class", "Active": "Ngu eren tom", "Closed": "I kure", "Previous": "Ken ijime", "Next": "Hemen", "Top": "Sha", "More sections": "Ajiir agen", "Results": "Akaa a i zua a mi", "Sections": "Ajiir", "At a glance": "Sha mnenge môm", "Bio length": "Iyenge i mkaanem ma pasen mo", "Choose your files": "Tsua akaa ou"};
  for(var mk2 in MORE2){ if(MORE2.hasOwnProperty(mk2)) MORE[mk2]=MORE2[mk2]; }
  for(var mk in MORE){ if(MORE.hasOwnProperty(mk)) STR[mk]=MORE[mk]; }
  var MONTHS = {Jan:'Uwer u Hiihii',Feb:'Uwer u Uhar',Mar:'Uwer u Utar',Apr:'Uwer u Unyiin',May:'Uwer u Utaan',Jun:'Uwer u Ataratar',Jul:'Uwer u Utaankaruhar',Aug:'Uwer u Anigheni',Sep:'Uwer u Utaankarunyiin',Oct:'Uwer u Pue',Nov:'Uwer u Pue kar Môm',Dec:'Uwer u Pue kar Uhar'};
  var HTML = {
    'Turning wastewater into materials worth keeping.':'Geman mngerem ma bo hingir <em>akaa</em> a doo u koson.'
  };
  var ATTRS = ['aria-label','placeholder','title','alt'];

  function pick(){
    var q = (location.search.match(/[?&]lang=(en|tiv)\b/) || [])[1];
    try{ if(q) localStorage.setItem('lang', q); return q || localStorage.getItem('lang') || 'en'; }
    catch(e){ return q || 'en'; }
  }
  var LANG = window.__lang = pick() === 'tiv' ? 'tiv' : 'en';

  /* Which page is this? The main site, or a tool or stand-alone page with its own word list. */
  var PATH = location.pathname, PAGE = '';
  var meta = document.querySelector('meta[name="tiv-page"]');
  if(meta) PAGE = meta.getAttribute('content');
  else if((PAGE = (PATH.match(/^\/([a-z0-9-]+)\.html$/) || [])[1] || '')) {}
  else PAGE = (PATH.match(/^\/([a-z0-9-]+)\//) || [])[1] || '';
  var MAIN = !PAGE || PAGE === 'index' || /^(research|publications|resources|experience|recognition|contact|off-the-clock|work|teaching|path|writing|kind-words)$/.test(PAGE);
  /* Pages that have a Tiv word list. Add a page here once its list exists. */
  var READY = {terms:1, privacy:1, reuse:1, book:1, '404':1, sustainatable:1, 'waste-atlas':1, 'phytochemical-atlas':1, '1stpaper':1, 'energy-atlas':1, 'health-atlas':1, 'literature-landscape':1, symbiosis:1, laureate:1, 'diaspora-atlas':1, 'forest-atlas':1, 'water-atlas':1, 'peoples-atlas':1, 'history-atlas':1, 'tea-studio':1, 'eia-studio':1, citadel:1};
  var OWN = {'market-atlas':'/market-atlas/tiv.js'}; /* LARA keeps its Tiv in lara/i18n-tiv.js, inside its own language system */
  window.__tivPage = PAGE;

  /* Word lists for tools and pages: blocks (whole paragraphs, matched on their HTML) and text. */
  var BLOCKS = {}, TEXT = {}, started = false;
  window.__tivAdd = function(d){
    var k; d = d || {};
    for(k in (d.blocks || {})) if(d.blocks.hasOwnProperty(k)) BLOCKS[k] = d.blocks[k];
    for(k in (d.text || {})) if(d.text.hasOwnProperty(k)) TEXT[k] = d.text[k];
    if(d.title) document.title = d.title;
    if(d.patterns) PATS = PATS.concat(d.patterns);
    if(started && document.body) walk(document.body);
  };
  /* Text that shows only in one language: class="tiv-only" or "en-only" */
  (function(){ var st = document.createElement('style'); st.textContent = '.tiv-only{display:none!important}.lang-tiv .tiv-only{display:revert!important}.lang-tiv .en-only{display:none!important}'; (document.head || document.documentElement).appendChild(st); })();

  if(LANG === 'tiv'){
    if(MAIN && document.readyState === 'loading'){
      /* the main site: swap the translated content in before the page is drawn */
      document.write('<script src="/assets/i18n-tiv-content.js?v=1"><\/script>');
    } else if(!MAIN){
      /* every tool gets the shared words; a tool with its own word list gets that too */
      [ '/assets/tiv-common.js?v=1' ].concat((READY[PAGE] || OWN[PAGE]) ? [ (OWN[PAGE] || '/assets/tiv-' + PAGE + '.js') + '?v=1' ] : []).forEach(function(src){
        if(document.readyState === 'loading') document.write('<script src="' + src + '"><\/script>');
        else { var sc = document.createElement('script'); sc.src = src; document.head.appendChild(sc); }
      });
    }
  }
  window.__tivTranslate = function(c){
    var M = window.__tivContent; if(LANG !== 'tiv' || !M) return c;
    (function go(x){
      if(Array.isArray(x)){ for(var i=0;i<x.length;i++){ if(typeof x[i]==='string'){ if(M.hasOwnProperty(x[i])) x[i]=M[x[i]]; } else go(x[i]); } }
      else if(x && typeof x==='object'){ for(var k in x){ if(!x.hasOwnProperty(k)) continue; var v=x[k];
        if(typeof v==='string'){ if(M.hasOwnProperty(v)) x[k]=M[v]; } else go(v); } }
    })(c);
    return c;
  };

  /* page word lists can add patterns: [regex, function(match){ return text or null }] */
  var PATS = [];
  function key(s){ return s.replace(/\s+/g,' ').trim(); }
  function look(k){
    if(TEXT.hasOwnProperty(k)) return TEXT[k];
    if(STR.hasOwnProperty(k)) return STR[k];
    var C = window.__tivContent; if(C && C.hasOwnProperty(k)) return C[k];
    return null;
  }
  /* exact match first, then a few patterns built from parts */
  function tr(raw){
    var k = key(raw); if(!k) return null;
    var r = look(k); if(r !== null) return r;
    var m;
    for(var pi = 0; pi < PATS.length; pi++){ if((m = k.match(PATS[pi][0]))){ r = PATS[pi][1](m, tr); if(r !== null && r !== undefined) return r; } }
    if((m = k.match(/^(.*\S)\s*([→↗])$/))){ r = tr(m[1]); return r === null ? null : r + ' ' + m[2]; }
    if((m = k.match(/^Showing all (\d+) tools$/))) return 'I tese akaa a tom cii ' + m[1];
    if((m = k.match(/^Showing (\d+) of (\d+) tools$/))) return 'I tese akaa a tom ' + m[1] + ' ken ' + m[2];
    if((m = k.match(/^Search (\d+) tools…$/))) return 'Keren ken akaa a tom ' + m[1] + '…';
    if((m = k.match(/^UN Sustainable Development Goal (\d+)$/))) return 'Kwagh u Ishima u Mzough u Ityar ' + m[1];
    if((m = k.match(/^For (.+)$/))){ r = tr(m[1]); if(r !== null || /^[A-Z]/.test(m[1])) return 'Sha ci u ' + (r === null ? m[1] : r); }
    if((m = k.match(/^(?:(\d{1,2}) )?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{4})$/))) return (m[1] ? 'Iyange ' + m[1] + ', ' : '') + MONTHS[m[2]] + ' ' + m[3];
    if((m = k.match(/^([←])\s*(.+)$/))){ r = tr(m[2]); return r === null ? null : m[1] + ' ' + r; }
    if((m = k.match(/^(\d+) free tools$/))) return 'akaa a tom a gratis ' + m[1];
    if((m = k.match(/^(\d+) testimonials$/))) return 'mkaanem ' + m[1];
    if((m = k.match(/^(\d+) items?$/))) return 'akaa ' + m[1];
    if((m = k.match(/^(\d+) roles and projects$/))) return 'ityom ' + m[1];
    if((m = k.match(/^about (\d+) students$/))) return 'ônov mba makeranta er ' + m[1] + ' nahan';
    if((m = k.match(/^(\d+)\. (.+)$/))){ r = tr(m[2]); return r === null ? null : m[1] + '. ' + r; }
    if((m = k.match(/^(\d+) of (\d+) tasks done$/))) return 'ityom ' + m[1] + ' ken ' + m[2] + ' i kure';
    if((m = k.match(/^Step (\d+) of (\d+)$/))) return 'Ityôkyaa ' + m[1] + ' ken ' + m[2];
    if((m = k.match(/^(\d+) of (\d+)$/))) return m[1] + ' ken ' + m[2];
    if((m = k.match(/^(\d+) more$/))) return m[1] + ' agen';
    if((m = k.match(/^Show (\d+) more sections$/))) return 'Tese ajiir ' + m[1] + ' agen';
    if((m = k.match(/^Show (\d+) earlier sections$/))) return 'Tese ajiir ' + m[1] + ' a hemen';
    if((m = k.match(/^SDG (\d+), (.+)$/))){ r = tr(m[2]); return r === null ? null : 'SDG ' + m[1] + ', ' + r; }
    if((m = k.match(/^\((\d+) of (\d+)\)$/))) return '(' + m[1] + ' ken ' + m[2] + ')';
    if((m = k.match(/^See all (\d+) targets and indicators on the UN website$/))) return 'Nenge akaa a i ver ishima sha mi ' + m[1] + ' cii man ikyav ve sha website u UN';
    if((m = k.match(/^Updated (.+)$/))){ r = tr(m[1]); return 'I gema hemen ' + (r || m[1]); }
    if((m = k.match(/^Last revised (.+?)( ·)?$/))){ r = tr(m[1]); return 'I gema hemen ' + (r || m[1]) + (m[2] || ''); }
    if(k.indexOf(' · ') > 0){
      var parts = k.split(' · '), hit = false;
      parts = parts.map(function(p){ var t = tr(p); if(t !== null){ hit = true; return t; } return p; });
      if(hit) return parts.join(' · ');
    }
    if((m = k.match(/^([^:]{1,60}): (.+)$/))){
      var L = tr(m[1]), R = tr(m[2]);
      if(L !== null || R !== null) return (L === null ? m[1] : L) + ': ' + (R === null ? m[2] : R);
    }
    return null;
  }
  function doText(n){
    var p = n.parentNode; if(!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName) && p.nodeName !== 'OPTION') return;
    if(p.closest && p.closest('[data-tiv-done]')) return;
    var t = tr(n.nodeValue); if(t === null || t === key(n.nodeValue)) return;
    var lead = n.nodeValue.match(/^\s*/)[0], tail = n.nodeValue.match(/\s*$/)[0];
    /* an HTML span inside an SVG chart is never drawn, so chart text is changed in place */
    if(p.nodeName === 'OPTION' || p.namespaceURI === 'http://www.w3.org/2000/svg'){ n.nodeValue = lead + t + tail; return; }
    var sp = document.createElement('span'); sp.setAttribute('lang','tiv'); sp.setAttribute('data-tiv-done',''); sp.textContent = t;
    if(lead) p.insertBefore(document.createTextNode(lead), n);
    p.insertBefore(sp, n);
    if(tail) p.insertBefore(document.createTextNode(tail), n);
    p.removeChild(n);
  }
  function doAttrs(el){
    for(var i=0;i<ATTRS.length;i++){
      var v = el.getAttribute && el.getAttribute(ATTRS[i]); if(!v) continue;
      var t = tr(v); if(t !== null && t !== v) el.setAttribute(ATTRS[i], t);
    }
  }
  function doLang(el){ if(el.getAttribute && el.getAttribute('lang')==='en' && !(el.closest && el.closest('.site-lang'))) el.setAttribute('lang','tiv'); }
  function doHtml(el){
    if(!/^H[1-3]$/.test(el.nodeName)) return;
    var k = key(el.textContent);
    if(HTML.hasOwnProperty(k)){ el.innerHTML = HTML[k]; el.setAttribute('lang','tiv'); }
  }
  var BLOCK = /^(P|LI|H1|H2|H3|H4|H5|H6|TD|TH|DT|DD|FIGCAPTION|LABEL|BUTTON|SUMMARY|CAPTION|LEGEND|A|SPAN|DIV|SMALL|STRONG|B|EM|OPTION)$/;
  function doBlock(el){
    if(!BLOCK.test(el.nodeName) || !el.firstElementChild || el.hasAttribute('data-tiv-done') || el.childElementCount > 40) return false;
    if(el.querySelector('input,select,textarea,button,canvas,svg')) return false; /* never rebuild live controls */
    var h = el.innerHTML; if(h.length > 8000) return false;
    var k = key(h);
    if(!BLOCKS.hasOwnProperty(k) && h.indexOf('class="gl"') > -1){
      /* a glossary script may have wrapped terms in <abbr class="gl"> before the word list ran: match the text without them */
      k = key(h.replace(/<abbr class="gl"[^>]*>([^<]*)<\/abbr>/g, '$1'));
    }
    if(!BLOCKS.hasOwnProperty(k)) return false;
    el.innerHTML = BLOCKS[k]; el.setAttribute('data-tiv-done',''); el.setAttribute('lang','tiv');
    el.querySelectorAll('[aria-label],[placeholder],[title],[alt]').forEach(doAttrs);
    return true;
  }
  /* Pages that set window.__tivJoinGl underline glossary terms by splitting a sentence around <abbr class="gl">.
     Put the sentence back together first, so the word list can match it whole. */
  function joinGl(a){
    var p = a.parentNode; if(!p) return null;
    var prev = a.previousSibling, next = a.nextSibling, t = '';
    if(prev && prev.nodeType === 3) t += prev.nodeValue; else prev = null;
    t += a.textContent;
    if(next && next.nodeType === 3) t += next.nodeValue; else next = null;
    var n = document.createTextNode(t); p.insertBefore(n, a);
    if(prev) p.removeChild(prev); if(next) p.removeChild(next); p.removeChild(a);
    return n;
  }
  function walk(root){
    if(window.__tivJoinGl && root.nodeType === 1){
      if(root.matches && root.matches('abbr.gl')){ var j = joinGl(root); if(j) doText(j); return; }
      if(root.querySelectorAll) [].forEach.call(root.querySelectorAll('abbr.gl'), joinGl);
    }
    if(root.nodeType === 3){ if(!root.parentNode) return; doText(root); return; }
    if(root.nodeType !== 1) return;
    if(root.closest && root.closest('.site-lang')) return;
    if(doBlock(root)) return;
    doHtml(root); doAttrs(root); doLang(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT), list = [], n;
    while((n = tw.nextNode())) list.push(n);
    list.forEach(function(x){
      if(x.closest ? x.closest('.site-lang') : (x.parentNode && x.parentNode.closest && x.parentNode.closest('.site-lang'))) return;
      if(x.nodeType === 3){ if(x.parentNode && x.parentNode.isConnected !== false) doText(x); }
      else if(x.isConnected !== false && !(x.parentElement && x.parentElement.closest('[data-tiv-done]'))){ if(!doBlock(x)){ doHtml(x); doAttrs(x); doLang(x); } }
    });
  }

  /* On tools and stand-alone pages: add a small English | Tiv switch if the page has none. */
  function mountSwitch(){
    if(MAIN || document.querySelector('.site-lang')) return;
    var st = document.createElement('style');
    st.textContent = '.tiv-sw{display:inline-flex;border:1px solid currentColor;border-radius:999px;overflow:hidden;font:600 12.5px/1 system-ui,-apple-system,"Segoe UI",sans-serif;vertical-align:middle}' +
      '.tiv-sw button{background:transparent;color:inherit;border:0;padding:0 11px;min-height:32px;cursor:pointer;font:inherit}' +
      '.tiv-sw button[aria-pressed="true"]{background:#0F6E56!important;color:#fff!important}' +
      '.tiv-sw-float{position:fixed;left:12px;bottom:12px;z-index:2147482000;background:Canvas;color:CanvasText;box-shadow:0 2px 10px rgba(0,0,0,.18)}' +
      '.tiv-sw button{white-space:nowrap}.tiv-sw .tsw-s{display:none}@media (max-width:719px){.tiv-sw .tsw-l{display:none}.tiv-sw .tsw-s{display:inline}.tiv-sw button{padding:0 8px}}' +
      '@media print{.tiv-sw{display:none}}';
    document.head.appendChild(st);
    var sw = document.createElement('span');
    sw.className = 'site-lang tiv-sw'; sw.setAttribute('role','group'); sw.setAttribute('aria-label','Language · Zwa');
    sw.innerHTML = '<button type="button" data-site-lang="en" lang="en"><span class="tsw-l">English</span><span class="tsw-s">EN</span></button><button type="button" data-site-lang="tiv" lang="tiv"><span class="tsw-l">Tiv (Zwa Tiv)</span><span class="tsw-s">TIV</span></button>';
    bindSwitch(sw);
    var tries = 0;
    (function place(){
      /* a spot the page marks, or the tools bar that every tool has; otherwise a small floating switch */
      var spot = document.querySelector('[data-tiv-switch]') || document.querySelector('.sitebar-in');
      if(spot){ sw.classList.remove('tiv-sw-float'); if(spot.classList.contains('sitebar-in')){ sw.style.marginLeft = '8px'; sw.style.flex = 'none'; } spot.appendChild(sw); return; }
      if(++tries < 25){ setTimeout(place, 150); return; }
      sw.classList.add('tiv-sw-float'); document.body.appendChild(sw);
    })();
  }
  function bindSwitch(root){
    root.querySelectorAll('.site-lang button, button[data-site-lang]').forEach(function(b){
      if(b.hasAttribute('data-tsw-bound')) return; b.setAttribute('data-tsw-bound','');
      b.setAttribute('aria-pressed', String(b.getAttribute('data-site-lang') === LANG));
      b.addEventListener('click', function(){
        var to = b.getAttribute('data-site-lang'); if(to === LANG) return;
        try{ localStorage.setItem('lang', to); }catch(e){}
        var u = new URL(location.href); u.searchParams.delete('lang');
        if(to === 'tiv') u.searchParams.set('lang','tiv');
        location.href = u.toString();
      });
    });
  }
  function wire(){
    mountSwitch();
    bindSwitch(document);
    if(LANG !== 'tiv') return;
    document.documentElement.classList.add('lang-tiv');
    document.documentElement.setAttribute('lang','tiv');
    started = true;
    walk(document.body);
    /* page titles that the page itself changes, such as "Step name · Tool" */
    var tt = document.querySelector('title');
    function doTitle(){ var t = tr(document.title); if(t !== null && t !== document.title) document.title = t; }
    if(tt){ doTitle(); new MutationObserver(doTitle).observe(tt, {childList:true, characterData:true, subtree:true}); }
    new MutationObserver(function(ms){
      ms.forEach(function(m){
        if(m.type === 'attributes') doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:ATTRS});
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
