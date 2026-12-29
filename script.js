/* ===== JS embutido (script.js) ===== */
// Configurações globais
const CONFIG = {
    whatsappNumber: '5511946358091',
    whatsappBaseUrl: 'https://wa.me/',
    whatsappMessage: 'Olá, gostaria de solicitar um orçamento:\nAno/Modelo do Veículo:\nPeça/s:\nChassi (Opcional):',
    businessHours: {
        start: 8,
        end: 18,
        saturday: { start: 8, end: 14 },
        sunday: false
    }
};

// Utilitários
const Utils = {
    // Formatar mensagem para WhatsApp
    formatWhatsAppMessage: (message) => {
        return encodeURIComponent(message);
    },

    // Verificar se está em horário comercial
    isBusinessHours: () => {
        const now = new Date();
        const day = now.getDay(); // 0 = domingo, 6 = sábado
        const hour = now.getHours();

        if (day === 0) return false; // Domingo fechado
        
        if (day === 6) { // Sábado
            return hour >= CONFIG.businessHours.saturday.start && hour < CONFIG.businessHours.saturday.end;
        }
        
        // Segunda a sexta
        return hour >= CONFIG.businessHours.start && hour < CONFIG.businessHours.end;
    },

    // Abrir WhatsApp
    openWhatsApp: (message = '') => {
        const url = `${CONFIG.whatsappBaseUrl}${CONFIG.whatsappNumber}${message ? '?text=' + Utils.formatWhatsAppMessage(message) : ''}`;
        window.open(url, '_blank');
    },

    // Scroll suave
    smoothScroll: (target) => {
        const element = document.querySelector(target);
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    },

    // Debounce para otimizar performance
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Detectar se é dispositivo móvel
    isMobile: () => {
        return window.innerWidth <= 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }
};

// Gerenciamento do menu mobile
const MobileMenu = {
    init: () => {
        const toggle = document.querySelector('.mobile-menu-toggle');
        const nav = document.querySelector('.main-nav');
        
        if (toggle && nav) {
            toggle.addEventListener('click', () => {
                const aberto = nav.classList.toggle('active');
                toggle.classList.toggle('active', aberto);
                toggle.setAttribute('aria-expanded', aberto ? 'true' : 'false');
            });

            // Fechar menu ao clicar em um link
            const navLinks = nav.querySelectorAll('a');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    toggle.classList.remove('active');
                    nav.classList.remove('active');
                });
            });

            // Fechar menu ao clicar fora
            document.addEventListener('click', (e) => {
                if (!toggle.contains(e.target) && !nav.contains(e.target)) {
                    toggle.classList.remove('active');
                    nav.classList.remove('active');
                }
            });
        }
    }
};

// Animações e efeitos visuais
const Animations = {
    // Contador animado para estatísticas
    animateCounters: () => {},

    // Animação de entrada dos elementos
    fadeInOnScroll: () => {
        const elements = document.querySelectorAll('.catalog-item, .stat-item, .benefit-item');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.1 });

        elements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    },

    // Efeito parallax no hero (apenas em desktop)
    parallaxEffect: () => {
        if (!Utils.isMobile()) {
            window.addEventListener('scroll', Utils.debounce(() => {
                const scrolled = window.pageYOffset;
                const hero = document.querySelector('.hero-background');
                if (hero) {
                    hero.style.transform = `translateY(${scrolled * 0.5}px)`;
                }
            }, 10));
        }
    }
};

// Funcionalidades do formulário de busca
const SearchForm = {
    init: () => {
        SearchForm.setupEventListeners();
        SearchForm.loadSavedData();
    },

    setupEventListeners: () => {
        const modelSelect = document.getElementById('modelo');
        const yearSelect = document.getElementById('ano');
        const partInput = document.getElementById('peca');

        // Salvar dados no localStorage
        [modelSelect, yearSelect, partInput].forEach(element => {
            if (element) {
                element.addEventListener('change', SearchForm.saveFormData);
                element.addEventListener('input', SearchForm.saveFormData);
            }
        });

        // Auto-complete para peças
        if (partInput) {
            partInput.addEventListener('input', Utils.debounce(SearchForm.showSuggestions, 300));
        }
    },

    saveFormData: () => {
        const formData = {
            modelo: document.getElementById('modelo')?.value || '',
            ano: document.getElementById('ano')?.value || '',
            peca: document.getElementById('peca')?.value || ''
        };
        localStorage.setItem('hyundai_search_form', JSON.stringify(formData));
    },

    loadSavedData: () => {
        const savedData = localStorage.getItem('hyundai_search_form');
        if (savedData) {
            const data = JSON.parse(savedData);
            if (document.getElementById('modelo')) document.getElementById('modelo').value = data.modelo || '';
            if (document.getElementById('ano')) document.getElementById('ano').value = data.ano || '';
            if (document.getElementById('peca')) document.getElementById('peca').value = data.peca || '';
        }
    },

    showSuggestions: (event) => {
        const input = event.target;
        const value = input.value.toLowerCase();
        
        if (value.length < 2) return;

        const suggestions = [
            'Para-choque dianteiro', 'Para-choque traseiro', 'Farol', 'Lanterna',
            'Retrovisor', 'Filtro de ar', 'Filtro de óleo', 'Vela de ignição',
            'Correia dentada', 'Pastilha de freio', 'Disco de freio', 'Amortecedor',
            'Mola', 'Bateria', 'Alternador', 'Motor de partida'
        ].filter(item => item.toLowerCase().includes(value));

        SearchForm.displaySuggestions(input, suggestions);
    },

    displaySuggestions: (input, suggestions) => {
        // Remove sugestões anteriores
        const existingSuggestions = document.querySelector('.suggestions-list');
        if (existingSuggestions) {
            existingSuggestions.remove();
        }

        if (suggestions.length === 0) return;

        const suggestionsList = document.createElement('div');
        suggestionsList.className = 'suggestions-list';
        suggestionsList.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            z-index: 1000;
            max-height: 200px;
            overflow-y: auto;
        `;

        suggestions.forEach(suggestion => {
            const item = document.createElement('div');
            item.textContent = suggestion;
            item.style.cssText = `
                padding: 12px 16px;
                cursor: pointer;
                border-bottom: 1px solid #f3f4f6;
                transition: background-color 0.2s;
                min-height: 44px;
                display: flex;
                align-items: center;
            `;
            item.addEventListener('mouseenter', () => {
                item.style.backgroundColor = '#f8fafc';
            });
            item.addEventListener('mouseleave', () => {
                item.style.backgroundColor = 'white';
            });
            item.addEventListener('click', () => {
                input.value = suggestion;
                suggestionsList.remove();
                SearchForm.saveFormData();
            });
            suggestionsList.appendChild(item);
        });

        input.parentElement.style.position = 'relative';
        input.parentElement.appendChild(suggestionsList);

        // Fechar sugestões ao clicar fora
        document.addEventListener('click', (e) => {
            if (!input.contains(e.target) && !suggestionsList.contains(e.target)) {
                suggestionsList.remove();
            }
        }, { once: true });
    }
};


// Funcionalidades principais do site
const SiteFeatures = {
    init: () => {
        SiteFeatures.setupWhatsAppNotification();
        SiteFeatures.setupSmoothScrolling();
        SiteFeatures.setupFormValidation();
        SiteFeatures.setupTouchOptimizations();
    },

    setupWhatsAppNotification: () => {},

    setupSmoothScrolling: () => {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    },

    setupFormValidation: () => {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                SiteFeatures.validateAndSubmitForm(form);
            });
        });
    },

    setupTouchOptimizations: () => {
        if (Utils.isMobile()) {
            // Adicionar classe para otimizações de toque
            document.body.classList.add('touch-device');
            
            // Melhorar a experiência de toque em botões
            const buttons = document.querySelectorAll('.btn, .model-btn, .btn-catalog');
            buttons.forEach(button => {
                button.addEventListener('touchstart', function() {
                    this.style.transform = 'scale(0.95)';
                });
                
                button.addEventListener('touchend', function() {
                    this.style.transform = '';
                });
            });
        }
    },

    validateAndSubmitForm: (form) => {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Validação básica
        const requiredFields = form.querySelectorAll('[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                field.style.borderColor = '#ef4444';
                isValid = false;
            } else {
                field.style.borderColor = '#e5e7eb';
            }
        });

        if (isValid) {
            // Enviar para WhatsApp
            const message = SiteFeatures.formatFormMessage(data);
            Utils.openWhatsApp(message);
        }
    },

    formatFormMessage: (data) => {
        return CONFIG.whatsappMessage;
    },

    getFieldLabel: (fieldName) => {
        const labels = {
            nome: 'Nome',
            email: 'E-mail',
            telefone: 'Telefone',
            modelo: 'Modelo',
            ano: 'Ano',
            peca: 'Peça',
            mensagem: 'Mensagem'
        };
        return labels[fieldName] || fieldName;
    }
};

// Otimizações de performance
const Performance = {
    init: () => {
        Performance.lazyLoadImages();
        Performance.optimizeScrolling();
    },

    lazyLoadImages: () => {
        const images = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    },

    optimizeScrolling: () => {
        let ticking = false;
        
        function updateScrollPosition() {
            // Aqui você pode adicionar lógica para otimizar elementos durante o scroll
            ticking = false;
        }
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollPosition);
                ticking = true;
            }
        });
    }
};

// ===== CTAs de WhatsApp otimizados para conversão =====
const CTA = {
    // Monta a mensagem pronta com o contexto da intenção do clique
    buildMessage: ({ modelo = '', ano = '', peca = '', categoria = '', origem = '' } = {}) => {
        const linhas = ['Olá! Gostaria de um orçamento, por favor.'];
        if (modelo) linhas.push('Modelo: ' + modelo);
        if (ano) linhas.push('Ano: ' + ano);
        if (peca) linhas.push('Peça: ' + peca);
        if (categoria) linhas.push('Categoria: ' + categoria);
        linhas.push('Pode me passar preço, estoque e prazo de entrega?');
        if (origem) linhas.push('(Vim pelo site — ' + origem + ')');
        return linhas.join('\n');
    },
    // Lê o formulário do hero (se preenchido)
    heroData: () => {
        const sel = document.getElementById('modelo');
        const modelo = sel && sel.value ? sel.selectedOptions[0].text : '';
        return {
            modelo,
            ano: document.getElementById('ano')?.value || '',
            peca: document.getElementById('peca')?.value.trim() || ''
        };
    },
    open: (msg) => { Utils.openWhatsApp(msg); }
};

function consultarWhatsApp(modelo, ano, peca) {
    const d = CTA.heroData();
    const msg = CTA.buildMessage({
        modelo: modelo || d.modelo,
        ano: ano || d.ano,
        peca: peca || d.peca,
        origem: 'busca do hero'
    });
    CTA.open(msg);
}

function consultarCategoria(categoria) {
    const categorias = {
        'carroceria': 'Carroceria — para-choques, retrovisores, lanternas, faróis',
        'motor': 'Motor — filtros, correias, velas, óleo',
        'freios': 'Freios — pastilhas, discos, tambores',
        'eletrica': 'Elétrica — bateria, alternador, motor de partida',
        'ar-condicionado': 'Ar-condicionado — compressor, condensador, filtros',
        'suspensao': 'Suspensão — amortecedores, molas, buchas'
    };
    const d = CTA.heroData();
    CTA.open(CTA.buildMessage({
        modelo: d.modelo,
        ano: d.ano,
        peca: d.peca,
        categoria: categorias[categoria] || categoria,
        origem: 'catálogo'
    }));
}

function solicitarOrcamento() {
    abrirModalOrcamento();
}

function falarEspecialista() {
    const d = CTA.heroData();
    CTA.open(CTA.buildMessage({
        modelo: d.modelo,
        ano: d.ano,
        peca: d.peca,
        origem: 'falar com especialista'
    }));
}

function selecionarModelo(modelo) {
    const modelos = {
        'hb20': 'HB20', 'hb20s': 'HB20S', 'creta': 'Creta',
        'tucson': 'Tucson', 'ix35': 'ix35', 'elantra': 'Elantra'
    };
    const modelSelect = document.getElementById('modelo');
    if (modelSelect) {
        modelSelect.value = modelo;
        SearchForm.saveFormData();
    }
    // Abre o modal já com o modelo preenchido — menos fricção, mais orçamentos
    abrirModalOrcamento({ modelo: modelos[modelo] || modelo });
}

function consultarPeca(peca) {
    const d = CTA.heroData();
    abrirModalOrcamento({ modelo: d.modelo, ano: d.ano, peca: peca });
}

function abrirWhatsApp() {
    const d = CTA.heroData();
    CTA.open(CTA.buildMessage({
        modelo: d.modelo,
        ano: d.ano,
        peca: d.peca,
        origem: 'botão flutuante'
    }));
}


// ===== V5: status comercial (America/Sao_Paulo), 1-toque e UX =====
function agoraSP() {
    try {
        const s = new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' });
        return new Date(s);
    } catch (e) { return new Date(); }
}
function statusLoja() {
    const d = agoraSP(), dia = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
    if (dia >= 1 && dia <= 5) return h >= 8 && h < 18 ? { aberto: true, txt: 'Aberto agora • fecha às 18h' } : { aberto: false, txt: 'Fechado agora • abre às 8h' };
    if (dia === 6) return h >= 8 && h < 14 ? { aberto: true, txt: 'Aberto agora • fecha às 14h' } : { aberto: false, txt: 'Fechado agora • abre seg às 8h' };
    return { aberto: false, txt: 'Fechado agora • abre seg às 8h' };
}
function aplicarStatusLoja() {
    const st = statusLoja(), el = document.getElementById('storeStatus'), txt = document.getElementById('storeStatusTxt'), hero = document.getElementById('heroStatus');
    if (el) el.classList.toggle('is-open', st.aberto);
    if (txt) txt.textContent = st.txt;
    if (hero) hero.textContent = st.aberto ? 'Estamos online agora — resposta em minutos' : 'Fora do horário: deixe seu pedido e respondemos na abertura';
}
function buscaRapida(btn, termo) {
    const input = document.getElementById('peca');
    if (input) { input.value = termo; input.focus({ preventScroll: false }); }
    document.querySelectorAll('.quick-chip').forEach(c => c.setAttribute('aria-pressed', c === btn ? 'true' : 'false'));
}
function consultarPecaDireto(peca) {
    const d = CTA.heroData();
    CTA.open(CTA.buildMessage({ modelo: d.modelo, ano: d.ano, peca: peca, origem: 'peça em destaque' }));
}
function marcarErro(idCampo, idErro, invalido) {
    const campo = document.getElementById(idCampo), erro = document.getElementById(idErro);
    if (campo) campo.classList.toggle('is-invalid', invalido);
    if (erro) erro.classList.toggle('show', invalido);
    return !invalido;
}

// ===== Modal de orçamento rápido =====
function abrirModalOrcamento(prefill = {}) {
    const modal = document.getElementById('quoteModal');
    if (!modal) { solicitarOrcamentoDireto(); return; }
    const d = CTA.heroData();
    const setVal = (id, v) => { const el = document.getElementById(id); if (el && v) el.value = v; };
    setVal('q-modelo', prefill.modelo || d.modelo);
    setVal('q-ano', prefill.ano || d.ano);
    setVal('q-peca', prefill.peca || d.peca);
    ['q-modelo', 'q-peca'].forEach(id => marcarErro(id, 'err-' + id, false));
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    atualizarPreviewModal();
    setTimeout(() => {
        const faltaModelo = !document.getElementById('q-modelo')?.value;
        const alvo = faltaModelo ? document.getElementById('q-modelo') : document.getElementById('q-peca');
        alvo?.focus();
    }, 60);
}

function fecharModalOrcamento() {
    const modal = document.getElementById('quoteModal');
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
}

function solicitarOrcamentoDireto() {
    CTA.open(CTA.buildMessage({ origem: 'orçamento rápido' }));
}

function montarMensagemModal() {
    const modelo = document.getElementById('q-modelo')?.value || '';
    const ano = document.getElementById('q-ano')?.value || '';
    const peca = document.getElementById('q-peca')?.value.trim() || '';
    const chassi = document.getElementById('q-chassi')?.value.trim() || '';
    const linhas = ['Olá! Gostaria de um orçamento, por favor.'];
    if (modelo) linhas.push('Modelo: ' + modelo);
    if (ano) linhas.push('Ano: ' + ano);
    if (peca) linhas.push('Peça: ' + peca);
    if (chassi) linhas.push('Chassi: ' + chassi);
    linhas.push('Pode me passar preço, estoque e prazo de entrega?');
    linhas.push('(Vim pelo site — orçamento rápido)');
    return { texto: linhas.join('\n'), modelo, peca };
}

function atualizarPreviewModal() {
    const prev = document.getElementById('q-preview-text');
    if (!prev) return;
    const { texto, modelo, peca } = montarMensagemModal();
    prev.textContent = (modelo || peca)
        ? texto
        : 'Preencha modelo e peça para ver a mensagem pronta.';
}

function enviarOrcamentoModal() {
    const { texto, modelo, peca } = montarMensagemModal();
    const okModelo = marcarErro('q-modelo', 'err-q-modelo', !modelo);
    const okPeca = marcarErro('q-peca', 'err-q-peca', !peca);
    if (!okModelo) { document.getElementById('q-modelo')?.focus(); return; }
    if (!okPeca) { document.getElementById('q-peca')?.focus(); return; }
    fecharModalOrcamento();
    CTA.open(texto);
}

// Listeners do modal (preview ao vivo, fechar no fundo/ESC, limpar erro ao digitar)
document.addEventListener('DOMContentLoaded', () => {
    ['q-modelo', 'q-ano', 'q-peca', 'q-chassi'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', () => { el.style.borderColor = ''; el.classList.remove('is-invalid'); const er = document.getElementById('err-' + id); if (er) er.classList.remove('show'); atualizarPreviewModal(); });
        el.addEventListener('change', atualizarPreviewModal);
    });
    const overlay = document.getElementById('quoteModal');
    if (overlay) {
        overlay.addEventListener('click', (e) => { if (e.target === overlay) fecharModalOrcamento(); });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') fecharModalOrcamento();
        // Tecla Enter/Espaço no botão flutuante
        if ((e.key === 'Enter' || e.key === ' ') && document.activeElement?.classList.contains('whatsapp-float')) {
            e.preventDefault();
            abrirWhatsApp();
        }
    });
});


// Inicialização quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    aplicarStatusLoja();
    setInterval(aplicarStatusLoja, 60000);
    // O botão flutuante aparece na primeira tela e some quando o card
    // “Pedir orçamento grátis” entra na área visível. A posição é calculada
    // diretamente no scroll para funcionar de forma consistente em todos os navegadores.
    const alvoHero = document.querySelector('.hero-v4 .search-form') || document.querySelector('.hero-v4');
    const blocoOrcamento = document.querySelector('.part-cta-card');
    const flutuante = document.querySelector('.whatsapp-float');
    const stickyBar = document.querySelector('.sticky-cta');
    let atualizacaoAgendada = false;
    const atualizarCTAsFixos = () => {
        atualizacaoAgendada = false;
        const mobile = window.matchMedia('(max-width: 767px)').matches;
        const heroRect = alvoHero?.getBoundingClientRect();
        const orcamentoRect = blocoOrcamento?.getBoundingClientRect();
        const heroVisivel = !!heroRect && heroRect.bottom > 0 && heroRect.top < window.innerHeight;
        const orcamentoVisivel = !!orcamentoRect && orcamentoRect.bottom > 0 && orcamentoRect.top < window.innerHeight;
        // Mobile: depois do hero, a barra fixa assume. No card de orçamento,
        // barra e botão flutuante somem para destacar o CTA do próprio card.
        const esconderFlutuante = orcamentoVisivel || (mobile && !heroVisivel);
        flutuante?.classList.toggle('is-hidden', esconderFlutuante);
        flutuante?.classList.toggle('show-hero', heroVisivel && !orcamentoVisivel);
        stickyBar?.classList.toggle('is-hidden', heroVisivel || orcamentoVisivel);
    };
    const agendarAtualizacaoCTAs = () => {
        if (atualizacaoAgendada) return;
        atualizacaoAgendada = true;
        window.requestAnimationFrame(atualizarCTAsFixos);
    };
    window.addEventListener('scroll', agendarAtualizacaoCTAs, { passive: true });
    window.addEventListener('resize', agendarAtualizacaoCTAs);
    // Define o estado correto assim que a página abre.
    atualizarCTAsFixos();
    // Inicializar todos os módulos
    MobileMenu.init();
    SearchForm.init();
    SiteFeatures.init();
    Performance.init();
    
    // Inicializar animações
    Animations.animateCounters();
    Animations.fadeInOnScroll();
    Animations.parallaxEffect();
    
    // Adicionar estilos dinâmicos para sugestões
    const style = document.createElement('style');
    style.textContent = `
        .suggestions-list::-webkit-scrollbar {
            width: 6px;
        }
        
        .suggestions-list::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 3px;
        }
        
        .suggestions-list::-webkit-scrollbar-thumb {
            background: #c1c1c1;
            border-radius: 3px;
        }
        
        .suggestions-list::-webkit-scrollbar-thumb:hover {
            background: #a1a1a1;
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        
        .touch-device .btn:active,
        .touch-device .model-btn:active,
        .touch-device .btn-catalog:active {
            transform: scale(0.95);
        }
    `;
    document.head.appendChild(style);
    
    console.log('🚗 Casa do Hyundai - Site carregado com sucesso!');
});

// Adicionar listener para mudanças de visibilidade da página
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        // Página ficou visível - pode atualizar dados
        console.log('Página ativa');
    } else {
        // Página ficou oculta - pode pausar animações
        console.log('Página inativa');
    }
});

// Tratamento de erros globais
window.addEventListener('error', (event) => {
    console.error('Erro capturado:', event.error);
    // Aqui você pode enviar erros para um serviço de monitoramento
});

// Otimização para orientação da tela em dispositivos móveis
window.addEventListener('orientationchange', () => {
    setTimeout(() => {
        // Recalcular layouts após mudança de orientação
        window.dispatchEvent(new Event('resize'));
    }, 100);
});

// Exportar para uso global se necessário
window.HyundaiSite = {
    Utils,
    MobileMenu,
    Animations,
    SearchForm,
    SiteFeatures,
    Performance
};

// Ano atual no rodapé
(function(){var y=document.getElementById('year'); if(y) y.textContent = new Date().getFullYear();})();
