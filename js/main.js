/**
 * Maislaser Conceito — Interatividade principal
 * - Parallax com profundidade (mouse + deviceorientation, sombras em 1/4)
 * - Seletor de variação (fundo + palavra gigante + métricas + Three.js)
 * - Pelômetro interativo (custo lâmina + cera vs. definitivo)
 * - Áreas corporais, FAQ, busca de unidades, modal WhatsApp
 * - Revelação do logo com textura no rodapé (60%–90% visível)
 */
(function () {
  /* ------------------------------------------------------------------
     1. VARIANT SWITCHER (Troca de protocolo = cor do fundo + Three.js)
     ------------------------------------------------------------------ */
  const VARIANTS = {
    laser: {
      word: 'LASER',
      kicker: 'Maislaser by Ana Hickmann',
      title: 'Pele livre com precisão de safira.',
      subtitle: 'Depilação a laser definitiva com resfriamento por contato. Segura, confortável e calibrada para todos os tons de pele — inclusive bronzeadas.',
      metrics: [
        ['100%', 'Todos os fototipos'],
        ['22+', 'Protocolos Omer'],
        ['RF 3D', 'Colágeno profundo'],
      ],
    },
    omer: {
      word: 'OMER',
      kicker: 'Protocolos Dermato Estéticos · ND-Yag',
      title: 'Renovação avançada em 22 soluções.',
      subtitle: 'Tecnologia ND-Yag de alta intensidade para remoção de tatuagens pretas e coloridas, micropigmentação, manchas, cicatrizes e acne.',
      metrics: [
        ['22', 'Soluções clínicas'],
        ['ND-Yag', 'Preta & colorida'],
        ['Seguro', 'Sem agredir a pele'],
      ],
    },
    reju: {
      word: 'RF 3D',
      kicker: 'Rejuvenescimento Volumétrico',
      title: 'Firmeza natural e efeito lifting.',
      subtitle: 'Múltiplos eletrodos de radiofrequência 3D que atuam profundamente para reativar a produção natural de colágeno sem procedimentos cirúrgicos.',
      metrics: [
        ['RF 3D', 'Ação volumétrica'],
        ['0%', 'Invasivo ou cirúrgico'],
        ['Lifting', 'Colágeno ativo'],
      ],
    },
  };

  const giantWord = document.getElementById('heroGiantWord');
  const heroKicker = document.getElementById('heroKicker');
  const heroTitle = document.getElementById('heroTitle');
  const heroSubtitle = document.getElementById('heroSubtitle');
  const m1v = document.getElementById('metricOneVal');
  const m1l = document.getElementById('metricOneLabel');
  const m2v = document.getElementById('metricTwoVal');
  const m2l = document.getElementById('metricTwoLabel');
  const m3v = document.getElementById('metricThreeVal');
  const m3l = document.getElementById('metricThreeLabel');

  function applyVariant(key, scrollToTop = false) {
    const data = VARIANTS[key];
    if (!data) return;
    document.body.dataset.variant = key;

    document.querySelectorAll('[data-select-variant]').forEach((btn) => {
      const isAct = btn.dataset.selectVariant === key;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    if (giantWord) {
      giantWord.classList.add('is-changing');
      setTimeout(() => {
        giantWord.textContent = data.word;
        giantWord.classList.remove('is-changing');
      }, 220);
    }

    if (heroKicker) heroKicker.textContent = data.kicker;
    if (heroTitle) heroTitle.textContent = data.title;
    if (heroSubtitle) heroSubtitle.textContent = data.subtitle;
    if (m1v && m1l) { m1v.textContent = data.metrics[0][0]; m1l.textContent = data.metrics[0][1]; }
    if (m2v && m2l) { m2v.textContent = data.metrics[1][0]; m2l.textContent = data.metrics[1][1]; }
    if (m3v && m3l) { m3v.textContent = data.metrics[2][0]; m3l.textContent = data.metrics[2][1]; }

    if (typeof window.setHeroVariant3D === 'function') {
      window.setHeroVariant3D(key);
    }
    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  document.querySelectorAll('[data-select-variant]').forEach((btn) => {
    btn.addEventListener('click', () => applyVariant(btn.dataset.selectVariant, false));
  });
  document.querySelectorAll('[data-apply-variant]').forEach((btn) => {
    btn.addEventListener('click', () => applyVariant(btn.dataset.applyVariant, true));
  });

  /* ------------------------------------------------------------------
     2. PARALLAX COM PROFUNDIDADE (site-conceito §4)
     ------------------------------------------------------------------ */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const floatEls = [...document.querySelectorAll('.float-el')].map((el) => {
    const depth = parseFloat(el.dataset.depth || '0.5');
    if (depth > 0.78 && !el.classList.contains('hero-subject-shadow')) {
      const blur = (2.4 * (depth - 0.78) / 0.22).toFixed(2);
      el.style.filter = `blur(${blur}px)`;
    }
    return { el, depth, x: 0, y: 0 };
  });

  let tx = 0, ty = 0;
  if (!reduceMotion && floatEls.length) {
    window.addEventListener('pointermove', (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30));
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    });

    const parallaxLoop = () => {
      for (const p of floatEls) {
        const goalX = -tx * 38 * p.depth;
        const goalY = -ty * 28 * p.depth;
        p.x += (goalX - p.x) * 0.075;
        p.y += (goalY - p.y) * 0.075;
        p.el.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0)`;
      }
      requestAnimationFrame(parallaxLoop);
    };
    parallaxLoop();
  }

  /* ------------------------------------------------------------------
     3. HEADER SCROLL & MOBILE MENU
     ------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  window.addEventListener('scroll', () => {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  }, { passive: true });

  const navToggle = document.getElementById('navToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      mobileNav.setAttribute('aria-hidden', String(!open));
    });
    mobileNav.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------
     4. ÁREAS CORPORAIS
     ------------------------------------------------------------------ */
  const AREAS = {
    feminino: ['Axilas', 'Virilha completa', 'Meia perna', 'Perna inteira', 'Buço', 'Rosto completo', 'Perianal', 'Braços', 'Glúteos', 'Linha alba'],
    masculino: ['Barba completa', 'Faixa de barba', 'Costas (dorsal + lombar + nuca + ombros)', 'Peitoral', 'Abdômen', 'Axilas', 'Ombros', 'Nuca', 'Orelhas', 'Meia perna'],
  };
  const areaChips = document.getElementById('areaChips');
  function renderAreas(type) {
    if (!areaChips) return;
    areaChips.innerHTML = (AREAS[type] || AREAS.feminino)
      .map((a) => `<span class="area-chip">${a}</span>`).join('');
  }
  renderAreas('feminino');
  document.querySelectorAll('[data-area-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-area-tab]').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderAreas(tab.dataset.areaTab);
    });
  });

  /* ------------------------------------------------------------------
     5. PELÔMETRO INTERATIVO
     ------------------------------------------------------------------ */
  const inAnos = document.getElementById('inputAnos');
  const inLam = document.getElementById('inputLaminas');
  const inCera = document.getElementById('inputCera');
  const fmtBRL = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  function calcPelometro() {
    if (!inAnos || !inLam || !inCera) return;
    const anos = +inAnos.value;
    const lam = +inLam.value;
    const cera = +inCera.value;
    const meses = anos * 12;

    const custoLam = meses * lam * 9;
    const custoCera = meses * cera * 45;
    const total = custoLam + custoCera;
    const mensal = lam * 9 + cera * 45;
    const proj10 = mensal * 120;

    document.getElementById('valAnos').textContent = `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
    document.getElementById('valLaminas').textContent = `${lam} ${lam === 1 ? 'lâmina' : 'lâminas'}`;
    document.getElementById('valCera').textContent = `${cera} ${cera === 1 ? 'região' : 'regiões'}`;
    document.getElementById('totalLamina').textContent = fmtBRL(custoLam);
    document.getElementById('totalCera').textContent = fmtBRL(custoCera);
    document.getElementById('totalGasto').textContent = fmtBRL(total);
    document.getElementById('projecao10').textContent = fmtBRL(proj10);

    const pLam = total > 0 ? (custoLam / total) * 100 : 50;
    const pCera = total > 0 ? (custoCera / total) * 100 : 50;
    document.getElementById('barLamina').style.width = `${pLam.toFixed(1)}%`;
    document.getElementById('barCera').style.width = `${pCera.toFixed(1)}%`;
  }
  [inAnos, inLam, inCera].forEach((el) => el && el.addEventListener('input', calcPelometro));
  calcPelometro();

  /* ------------------------------------------------------------------
     6. FAQ ACCORDION
     ------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll('.faq-item');
  function syncFaqHeights() {
    faqItems.forEach((item) => {
      const btn = item.querySelector('.faq-q');
      const ans = item.querySelector('.faq-a');
      if (btn.getAttribute('aria-expanded') === 'true') {
        ans.style.maxHeight = `${ans.scrollHeight}px`;
      } else {
        ans.style.maxHeight = '0px';
      }
    });
  }
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-q');
    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      faqItems.forEach((other) => other.querySelector('.faq-q').setAttribute('aria-expanded', 'false'));
      btn.setAttribute('aria-expanded', String(!isOpen));
      syncFaqHeights();
    });
  });
  syncFaqHeights();

  /* ------------------------------------------------------------------
     7. UNIDADES (Dados reais extraídos de maislaser.com.br)
     ------------------------------------------------------------------ */
  const UNITS = [
    'São Bernardo do Campo · SP',
    'Brasília Asa Norte · DF',
    'Brasília Águas Claras · DF',
    'Brasília Sudoeste · DF',
    'São José dos Campos · SP',
    'São Caetano do Sul · SP',
    'São José do Rio Preto · SP',
    'Bragança Paulista · SP',
    'Itatiba by Ana Hickmann · SP',
    'Chácara Santo Antônio · SP',
    'Belo Horizonte Luxemburgo · MG',
    'Belo Horizonte Buritis · MG',
    'Conselheiro Lafaiete · MG',
    'Balneário Camboriú · SC',
    'Aparecida de Goiânia · GO',
    'Santa Cruz do Sul · RS',
    'Lauro de Freitas · BA',
    'Ribeira do Pombal · BA',
    'Curitiba Portão · PR',
  ];

  const unitsList = document.getElementById('unitsList');
  const unitSearch = document.getElementById('unitSearch');
  function renderUnits(filter = '') {
    if (!unitsList) return;
    const q = filter.trim().toLowerCase();
    const matched = UNITS.filter((u) => u.toLowerCase().includes(q));
    if (!matched.length) {
      unitsList.innerHTML = `<div class="unit-pill" style="grid-column:1/-1;cursor:default">Nenhuma unidade encontrada para "${filter}".</div>`;
      return;
    }
    unitsList.innerHTML = matched.map((u) =>
      `<button type="button" class="unit-pill" data-unit-pick="${u}"><span>${u}</span><span>Agendar</span></button>`
    ).join('');
    unitsList.querySelectorAll('[data-unit-pick]').forEach((b) => {
      b.addEventListener('click', () => openBooking('Avaliação gratuita', b.dataset.unitPick));
    });
  }
  renderUnits();
  if (unitSearch) unitSearch.addEventListener('input', (e) => renderUnits(e.target.value));

  /* ------------------------------------------------------------------
     8. BOOKING MODAL -> WHATSAPP
     ------------------------------------------------------------------ */
  const modal = document.getElementById('bookingModal');
  const closeBtn = document.getElementById('bookingClose');
  const form = document.getElementById('bookingForm');
  const bookTreatment = document.getElementById('bookTreatment');
  const bookUnit = document.getElementById('bookUnit');
  const feedback = document.getElementById('bookingFeedback');

  function openBooking(treatment, unit) {
    if (!modal) return;
    if (treatment && bookTreatment) {
      const opt = [...bookTreatment.options].find((o) => treatment.toLowerCase().includes(o.value.toLowerCase().split(' ')[0]));
      if (opt) bookTreatment.value = opt.value;
    }
    if (unit && bookUnit) bookUnit.value = unit;
    if (feedback) feedback.textContent = '';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeBooking() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-booking]').forEach((btn) => {
    btn.addEventListener('click', () => openBooking(btn.dataset.openBooking));
  });
  if (closeBtn) closeBtn.addEventListener('click', closeBooking);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeBooking(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeBooking(); });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('bookName').value.trim();
      const phone = document.getElementById('bookPhone').value.trim();
      const treat = bookTreatment.value;
      const unit = bookUnit.value.trim() || 'unidade mais próxima';
      const msg = encodeURIComponent(
        `Olá! Meu nome é ${name} (${phone}) e gostaria de agendar uma avaliação gratuita de *${treat}* na unidade *${unit}* (Maislaser).`
      );
      window.open(`https://wa.me/5511933291384?text=${msg}`, '_blank', 'noopener');
      if (feedback) feedback.textContent = 'Abrindo conversa no WhatsApp oficial da Maislaser...';
      setTimeout(closeBooking, 900);
    });
  }

  /* ------------------------------------------------------------------
     9. COMO FUNCIONA NA PRÁTICA (Troca visual das 3 etapas)
     ------------------------------------------------------------------ */
  const JOURNEY_CAPTIONS = [
    ['Etapa 01 · Conforto térmico', 'Ponteira de safira refrigerada que protege a pele em cada pulso.'],
    ['Etapa 02 · Aplicação precisa', 'Feixe direcionado à raiz do pelo ou pigmento, preservando a pele ao redor.'],
    ['Etapa 03 · Resultado duradouro', 'Pele livre e renovada, com estímulo natural de colágeno no protocolo RF 3D.'],
  ];
  const jBtns = document.querySelectorAll('[data-journey-step]');
  const jImgs = document.querySelectorAll('[data-journey-img]');
  const jCap = document.getElementById('journeyCaption');
  function setJourneyStep(idx) {
    jBtns.forEach((b) => {
      const active = Number(b.dataset.journeyStep) === idx;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    jImgs.forEach((im) => {
      im.classList.toggle('is-active', Number(im.dataset.journeyImg) === idx);
    });
    if (jCap && JOURNEY_CAPTIONS[idx]) {
      jCap.innerHTML = `<strong>${JOURNEY_CAPTIONS[idx][0]}</strong><span>${JOURNEY_CAPTIONS[idx][1]}</span>`;
    }
  }
  jBtns.forEach((b) => {
    b.addEventListener('click', () => setJourneyStep(Number(b.dataset.journeyStep)));
  });

})();
