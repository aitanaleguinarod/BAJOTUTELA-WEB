(() => {
  "use strict";

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll(".site-nav a");

  const closeMenu = (returnFocus = false) => {
    if (!menuButton || !nav) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menú");
    nav.classList.remove("is-open");
    if (returnFocus) menuButton.focus();
  };

  // Menú responsive: funciona con ratón, teclado y enlaces internos.
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      nav.classList.toggle("is-open", open);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        closeMenu();
        const href = link.getAttribute("href") || "";
        // Solo interceptamos anclas de la página actual. Los enlaces a otras páginas
        // (por ejemplo, index.html#institucion desde recursos.html) siguen su ruta normal.
        if (!href.startsWith("#")) return;
        const target = document.querySelector(href);
        if (!target) return;

        event.preventDefault();
        if (window.lenis && !reduceMotionQuery.matches) {
          window.lenis.scrollTo(target, { offset: -18, duration: 1.1 });
        } else {
          target.scrollIntoView({
            behavior: reduceMotionQuery.matches ? "auto" : "smooth",
            block: "start"
          });
        }
        history.replaceState(null, "", href);
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu(true);
      }
    });

    document.addEventListener("click", (event) => {
      if (nav.classList.contains("is-open") &&
          !nav.contains(event.target) &&
          !menuButton.contains(event.target)) {
        closeMenu();
      }
    });
  }

  // Modelo 3D: el loader desaparece tanto al cargar como al fallar.
  const model = document.getElementById("archive-model");
  const loader = document.getElementById("model-loader");
  if (model && loader) {
    const hideLoader = () => {
      loader.classList.add("is-hidden");
      loader.setAttribute("aria-hidden", "true");
    };
    model.addEventListener("load", hideLoader, { once: true });
    model.addEventListener("error", hideLoader, { once: true });
    if (model.loaded) hideLoader();

    // No hacer girar el modelo si el usuario ha solicitado menos movimiento.
    if (reduceMotionQuery.matches) model.removeAttribute("auto-rotate");
    reduceMotionQuery.addEventListener?.("change", (event) => {
      if (event.matches) model.removeAttribute("auto-rotate");
      else model.setAttribute("auto-rotate", "");
    });

    window.setTimeout(() => {
      if (!model.loaded) hideLoader();
    }, 12000);
  }

  const revealEverything = () => {
    document.querySelectorAll(".reveal").forEach((element) => {
      element.style.opacity = "1";
      element.style.visibility = "visible";
      element.style.transform = "none";
    });
  };

  // Degradación elegante: la web se entiende y se usa sin GSAP, Lenis o movimiento.
  if (reduceMotionQuery.matches || !window.gsap || !window.ScrollTrigger) {
    revealEverything();
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  // Lenis sincronizado con el ciclo de actualización de ScrollTrigger.
  if (window.Lenis) {
    const lenis = new window.Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2
    });
    window.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Animaciones de entrada con toggleActions.
  gsap.utils.toArray(".reveal").forEach((element) => {
    gsap.fromTo(element,
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.75,
        ease: "power2.out",
        scrollTrigger: {
          trigger: element,
          start: "top 88%",
          toggleActions: "play none none reverse"
        }
      }
    );
  });

  // Timeline de portada.
  const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
  heroTimeline
    .from(".hero .eyebrow", { y: 18, autoAlpha: 0, duration: 0.7 })
    .from(".hero-title", { y: 40, autoAlpha: 0, duration: 1 }, "-=.35")
    .from(".hero-bottom", { y: 18, autoAlpha: 0, duration: 0.7 }, "-=.45")
    .from(".hero-stamp", { autoAlpha: 0, duration: 0.6 }, "-=.3");

  // Relato fijado: cuatro fases que avanzan con el scroll (pin + scrub).
  const pinSteps = [
    {
      number: "DOCUMENTO 01 / 04",
      title: "La mirada ajena",
      description: "Familiares, vecinos, sacerdotes, docentes o fuerzas de seguridad podían poner una conducta bajo sospecha.",
      code: "01—A", caption: "LA SOSPECHA", rotation: 2
    },
    {
      number: "DOCUMENTO 02 / 04",
      title: "El expediente",
      description: "Las denuncias podían abrir expedientes y activar mecanismos de vigilancia sobre la vida privada de una joven.",
      code: "02—B", caption: "LA CLASIFICACIÓN", rotation: -1.5
    },
    {
      number: "DOCUMENTO 03 / 04",
      title: "El internamiento",
      description: "Algunas jóvenes eran trasladadas a centros cerrados, incluso sin haber cometido delito ni contar con resolución judicial.",
      code: "03—C", caption: "LA RECLUSIÓN", rotation: 1
    },
    {
      number: "DOCUMENTO 04 / 04",
      title: "La disciplina",
      description: "En determinados centros se documentan vigilancia constante, imposición religiosa, aislamiento y castigos.",
      code: "04—D", caption: "LA VIDA REGULADA", rotation: -2
    }
  ];

  const pinSection = document.getElementById("pinned-story");
  if (pinSection) {
    const number = document.getElementById("pin-number");
    const title = document.getElementById("pin-title");
    const description = document.getElementById("pin-description");
    const code = document.getElementById("file-code");
    const caption = document.getElementById("visual-caption");
    const card = document.getElementById("file-card");
    const progress = document.getElementById("pin-progress-bar");
    const stepLabels = [...document.querySelectorAll(".control-steps span")];

    let currentStep = 0;
    const updatePinStep = (index) => {
      if (index === currentStep) return;
      currentStep = index;
      const step = pinSteps[index];
      gsap.to([title, description], {
        autoAlpha: 0,
        y: 8,
        duration: 0.16,
        overwrite: true,
        onComplete: () => {
          number.textContent = step.number;
          title.textContent = step.title;
          description.textContent = step.description;
          code.textContent = step.code;
          caption.textContent = step.caption;
          gsap.to([title, description], {
            autoAlpha: 1, y: 0, duration: 0.28, overwrite: true
          });
        }
      });
      gsap.to(card, { rotation: step.rotation, duration: 0.35, ease: "power2.out" });
      stepLabels.forEach((label, i) => {
        label.classList.toggle("is-active", i === index);
        label.setAttribute("aria-current", i === index ? "step" : "false");
      });
    };

    // En móvil el panel conserva lectura natural; en escritorio se fija durante el relato.
    const pinMedia = gsap.matchMedia();
    pinMedia.add("(min-width: 681px)", () => {
      currentStep = 0;
      gsap.timeline({
        scrollTrigger: {
          trigger: pinSection,
          start: "top top+=74",
          end: "+=2100",
          pin: ".pinned-inner",
          pinSpacing: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const index = Math.min(3, Math.floor(self.progress * 4));
            updatePinStep(index);
          }
        }
      })
      .fromTo(progress, { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, ease: "none", duration: 1 }, 0)
      .fromTo(card, { rotation: 2, y: 0 },
        { rotation: -2, y: -12, ease: "none", duration: 1 }, 0);
    });

    // Estado accesible inicial de las etapas.
    stepLabels.forEach((label, i) => {
      label.setAttribute("aria-current", i === 0 ? "step" : "false");
    });
  }

  // Entrada alterna de los hitos cronológicos.
  gsap.utils.toArray(".timeline-item").forEach((item, index) => {
    gsap.from(item, {
      x: index % 2 === 0 ? -18 : 18,
      autoAlpha: 0,
      duration: 0.6,
      ease: "power2.out",
      scrollTrigger: {
        trigger: item,
        start: "top 88%",
        toggleActions: "play none none reverse"
      }
    });
  });

  // Parallax muy leve del modelo, sin interferir con sus controles.
  const archiveSection = document.querySelector(".archive-object");
  if (archiveSection) {
    gsap.fromTo(".model-frame", { y: 16 }, {
      y: -16,
      ease: "none",
      scrollTrigger: {
        trigger: archiveSection,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.6
      }
    });
  }

  // Indicador global del progreso de lectura.
  const progressBar = document.createElement("div");
  progressBar.className = "reading-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.appendChild(progressBar);
  gsap.to(progressBar, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: {
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      scrub: true
    }
  });

  // Si el usuario activa reducir movimiento durante la visita, detener lo animado.
  reduceMotionQuery.addEventListener?.("change", (event) => {
    if (event.matches) {
      window.lenis?.destroy();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      gsap.globalTimeline.clear();
      revealEverything();
      progressBar.remove();
    }
  });
})();