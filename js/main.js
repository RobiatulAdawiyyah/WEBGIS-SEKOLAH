(function ($) {
    "use strict";

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner();
    
    
    // Initiate the wowjs
    new WOW().init();


    // Sticky Navbar & Active Section Highlight
    var $nav = $('.sticky-top');
    var $navLinks = $('.navbar-nav .nav-link[href^="#"]');

    function updateNavbarState() {
        var scrollPos = $(window).scrollTop();
        if (scrollPos > 40) {
            $nav.addClass('navbar-scrolled');
        } else {
            $nav.removeClass('navbar-scrolled');
        }

        if ($navLinks.length) {
            var currentId = '';
            $navLinks.each(function () {
                var target = $(this).attr('href');
                if (target && target.length > 1 && $(target).length) {
                    var sectionTop = $(target).offset().top - 120;
                    if (scrollPos >= sectionTop) {
                        currentId = target;
                    }
                }
            });

            if (currentId) {
                $('.navbar-nav .nav-link').removeClass('active');
                $navLinks.filter('[href="' + currentId + '"]').addClass('active');
            } else {
                $('.navbar-nav .nav-link').removeClass('active');
                $('.navbar-nav .nav-link[href="index.html"]').addClass('active');
            }
        }
    }

    $(window).on('scroll load', updateNavbarState);

    // Close mobile menu after clicking a section link
    $('.navbar-nav .nav-link').on('click', function () {
        if ($('#navbarCollapse').hasClass('show')) {
            $('#navbarCollapse').collapse('hide');
        }
    });
    
    
    // Dropdown on mouse hover
    const $dropdown = $(".dropdown");
    const $dropdownToggle = $(".dropdown-toggle");
    const $dropdownMenu = $(".dropdown-menu");
    const showClass = "show";
    
    $(window).on("load resize", function() {
        if (this.matchMedia("(min-width: 992px)").matches) {
            $dropdown.hover(
            function() {
                const $this = $(this);
                $this.addClass(showClass);
                $this.find($dropdownToggle).attr("aria-expanded", "true");
                $this.find($dropdownMenu).addClass(showClass);
            },
            function() {
                const $this = $(this);
                $this.removeClass(showClass);
                $this.find($dropdownToggle).attr("aria-expanded", "false");
                $this.find($dropdownMenu).removeClass(showClass);
            }
            );
        } else {
            $dropdown.off("mouseenter mouseleave");
        }
    });
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    // Header carousel
    $(".header-carousel").owlCarousel({
        autoplay: true,
        smartSpeed: 1200,
        items: 1,
        dots: true,
        loop: true,
        nav : true,
        navText : [
            '<i class="bi bi-chevron-left"></i>',
            '<i class="bi bi-chevron-right"></i>'
        ]
    });


    // Testimonials carousel
    $(".testimonial-carousel").owlCarousel({
        autoplay: true,
        smartSpeed: 1000,
        center: true,
        margin: 24,
        dots: true,
        loop: true,
        nav : false,
        responsive: {
            0:{
                items:1
            },
            768:{
                items:2
            },
            992:{
                items:3
            }
        }
    });
    
})(jQuery);

