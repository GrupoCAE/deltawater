document.addEventListener('DOMContentLoaded', function () {
    const backToTopBtn = document.getElementById('backToTopBtn');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const langButtons = document.querySelectorAll('.lang-btn');
    const currentYearSpan = document.getElementById('currentYear');
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('form-message');

    let currentLang = localStorage.getItem('preferredLang') || 'es';
    let currentSlideIndex = 0;
    let slideInterval;

    // --- Hero Carousel ---
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.carousel-dot');
    const totalSlides = slides.length;
    const prevButton = document.querySelector('.carousel-arrow.prev');
    const nextButton = document.querySelector('.carousel-arrow.next');
    const carouselContainer = document.querySelector('.carousel-container');

    function showSlide(index) {
        if (totalSlides === 0) return;
        currentSlideIndex = (index + totalSlides) % totalSlides;
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === currentSlideIndex);
        });
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlideIndex);
            dot.setAttribute('aria-current', i === currentSlideIndex ? 'true' : 'false');
        });
    }

    function changeSlide(direction) {
        showSlide(currentSlideIndex + direction);
        resetInterval();
    }

    function startInterval() {
        clearInterval(slideInterval);
        slideInterval = setInterval(() => {
            showSlide(currentSlideIndex + 1);
        }, 5000);
    }

    function resetInterval() {
        clearInterval(slideInterval);
        startInterval();
    }

    if (prevButton && nextButton) {
        prevButton.addEventListener('click', () => changeSlide(-1));
        nextButton.addEventListener('click', () => changeSlide(1));
    }

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            showSlide(i);
            resetInterval();
        });
    });

    if (carouselContainer) {
        carouselContainer.addEventListener('mouseenter', () => clearInterval(slideInterval));
        carouselContainer.addEventListener('mouseleave', startInterval);
    }

    if (totalSlides > 0) {
        showSlide(0);
        startInterval();
    }

    // --- Back to Top Button ---
    window.addEventListener('scroll', function () {
        if (window.scrollY > 180) {
            backToTopBtn.classList.remove('opacity-0', 'invisible');
            backToTopBtn.classList.add('opacity-100', 'visible');
        } else {
            backToTopBtn.classList.remove('opacity-100', 'visible');
            backToTopBtn.classList.add('opacity-0', 'invisible');
        }
    });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- Mobile Menu ---
    function toggleMobileMenu(forceClose = false) {
        if (!mobileMenu || !mobileMenuBtn) return;
        const isCurrentlyHidden = mobileMenu.classList.contains('hidden');
        if (forceClose && isCurrentlyHidden) return;

        const shouldOpen = forceClose ? false : isCurrentlyHidden;
        mobileMenu.classList.toggle('hidden', !shouldOpen);
        mobileMenuBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');

        const icons = mobileMenuBtn.querySelectorAll('svg');
        if (icons.length === 2) {
            icons[0].classList.toggle('hidden', shouldOpen);
            icons[1].classList.toggle('hidden', !shouldOpen);
        }
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => toggleMobileMenu(false));
    }

    // --- Smooth Scroll with Fixed Header Offset ---
    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId && targetId.startsWith('#')) {
                e.preventDefault();
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    const header = document.querySelector('header');
                    const headerOffset = header ? header.offsetHeight : 0;
                    const elementPosition = targetId === '#inicio'
                        ? 0
                        : targetElement.getBoundingClientRect().top + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: elementPosition,
                        behavior: 'smooth'
                    });
                    toggleMobileMenu(true);
                }
            }
        });
    });

    // --- Bilingual Engine (ES / EN) ---
    function setLanguage(lang) {
        currentLang = lang === 'en' ? 'en' : 'es';
        localStorage.setItem('preferredLang', currentLang);
        document.documentElement.lang = currentLang;

        // Text elements
        document.querySelectorAll('[data-lang-es]').forEach(el => {
            const text = el.getAttribute(`data-lang-${currentLang}`);
            if (text === null) return;

            if (el.tagName === 'TITLE') {
                document.title = text;
            } else if (el.tagName === 'META' && el.name === 'description') {
                el.setAttribute('content', text);
            } else if (el.matches('a.group')) {
                const textNode = Array.from(el.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
                if (textNode) {
                    textNode.nodeValue = text + ' ';
                }
            } else {
                el.textContent = text;
            }
        });

        // Attribute translations (placeholder, alt, title, aria-label)
        document.querySelectorAll('[data-lang-es-placeholder]').forEach(el => {
            const val = el.getAttribute(`data-lang-${currentLang}-placeholder`);
            if (val !== null) el.setAttribute('placeholder', val);
        });

        document.querySelectorAll('[data-lang-es-alt]').forEach(el => {
            const val = el.getAttribute(`data-lang-${currentLang}-alt`);
            if (val !== null) el.setAttribute('alt', val);
        });

        document.querySelectorAll('[data-lang-es-title]').forEach(el => {
            const val = el.getAttribute(`data-lang-${currentLang}-title`);
            if (val !== null) el.setAttribute('title', val);
        });

        document.querySelectorAll('[data-lang-es-aria]').forEach(el => {
            const val = el.getAttribute(`data-lang-${currentLang}-aria`);
            if (val !== null) el.setAttribute('aria-label', val);
        });

        // Active state on language buttons
        langButtons.forEach(btn => {
            const isActive = btn.getAttribute('data-lang') === currentLang;
            btn.classList.toggle('bg-[#0C4EAB]', isActive);
            btn.classList.toggle('text-white', isActive);
            btn.classList.toggle('text-gray-600', !isActive);
            btn.classList.toggle('hover:bg-gray-100', !isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
    }

    langButtons.forEach(button => {
        button.addEventListener('click', () => {
            setLanguage(button.getAttribute('data-lang'));
        });
    });

    setLanguage(currentLang);

    // --- Current Year in Footer ---
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }

    // --- Contact Form (Under construction notice) ---
    if (contactForm && formMessage) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            formMessage.innerHTML = currentLang === 'es'
                ? 'Gracias por tu mensaje. Nuestro formulario de contacto se encuentra actualmente en construcción; con gusto te atendemos directamente en <a href="mailto:delta.water@prodigy.net.mx" class="font-bold underline hover:text-[#1F66C0]">delta.water@prodigy.net.mx</a>.'
                : 'Thank you for your message. Our contact form is currently under construction; we will gladly assist you directly at <a href="mailto:delta.water@prodigy.net.mx" class="font-bold underline hover:text-[#1F66C0]">delta.water@prodigy.net.mx</a>.';
            formMessage.className = 'mt-4 text-center text-sm font-medium text-[#0C4EAB] bg-[#E5F6FC] p-3 rounded-lg border border-[#8DC9E1]';

            setTimeout(() => {
                formMessage.textContent = '';
                formMessage.className = 'mt-4 text-center text-sm';
            }, 9000);
        });
    }
});
