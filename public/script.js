(() => {
  const body = document.body;
  const preloader = document.querySelector("#preloader");
  const preloaderCount = document.querySelector("#preloader-count");
  const preloaderProgress = document.querySelector("#preloader-progress");
  const topbar = document.querySelector("#topbar");
  const hero = document.querySelector("#hero");
  const canvas = document.querySelector("#dot-grid");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";

  const word = document.querySelector(".hero__word");
  const letters = [...document.querySelectorAll(".hero__word span")];
  const portrait = document.querySelector(".portrait-layer");
  const copy = document.querySelector(".hero__copy");
  const hello = document.querySelector(".hero__hello");
  const nameLines = [...document.querySelectorAll(".hero__name-line > span")];
  const secondaryCopy = [
    document.querySelector(".hero__badge"),
    document.querySelector(".hero__role"),
    document.querySelector(".hero__bio"),
    document.querySelector(".hero__worldwide"),
  ];
  const statement = document.querySelector(".hero__statement");
  const stats = document.querySelector(".hero__stats");
  const statValues = [...document.querySelectorAll("[data-stat-value]")];
  const glow = document.querySelector(".hero__glow");

  const skillsScene = document.querySelector("#skills-process");
  const skillsTitle = document.querySelector("#skills-title");
  const sceneLabels = [...document.querySelectorAll(".skills-panel .scene-label")];
  const educationItems = [...document.querySelectorAll(".education-item")];
  const educationRule = document.querySelector(".education-rule");
  const chips = [...document.querySelectorAll(".chip")];
  const process = document.querySelector(".process");
  const processSteps = [...document.querySelectorAll(".process-step")];
  const processLine = document.querySelector(".process-line");
  const processLineFill = document.querySelector(".process-line-fill");
  const processNodes = [...document.querySelectorAll(".process-node")];
  const processNumbers = [...document.querySelectorAll(".process-step-number")];
  const processCopies = [...document.querySelectorAll(".process-step-copy")];
  const quoteCard = document.querySelector(".quote-card");
  const quoteLines = [...document.querySelectorAll(".quote-line")];
  const quoteSignature = document.querySelector(".quote-signature-text");
  const contact = document.querySelector("#contact");
  const contactTitle = document.querySelector("#contact-title");
  const contactCopy = document.querySelector(".contact-copy");
  const contactCta = document.querySelector(".contact-cta");
  const contactList = document.querySelector(".contact-list");
  const contactVisual = document.querySelector(".contact-visual");
  const contactRows = [...document.querySelectorAll(".contact-row")];
  const laptop = document.querySelector(".laptop");
  const laptopScreen = document.querySelector(".laptop__screen");
  const marqueeTrack = document.querySelector(".marquee__track");
  const progressFill = document.querySelector("#scroll-progress span");
  const projects = document.querySelector("#projects");
  const projectsRule = document.querySelector(".projects-rule");
  const projectCards = [...document.querySelectorAll(".project-card")];
  const projectTilts = [...document.querySelectorAll(".project-card__tilt")];
  const projectDrifts = [...document.querySelectorAll(".project-card__drift")];
  const projectPages = [...document.querySelectorAll(".project-screen__page")];
  const projectScreens = [...document.querySelectorAll(".project-screen")];
  const contactCanvas = document.querySelector("#contact-dot-grid");
  const cursorGlow = document.querySelector("#cursor-glow");
  const cursorDot = document.querySelector("#cursor-dot");
  const cursorRing = document.querySelector("#cursor-ring");
  const cursorLabel = document.querySelector("#cursor-label");
  const shapeItems = [...document.querySelectorAll(".shape-item")];
  const magnets = [...document.querySelectorAll("[data-magnet]")];
  const dotFields = [];

  let marqueeTween = null;
  let marqueeResetTimer = 0;
  let lenis = null;

  function createDotField(canvasElement, section, options = {}) {
    if (!canvasElement || !section) return null;

    const context = canvasElement.getContext("2d");
    if (!context) return null;

    const config = {
      spacing: 28,
      radius: 160,
      baseAlpha: 0.11,
      peakAlpha: 0.72,
      baseRadius: 0.8,
      peakRadius: 2.9,
      ...options,
    };

    const field = {
      canvas: canvasElement,
      section,
      context,
      config,
      dots: [],
      width: 1,
      height: 1,
      active: false,
      frame: 0,
      lastPaint: 0,
      pointerX: 0,
      pointerY: 0,
      pointerActive: false,
      smoothX: 0,
      smoothY: 0,
    };

    const canInteract = window.matchMedia(
      "(min-width: 981px) and (hover: hover) and (pointer: fine)",
    ).matches;

    function resize() {
      const bounds = section.getBoundingClientRect();
      const width = Math.max(1, Math.round(bounds.width));
      const height = Math.max(1, Math.round(bounds.height));
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        2,
        Math.sqrt(8000000 / (width * height)),
      );
      const spacing = config.spacing;

      field.width = width;
      field.height = height;
      canvasElement.width = Math.round(width * ratio);
      canvasElement.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      field.dots = [];

      for (let x = spacing / 2; x < width; x += spacing) {
        for (let y = spacing / 2; y < height; y += spacing) {
          const distanceFromCenter = Math.hypot(
            (x - width / 2) / width,
            (y - height * 0.45) / height,
          );
          const edge = Math.min(1, distanceFromCenter * 1.7);
          field.dots.push({
            x,
            y,
            baseAlpha: Math.max(0.035, config.baseAlpha * (1.55 - edge)),
            strength: 0,
          });
        }
      }

      if (!field.active) paint(true);
    }

      function paint(ignorePointer = false) {
        if (field.pointerActive) {
          field.smoothX += (field.pointerX - field.smoothX) * 0.08;
          field.smoothY += (field.pointerY - field.smoothY) * 0.08;
        }

        const bounds = canvasElement.getBoundingClientRect();
        const pointerX = field.smoothX - bounds.left;
        const pointerY = field.smoothY - bounds.top;
        const pointerInside =
        !ignorePointer &&
        field.pointerActive &&
        pointerX >= 0 &&
        pointerX <= field.width &&
        pointerY >= 0 &&
        pointerY <= field.height;
      const radiusSquared = config.radius * config.radius;

      context.clearRect(0, 0, field.width, field.height);

      field.dots.forEach((dot) => {
        let target = 0;

        if (pointerInside) {
          const dx = dot.x - pointerX;
          const dy = dot.y - pointerY;
          const distanceSquared = dx * dx + dy * dy;

          if (distanceSquared < radiusSquared) {
            const falloff = 1 - Math.sqrt(distanceSquared) / config.radius;
            target = falloff * falloff;
          }
        }

        dot.strength += (target - dot.strength) * 0.12;
        if (dot.strength < 0.002) dot.strength = 0;

        const strength = dot.strength;
        const alpha = dot.baseAlpha + (config.peakAlpha - dot.baseAlpha) * strength;
        const radius = config.baseRadius + (config.peakRadius - config.baseRadius) * strength;
        const green = Math.round(242 - 175 * strength);
        const blue = Math.round(239 - 184 * strength);

        context.beginPath();
        context.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(245, ${green}, ${blue}, ${alpha})`;
        context.fill();
      });
    }

    function loop(now) {
      field.frame = 0;

      if (!field.active) return;

      if (now - field.lastPaint >= 15.5) {
        field.lastPaint = now;
        paint();
      }

      field.frame = window.requestAnimationFrame(loop);
    }

    function setActive(active) {
      if (field.active === active) return;

      field.active = active;

      if (active) {
        field.lastPaint = 0;
        if (!field.frame) field.frame = window.requestAnimationFrame(loop);
        return;
      }

      if (field.frame) window.cancelAnimationFrame(field.frame);
      field.frame = 0;
      field.dots.forEach((dot) => (dot.strength = 0));
      paint(true);
    }

      function setPointer(x, y) {
        if (!field.pointerActive) {
          field.smoothX = x;
          field.smoothY = y;
        }

        field.pointerX = x;
        field.pointerY = y;
        field.pointerActive = true;
      }

    function clearPointer() {
      field.pointerActive = false;
    }

    field.resize = resize;
    field.paint = paint;
    field.setActive = setActive;
    field.setPointer = setPointer;
    field.clearPointer = clearPointer;

    resize();

    if (canInteract && !reducedMotion && hasGsap && window.ScrollTrigger) {
      const trigger = window.ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => field.setActive(self.isActive),
      });
      const bounds = section.getBoundingClientRect();

      field.setActive(
        trigger.isActive || (bounds.top < window.innerHeight && bounds.bottom > 0),
      );
    }

    return field;
  }

  function initDotFields() {
    const heroField = createDotField(canvas, hero, {
      baseAlpha: 0.1,
      peakAlpha: 0.7,
    });
    const contactField = createDotField(contactCanvas, contact, {
      baseAlpha: 0.075,
      peakAlpha: 0.56,
    });

    if (heroField) dotFields.push(heroField);
    if (contactField) dotFields.push(contactField);

    window.addEventListener(
      "resize",
      () => dotFields.forEach((field) => field.resize()),
      { passive: true },
    );
  }

  function updateTopbar() {
    topbar?.classList.toggle("is-scrolled", window.scrollY > 80);
  }

  function setInitialHeroState() {
    if (!hasGsap || reducedMotion) return;

    window.gsap.set(topbar, { yPercent: -100 });
    window.gsap.set(letters, { yPercent: 120, opacity: 0 });
    window.gsap.set(portrait, { opacity: 0, scale: 1.08 });
    window.gsap.set(hello, { opacity: 0, y: 12 });
    window.gsap.set(nameLines, { yPercent: 110 });
    window.gsap.set(secondaryCopy, { opacity: 0, y: 22 });
    window.gsap.set(statement, { opacity: 0, x: 20 });
    window.gsap.set(stats, { opacity: 0, y: 22 });
    statValues.forEach((element) => renderStatValue(element, 0));
  }

  function renderStatValue(element, value) {
    const suffix = element.dataset.statSuffix || "";
    element.textContent = `${value}${suffix}`;
  }

  function setFinalHeroState() {
    letters.forEach((letter) => {
      letter.style.opacity = "1";
      letter.style.removeProperty("transform");
    });
    if (portrait) {
      portrait.style.opacity = "1";
      portrait.style.removeProperty("transform");
    }
    if (hello) {
      hello.style.opacity = "1";
      hello.style.removeProperty("transform");
    }
    nameLines.forEach((line) => line.style.removeProperty("transform"));
    [...secondaryCopy, statement, stats, topbar].forEach((element) => {
      if (!element) return;
      element.style.opacity = "1";
      element.style.removeProperty("transform");
    });
    statValues.forEach((element) => renderStatValue(element, element.dataset.statValue || "0"));
  }

  function initScrollScene() {
    if (!window.ScrollTrigger || !hero) return;

    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap
      .timeline({
        defaults: { duration: 1, ease: "none" },
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      })
      .to(word, { yPercent: 15, scale: 1.08 }, 0)
      .to(portrait, { yPercent: -8 }, 0)
      .to(copy, { yPercent: -20, opacity: 0 }, 0)
      .to(stats, { opacity: 0 }, 0)
      .to(glow, { scale: 1.16, opacity: 1 }, 0)
      .to(hero, { opacity: 0.2, duration: 0.28 }, 0.72);
  }

  function runIntroTimeline() {
    if (reducedMotion || !hasGsap) {
      setFinalHeroState();
      body.classList.remove("is-loading");
      return;
    }

    setInitialHeroState();

    const intro = window.gsap.timeline({ defaults: { ease: "expo.out" } });

    intro.to(letters, { yPercent: 0, opacity: 1, duration: 1.2, stagger: 0.04, ease: "expo.out" }, 0);
    intro.to(portrait, { opacity: 1, scale: 1, duration: 1.4, ease: "power3.out" }, 0.3);
    intro.to(hello, { opacity: 1, y: 0, duration: 0.6 }, 0.56);
    intro.to(nameLines, { yPercent: 0, duration: 0.82, stagger: 0.12, ease: "expo.out" }, 0.68);
    intro.to(secondaryCopy, { opacity: 1, y: 0, duration: 0.64, stagger: 0.1 }, 1.03);
    intro.to(statement, { opacity: 1, x: 0, duration: 0.72 }, 1.18);
    intro.to(stats, { opacity: 1, y: 0, duration: 0.72 }, 1.16);
    intro.to(topbar, { yPercent: 0, duration: 0.9, ease: "expo.out" }, 0.2);

    statValues.forEach((element, index) => {
      const state = { value: 0 };
      const target = Number(element.dataset.statValue || 0);

      intro.to(
        state,
        {
          value: target,
          duration: 0.75,
          snap: { value: 1 },
          ease: "power2.out",
          onUpdate: () => {
            renderStatValue(element, state.value);
          },
        },
        1.24 + index * 0.1,
      );
    });

    intro.eventCallback("onComplete", initScrollScene);
  }

  function dismissPreloader() {
    if (!preloader) {
      body.classList.remove("is-loading");
      runIntroTimeline();
      return;
    }

    if (hasGsap && !reducedMotion) {
      window.gsap.to(preloader, {
        yPercent: -100,
        duration: 0.9,
        ease: "expo.inOut",
        onComplete: () => {
          preloader.setAttribute("aria-hidden", "true");
          preloader.style.display = "none";
          body.classList.remove("is-loading");
          runIntroTimeline();
        },
      });
      return;
    }

    preloader.style.transition = reducedMotion
      ? "transform 100ms linear"
      : "transform 900ms cubic-bezier(0.87, 0, 0.13, 1)";
    preloader.style.transform = "translateY(-100%)";
    preloader.setAttribute("aria-hidden", "true");
    body.classList.remove("is-loading");
    window.setTimeout(() => {
      preloader.style.display = "none";
    }, reducedMotion ? 100 : 900);
    window.setTimeout(runIntroTimeline, reducedMotion ? 120 : 920);
  }

  function startPreloader() {
    if (!preloader) {
      dismissPreloader();
      return;
    }

    const duration = reducedMotion ? 350 : 1900;
    const start = performance.now();
    let finished = false;

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const value = Math.min(100, Math.floor(progress * 100));

      if (preloaderCount) preloaderCount.textContent = String(value);
      if (preloaderProgress) {
        preloaderProgress.style.transform = `scaleX(${progress})`;
      }

      if (progress < 1) {
        window.requestAnimationFrame(tick);
        return;
      }

      if (finished) return;
      finished = true;
      if (preloaderCount) preloaderCount.textContent = "100";
      if (preloaderProgress) preloaderProgress.style.transform = "scaleX(1)";
      window.setTimeout(dismissPreloader, reducedMotion ? 0 : 140);
    }

    window.requestAnimationFrame(tick);
  }

  function layoutProcessLine() {
    if (!process || !processLine || processNodes.length < 2) return null;

    const processRect = process.getBoundingClientRect();
    const nodeRects = processNodes.map((node) => node.getBoundingClientRect());
    const firstRect = nodeRects[0];
    const lastRect = nodeRects[nodeRects.length - 1];
    const firstCenter = firstRect.top + firstRect.height / 2 - processRect.top;
    const lastCenter = lastRect.top + lastRect.height / 2 - processRect.top;
    const height = lastCenter - firstCenter;

    processLine.style.left = `${firstRect.left + firstRect.width / 2 - processRect.left}px`;
    processLine.style.top = `${firstCenter}px`;
    processLine.style.bottom = "auto";
    processLine.style.height = `${height}px`;

    return {
      height,
      fractions: nodeRects.map((rect) => {
        const center = rect.top + rect.height / 2 - processRect.top;
        return height > 0 ? (center - firstCenter) / height : 0;
      }),
    };
  }

  function initSceneReveals() {
    if (!skillsScene) return;

    window.gsap.set(skillsTitle, { opacity: 0, y: 18 });
    window.gsap.set(sceneLabels, { opacity: 0, y: 18 });
    window.gsap.set(educationItems, { opacity: 0, y: 18 });
    window.gsap.set(educationRule, { scaleX: 0 });
    window.gsap.set(chips, { opacity: 0, scale: 0.8 });

    window.gsap
      .timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: skillsScene,
          start: "top 78%",
          once: true,
        },
      })
      .to(skillsTitle, { opacity: 1, y: 0, duration: 0.7 }, 0)
      .to(sceneLabels, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.08)
      .to(educationItems, { opacity: 1, y: 0, duration: 0.65, stagger: 0.12 }, 0.16)
      .to(educationRule, { scaleX: 1, duration: 0.8, ease: "expo.inOut" }, 0.38)
      .to(
        chips,
        {
          opacity: 1,
          scale: 1,
          duration: 0.42,
          ease: "back.out(1.8)",
          stagger: { each: 0.04, from: "random" },
        },
        0.52,
      );

    window.gsap.set(quoteCard, { clipPath: "inset(0% 0% 100% 0%)" });
    window.gsap.set(quoteLines, { opacity: 0, y: 12 });
    window.gsap.set(quoteSignature, { strokeDasharray: 2200, strokeDashoffset: 2200, fillOpacity: 0 });

    window.gsap
      .timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: skillsScene,
          start: "top 78%",
          once: true,
        },
      })
      .to(quoteCard, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.95, ease: "expo.inOut" }, 0.1)
      .to(quoteLines, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12 }, 0.42)
      .to(
        quoteSignature,
        {
          strokeDashoffset: 0,
          fillOpacity: 1,
          duration: 1.15,
          ease: "power2.inOut",
        },
        0.66,
      );
  }

  function initProjectScene() {
    if (!projects || !projectCards.length) return;

    window.gsap.fromTo(
      projectsRule,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 1.1,
        ease: "expo.inOut",
        scrollTrigger: {
          trigger: projects,
          start: "top 80%",
          once: true,
        },
      },
    );

    window.gsap.set(projectCards, { opacity: 0, y: 120, rotateX: 7 });
    window.gsap.to(projectCards, {
      opacity: 1,
      y: 0,
      rotateX: 0,
      duration: 1,
      ease: "power3.out",
      stagger: 0.15,
      scrollTrigger: {
        trigger: projects,
        start: "top 75%",
        once: true,
      },
    });

    projectPages.forEach((page) => {
      window.gsap.fromTo(
        page,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: page.closest(".project-screen"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });

    const mm = window.gsap.matchMedia();

    mm.add("(min-width: 981px)", () => {
      const driftDistances = [-8, 24, -14];

      projectDrifts.forEach((drift, index) => {
        const card = projectCards[index];
        if (!card) return;

        window.gsap.fromTo(
          drift,
          { y: 0 },
          {
            y: driftDistances[index % driftDistances.length],
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    });
  }

  function initProcessScene() {
    if (!skillsScene || !process || !processLine || processNodes.length < 2) return;

    const mm = window.gsap.matchMedia();

    mm.add("(min-width: 1181px) and (min-height: 700px)", () => {
      const layout = layoutProcessLine();
      if (!layout) return;

      const stepParts = processSteps.map((step, index) => ({
        node: processNodes[index],
        number: processNumbers[index],
        copy: processCopies[index],
      }));

      window.gsap.set(processLineFill, { scaleY: 0 });
      window.gsap.set(processNodes, {
        borderColor: "rgba(255, 255, 255, 0.18)",
        color: "rgb(142, 139, 145)",
        boxShadow: "none",
      });
      window.gsap.set(processNumbers, { opacity: 0.3 });
      window.gsap.set(processCopies, { opacity: 0.3, x: -16 });

      const timeline = window.gsap.timeline({
        scrollTrigger: {
          trigger: skillsScene,
          start: "top top",
          end: "+=250%",
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      timeline.to(processLineFill, { scaleY: 1, ease: "none", duration: 0.9 }, 0);

      stepParts.forEach((part, index) => {
        if (!part.node || !part.number || !part.copy) return;

        const position = Math.min(0.9, Math.max(0, layout.fractions[index]) * 0.9);

        timeline
          .to(
            part.node,
            {
              borderColor: "#ff4337",
              color: "#ff4337",
              boxShadow: "0 0 18px rgba(242, 42, 42, 0.5)",
              scale: 1.12,
              duration: 0.18,
              ease: "power2.out",
            },
            position,
          )
          .to(part.node, { scale: 1, duration: 0.14, ease: "power2.out" }, position + 0.16)
          .to(part.number, { opacity: 1, duration: 0.2 }, position)
          .to(part.copy, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, position + 0.02);
      });

      return () => {
        window.gsap.set([processLineFill, ...processNodes, ...processNumbers, ...processCopies], {
          clearProps: "transform,opacity,borderColor,color,boxShadow",
        });
        layoutProcessLine();
      };
    });

    mm.add("(max-width: 1180px), (max-height: 699px)", () => {
      layoutProcessLine();
      window.gsap.set(processLineFill, { scaleY: 1 });
      window.gsap.set(processNodes, {
        borderColor: "#ff4337",
        color: "#ff4337",
        boxShadow: "0 0 14px rgba(242, 42, 42, 0.28)",
      });
      window.gsap.set([...processNumbers, ...processCopies], { clearProps: "opacity,transform" });

      const tween = window.gsap.fromTo(
        processSteps,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: "power2.out",
          scrollTrigger: {
            trigger: process,
            start: "top 82%",
            once: true,
          },
        },
      );

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        window.gsap.set(processSteps, { clearProps: "opacity,transform" });
      };
    });
  }

  function initContactScene() {
    if (!contact) return;

    window.gsap.set([contactTitle, contactCopy, contactCta], { opacity: 0, y: 24 });
    window.gsap.to([contactTitle, contactCopy, contactCta], {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: contact,
        start: "top 78%",
        once: true,
      },
    });

    window.gsap.set(contactRows, { opacity: 0, x: -30 });
    window.gsap.to(contactRows, {
      opacity: 1,
      x: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: contactList,
        start: "top 84%",
        once: true,
      },
    });

    window.gsap.set(laptop, { y: 120, rotateX: 25 });
    window.gsap.set(laptopScreen, { scaleY: 0.9 });

    window.gsap.to(laptop, {
      y: 0,
      rotateX: 8,
      ease: "none",
      scrollTrigger: {
        trigger: contactVisual,
        start: "top 95%",
        end: "top 50%",
        scrub: true,
      },
    });

    window.gsap.to(laptopScreen, {
      scaleY: 1,
      ease: "none",
      scrollTrigger: {
        trigger: contactVisual,
        start: "top 95%",
        end: "top 50%",
        scrub: true,
      },
    });
  }

  function initMarquee() {
    if (!marqueeTrack) return;

    marqueeTween = window.gsap.to(marqueeTrack, {
      xPercent: -50,
      duration: 38,
      ease: "none",
      repeat: -1,
    });
  }

  function initInteractiveLayer() {
    if (!hasGsap || !window.ScrollTrigger || reducedMotion) return;
    if (!cursorGlow || !cursorDot || !cursorRing || !cursorLabel) return;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const mm = window.gsap.matchMedia();

    mm.add("(min-width: 981px) and (hover: hover) and (pointer: fine)", () => {
      const gsap = window.gsap;
      const pointer = {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        active: false,
        target: null,
      };

      let cursorWasActive = false;
      let cursorVisible = false;
      let glowVisible = false;
      let customCursorClass = false;
      let cursorMode = "";
      let cursorLabelText = "VIEW";

      gsap.set(cursorGlow, {
        xPercent: -50,
        yPercent: -50,
        x: pointer.x,
        y: pointer.y,
      });
      gsap.set([cursorDot, cursorRing], { x: pointer.x, y: pointer.y });

      const setGlowX = gsap.quickTo(cursorGlow, "x", { duration: 0.8, ease: "power3.out" });
      const setGlowY = gsap.quickTo(cursorGlow, "y", { duration: 0.8, ease: "power3.out" });
      const setDotX = gsap.quickTo(cursorDot, "x", { duration: 0.12, ease: "power3.out" });
      const setDotY = gsap.quickTo(cursorDot, "y", { duration: 0.12, ease: "power3.out" });
      const setRingX = gsap.quickTo(cursorRing, "x", { duration: 0.42, ease: "power3.out" });
      const setRingY = gsap.quickTo(cursorRing, "y", { duration: 0.42, ease: "power3.out" });

      const setPortraitX = portrait
        ? gsap.quickTo(portrait, "rotationX", { duration: 0.8, ease: "power3.out" })
        : null;
      const setPortraitY = portrait
        ? gsap.quickTo(portrait, "rotationY", { duration: 0.8, ease: "power3.out" })
        : null;
      const setWordX = word ? gsap.quickTo(word, "x", { duration: 0.8, ease: "power3.out" }) : null;
      const setWordY = word ? gsap.quickTo(word, "y", { duration: 0.8, ease: "power3.out" }) : null;

      const shapeLayers = shapeItems.map((item) => ({
        depth: clamp(Number(item.dataset.depth) || 0.5, 0.2, 1),
        setX: gsap.quickTo(item, "x", { duration: 0.7, ease: "power3.out" }),
        setY: gsap.quickTo(item, "y", { duration: 0.7, ease: "power3.out" }),
      }));

      const cardLayers = projectCards
        .map((card, index) => {
          const tilt = projectTilts[index];
          const screen = projectScreens[index];
          if (!tilt || !screen) return null;

          return {
            card,
            screen,
            specX: 0.5,
            specY: 0.5,
            setRotationX: gsap.quickTo(tilt, "rotationX", {
              duration: 0.55,
              ease: "power3.out",
            }),
            setRotationY: gsap.quickTo(tilt, "rotationY", {
              duration: 0.55,
              ease: "power3.out",
            }),
          };
        })
        .filter(Boolean);

      const magnetLayers = magnets.map((element) => ({
        element,
        active: false,
        setX: gsap.quickTo(element, "x", { duration: 0.45, ease: "power3.out" }),
        setY: gsap.quickTo(element, "y", { duration: 0.45, ease: "power3.out" }),
      }));

      const handlePointerMove = (event) => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.active = true;
        pointer.target = event.target instanceof Element ? event.target : null;

        dotFields.forEach((field) => field.setPointer(pointer.x, pointer.y));
      };

      const handlePointerLeave = () => {
        pointer.active = false;
        pointer.target = null;
        dotFields.forEach((field) => field.clearPointer());
      };

      const resetMagnets = (elastic = true) => {
        magnetLayers.forEach((layer) => {
          if (!layer.active) return;

          layer.active = false;
          gsap.to(layer.element, {
            x: 0,
            y: 0,
            duration: elastic ? 0.85 : 0.3,
            ease: elastic ? "elastic.out(1, 0.35)" : "power2.out",
            overwrite: true,
          });
        });
      };

      const update = () => {
        const isLoading = body.classList.contains("is-loading");
        const desiredVisible = pointer.active && !isLoading;
        const effectsActive = pointer.active && !isLoading;

        if (desiredVisible && !cursorWasActive) {
          gsap.set([cursorDot, cursorRing], { x: pointer.x, y: pointer.y });
          gsap.set(cursorGlow, { x: pointer.x, y: pointer.y });
        }

        if (pointer.active) {
          setGlowX(pointer.x);
          setGlowY(pointer.y);
          setDotX(pointer.x);
          setDotY(pointer.y);
          setRingX(pointer.x);
          setRingY(pointer.y);
        }

        let hiddenCursor = !desiredVisible;

        if (desiredVisible) {
          const element = pointer.target;
          const overInput = element
            ? element.closest("input, textarea, select, [contenteditable='true']")
            : null;
          const overView =
            !overInput && element ? element.closest("[data-cursor]") : null;
          const overLink =
            !overInput && !overView && element
              ? element.closest("a, button, [role='button']")
              : null;
          const nextMode = overInput ? "hidden" : overView ? "view" : overLink ? "link" : "default";

          hiddenCursor = nextMode === "hidden";

          if (nextMode !== cursorMode) {
            cursorMode = nextMode;
            cursorRing.classList.toggle("is-view", nextMode === "view");
            cursorRing.classList.toggle("is-link", nextMode === "link");
          }

          if (overView) {
            const nextLabel = (overView.getAttribute("data-cursor") || "VIEW").trim() || "VIEW";

            if (nextLabel !== cursorLabelText) {
              cursorLabelText = nextLabel;
              cursorLabel.textContent = cursorLabelText;
            }
          }
        }

        cursorDot.classList.toggle("is-visible", desiredVisible);
        cursorRing.classList.toggle("is-visible", desiredVisible);
        cursorDot.classList.toggle("is-hidden", hiddenCursor);
        cursorRing.classList.toggle("is-hidden", hiddenCursor);

        const useCustomCursor = desiredVisible && !hiddenCursor;
        if (useCustomCursor !== customCursorClass) {
          customCursorClass = useCustomCursor;
          body.classList.toggle("has-custom-cursor", useCustomCursor);
        }

        if (desiredVisible !== cursorVisible) {
          cursorVisible = desiredVisible;

          if (desiredVisible) {
            if (!glowVisible) {
              glowVisible = true;
              gsap.to(cursorGlow, { opacity: 1, duration: 0.5, ease: "power2.out" });
            }
          } else if (glowVisible) {
            glowVisible = false;
            gsap.to(cursorGlow, { opacity: 0, duration: 0.45, ease: "power2.out" });
          }
        }

        if (!pointer.active) cursorWasActive = false;

        const offsetX = effectsActive ? pointer.x - window.innerWidth / 2 : 0;
        const offsetY = effectsActive ? pointer.y - window.innerHeight / 2 : 0;

        shapeLayers.forEach((layer) => {
          layer.setX(offsetX * layer.depth * 0.03);
          layer.setY(offsetY * layer.depth * 0.03);
        });

        if (hero && setPortraitX && setPortraitY && setWordX && setWordY) {
          const bounds = hero.getBoundingClientRect();
          const insideHero =
            effectsActive &&
            bounds.bottom > 0 &&
            bounds.top < window.innerHeight &&
            pointer.x >= bounds.left &&
            pointer.x <= bounds.right &&
            pointer.y >= Math.max(0, bounds.top) &&
            pointer.y <= Math.min(window.innerHeight, bounds.bottom);

          if (insideHero && bounds.width && bounds.height) {
            const normalX = clamp(
              (pointer.x - (bounds.left + bounds.width / 2)) / (bounds.width / 2),
              -1,
              1,
            );
            const normalY = clamp(
              (pointer.y - (bounds.top + bounds.height / 2)) / (bounds.height / 2),
              -1,
              1,
            );

            setPortraitX(normalY * -2);
            setPortraitY(normalX * 3);
            setWordX(normalX * -18);
            setWordY(normalY * -14);
          } else {
            setPortraitX(0);
            setPortraitY(0);
            setWordX(0);
            setWordY(0);
          }
        }

        const activeCard =
          effectsActive && pointer.target ? pointer.target.closest(".project-card") : null;

        cardLayers.forEach((layer) => {
          if (layer.card === activeCard) {
            const bounds = layer.screen.getBoundingClientRect();
            if (!bounds.width || !bounds.height) return;

            const normalX = clamp((pointer.x - bounds.left) / bounds.width - 0.5, -0.5, 0.5);
            const normalY = clamp((pointer.y - bounds.top) / bounds.height - 0.5, -0.5, 0.5);
            const specX = normalX + 0.5;
            const specY = normalY + 0.5;

            layer.setRotationY(normalX * 12);
            layer.setRotationX(normalY * -12);
            layer.specX += (specX - layer.specX) * 0.08;
            layer.specY += (specY - layer.specY) * 0.08;
            layer.screen.style.setProperty("--spec-x", `${(layer.specX * 100).toFixed(2)}%`);
            layer.screen.style.setProperty("--spec-y", `${(layer.specY * 100).toFixed(2)}%`);
            return;
          }

          layer.setRotationX(0);
          layer.setRotationY(0);
        });

        magnetLayers.forEach((layer) => {
          if (!effectsActive) {
            if (layer.active) {
              layer.active = false;
              gsap.to(layer.element, {
                x: 0,
                y: 0,
                duration: 0.85,
                ease: "elastic.out(1, 0.35)",
                overwrite: true,
              });
            }
            return;
          }

          const bounds = layer.element.getBoundingClientRect();
          const edgeX = Math.max(bounds.left - pointer.x, 0, pointer.x - bounds.right);
          const edgeY = Math.max(bounds.top - pointer.y, 0, pointer.y - bounds.bottom);
          const distance = Math.hypot(edgeX, edgeY);

          if (distance <= 80) {
            const centerX = bounds.left + bounds.width / 2;
            const centerY = bounds.top + bounds.height / 2;
            const directionX = pointer.x - centerX;
            const directionY = pointer.y - centerY;
            const length = Math.hypot(directionX, directionY) || 1;
            const pull = 12 * (1 - distance / 80);

            layer.active = true;
            layer.setX((directionX / length) * pull);
            layer.setY((directionY / length) * pull);
            return;
          }

          if (layer.active) {
            layer.active = false;
            gsap.to(layer.element, {
              x: 0,
              y: 0,
              duration: 0.85,
              ease: "elastic.out(1, 0.35)",
              overwrite: true,
            });
          }
        });

        if (desiredVisible) cursorWasActive = true;
      };

      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", handlePointerLeave);
      window.addEventListener("blur", handlePointerLeave);
      gsap.ticker.add(update);

      return () => {
        gsap.ticker.remove(update);
        resetMagnets(false);
        window.removeEventListener("pointermove", handlePointerMove);
        document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
        window.removeEventListener("blur", handlePointerLeave);
        body.classList.remove("has-custom-cursor");
        cursorDot.classList.remove("is-visible", "is-hidden");
        cursorRing.classList.remove("is-visible", "is-hidden", "is-view", "is-link");
        dotFields.forEach((field) => field.clearPointer());
        gsap.killTweensOf([cursorGlow, cursorDot, cursorRing]);
        gsap.set([cursorGlow, cursorDot, cursorRing], {
          clearProps: "opacity,transform",
        });
        gsap.set(shapeItems, { clearProps: "transform" });
        gsap.set(projectTilts, { clearProps: "transform" });
        gsap.set(magnets, { clearProps: "transform" });
        if (portrait) gsap.set(portrait, { clearProps: "rotationX,rotationY" });
        if (word) gsap.set(word, { clearProps: "x,y" });
        projectScreens.forEach((screen) => {
          screen.style.removeProperty("--spec-x");
          screen.style.removeProperty("--spec-y");
        });
      };
    });
  }

  function updateScrollProgress() {
    if (!progressFill) return;

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

    progressFill.style.transform = `scaleX(${progress})`;
  }

  function initLenis() {
    if (!hasGsap || !window.ScrollTrigger || reducedMotion || typeof window.Lenis === "undefined") return;

    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });

    lenis.on("scroll", window.ScrollTrigger.update);
    lenis.on("scroll", (event) => {
      updateScrollProgress();

      if (!marqueeTween) return;

      const velocity =
        event && typeof event.velocity === "number" ? event.velocity : Number(lenis.velocity) || 0;

      window.clearTimeout(marqueeResetTimer);
      const boost = Math.min(Math.abs(velocity) * 0.12, 4);

      window.gsap.to(marqueeTween, { timeScale: 1 + boost, duration: 0.3, overwrite: true });
      marqueeResetTimer = window.setTimeout(() => {
        window.gsap.to(marqueeTween, { timeScale: 1, duration: 0.6, overwrite: true });
      }, 160);
    });

    window.gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    window.gsap.ticker.lagSmoothing(0);

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");
        if (!href || href.length < 2) return;

        const target = document.querySelector(href);
        if (!target) return;

        event.preventDefault();
        lenis.scrollTo(target);
      });
    });
  }

  function initSectionScenes() {
    layoutProcessLine();

    if (!hasGsap || !window.ScrollTrigger || reducedMotion) return;

    window.gsap.registerPlugin(window.ScrollTrigger);
    initSceneReveals();
    initProjectScene();
    initProcessScene();
    initContactScene();
    initMarquee();
  }

  let processResizeTimer = 0;

  function handleProcessResize() {
    window.clearTimeout(processResizeTimer);
    processResizeTimer = window.setTimeout(() => {
      layoutProcessLine();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }, 120);
  }

  updateTopbar();
  setInitialHeroState();
  initSectionScenes();
  initDotFields();
  initInteractiveLayer();
  initLenis();
  updateScrollProgress();
  window.addEventListener("resize", handleProcessResize, { passive: true });
  window.addEventListener("resize", updateScrollProgress, { passive: true });
  window.addEventListener("scroll", updateTopbar, { passive: true });
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("load", () => {
    layoutProcessLine();
    dotFields.forEach((field) => field.resize());
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  });
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      layoutProcessLine();
      dotFields.forEach((field) => field.resize());
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  }
  /* ── Project detail dialogs ── */
  function initProjectDetails() {
    const cards = document.querySelectorAll(".project-card");

    cards.forEach((card) => {
      const dialogId = card.querySelector(".project-card__link")?.getAttribute("aria-controls");
      const dialog = dialogId ? document.getElementById(dialogId) : null;
      const link = card.querySelector(".project-card__link");
      if (!dialog || !link) return;

      link.addEventListener("click", (e) => {
        e.preventDefault();
        dialog.showModal();
      });

      const closeBtn = dialog.querySelector("[data-close-dialog]");
      if (closeBtn) {
        closeBtn.addEventListener("click", () => dialog.close());
      }

      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) dialog.close();
      });
    });
  }

  /* ── Contact form validation & submission ── */
  function initContactForm() {
    const form = document.querySelector("#contact-form");
    if (!form) return;

    const fields = [...form.querySelectorAll(".form-input")];
    const status = form.querySelector(".form-status");

    function validate(input) {
      const error = input.closest(".form-field")?.querySelector(".form-error");
      let msg = "";

      if (!input.value.trim()) {
        msg = "This field is required.";
      } else if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
        msg = "Please enter a valid email.";
      }

      if (error) error.textContent = msg;
      input.classList.toggle("is-invalid", !!msg);
      input.setAttribute("aria-invalid", String(Boolean(msg)));
      return !msg;
    }

    fields.forEach((input) => {
      input.addEventListener("blur", () => validate(input));
      input.addEventListener("input", () => {
        if (input.classList.contains("is-invalid")) validate(input);
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      let valid = true;
      fields.forEach((input) => {
        if (!validate(input)) valid = false;
      });
      if (!valid) {
        fields.find((input) => input.classList.contains("is-invalid"))?.focus();
        if (status) {
          status.textContent = "Please complete the highlighted fields.";
          status.classList.add("is-error");
        }
        return;
      }

      const values = Object.fromEntries(new FormData(form).entries());
      const submit = form.querySelector(".form-submit");
      const submitLabel = submit?.querySelector("span");
      const originalLabel = submitLabel?.textContent;

      if (submit) {
        submit.disabled = true;
        submit.setAttribute("aria-busy", "true");
      }
      if (submitLabel) submitLabel.textContent = "SENDING...";
      if (status) {
        status.textContent = "Sending your message…";
        status.classList.remove("is-error", "is-success");
      }

      try {
        const response = await fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: values.name,
            email: values.email,
            message: values.message,
            company: values.company,
          }),
        });
        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.ok) {
          throw new Error(data.error || "Could not send your message. Please try again.");
        }

        form.reset();
        fields.forEach((input) => {
          input.classList.remove("is-invalid");
          input.removeAttribute("aria-invalid");
          const error = input.closest(".form-field")?.querySelector(".form-error");
          if (error) error.textContent = "";
        });
        if (status) {
          status.textContent = "Thanks! Your message has been sent.";
          status.classList.add("is-success");
        }
      } catch (error) {
        if (status) {
          status.textContent = error.message || "Could not send your message. Please try again.";
          status.classList.add("is-error");
        }
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.removeAttribute("aria-busy");
        }
        if (submitLabel && originalLabel) submitLabel.textContent = originalLabel;
      }
    });
  }

  /* ── Ventures scroll reveal ── */
  function initVenturesScene() {
    if (!hasGsap || !window.ScrollTrigger || reducedMotion) return;

    const venturesSection = document.querySelector("#ventures");
    const ventureCards = [...document.querySelectorAll(".venture-card")];
    const venturesTitle = document.querySelector("#ventures-title");
    if (!venturesSection || !ventureCards.length) return;

    window.gsap.set(venturesTitle, { opacity: 0, y: 18 });
    window.gsap.set(ventureCards, { opacity: 0, y: 60 });

    window.gsap
      .timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: venturesSection,
          start: "top 78%",
          once: true,
        },
      })
      .to(venturesTitle, { opacity: 1, y: 0, duration: 0.7 }, 0)
      .to(ventureCards, { opacity: 1, y: 0, duration: 0.85, stagger: 0.15 }, 0.15);
  }

  /* ── Also Built scroll reveal ── */
  function initAlsoBuiltScene() {
    if (!hasGsap || !window.ScrollTrigger || reducedMotion) return;

    const alsoBuilt = document.querySelector(".also-built");
    if (!alsoBuilt) return;

    window.gsap.set(alsoBuilt, { opacity: 0, y: 20 });
    window.gsap.to(alsoBuilt, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      ease: "power2.out",
      scrollTrigger: {
        trigger: alsoBuilt,
        start: "top 88%",
        once: true,
      },
    });
  }

  initProjectDetails();
  initContactForm();
  initVenturesScene();
  initAlsoBuiltScene();
  startPreloader();
})();
