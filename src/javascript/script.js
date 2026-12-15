$(document).ready(function() {
    // Função para alternar o menu mobile
    $('#mobile_btn').on('click', function () {
        const aberto = $('#mobile_menu').toggleClass('active').hasClass('active');
        $('#mobile_btn i').toggleClass('fa-bars fa-x');
        $(this).attr({
            'aria-expanded': aberto,
            'aria-label': aberto ? 'Fechar menu' : 'Abrir menu'
        });
    });

    // Adicionado: Fecha o menu mobile ao clicar em um item da lista
    $('#mobile_nav_list .nav-item a').on('click', function () {
        $('#mobile_menu').removeClass('active');
        $('#mobile_btn i').removeClass('fa-x').addClass('fa-bars');
        $('#mobile_btn').attr({ 'aria-expanded': false, 'aria-label': 'Abrir menu' });

        // Remove a classe 'active' de todos os itens de navegação
        $('#mobile_nav_list .nav-item').removeClass('active');

        // Adiciona a classe 'active' ao item de navegação clicado
        $(this).parent('.nav-item').addClass('active');
    });

    const sections = $('section');
    const navItems = $('.nav-item');

    $(window).on('scroll', function () {
        const header = $('header');
        const scrollPosition = $(window).scrollTop() - header.outerHeight();

        let activeSectionIndex = 0;

        if (scrollPosition <= 0) {
            header.css('box-shadow', 'none');
        } else {
            header.css('box-shadow', '5px 1px 5px rgba(0, 0, 0, 0.1');
        }

        sections.each(function(i) {
            const section = $(this);
            const sectionTop = section.offset().top - 96;
            const sectionBottom = sectionTop+ section.outerHeight();

            if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                activeSectionIndex = i;
                return false;
            }
        })

        navItems.removeClass('active');
        $(navItems[activeSectionIndex]).addClass('active');
    });

    ScrollReveal().reveal('#cta', {
        origin: 'left',
        duration: 2000,
        distance: '20%'
    });

    ScrollReveal().reveal('.dish', {
        origin: 'left',
        duration: 2000,
        distance: '20%'
    });

    ScrollReveal().reveal('#testimonial_chef', {
        origin: 'left',
        duration: 1000,
        distance: '20%'
    })

    ScrollReveal().reveal('.feedback', {
        origin: 'right',
        duration: 1000,
        distance: '20%'
    })
});