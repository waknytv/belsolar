/* ============================================================
   Animations — JS vanilla, sans librairie.
   1) Intro « œuf qui éclot »  2) Compteurs  3) Apparitions
   4) Parallaxe légère  5) Ombre du header au défilement
   Respecte prefers-reduced-motion.
   ============================================================ */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Hero vidéos en séquence (vidéo 1 puis vidéo 2) --- */
  var heroVideo1 = document.getElementById('hero-video-1');
  var heroVideo2 = document.getElementById('hero-video-2');
  if(heroVideo1 && heroVideo2 && !reduce){
    function showVideo(active, inactive){
      active.classList.add('is-active');
      inactive.classList.remove('is-active');
    }
    heroVideo1.addEventListener('ended', function(){
      showVideo(heroVideo2, heroVideo1);
      heroVideo2.currentTime = 0;
      heroVideo2.play().catch(function(){});
    });
    heroVideo2.addEventListener('ended', function(){
      showVideo(heroVideo1, heroVideo2);
      heroVideo1.currentTime = 0;
      heroVideo1.play().catch(function(){});
    });
  }

  /* --- Stagger : délai progressif sur les enfants .r --- */
  document.querySelectorAll('.stagger').forEach(function(group){
    group.querySelectorAll(':scope > .r').forEach(function(el,i){
      el.style.transitionDelay = (i*70) + 'ms';
    });
  });

  /* --- Apparitions au défilement --- */
  function revealAll(){ document.querySelectorAll('.r').forEach(function(el){el.classList.add('in');}); }
  if(reduce || !('IntersectionObserver' in window)){
    revealAll();
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, {threshold:0.12, rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.r').forEach(function(el){ io.observe(el); });
  }

  /* --- Compteurs animés --- */
  function runCounter(el){
    var target = parseFloat(el.dataset.count);
    var start = parseFloat(el.dataset.start || 0);
    var suffix = el.dataset.suffix || '';
    var dur = 1500, t0 = performance.now();
    function tick(now){
      var p = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3); /* easeOutCubic */
      el.textContent = Math.round(start + (target - start) * e) + suffix;
      if(p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var statsBlock = document.getElementById('stats');
  function fillStats(){ statsBlock.querySelectorAll('b[data-count]').forEach(function(b){ b.textContent = b.dataset.count + (b.dataset.suffix||''); }); }
  if(reduce || !('IntersectionObserver' in window)){
    fillStats();
  } else {
    var sio = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          statsBlock.querySelectorAll('b[data-count]').forEach(runCounter);
          sio.disconnect();
        }
      });
    }, {threshold:0.4});
    sio.observe(statsBlock);
  }

  /* --- Parallaxe légère --- */
  var pxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if(!reduce && pxEls.length){
    var ticking = false;
    function onScroll(){
      if(ticking) return; ticking = true;
      requestAnimationFrame(function(){
        var vh = window.innerHeight;
        pxEls.forEach(function(el){
          var rect = el.getBoundingClientRect();
          var center = rect.top + rect.height/2;
          var off = (center - vh/2) * parseFloat(el.dataset.parallax);
          el.style.transform = 'translateY(' + off.toFixed(1) + 'px)';
        });
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
  }

  /* --- Ombre du header --- */
  var head = document.querySelector('.head');
  window.addEventListener('scroll', function(){
    head.classList.toggle('scrolled', window.scrollY > 8);
  }, {passive:true});

  /* --- Menu burger --- */
  (function(){
    var burger = document.querySelector('.burger');
    var navOverlay = document.querySelector('.nav-overlay');
    var navClose = document.querySelector('.nav-close');
    var navMenu = document.getElementById('nav-menu');
    if(!burger) return;
    function openNav(){
      document.body.classList.add('nav-open', 'lock');
      burger.setAttribute('aria-expanded', 'true');
    }
    function closeNav(){
      document.body.classList.remove('nav-open', 'lock');
      burger.setAttribute('aria-expanded', 'false');
    }
    burger.addEventListener('click', function(){
      document.body.classList.contains('nav-open') ? closeNav() : openNav();
    });
    if(navClose) navClose.addEventListener('click', closeNav);
    if(navOverlay) navOverlay.addEventListener('click', closeNav);
    if(navMenu) navMenu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeNav); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeNav(); });
  })();

  /* --- Popup contact rapide --- */
  (function(){
    var pop = document.getElementById('contact-pop');
    if(!pop) return;
    var closeBtn = pop.querySelector('.contact-pop-close');
    var bg = pop.querySelector('.contact-pop-bg');
    var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-open-contact-popup="true"]'));
    function openPop(){
      pop.classList.add('open');
      pop.setAttribute('aria-hidden', 'false');
      document.body.classList.add('pop-open');
    }
    function closePop(){
      pop.classList.remove('open');
      pop.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('pop-open');
    }
    triggers.forEach(function(trigger){
      trigger.addEventListener('click', function(event){
        event.preventDefault();
        openPop();
      });
    });
    if(closeBtn) closeBtn.addEventListener('click', closePop);
    if(bg) bg.addEventListener('click', closePop);
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && pop.classList.contains('open')) closePop();
    });
  })();

  /* --- Intro --- */
  var intro = document.getElementById('intro');
  if(reduce || !intro){
    if(intro) intro.remove();
  } else if(sessionStorage.getItem('belsolar-intro')){
    intro.remove();
    document.body.classList.remove('lock');
  } else {
    sessionStorage.setItem('belsolar-intro', '1');
    document.body.classList.add('lock');
    var ended = false;
    function endIntro(){
      if(ended) return; ended = true;
      intro.classList.add('done');
      document.body.classList.remove('lock');
      setTimeout(function(){ if(intro && intro.parentNode) intro.remove(); }, 900);
    }
    function startIntro(){
      intro.classList.add('play');
      var auto = setTimeout(endIntro, 2000);
      intro.querySelector('.skip').addEventListener('click', function(ev){ ev.stopPropagation(); clearTimeout(auto); endIntro(); });
      intro.addEventListener('click', function(){ clearTimeout(auto); endIntro(); });
    }
    if(document.readyState === 'complete'){ requestAnimationFrame(startIntro); }
    else { window.addEventListener('load', function(){ requestAnimationFrame(startIntro); }); }
    setTimeout(function(){ if(!intro.classList.contains('play')) startIntro(); }, 1200);
  }

  /* --- Formulaire solaire multi-canal --- */
  document.querySelectorAll('.contact-form').forEach(function(form){
    var status = form.querySelector('.form-status');
    var actions = form.querySelectorAll('.form-action');
    var whatsappNumber = '32492536275';
    var phoneNumber = '+32492536275';
    var email = 'belsolarconnect@outlook.com';

    function fieldValue(name){
      var field = form.elements[name];
      return field ? String(field.value || '').trim() : '';
    }

    function buildLines(){
      return [
        ['Nom', fieldValue('nom')],
        ['Téléphone', fieldValue('telephone')],
        ['Email', fieldValue('email')],
        ['Localité', fieldValue('localite')],
        ['Type de projet', fieldValue('projet')],
        ['Type de bâtiment', fieldValue('batiment')],
        ['Consommation / objectif', fieldValue('consommation')],
        ['Installation existante', fieldValue('installation_existante')],
        ['Urgence', fieldValue('urgence')],
        ['Délai souhaité', fieldValue('delai')],
        ['Budget estimé', fieldValue('budget')],
        ['Mode de contact préféré', fieldValue('contact_prefere')],
        ['Message', fieldValue('message')]
      ].filter(function(entry){ return entry[1]; });
    }

    function buildSubject(){
      var project = fieldValue('projet') || 'Projet solaire';
      return 'Demande BelSolarConnect - ' + project;
    }

    function buildBody(){
      return buildLines().map(function(entry){
        return entry[0] + ' : ' + entry[1];
      }).join('\n');
    }

    function openChannel(channel){
      var body;
      var subject;
      var href;

      if(!form.reportValidity()) return;

      body = buildBody();
      subject = buildSubject();

      if(channel === 'email'){
        href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        window.location.href = href;
        if(status) status.textContent = 'Ouverture de votre logiciel email...';
        return;
      }

      if(channel === 'whatsapp'){
        href = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(subject + '\n\n' + body);
        window.open(href, '_blank', 'noopener');
        if(status) status.textContent = 'Ouverture de WhatsApp...';
        return;
      }

      if(channel === 'sms'){
        href = 'sms:' + phoneNumber + '?body=' + encodeURIComponent(subject + '\n\n' + body);
        window.location.href = href;
        if(status) status.textContent = 'Ouverture de votre application SMS...';
      }
    }

    actions.forEach(function(action){
      action.addEventListener('click', function(){
        openChannel(action.dataset.channel);
      });
    });
  });
})();
