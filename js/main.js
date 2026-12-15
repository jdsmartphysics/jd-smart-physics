/* ==========================================
   JD SMART PHYSICS - MAIN JAVASCRIPT
   Loader Timer (3.5s), Navbar, Mobile Menu
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    initPreloader(3500); // තත්පර 3.5 (3500ms) loader timer
    initNavbarScroll();
    initMobileMenu();
    initActiveNavOnScroll();
});

/* ==========================================
   1. PRELOADER CONTROLLER (3 - 4 Seconds)
========================================== */
function initPreloader(durationMs = 3500) {
    const preloader = document.getElementById("jd-preloader");
    if (!preloader) return;

    // Page load වන අතරතුර scroll වීම තාවකාලිකව නවත්වන්න
    document.body.style.overflow = "hidden";

    setTimeout(() => {
        preloader.classList.add("loader-hidden");
        document.body.style.overflow = "";

        // Fade-out animation එක ඉවර වුණාට පසු DOM එකෙන් ඉවත් කරන්න
        setTimeout(() => {
            if (preloader && preloader.parentNode) {
                preloader.remove();
            }
        }, 700);
    }, durationMs);
}

/* ==========================================
   2. NAVBAR SCROLL EFFECT
========================================== */
function initNavbarScroll() {
    const navbar = document.querySelector(".glass-navbar");
    if (!navbar) return;

    const handleScroll = () => {
        if (window.scrollY > 35) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
}

/* ==========================================
   3. MOBILE HAMBURGER MENU
========================================== */
function initMobileMenu() {
    const menuBtn = document.getElementById("mobileMenuBtn");
    const navMenu = document.getElementById("navMenu");
    if (!menuBtn || !navMenu) return;

    const icon = menuBtn.querySelector("i");

    const closeMenu = () => {
        navMenu.classList.remove("mobile-open");
        if (icon) {
            icon.classList.remove("fa-xmark");
            icon.classList.add("fa-bars");
        }
    };

    menuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = navMenu.classList.toggle("mobile-open");
        if (icon) {
            icon.classList.toggle("fa-bars", !isOpen);
            icon.classList.toggle("fa-xmark", isOpen);
        }
    });

    // Menu link එකක් click කළ විට menu එක close කරන්න
    navMenu.querySelectorAll(".nav-link").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    // Menu එකෙන් පිටත click කළ විට close කරන්න
    document.addEventListener("click", (e) => {
        if (!navMenu.contains(e.target) && !menuBtn.contains(e.target)) {
            closeMenu();
        }
    });
}

/* ==========================================
   4. ACTIVE NAV LINK HIGHLIGHT ON SCROLL
========================================== */
function initActiveNavOnScroll() {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".nav-menu .nav-link");
    if (!sections.length || !navLinks.length) return;

    const updateActiveLink = () => {
        const scrollPos = window.scrollY + 140;

        sections.forEach((section) => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute("id");

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach((link) => {
                    link.classList.remove("active");
                    if (link.getAttribute("href") === `#${id}`) {
                        link.classList.add("active");
                    }
                });
            }
        });
    };

    window.addEventListener("scroll", updateActiveLink, { passive: true });
    updateActiveLink();
}