/**
 * RASP AUTOMAÇÃO — script.js
 * JavaScript Vanilla • Modular • Desacoplado
 * ================================================
 */

// ════════════════════════════════════════════════
// MÓDULO: HEADER STICKY
// ════════════════════════════════════════════════
const HeaderModule = (() => {
  const header = document.getElementById('header');

  function init() {
    if (!header) return;
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function onScroll() {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  return { init };
})();

// ════════════════════════════════════════════════
// MÓDULO: NAVEGAÇÃO MOBILE
// ════════════════════════════════════════════════
const NavModule = (() => {
  const toggle   = document.getElementById('navToggle');
  const menu     = document.getElementById('navMenu');
  const overlay  = document.getElementById('navOverlay');
  const navLinks = document.querySelectorAll('.nav-link');

  function init() {
    if (!toggle) return;
    toggle.addEventListener('click', toggleMenu);
    overlay?.addEventListener('click', closeMenu);
    navLinks.forEach(link => link.addEventListener('click', closeMenu));
  }

  function toggleMenu() {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('active', isOpen);
    overlay?.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMenu() {
    menu.classList.remove('open');
    toggle?.classList.remove('active');
    overlay?.classList.remove('open');
    document.body.style.overflow = '';
  }

  return { init };
})();

// ════════════════════════════════════════════════
// MÓDULO: SCROLL REVEAL (Intersection Observer)
// ════════════════════════════════════════════════
const RevealModule = (() => {
  function init() {
    const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          // Não re-observar após a primeira vez
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    });

    revealEls.forEach(el => observer.observe(el));
  }

  return { init };
})();

// ════════════════════════════════════════════════
// MÓDULO: PARTÍCULAS DO HERO
// ════════════════════════════════════════════════
const ParticlesModule = (() => {
  function init() {
    const container = document.getElementById('heroParticles');
    if (!container) return;

    const count = 30;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.classList.add('hero-particle');
      p.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation-delay: ${Math.random() * 6}s;
        animation-duration: ${4 + Math.random() * 5}s;
        width: ${1 + Math.random() * 3}px;
        height: ${1 + Math.random() * 3}px;
      `;
      container.appendChild(p);
    }
  }

  return { init };
})();

// ════════════════════════════════════════════════
// MÓDULO: CONTADORES ANIMADOS
// ════════════════════════════════════════════════
const CounterModule = (() => {
  function animateCounter(el, target, duration = 2000) {
    let start = 0;
    const step = target / (duration / 16);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';

    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        el.textContent = prefix + target + suffix;
        clearInterval(timer);
        return;
      }
      el.textContent = prefix + Math.floor(start) + suffix;
    }, 16);
  }

  function init() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.dataset.counted) {
          entry.target.dataset.counted = '1';
          animateCounter(entry.target, parseInt(entry.target.dataset.counter));
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
  }

  return { init };
})();

// ════════════════════════════════════════════════
// MÓDULO: SLIDER DE DEPOIMENTOS
// ════════════════════════════════════════════════
const SliderModule = (() => {
  let current   = 0;
  let autoTimer = null;
  const slides  = document.querySelectorAll('.depo-slide');
  const dots    = document.querySelectorAll('.slider-dot');
  const track   = document.getElementById('sliderTrack');
  const btnPrev = document.getElementById('sliderPrev');
  const btnNext = document.getElementById('sliderNext');

  function goTo(index) {
    if (!track || !slides.length) return;
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 5000);
  }

  function stopAuto() {
    clearInterval(autoTimer);
  }

  function init() {
    if (!track || !slides.length) return;

    btnPrev?.addEventListener('click', () => { goTo(current - 1); stopAuto(); startAuto(); });
    btnNext?.addEventListener('click', () => { goTo(current + 1); stopAuto(); startAuto(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { goTo(i); stopAuto(); startAuto(); }));

    // Suporte swipe no mobile
    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend',   e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) goTo(current + (diff > 0 ? 1 : -1));
    });

    goTo(0);
    startAuto();
  }

  return { init };
})();

// ════════════════════════════════════════════════
// MÓDULO: FORMULÁRIO MULTI-STEP INTELIGENTE
// ════════════════════════════════════════════════
const FormModule = (() => {
  // Estado do formulário
  const state = {
    currentStep: 1,
    totalSteps: 4,
    service: '',
    data: {},
  };

  // Campos dinâmicos por serviço
  const dynamicFields = {
    'instalacoes': {
      title: '⚡ Instalações Elétricas',
      fields: [
        { id: 'tipo_instalacao', label: 'Tipo da Instalação', type: 'select', required: true,
          options: ['Industrial', 'Comercial', 'Residencial', 'Subestação'] },
        { id: 'area_m2',       label: 'Área Aproximada (m²)', type: 'number', placeholder: 'Ex: 500', required: true },
        { id: 'tensao',        label: 'Tensão Utilizada', type: 'select', required: true,
          options: ['127V', '220V', '380V', '440V', '13.8kV', 'Outra'] },
        { id: 'descricao',     label: 'Descrição do Projeto', type: 'textarea', placeholder: 'Descreva o projeto...', required: true, full: true },
      ],
    },
    'automacao': {
      title: '🤖 Controle de Automação',
      fields: [
        { id: 'tipo_processo',   label: 'Tipo de Processo Industrial', type: 'text', placeholder: 'Ex: Linha de montagem, Processo contínuo...', required: true },
        { id: 'qtd_equip',      label: 'Quantidade de Equipamentos', type: 'number', placeholder: 'Ex: 12', required: true },
        { id: 'sistema_exist',  label: 'Sistema Existente', type: 'select', required: false,
          options: ['Nenhum (sistema novo)', 'Siemens', 'Allen-Bradley', 'Schneider Electric', 'WEG', 'Outro'] },
        { id: 'integracao',     label: 'Necessidade de Integração', type: 'select', required: true,
          options: ['Sim — SCADA/Supervisório', 'Sim — ERP/MES', 'Sim — IHM/HMI', 'Não necessário'] },
        { id: 'descricao',      label: 'Descrição do Processo', type: 'textarea', placeholder: 'Detalhe o processo a ser automatizado...', full: true },
      ],
    },
    'projetos': {
      title: '📐 Projetos Elétricos',
      fields: [
        { id: 'tipo_projeto',   label: 'Tipo de Projeto', type: 'select', required: true,
          options: ['Projeto básico', 'Projeto executivo', 'Projeto as-built', 'Aprovação em concessionária', 'SPDA/Para-raios'] },
        { id: 'potencia',       label: 'Potência Instalada (kVA)', type: 'number', placeholder: 'Ex: 250', required: true },
        { id: 'area_planta',    label: 'Área da Planta (m²)', type: 'number', placeholder: 'Ex: 1000', required: true },
        { id: 'prazo',          label: 'Prazo Desejado', type: 'select', required: true,
          options: ['Urgente (até 7 dias)', '15 dias', '30 dias', '60 dias', 'A definir'] },
        { id: 'descricao',      label: 'Observações Adicionais', type: 'textarea', placeholder: 'Informações relevantes para o projeto...', full: true },
      ],
    },
    'manutencao': {
      title: '🔧 Manutenção em Geral',
      fields: [
        { id: 'tipo_equip',     label: 'Tipo de Equipamento', type: 'text', placeholder: 'Ex: Motor elétrico, Painel de controle...', required: true },
        { id: 'frequencia',     label: 'Frequência Desejada', type: 'select', required: true,
          options: ['Semanal', 'Quinzenal', 'Mensal', 'Trimestral', 'Semestral', 'Anual', 'Pontual'] },
        { id: 'tipo_manut',     label: 'Tipo de Manutenção', type: 'select', required: true,
          options: ['Preventiva', 'Corretiva', 'Preditiva', 'Preventiva + Corretiva'] },
        { id: 'urgencia',       label: 'Grau de Urgência', type: 'select', required: true,
          options: ['Baixo — Planejado', 'Médio — Em breve', 'Alto — Esta semana', 'Crítico — Urgente'] },
        { id: 'descricao',      label: 'Descrição do Problema / Serviço', type: 'textarea', placeholder: 'Descreva o equipamento e o problema...', full: true },
      ],
    },
    'clp': {
      title: '💻 Programação de CLPs e IHMs',
      fields: [
        { id: 'fabricante',     label: 'Fabricante do CLP/IHM', type: 'select', required: true,
          options: ['Siemens', 'Allen-Bradley / Rockwell', 'Schneider Electric', 'WEG', 'Mitsubishi', 'Omron', 'Outro'] },
        { id: 'modelo',         label: 'Modelo do Equipamento', type: 'text', placeholder: 'Ex: S7-1200, CompactLogix 1769...', required: true },
        { id: 'tipo_prog',      label: 'Tipo de Serviço', type: 'select', required: true,
          options: ['Nova programação', 'Alteração de lógica existente', 'Migração de plataforma', 'Backup e documentação', 'Comissionamento'] },
        { id: 'supervisorio',   label: 'Integração com Supervisório', type: 'select', required: true,
          options: ['Sim — WinCC', 'Sim — FactoryTalk', 'Sim — Elipse E3', 'Sim — Outro', 'Não necessário'] },
        { id: 'descricao',      label: 'Descrição Técnica', type: 'textarea', placeholder: 'Detalhe a programação necessária...', full: true },
      ],
    },
  };

  // Referências DOM
  let currentStepEl, progressLine, progressSteps;
  let btnPrev, btnNext, btnSubmit;
  let uploadInput, uploadArea, uploadList;
  let selectedFiles = [];

  function init() {
    currentStepEl  = document.querySelector('.form-step[data-step="1"]');
    progressLine   = document.getElementById('progressLine');
    progressSteps  = document.querySelectorAll('.progress-step');
    btnPrev        = document.getElementById('formPrev');
    btnNext        = document.getElementById('formNext');
    btnSubmit      = document.getElementById('formSubmit');
    uploadInput    = document.getElementById('uploadInput');
    uploadArea     = document.getElementById('uploadArea');
    uploadList     = document.getElementById('uploadList');

    if (!btnNext) return; // Formulário não presente

    btnNext.addEventListener('click', nextStep);
    btnPrev?.addEventListener('click', prevStep);
    btnSubmit?.addEventListener('click', handleSubmit);

    // Seleção de serviço
    document.querySelectorAll('.servico-option').forEach(opt => {
      opt.addEventListener('click', () => selectService(opt.dataset.service));
    });

    // Upload
    setupUpload();

    updateUI();
  }

  function selectService(service) {
    state.service = service;
    document.querySelectorAll('.servico-option').forEach(opt => {
      opt.classList.toggle('selected', opt.dataset.service === service);
    });

    // Renderiza campos dinâmicos
    renderDynamicFields(service);
  }

  function renderDynamicFields(service) {
    const container = document.getElementById('dynamicFields');
    if (!container) return;

    const config = dynamicFields[service];
    if (!config) return;

    const stepTitle = document.querySelector('[data-step="3"] .form-step-title');
    if (stepTitle) stepTitle.textContent = config.title + ' — Detalhes';

    let html = '<div class="form-row" style="grid-template-columns: 1fr 1fr;">';
    let isGrid = true;

    config.fields.forEach((field, i) => {
      if (field.full && isGrid) {
        html += '</div><div class="form-row" style="grid-template-columns:1fr;">';
        isGrid = true;
      }

      html += `<div class="form-group${field.full ? ' full' : ''}">
        <label class="form-label" for="dyn_${field.id}">${field.label}${field.required ? '<span class="req"> *</span>' : ''}</label>`;

      if (field.type === 'select') {
        html += `<select class="form-select" id="dyn_${field.id}" name="dyn_${field.id}"${field.required ? ' required' : ''}>
          <option value="">Selecione...</option>
          ${field.options.map(o => `<option value="${o}">${o}</option>`).join('')}
        </select>`;
      } else if (field.type === 'textarea') {
        html += `<textarea class="form-textarea" id="dyn_${field.id}" name="dyn_${field.id}" placeholder="${field.placeholder || ''}" rows="4"${field.required ? ' required' : ''}></textarea>`;
      } else {
        html += `<input class="form-input" type="${field.type}" id="dyn_${field.id}" name="dyn_${field.id}" placeholder="${field.placeholder || ''}"${field.required ? ' required' : ''}>`;
      }

      html += `</div>`;
    });

    html += '</div>';
    container.innerHTML = html;
  }

  function setupUpload() {
    if (!uploadArea || !uploadInput) return;

    uploadArea.addEventListener('click', () => uploadInput.click());
    uploadInput.addEventListener('change', handleFiles);

    uploadArea.addEventListener('dragover', e => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });
    uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
    uploadArea.addEventListener('drop', e => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      handleFiles({ target: { files: e.dataTransfer.files } });
    });
  }

  function handleFiles(e) {
    const allowed = ['pdf', 'dwg', 'docx', 'xlsx', 'png', 'jpg', 'jpeg'];
    const maxSize = 20 * 1024 * 1024; // 20MB

    Array.from(e.target.files).forEach(file => {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!allowed.includes(ext)) {
        showToast(`Formato não suportado: .${ext}`, 'error');
        return;
      }
      if (file.size > maxSize) {
        showToast(`Arquivo muito grande: ${file.name} (máx. 20MB)`, 'error');
        return;
      }
      if (!selectedFiles.find(f => f.name === file.name)) {
        selectedFiles.push(file);
      }
    });

    renderFileList();
  }

  function renderFileList() {
    if (!uploadList) return;
    uploadList.innerHTML = selectedFiles.map((file, i) => `
      <div class="upload-file-tag">
        <span>📄</span>
        <span>${file.name}</span>
        <span class="upload-file-remove" data-index="${i}" title="Remover">✕</span>
      </div>
    `).join('');

    uploadList.querySelectorAll('.upload-file-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedFiles.splice(parseInt(btn.dataset.index), 1);
        renderFileList();
      });
    });
  }

  function nextStep() {
    if (!validateCurrentStep()) return;
    if (state.currentStep < state.totalSteps) {
      state.currentStep++;
      if (state.currentStep === state.totalSteps) buildResumo();
      updateUI();
    }
  }

  function prevStep() {
    if (state.currentStep > 1) {
      state.currentStep--;
      updateUI();
    }
  }

  function validateCurrentStep() {
    const stepEl = document.querySelector(`.form-step[data-step="${state.currentStep}"]`);
    if (!stepEl) return true;

    // Verifica seleção de serviço
    if (state.currentStep === 2 && !state.service) {
      showToast('Por favor, selecione um serviço.', 'error');
      return false;
    }

    // Valida campos obrigatórios
    const inputs = stepEl.querySelectorAll('input[required], select[required], textarea[required]');
    let valid = true;

    inputs.forEach(input => {
      input.classList.remove('error');
      if (!input.value.trim()) {
        input.classList.add('error');
        valid = false;
      }
    });

    if (!valid) showToast('Preencha todos os campos obrigatórios.', 'error');
    return valid;
  }

  function updateUI() {
    // Mostrar/ocultar etapas
    document.querySelectorAll('.form-step').forEach(step => {
      step.classList.toggle('active', parseInt(step.dataset.step) === state.currentStep);
    });

    // Atualizar progresso
    if (progressLine) {
      const pct = ((state.currentStep - 1) / (state.totalSteps - 1)) * 100;
      progressLine.style.width = `${pct}%`;
    }

    progressSteps?.forEach((step, i) => {
      const num = i + 1;
      step.classList.remove('active', 'done');
      if (num === state.currentStep) step.classList.add('active');
      if (num < state.currentStep)  step.classList.add('done');
    });

    // Botões
    if (btnPrev) btnPrev.classList.toggle('hidden', state.currentStep === 1);

    const isLast = state.currentStep === state.totalSteps;
    if (btnNext)   btnNext.style.display   = isLast ? 'none' : '';
    if (btnSubmit) btnSubmit.style.display = isLast ? '' : 'none';
  }

  function buildResumo() {
    const resumo = document.getElementById('resumoContent');
    if (!resumo) return;

    // Coleta dados
    const nome    = document.getElementById('nome')?.value      || '—';
    const empresa = document.getElementById('empresa')?.value   || '—';
    const email   = document.getElementById('email')?.value     || '—';
    const telefone= document.getElementById('telefone')?.value  || '—';
    const cidade  = document.getElementById('cidade')?.value    || '—';
    const estado  = document.getElementById('estado')?.value    || '—';

    const serviceNames = {
      instalacoes: '⚡ Instalações Elétricas',
      automacao:   '🤖 Controle de Automação',
      projetos:    '📐 Projetos Elétricos',
      manutencao:  '🔧 Manutenção em Geral',
      clp:         '💻 Programação de CLPs e IHMs',
    };

    // Campos dinâmicos
    const dynFields = document.querySelectorAll('#dynamicFields [id^="dyn_"]');
    let detalhesHtml = '';
    dynFields.forEach(f => {
      if (f.value) {
        const label = document.querySelector(`label[for="${f.id}"]`);
        const labelText = label ? label.textContent.replace('*', '').trim() : f.id;
        detalhesHtml += `<div class="resumo-item">
          <span class="resumo-key">${labelText}</span>
          <span class="resumo-val">${f.value}</span>
        </div>`;
      }
    });

    // Arquivos
    const arquivosHtml = selectedFiles.length
      ? selectedFiles.map(f => f.name).join(', ')
      : 'Nenhum arquivo enviado';

    resumo.innerHTML = `
      <div class="resumo-item"><span class="resumo-key">Nome</span><span class="resumo-val">${nome}</span></div>
      <div class="resumo-item"><span class="resumo-key">Empresa</span><span class="resumo-val">${empresa}</span></div>
      <div class="resumo-item"><span class="resumo-key">E-mail</span><span class="resumo-val">${email}</span></div>
      <div class="resumo-item"><span class="resumo-key">Telefone</span><span class="resumo-val">${telefone}</span></div>
      <div class="resumo-item"><span class="resumo-key">Localidade</span><span class="resumo-val">${cidade} / ${estado}</span></div>
      <div class="resumo-item"><span class="resumo-key">Serviço</span><span class="resumo-val">${serviceNames[state.service] || state.service}</span></div>
      ${detalhesHtml}
      <div class="resumo-item"><span class="resumo-key">Arquivos</span><span class="resumo-val">${arquivosHtml}</span></div>
    `;
  }

  function handleSubmit(e) {
    e.preventDefault();

    const btn = e.currentTarget;
    btn.classList.add('btn-loading');

    // Simula processamento
    setTimeout(() => {
      btn.classList.remove('btn-loading');
      sendToWhatsApp();
    }, 1200);
  }

  function sendToWhatsApp() {
    const nome    = document.getElementById('nome')?.value      || '';
    const empresa = document.getElementById('empresa')?.value   || '';
    const email   = document.getElementById('email')?.value     || '';
    const telefone= document.getElementById('telefone')?.value  || '';
    const cidade  = document.getElementById('cidade')?.value    || '';
    const estado  = document.getElementById('estado')?.value    || '';

    const serviceNames = {
      instalacoes: 'Instalações Elétricas',
      automacao:   'Controle de Automação',
      projetos:    'Projetos Elétricos',
      manutencao:  'Manutenção em Geral',
      clp:         'Programação de CLPs e IHMs',
    };

    // Campos dinâmicos
    const dynFields = document.querySelectorAll('#dynamicFields [id^="dyn_"]');
    let detalhes = '';
    dynFields.forEach(f => {
      if (f.value) {
        const label = document.querySelector(`label[for="${f.id}"]`);
        const labelText = label ? label.textContent.replace('*', '').trim() : f.id;
        detalhes += `• ${labelText}: ${f.value}\n`;
      }
    });

    const msg = `Olá! Gostaria de solicitar um orçamento.

*Dados do Cliente:*
• Nome: ${nome}
• Empresa: ${empresa}
• E-mail: ${email}
• Telefone: ${telefone}
• Localidade: ${cidade} / ${estado}

*Serviço Solicitado:*
${serviceNames[state.service] || state.service}

*Detalhes:*
${detalhes || '(não informado)'}

_Mensagem gerada automaticamente pelo site RASP Automação_`;

    // Número WhatsApp da empresa
    const whatsappNumber = '5511963987438';
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;

    showToast('Redirecionando para o WhatsApp...', 'success');
    setTimeout(() => window.open(url, '_blank'), 1000);
  }

  return { init };
})();

// ════════════════════════════════════════════════
// MÓDULO: FORMULÁRIO DE CONTATO SIMPLES
// ════════════════════════════════════════════════
const ContactFormModule = (() => {
  function init() {
    const form = document.getElementById('contatoForm');
    if (!form) return;

    form.addEventListener('submit', e => {
      e.preventDefault();

      const btn = form.querySelector('[type="submit"]');
      btn.classList.add('btn-loading');
      btn.textContent = 'Enviando...';

      const nome    = document.getElementById('c_nome')?.value    || '';
      const email   = document.getElementById('c_email')?.value   || '';
      const telefone= document.getElementById('c_telefone')?.value|| '';
      const assunto = document.getElementById('c_assunto')?.value || '';
      const mensagem= document.getElementById('c_mensagem')?.value|| '';

      const msg = `Olá! Contato via site.

*Nome:* ${nome}
*E-mail:* ${email}
*Telefone:* ${telefone}
*Assunto:* ${assunto}

*Mensagem:*
${mensagem}`;

      setTimeout(() => {
        btn.classList.remove('btn-loading');
        btn.textContent = 'Enviar Mensagem';

        const whatsappNumber = '5511963987438';
        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank');
        showToast('Mensagem enviada! Você será redirecionado ao WhatsApp.', 'success');
        form.reset();
      }, 1000);
    });
  }

  return { init };
})();

// ════════════════════════════════════════════════
// MÓDULO: LINKS DO MENU (smooth scroll ativo)
// ════════════════════════════════════════════════
const ActiveNavModule = (() => {
  function init() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.style.color = link.getAttribute('href') === `#${id}` ? 'var(--brand-red)' : '';
          });
        }
      });
    }, { threshold: 0.4 });

    sections.forEach(s => observer.observe(s));
  }

  return { init };
})();

// ════════════════════════════════════════════════
// UTILITÁRIO: Toast de Notificação
// ════════════════════════════════════════════════
function showToast(message, type = 'success') {
  // Remove toast existente
  document.querySelectorAll('.toast').forEach(t => t.remove());

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✅' : '❌'}</span>
    <span>${message}</span>
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  });
}

// ════════════════════════════════════════════════
// INICIALIZAÇÃO GLOBAL
// ════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  HeaderModule.init();
  NavModule.init();
  RevealModule.init();
  ParticlesModule.init();
  CounterModule.init();
  SliderModule.init();
  FormModule.init();
  ContactFormModule.init();
  ActiveNavModule.init();

  console.log('%cRASP Automação 🔴 Website carregado com sucesso.', 'color: #E03B2C; font-weight: bold; font-size: 14px;');
});
