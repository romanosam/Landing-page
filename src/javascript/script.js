/*
 * Devora: comportamento da landing page em JavaScript puro (sem jQuery).
 * Cada bloco abaixo cuida de uma funcionalidade e pode ser lido isoladamente.
 */
(function () {
    'use strict';

    const WHATSAPP_NUMBER = '5521958434785';
    const DELIVERY_FEE = 7.9;
    const FREE_DELIVERY_FROM = 80;
    const TIMEZONE = 'America/Sao_Paulo';

    // Horário por dia da semana (0 = domingo). close 24 = meia-noite.
    const OPENING_HOURS = {
        0: { open: 11, close: 24 },
        1: null,
        2: { open: 11, close: 23 },
        3: { open: 11, close: 23 },
        4: { open: 11, close: 23 },
        5: { open: 11, close: 23 },
        6: { open: 11, close: 24 }
    };

    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
    const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const storage = {
        get(key, fallback) {
            try {
                const value = localStorage.getItem(key);
                return value === null ? fallback : JSON.parse(value);
            } catch (e) {
                return fallback;
            }
        },
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (e) { /* modo privado ou cota cheia: segue sem salvar */ }
        }
    };

    document.documentElement.classList.add('js');

    /** Data e hora atuais no fuso do restaurante, independente do fuso do visitante. */
    function nowInRestaurant() {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short'
        }).formatToParts(new Date()).reduce((acc, p) => (acc[p.type] = p.value, acc), {});
        const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
        return {
            iso: `${parts.year}-${parts.month}-${parts.day}`,
            day: days[parts.weekday],
            minutes: Number(parts.hour) * 60 + Number(parts.minute)
        };
    }

    function addDays(iso, n) {
        const d = new Date(iso + 'T12:00:00Z');
        d.setUTCDate(d.getUTCDate() + n);
        return d.toISOString().slice(0, 10);
    }

    function weekdayOf(iso) {
        return new Date(iso + 'T12:00:00Z').getUTCDay();
    }

    /* ---------------- Toasts ---------------- */
    const toastRegion = $('#toast_region');

    function toast(message, icon = 'fa-circle-check') {
        const el = document.createElement('div');
        el.className = 'toast';
        el.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i><span></span>`;
        el.querySelector('span').textContent = message;
        toastRegion.append(el);
        // No máximo 3 avisos na tela ao mesmo tempo
        while (toastRegion.children.length > 3) toastRegion.firstElementChild.remove();
        setTimeout(() => {
            el.classList.add('leaving');
            el.addEventListener('animationend', () => el.remove(), { once: true });
            setTimeout(() => el.remove(), 400);
        }, 2600);
    }

    /* ---------------- Tema claro/escuro ---------------- */
    const themeToggle = $('#theme_toggle');

    function applyTheme(theme) {
        document.documentElement.dataset.theme = theme;
        const dark = theme === 'dark';
        themeToggle.setAttribute('aria-pressed', String(dark));
        themeToggle.setAttribute('aria-label', dark ? 'Ativar tema claro' : 'Ativar tema escuro');
        const icon = $('i', themeToggle);
        icon.classList.toggle('fa-moon', !dark);
        icon.classList.toggle('fa-sun', dark);
    }

    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

    themeToggle.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        // Guarda a string pura, lida pelo script inline do <head>
        try { localStorage.setItem('devora-theme', next); } catch (e) { /* ignora */ }

        if (document.startViewTransition && !reduceMotion.matches) {
            document.startViewTransition(() => applyTheme(next));
        } else {
            applyTheme(next);
        }
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        let saved = null;
        try { saved = localStorage.getItem('devora-theme'); } catch (err) { /* ignora */ }
        if (!saved) applyTheme(e.matches ? 'dark' : 'light');
    });

    /* ---------------- Menu mobile ---------------- */
    const mobileBtn = $('#mobile_btn');
    const navList = $('#nav_list');

    function setMenu(open) {
        navList.classList.toggle('open', open);
        mobileBtn.setAttribute('aria-expanded', String(open));
        mobileBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
        const icon = $('i', mobileBtn);
        icon.classList.toggle('fa-bars', !open);
        icon.classList.toggle('fa-xmark', open);
    }

    mobileBtn.addEventListener('click', () => setMenu(!navList.classList.contains('open')));
    navList.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navList.classList.contains('open')) {
            setMenu(false);
            mobileBtn.focus();
        }
    });
    document.addEventListener('click', (e) => {
        if (navList.classList.contains('open') && !e.target.closest('#navbar')) setMenu(false);
    });

    /* ---------------- Cabeçalho, seção ativa e voltar ao topo ---------------- */
    const header = $('#header');
    const backToTop = $('#back_to_top');
    const navLinks = $$('#nav_list a');

    function onScroll() {
        const y = window.scrollY;
        header.classList.toggle('scrolled', y > 10);
        backToTop.hidden = y < 600;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        $('#nav_logo').focus({ preventScroll: true });
    });

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => {
                if (link.getAttribute('href') === '#' + entry.target.id) {
                    link.setAttribute('aria-current', 'true');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    $$('main section[id]').forEach((s) => sectionObserver.observe(s));

    /* ---------------- Animações de entrada ---------------- */
    const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    $$('.reveal').forEach((el) => {
        // Escalona cartões irmãos para um efeito em cascata
        const siblings = $$(':scope > .reveal', el.parentElement);
        if (siblings.length > 1) el.style.setProperty('--reveal-delay', `${siblings.indexOf(el) * 90}ms`);
        revealObserver.observe(el);
    });

    /* ---------------- Contadores animados ---------------- */
    const counterObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            obs.unobserve(entry.target);
            const el = entry.target;
            const target = Number(el.dataset.count);
            const decimals = Number(el.dataset.decimals || 0);
            const format = (v) => `${el.dataset.prefix || ''}${v.toFixed(decimals).replace('.', ',')}${el.dataset.suffix || ''}`;
            if (reduceMotion.matches) { el.textContent = format(target); return; }
            const start = performance.now();
            const duration = 1200;
            (function tick(t) {
                const p = Math.min((t - start) / duration, 1);
                el.textContent = format(target * (1 - Math.pow(1 - p, 3)));
                if (p < 1) requestAnimationFrame(tick);
            })(start);
        });
    }, { threshold: 0.6 });

    $$('[data-count]').forEach((el) => counterObserver.observe(el));

    /* ---------------- Aberto agora / horário de hoje ---------------- */
    function updateOpenStatus() {
        const now = nowInRestaurant();
        const pill = $('#open_status');
        const today = OPENING_HOURS[now.day];
        const isOpen = !!today && now.minutes >= today.open * 60 && now.minutes < today.close * 60;
        const label = (h) => (h === 24 ? 'meia-noite' : `${h}h`);

        pill.classList.toggle('open', isOpen);
        pill.classList.toggle('closed', !isOpen);

        let text;
        if (isOpen) {
            text = `Aberto agora · fecha à${today.close === 24 ? '' : 's'} ${label(today.close)}`;
        } else if (today && now.minutes < today.open * 60) {
            text = `Fechado · abre hoje às ${label(today.open)}`;
        } else {
            let n = 1;
            while (!OPENING_HOURS[(now.day + n) % 7]) n++;
            const next = OPENING_HOURS[(now.day + n) % 7];
            text = `Fechado · abre ${n === 1 ? 'amanhã' : 'em breve'} às ${label(next.open)}`;
        }
        $('.status-text', pill).textContent = text;

        $$('#hours tr').forEach((tr) => tr.classList.toggle('today', Number(tr.dataset.day) === now.day));
    }

    updateOpenStatus();
    setInterval(updateOpenStatus, 60 * 1000);

    /* ---------------- Favoritos ---------------- */
    let favorites = new Set(storage.get('devora-favorites', []));

    $$('.dish').forEach((dish) => {
        const btn = $('.dish-heart', dish);
        const name = $('.dish-title', dish).textContent.trim();
        const sync = () => {
            const fav = favorites.has(dish.dataset.id);
            btn.setAttribute('aria-pressed', String(fav));
            btn.setAttribute('aria-label', `${fav ? 'Remover dos favoritos' : 'Favoritar'} ${name}`);
        };
        sync();
        btn.addEventListener('click', () => {
            const id = dish.dataset.id;
            if (favorites.has(id)) {
                favorites.delete(id);
                toast(`${name} removido dos favoritos`, 'fa-heart-crack');
            } else {
                favorites.add(id);
                toast(`${name} adicionado aos favoritos`, 'fa-heart');
            }
            storage.set('devora-favorites', [...favorites]);
            sync();
            if (activeFilter === 'favoritos') filterMenu();
        });
    });

    /* ---------------- Filtro e busca do cardápio ---------------- */
    let activeFilter = 'todos';
    const searchInput = $('#menu_search');
    const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

    function filterMenu() {
        const term = normalize(searchInput.value.trim());
        let visible = 0;
        $$('.dish').forEach((dish) => {
            const text = normalize(dish.textContent);
            const matchCategory = activeFilter === 'todos'
                || (activeFilter === 'favoritos' ? favorites.has(dish.dataset.id) : dish.dataset.category === activeFilter);
            const show = matchCategory && (!term || text.includes(term));
            dish.hidden = !show;
            if (show) {
                visible++;
                dish.classList.add('is-visible');
            }
        });
        $('#menu_empty').hidden = visible > 0;
    }

    $$('#menu_filters .chip').forEach((chip) => {
        chip.addEventListener('click', () => {
            activeFilter = chip.dataset.filter;
            $$('#menu_filters .chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
            filterMenu();
        });
    });

    let searchTimer;
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(filterMenu, 150);
    });

    /* ---------------- Carrinho ---------------- */
    const catalog = Object.fromEntries($$('.dish').map((dish) => [dish.dataset.id, {
        id: dish.dataset.id,
        name: $('.dish-title', dish).textContent.trim(),
        price: Number(dish.dataset.price),
        image: $('.dish-image', dish).getAttribute('src')
    }]));

    // { id: quantidade }; descarta itens que não existem mais no cardápio
    let cart = Object.fromEntries(Object.entries(storage.get('devora-cart', {}))
        .filter(([id, qty]) => catalog[id] && Number.isInteger(qty) && qty > 0));

    const cartDialog = $('#cart');
    const cartButton = $('#cart_button');
    const cartCount = $('#cart_count');

    function cartTotals() {
        const subtotal = Object.entries(cart).reduce((sum, [id, qty]) => sum + catalog[id].price * qty, 0);
        const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
        return { subtotal, delivery, total: subtotal + delivery };
    }

    function renderCart() {
        const entries = Object.entries(cart);
        const count = entries.reduce((n, [, qty]) => n + qty, 0);

        cartCount.textContent = count;
        cartCount.hidden = count === 0;
        cartButton.setAttribute('aria-label', `Abrir carrinho, ${count} ${count === 1 ? 'item' : 'itens'}`);

        const list = $('#cart_items');
        list.replaceChildren(...entries.map(([id, qty]) => {
            const item = catalog[id];
            const li = document.createElement('li');
            li.className = 'cart-item';
            li.innerHTML = `
                <img src="${item.image}" alt="" width="64" height="64">
                <div>
                    <h3></h3>
                    <p class="item-price">${currency.format(item.price * qty)}</p>
                </div>
                <div class="qty" role="group">
                    <button type="button" data-action="dec"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
                    <output aria-live="polite">${qty}</output>
                    <button type="button" data-action="inc"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
                </div>`;
            $('h3', li).textContent = item.name;
            $('.qty', li).setAttribute('aria-label', `Quantidade de ${item.name}`);
            $('[data-action="dec"]', li).setAttribute('aria-label', qty === 1 ? `Remover ${item.name}` : `Diminuir ${item.name}`);
            $('[data-action="inc"]', li).setAttribute('aria-label', `Aumentar ${item.name}`);
            li.dataset.id = id;
            return li;
        }));

        const { subtotal, delivery, total } = cartTotals();
        $('#cart_empty').hidden = count > 0;
        $('#cart_summary').hidden = count === 0;
        $('#cart_subtotal').textContent = currency.format(subtotal);
        $('#cart_delivery').textContent = delivery === 0 ? 'Grátis' : currency.format(delivery);
        $('#cart_total').textContent = currency.format(total);
        $('#cart_free_hint').textContent = delivery > 0
            ? `Faltam ${currency.format(FREE_DELIVERY_FROM - subtotal)} para entrega grátis.`
            : 'Você ganhou entrega grátis!';

        const lines = entries.map(([id, qty]) => `• ${qty}x ${catalog[id].name} (${currency.format(catalog[id].price * qty)})`);
        const message = ['Olá! Quero fazer um pedido pelo site:', '', ...lines, '',
            `Entrega: ${delivery === 0 ? 'grátis' : currency.format(delivery)}`, `Total: ${currency.format(total)}`].join('\n');
        $('#cart_checkout').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

        storage.set('devora-cart', cart);
    }

    function changeQty(id, delta) {
        cart[id] = (cart[id] || 0) + delta;
        if (cart[id] <= 0) delete cart[id];
        renderCart();
    }

    $$('.add-to-cart').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.closest('.dish').dataset.id;
            changeQty(id, 1);
            toast(`${catalog[id].name} adicionado ao pedido`);
            cartCount.classList.remove('bump');
            void cartCount.offsetWidth; // reinicia a animação
            cartCount.classList.add('bump');
        });
    });

    $('#cart_items').addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const id = btn.closest('.cart-item').dataset.id;
        const removing = btn.dataset.action === 'dec' && cart[id] === 1;
        changeQty(id, btn.dataset.action === 'inc' ? 1 : -1);
        // Mantém o foco num lugar previsível depois de re-renderizar
        const same = $(`.cart-item[data-id="${id}"] [data-action="${btn.dataset.action}"]`);
        (removing || !same ? $('#cart_close') : same).focus();
    });

    cartButton.addEventListener('click', () => cartDialog.showModal());
    $('#cart_close').addEventListener('click', () => cartDialog.close());
    cartDialog.addEventListener('click', (e) => { if (e.target === cartDialog) cartDialog.close(); });
    $('#cart_clear').addEventListener('click', () => {
        cart = {};
        renderCart();
        $('#cart_close').focus();
        toast('Carrinho esvaziado', 'fa-trash-can');
    });

    renderCart();

    /* ---------------- Formulário de reserva ---------------- */
    const form = $('#reservation_form');
    const dateInput = $('#res_date');
    const timeSelect = $('#res_time');
    const phoneInput = $('#res_phone');
    const notes = $('#res_notes');
    const today = nowInRestaurant();

    dateInput.min = today.iso;
    dateInput.max = addDays(today.iso, 60);

    function fillTimeSlots() {
        const previous = timeSelect.value;
        const iso = dateInput.value;
        const hours = iso ? OPENING_HOURS[weekdayOf(iso)] : null;
        const options = [new Option(iso && !hours ? 'Fechado neste dia' : 'Selecione', '')];

        if (hours) {
            // Última mesa uma hora antes de fechar; no mesmo dia, só a partir de 1 hora à frente
            const minMinutes = iso === nowInRestaurant().iso ? nowInRestaurant().minutes + 60 : 0;
            for (let m = hours.open * 60; m <= (hours.close - 1) * 60; m += 30) {
                if (m < minMinutes) continue;
                const label = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
                options.push(new Option(label, label));
            }
            if (options.length === 1) options[0].text = 'Sem horários hoje';
        }

        timeSelect.replaceChildren(...options);
        if ([...timeSelect.options].some((o) => o.value === previous)) timeSelect.value = previous;
    }

    phoneInput.addEventListener('input', () => {
        const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
        let out = digits;
        if (digits.length > 2) out = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        if (digits.length > 6) {
            const split = digits.length === 11 ? 7 : 6;
            out = `(${digits.slice(0, 2)}) ${digits.slice(2, split)}-${digits.slice(split)}`;
        }
        phoneInput.value = out;
    });

    notes.addEventListener('input', () => {
        $('#res_notes_count').textContent = `${notes.value.length}/${notes.maxLength}`;
    });

    function errorFor(field) {
        const v = field.validity;
        if (v.valueMissing) {
            return {
                res_name: 'Informe seu nome.',
                res_phone: 'Informe um telefone para contato.',
                res_date: 'Escolha a data da reserva.',
                res_time: dateInput.value && !OPENING_HOURS[weekdayOf(dateInput.value)]
                    ? 'Não abrimos às segundas. Escolha outra data.'
                    : 'Escolha um horário.',
                res_people: 'Informe o número de pessoas.'
            }[field.id];
        }
        if (field.id === 'res_name' && v.tooShort) return 'O nome precisa ter pelo menos 3 letras.';
        if (field.id === 'res_phone' && v.patternMismatch) return 'Use o formato (21) 90000-0000.';
        if (field.id === 'res_date' && (v.rangeUnderflow || v.rangeOverflow)) return 'Escolha uma data entre hoje e os próximos 60 dias.';
        if (field.id === 'res_date' && !OPENING_HOURS[weekdayOf(field.value)]) return 'Não abrimos às segundas. Escolha outra data.';
        if (field.id === 'res_people' && (v.rangeUnderflow || v.rangeOverflow || v.badInput || v.stepMismatch)) return 'Reservas online para 1 a 12 pessoas.';
        return '';
    }

    function validateField(field) {
        const message = errorFor(field);
        field.setAttribute('aria-invalid', String(!!message));
        const errorEl = document.getElementById(field.getAttribute('aria-describedby'));
        if (errorEl) errorEl.textContent = message;
        return !message;
    }

    const validated = $$('input[required], select[required]', form);

    validated.forEach((field) => {
        field.addEventListener('blur', () => { if (field.value) validateField(field); });
        field.addEventListener('input', () => {
            if (field.getAttribute('aria-invalid') === 'true') validateField(field);
        });
    });

    dateInput.addEventListener('change', () => {
        fillTimeSlots();
        validateField(dateInput);
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        fillTimeSlots();
        const invalid = validated.filter((field) => !validateField(field));
        if (invalid.length) {
            invalid[0].focus();
            return;
        }

        const data = Object.fromEntries(new FormData(form));
        const [y, m, d] = data.data.split('-');
        const dateLabel = `${d}/${m}/${y}`;
        const people = `${data.pessoas} ${Number(data.pessoas) === 1 ? 'pessoa' : 'pessoas'}`;
        const message = [
            'Olá! Gostaria de reservar uma mesa:',
            `Nome: ${data.nome.trim()}`,
            `Telefone: ${data.telefone}`,
            `Data: ${dateLabel} às ${data.horario}`,
            `Pessoas: ${data.pessoas}`,
            data.observacoes.trim() ? `Observações: ${data.observacoes.trim()}` : ''
        ].filter(Boolean).join('\n');

        const result = $('#reservation_result');
        result.innerHTML = `
            <h3><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Quase lá!</h3>
            <p></p>
            <a class="btn-default" target="_blank" rel="noopener">
                <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Confirmar pelo WhatsApp
            </a>`;
        $('p', result).textContent = `Mesa para ${people} em ${dateLabel} às ${data.horario}. Confirme pelo WhatsApp para garantir a reserva.`;
        $('a', result).href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
        result.hidden = false;
        $('a', result).focus();
    });

    fillTimeSlots();

    /* ---------------- Rodapé ---------------- */
    $('#year').textContent = today.iso.slice(0, 4);

    /* ---------------- PWA: funciona offline depois da primeira visita ---------------- */
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
        window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
})();
