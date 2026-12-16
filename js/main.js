(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll(".site-nav a");

  // Menú responsive y enlaces internos.
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Abrir menú" : "Cerrar menú");
      nav.classList.toggle("is-open", !isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const target = document.querySelector(link.getAttribute("href"));
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menú");
        nav.classList.remove("is-open");
        if (!target) return;
        event.preventDefault();
        if (window.lenis && !reduceMotion) {
          window.lenis.scrollTo(target, { offset: -18, duration: 1.1 });
        } else {
          target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
        }
        history.replaceState(null, "", link.getAttribute("href"));
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        nav.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menú");
        menuButton.focus();
      }
    });
  }

  const model = document.getElementById("archive-model");
  const loader = document.getElementById("model-loader");
  if (model && loader) {
    const hideLoader = () => loader.classList.add("is-hidden");
    model.addEventListener("load", hideLoader);
    model.addEventListener("error", () => {
      loader.classList.add("is-hidden");
    });
    if (model.loaded) hideLoader();
  }

  // La versión sin movimiento mantiene todo el contenido visible y legible.
  if (reduceMotion || !window.gsap || !window.ScrollTrigger) {
    document.querySelectorAll(".reveal").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Lenis sincronizado con ScrollTrigger.
  if (window.Lenis) {
    const lenis = new Lenis({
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

  // Revelado editorial progresivo.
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

  // Historia fijada: cada tramo actualiza la ficha mientras el scroll avanza.
  const pinSteps = [
    {
      number: "DOCUMENTO 01 / 04",
      title: "La mirada ajena",
      description: "Familiares, vecinos, sacerdotes, docentes o fuerzas de seguridad podían poner una conducta bajo sospecha.",
      code: "01—A",
      caption: "LA SOSPECHA",
      rotation: 2
    },
    {
      number: "DOCUMENTO 02 / 04",
      title: "El expediente",
      description: "Las denuncias podían abrir expedientes y activar mecanismos de vigilancia sobre la vida privada de una joven.",
      code: "02—B",
      caption: "LA CLASIFICACIÓN",
      rotation: -1.5
    },
    {
      number: "DOCUMENTO 03 / 04",
      title: "El internamiento",
      description: "Algunas jóvenes eran trasladadas a centros cerrados, incluso sin haber cometido delito ni contar con resolución judicial.",
      code: "03—C",
      caption: "LA RECLUSIÓN",
      rotation: 1
    },
    {
      number: "DOCUMENTO 04 / 04",
      title: "La disciplina",
      description: "En determinados centros se documentan vigilancia constante, imposición religiosa, aislamiento y castigos.",
      code: "04—D",
      caption: "LA VIDA REGULADA",
      rotation: -2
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

    const updatePinStep = (index) => {
      const step = pinSteps[index];
      gsap.to([title, description], {
        autoAlpha: 0,
        y: 8,
        duration: 0.18,
        onComplete: () => {
          number.textContent = step.number;
          title.textContent = step.title;
          description.textContent = step.description;
          code.textContent = step.code;
          caption.textContent = step.caption;
          gsap.to([title, description], { autoAlpha: 1, y: 0, duration: 0.35 });
        }
      });
      gsap.to(card, { rotation: step.rotation, duration: 0.4, ease: "power2.out" });
      stepLabels.forEach((label, i) => label.classList.toggle("is-active", i === index));
    };

    // La caja y la barra avanzan ligada al scroll mediante scrub.
    gsap.timeline({
      scrollTrigger: {
        trigger: pinSection,
        start: "top top+=75",
        end: "+=2100",
        pin: ".pinned-inner",
        pinSpacing: true,
        scrub: 0.8,
        onUpdate: (self) => {
          const index = Math.min(3, Math.floor(self.progress * 4));
          if (number.textContent !== pinSteps[index].number) updatePinStep(index);
        }
      }
    })
    .fromTo(progress, { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, ease: "none", duration: 1 }, 0)
    .fromTo(card, { rotation: 2, y: 0 }, { rotation: -2, y: -12, ease: "none", duration: 1 }, 0);
  }

  // Cronología vertical de entrada: movimiento moderado, sin distraer de la lectura.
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

  // Parallax muy leve en el objeto 3D, sin interferir con sus controles.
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

  // Progreso de lectura global.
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
})();