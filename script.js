    /* ==========================================================
   PORTFOLIO JAVASCRIPT
========================================================== */

const $ = id => document.getElementById(id);


/* ==========================================================
   NAVBAR SCROLL
========================================================== */

const navbar = $("navbar");

if (navbar) {
    window.addEventListener("scroll", () => {
        navbar.classList.toggle("scrolled", window.scrollY > 40);
    });
}


/* ==========================================================
   DARK / LIGHT MODE
========================================================== */

const themeBtn = $("themeBtn");

if (themeBtn) {

    const themeIcon = themeBtn.querySelector("i");

    const updateThemeIcon = () => {
        themeIcon.className = document.body.classList.contains("light")
            ? "fa-solid fa-sun"
            : "fa-solid fa-moon";
    };

    try {
        if (localStorage.getItem("portfolio-theme") === "light") {
            document.body.classList.add("light");
        }
    } catch (e) { /* storage blocked: keep default theme */ }

    updateThemeIcon();

    themeBtn.addEventListener("click", () => {

        document.body.classList.toggle("light");

        try {
            localStorage.setItem(
                "portfolio-theme",
                document.body.classList.contains("light") ? "light" : "dark"
            );
        } catch (e) { /* ignore */ }

        updateThemeIcon();
    });
}


/* ==========================================================
   MOBILE MENU
========================================================== */

const menuBtn = $("menuBtn");
const mobileMenu = $("mobileMenu");

if (menuBtn && mobileMenu) {

    const setMenu = open => {
        mobileMenu.classList.toggle("active", open);
        document.body.classList.toggle("menu-open", open);
        menuBtn.querySelector("i").className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };

    menuBtn.addEventListener("click", () => {
        setMenu(!mobileMenu.classList.contains("active"));
    });

    /* Close when a link is tapped (also unlocks page scrolling) */
    mobileMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape") setMenu(false);
    });

    /* Rotating a phone or resizing to desktop closes the menu */
    window.addEventListener("resize", () => {
        if (window.innerWidth > 800) setMenu(false);
    });
}


/* ==========================================================
   HERO PARALLAX (desktop only)
========================================================== */

const avatar = $("avatar");
const heroTitle = $("heroTitle");

if (avatar && heroTitle) {

    window.addEventListener("mousemove", event => {

        if (window.innerWidth <= 800) return;

        const x = (event.clientX / window.innerWidth - 0.5) * 2;
        const y = (event.clientY / window.innerHeight - 0.5) * 2;

        avatar.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;

        /* No space before % or the browser ignores the whole value */
        heroTitle.style.transform =
            `translate(calc(-50% + ${x * 12}px), calc(-50% + ${y * 12}px))`;
    });
}


/* ==========================================================
   SCROLL REVEAL
========================================================== */

const revealElements = document.querySelectorAll(
    ".reveal, .reveal-left, .reveal-right"
);

if (revealElements.length > 0) {

    const revealObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });

    }, { threshold: 0.12 });

    revealElements.forEach(el => revealObserver.observe(el));
}


/* ==========================================================
   ABOUT - CARD STACK
========================================================== */

const stack = $("cardStack");

if (stack) {

    const stackCards = [...stack.querySelectorAll(".info-card")];
    const prevCard = $("prevCard");
    const nextCard = $("nextCard");
    const stackBar = $("stackBar");
    const stackCounter = $("stackCounter");

    let currentCard = 0;
    let stackLocked = false;

    const pad = n => String(n).padStart(2, "0");

    function renderStack() {

        const total = stackCards.length;

        stackCards.forEach((card, i) => {
            const d = i - currentCard;
            card.dataset.pos = d < 0 ? "past" : d > 2 ? "far" : d;
            card.setAttribute("aria-hidden", d !== 0);
        });

        stackBar.style.width = ((currentCard + 1) / total) * 100 + "%";
        stackCounter.textContent = `${pad(currentCard + 1)} / ${pad(total)}`;

        prevCard.disabled = currentCard === 0;
        nextCard.disabled = currentCard === total - 1;
    }

    function goToCard(index) {
        currentCard = Math.max(0, Math.min(stackCards.length - 1, index));
        renderStack();
    }

    prevCard.addEventListener("click", () => goToCard(currentCard - 1));
    nextCard.addEventListener("click", () => goToCard(currentCard + 1));

    /* Click the card behind to bring it forward */
    stackCards.forEach((card, i) => {
        card.addEventListener("click", () => {
            if (i === currentCard + 1) goToCard(i);
        });
    });

    /* Mouse wheel / trackpad over the stack */
    stack.addEventListener("wheel", event => {

        if (Math.abs(event.deltaY) < 8) return;

        const next = currentCard + (event.deltaY > 0 ? 1 : -1);

        /* First/last card: let the page scroll normally */
        if (next < 0 || next >= stackCards.length) return;

        event.preventDefault();

        if (stackLocked) return;

        stackLocked = true;
        goToCard(next);
        setTimeout(() => { stackLocked = false; }, 650);

    }, { passive: false });

    /* Swipe on mobile */
    let touchStartX = 0;

    stack.addEventListener("touchstart", e => {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });

    stack.addEventListener("touchend", e => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 50) goToCard(currentCard + (diff < 0 ? 1 : -1));
    });

    /* Keyboard */
    stack.addEventListener("keydown", e => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            goToCard(currentCard + 1);
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            goToCard(currentCard - 1);
        }
    });

    renderStack();
}


/* ==========================================================
   PROJECT CARD TILT (desktop only)
========================================================== */

document.querySelectorAll(".project-card").forEach(card => {

    card.addEventListener("mousemove", event => {

        if (window.innerWidth <= 800) return;

        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const rotateX = ((y / rect.height) - 0.5) * -3;
        const rotateY = ((x / rect.width) - 0.5) * 3;

        card.style.transform =
            `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener("mouseleave", () => {
        card.style.transform =
            "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)";
    });
});


/* ==========================================================
   CONTACT FORM  (Formspree)
========================================================== */

/* 1. Create a free form at formspree.io
   2. Paste your form ID below, replacing YOUR_FORM_ID */
const FORM_ENDPOINT = "https://formspree.io/f/YOUR_FORM_ID";

const contactForm = $("contactForm");
const formSuccess = $("formSuccess");

if (contactForm && formSuccess) {

    /* Create the error line if it is missing from the HTML */
    let formError = $("formError");

    if (!formError) {
        formError = document.createElement("p");
        formError.id = "formError";
        formError.className = "form-error";
        formError.setAttribute("role", "alert");
        formSuccess.after(formError);
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const submitLabel = submitBtn.innerHTML;
    const value = id => (contactForm.querySelector("#" + id)?.value || "").trim();

    let hideTimer;

    const showMessage = (el, text) => {
        formSuccess.classList.remove("show");
        formError.classList.remove("show");

        if (text) el.textContent = text;
        el.classList.add("show");

        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => el.classList.remove("show"), 6000);
    };

    contactForm.addEventListener("submit", async event => {

        event.preventDefault();

        if (FORM_ENDPOINT.includes("YOUR_FORM_ID")) {
            showMessage(formError, "Form is not connected yet. Add your Formspree ID in script.js.");
            return;
        }

        /* Hidden spam trap: real visitors never fill it in */
        const trap = contactForm.querySelector('[name="_gotcha"]');

        if (trap && trap.value) {
            contactForm.reset();
            showMessage(formSuccess);
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending <i class="fa-solid fa-spinner fa-spin"></i>';

        try {

            const response = await fetch(FORM_ENDPOINT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify({
                    name: value("name"),
                    email: value("email"),
                    message: value("message")
                })
            });

            if (response.ok) {

                contactForm.reset();
                showMessage(formSuccess);

            } else {

                const result = await response.json().catch(() => ({}));

                showMessage(
                    formError,
                    result.errors
                        ? result.errors.map(e => e.message).join(", ")
                        : "Something went wrong. Please try again."
                );
            }

        } catch (error) {

            showMessage(formError, "Network error. Check your connection and try again.");

        } finally {

            submitBtn.disabled = false;
            submitBtn.innerHTML = submitLabel;
        }
    });
}


/* ==========================================================
   SMOOTH SCROLL
========================================================== */

document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", event => {

        const targetId = anchor.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
});


/* ==========================================================
   ACTIVE NAVIGATION
========================================================== */

const sections = document.querySelectorAll("section[id]");
const navigationLinks = document.querySelectorAll(".nav-links a");

if (sections.length > 0 && navigationLinks.length > 0) {

    /* Triggers when a section crosses the middle of the screen,
       so tall sections on phones still count */
    const sectionObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            navigationLinks.forEach(link => {
                link.classList.toggle(
                    "active",
                    link.getAttribute("href") === "#" + entry.target.id
                );
            });
        });

    }, { threshold: 0, rootMargin: "-45% 0px -45% 0px" });

    sections.forEach(section => sectionObserver.observe(section));
}