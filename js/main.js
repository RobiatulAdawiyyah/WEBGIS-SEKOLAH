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

    // Map Slide Switcher (Peta SIG <-> Peta Rasio without reload)
    var $slideBtns = $('.map-slide-btn');
    var $slideArrows = $('.map-slide-arrow');
    var $slideCaption = $('#map-slide-caption');
    var $slideIndicator = $('#map-slide-indicator');
    var $mapIframe = $('#iframe-peta-sig');
    var activeMapSlide = 'sig';

    var slideMeta = {
        sig: {
            indicator: 'Slide 1 / 2',
            caption: 'Slide 1 (Peta SIG): Gunakan pemilih layer di pojok kanan atas peta untuk melihat Peta Wilayah, Peta Kepadatan Penduduk, dan Peta Jumlah Fasilitas Pendidikan.'
        },
        rasio: {
            indicator: 'Slide 2 / 2',
            caption: 'Slide 2 (Peta Rasio): Visualisasi rasio (Jumlah Sekolah ÷ Kepadatan Penduduk) × 1.000 beserta peringkat #1–#35 dan gradasi warna tingkatan rasio.'
        }
    };

    function syncSlideToIframe(slide) {
        if (!$mapIframe.length || !$mapIframe[0].contentWindow) {
            return;
        }
        var win = $mapIframe[0].contentWindow;
        try {
            if (typeof win.setMapSlide === 'function') {
                win.setMapSlide(slide);
                return;
            }
        } catch (e) {
            // Fallback to postMessage on file:// origins
        }
        win.postMessage({ type: 'setMapSlide', slide: slide }, '*');
    }

    function setActiveMapSlide(slide) {
        activeMapSlide = slide === 'rasio' ? 'rasio' : 'sig';
        $slideBtns.each(function () {
            var isMatch = $(this).data('map-slide') === activeMapSlide;
            $(this).toggleClass('active', isMatch).attr('aria-selected', isMatch ? 'true' : 'false');
        });
        if ($slideIndicator.length) {
            $slideIndicator.text(slideMeta[activeMapSlide].indicator);
        }
        if ($slideCaption.length) {
            $slideCaption.text(slideMeta[activeMapSlide].caption);
        }
        syncSlideToIframe(activeMapSlide);
    }

    $slideBtns.on('click', function () {
        setActiveMapSlide($(this).data('map-slide'));
    });

    $slideArrows.on('click', function () {
        var nextSlide = activeMapSlide === 'sig' ? 'rasio' : 'sig';
        setActiveMapSlide(nextSlide);
    });

    $mapIframe.on('load', function () {
        syncSlideToIframe(activeMapSlide);
    });

    // Data Wilayah filter & ranking sort
    var $tableFilter = $('#table-filter-wilayah');
    var $tableBody = $('#tabel-data-wilayah tbody');
    var $sortButtons = $('.btn-sort-wilayah');

    if ($tableFilter.length && $tableBody.length) {
        var allRows = $tableBody.find('tr').get();

        function applyTableFilterAndSort(sortMode) {
            var selected = $tableFilter.val();
            var rows = allRows.slice();

            if (sortMode === 'rank') {
                rows.sort(function (a, b) {
                    return Number($(a).data('rank')) - Number($(b).data('rank'));
                });
            } else {
                rows.sort(function (a, b) {
                    return String($(a).data('wilayah')).localeCompare(String($(b).data('wilayah')));
                });
            }

            var visibleNo = 1;
            $.each(rows, function (_, row) {
                var $row = $(row);
                var matches = !selected || $row.data('wilayah') === selected;
                if (matches) {
                    $row.show();
                    $row.find('td:first').text(visibleNo++);
                } else {
                    $row.hide();
                }
                $tableBody.append($row);
            });
        }

        $tableFilter.on('change', function () {
            var activeMode = $sortButtons.filter('.active').data('sort') || 'alpha';
            applyTableFilterAndSort(activeMode);
        });

        $sortButtons.on('click', function () {
            $sortButtons.removeClass('active btn-primary').addClass('btn-outline-primary');
            $(this).removeClass('btn-outline-primary').addClass('active btn-primary');
            applyTableFilterAndSort($(this).data('sort'));
        });
    }
    
})(jQuery);

