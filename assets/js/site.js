/* David D. Dodge Foundation, v2 site script (shared by every page).
   Each block only runs when its section is on the page. */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.getElementById('header');
  var announce = document.querySelector('.announce');
  var band = document.getElementById('bandBg');

  // header: fixed + dark after the hero starts scrolling; parallax band
  function onScroll(){
    var fixed = window.scrollY > 120;
    header.classList.toggle('is-fixed', fixed);
    header.style.top = fixed ? '' : (announce ? announce.offsetHeight : 0) + 'px';
    if(band && !reduce){
      var r = band.parentElement.getBoundingClientRect();
      if(r.bottom > 0 && r.top < innerHeight){ band.style.transform = 'translateY(' + ((r.top - innerHeight/2) * -0.12) + 'px)'; }
    }
    revealWords();
  }

  // mobile drawer
  var drawer = document.getElementById('drawer'), btn = document.getElementById('menuBtn');
  function setMenu(open){ drawer.classList.toggle('open', open); drawer.setAttribute('aria-hidden', !open); btn.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; }
  btn.addEventListener('click', function(){ setMenu(true); });
  document.getElementById('drawerClose').addEventListener('click', function(){ setMenu(false); });
  drawer.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });

  // fade-up reveals
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, {threshold:.15, rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.rv').forEach(function(el){ io.observe(el); });

  // stats: pins + count-up (any .stats or .count-band section)
  document.querySelectorAll('.stats, .count-band').forEach(function(stats){
    new IntersectionObserver(function(es, o){ es.forEach(function(e){ if(!e.isIntersecting) return; stats.classList.add('in'); o.disconnect();
      if(reduce) return;
      stats.querySelectorAll('[data-count]').forEach(function(n){ var to = +n.dataset.count, t0 = null;
        (function step(t){ t0 = t0 || t; var p = Math.min(1, (t - t0) / 1600); n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if(p < 1) requestAnimationFrame(step); })(performance.now()); });
    }); }, {threshold:.35}).observe(stats);
  });

  // map pins: tap/click toggles the card (hover and keyboard focus are handled in CSS)
  var pins = document.querySelectorAll('.mp');
  pins.forEach(function(p){ p.addEventListener('click', function(ev){ ev.stopPropagation(); var on = !p.classList.contains('open');
    pins.forEach(function(q){ q.classList.remove('open'); }); if(on) p.classList.add('open'); }); });
  if(pins.length) document.addEventListener('click', function(){ pins.forEach(function(q){ q.classList.remove('open'); }); });

  // scroll-linked word highlight (homepage story block)
  var words = [], box = document.getElementById('revealText');
  if(box){
    box.querySelectorAll('p').forEach(function(p){
      var walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nodes = [], n;
      while((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function(node){
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function(part){
          if(!part) return;
          if(/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(part)); return; }
          var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); words.push(s);
        });
        node.parentNode.replaceChild(frag, node);
      });
    });
  }
  function revealWords(){
    if(!box) return;
    if(reduce){ words.forEach(function(w){ w.classList.add('on'); }); return; }
    var r = box.getBoundingClientRect();
    var p = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35);
    var k = Math.round(Math.max(0, Math.min(1, p)) * words.length);
    words.forEach(function(w, i){ w.classList.toggle('on', i < k); });
  }

  // carousels
  document.querySelectorAll('[data-scroll]').forEach(function(b){
    b.addEventListener('click', function(){ var t = document.getElementById(b.dataset.scroll), card = t.firstElementChild;
      t.scrollBy({left: (card.getBoundingClientRect().width + 18) * +b.dataset.dir, behavior: reduce ? 'auto' : 'smooth'}); });
  });

  // changemakers directory: focus-area filter
  var chips = document.querySelectorAll('.chip[data-filter]');
  chips.forEach(function(c){
    c.addEventListener('click', function(){
      var f = c.dataset.filter;
      chips.forEach(function(x){ x.setAttribute('aria-pressed', x === c); });
      document.querySelectorAll('.org[data-focus]').forEach(function(o){
        o.hidden = !(f === 'all' || o.dataset.focus.split(' ').indexOf(f) > -1);
      });
    });
  });
  // a #anchor to an org (e.g. from the homepage) clears any filter so the card is visible
  function showHash(){
    var el = location.hash && document.getElementById(location.hash.slice(1));
    if(el && el.hidden){ var all = document.querySelector('.chip[data-filter="all"]'); if(all) all.click(); el.scrollIntoView(); }
  }
  addEventListener('hashchange', showHash);

  // contact form: static site, so open the visitor's email app with the message filled in
  var form = document.getElementById('contactForm');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var f = form.elements;
      var body = f.message.value + '\n\n' + f.name.value + '\n' + f.email.value;
      location.href = 'mailto:david@davidddodgefoundation.org?subject=' + encodeURIComponent('Website inquiry from ' + f.name.value) + '&body=' + encodeURIComponent(body);
    });
  }

  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);
  onScroll();
})();

/* Footer copyright year: always the current year */
document.querySelectorAll('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });
