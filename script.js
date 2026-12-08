
/* =====================================================
   LMG PORTFOLIO — CONSTELLATIONS + SCROLL MOTION
===================================================== */

(() => {
  "use strict";

  // 1. CONNECT HTML WITH JAVASCRIPT

  const canvas = document.getElementById("generative-art");

  if (!canvas) {
    console.warn("Canvas #generative-art was not found.");
    return;
  }

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    console.warn("Your browser could not create a 2D canvas context.");
    return;
  }


  // 2. CANVAS DIMENSIONS

  let width = 0;
  let height = 0;
  let dpr = 1;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();

    dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }


  // 3. CONSTELLATION BLUEPRINTS

  const constellationBlueprints = [

    {
      stars: [
        [.49,.22],
        [.56,.15],
        [.64,.21],
        [.61,.33],
        [.70,.38],
        [.76,.26],
        [.84,.30]
      ],

      links: [
        [0,1],
        [1,2],
        [2,3],
        [3,0],
        [3,4],
        [4,5],
        [5,6],
        [2,5]
      ]
    },

    {
      stars: [
        [.68,.57],
        [.76,.48],
        [.84,.55],
        [.91,.46],
        [.94,.64],
        [.85,.72],
        [.74,.69]
      ],

      links: [
        [0,1],
        [1,2],
        [2,3],
        [3,4],
        [4,5],
        [5,6],
        [6,0],
        [2,5]
      ]
    },

    {
      stars: [
        [.46,.76],
        [.53,.66],
        [.60,.72],
        [.63,.84],
        [.55,.91],
        [.46,.86]
      ],

      links: [
        [0,1],
        [1,2],
        [2,3],
        [3,4],
        [4,5],
        [5,0],
        [1,4]
      ]
    }

  ];


  // 4. CREATE CONSTELLATIONS

  const constellations = constellationBlueprints.map(
    (blueprint, index) => ({

      phase: index * 1.7,

      driftX: 0.012 + index * 0.003,
      driftY: 0.009 + index * 0.002,

      stars: blueprint.stars.map(([x, y]) => ({

        baseX: x,
        baseY: y,

        x,
        y,

        radius: 1.2 + Math.random() * 1.3,

        phase: Math.random() * Math.PI * 2,

        speed: 0.35 + Math.random() * 0.35,

        drift: 0.0015 + Math.random() * 0.0018,

        twinkle: Math.random() * Math.PI * 2

      })),

      links: blueprint.links

    })
  );


  // 5. BACKGROUND STARS

  const backgroundStars = Array.from(
    { length: 95 },

    () => ({

      x: Math.random(),
      y: Math.random(),

      radius: 0.35 + Math.random() * 0.85,

      phase: Math.random() * Math.PI * 2,

      speed: 0.3 + Math.random() * 0.7

    })
  );


  // 6. MOVE CONSTELLATIONS

  function updateConstellations(time) {

    constellations.forEach((group) => {

      const t = time * 0.00012;

      const groupX =
        Math.sin(t + group.phase) * group.driftX;

      const groupY =
        Math.cos(t * 0.8 + group.phase) * group.driftY;


      group.stars.forEach((star) => {

        const localT =
          time * 0.00018 * star.speed;

        star.x =
          star.baseX +
          groupX +
          Math.sin(localT + star.phase) * star.drift;

        star.y =
          star.baseY +
          groupY +
          Math.cos(localT * 0.85 + star.phase) * star.drift;

      });

    });

  }


  // 7. DRAW BACKGROUND STARS

  function drawBackgroundStars(time) {

    backgroundStars.forEach((star) => {

      const pulse =
        0.25 +
        (Math.sin(
          time * 0.001 * star.speed + star.phase
        ) + 1) * 0.22;

      ctx.beginPath();

      ctx.arc(
        star.x * width,
        star.y * height,
        star.radius,
        0,
        Math.PI * 2
      );

      ctx.fillStyle =
        `rgba(218, 202, 231, ${pulse})`;

      ctx.fill();

    });

  }


  // 8. DRAW CONSTELLATIONS

  function drawConstellation(group, time) {

    // Draw connecting lines

    group.links.forEach(([a, b]) => {

      const first = group.stars[a];
      const second = group.stars[b];

      ctx.beginPath();

      ctx.moveTo(
        first.x * width,
        first.y * height
      );

      ctx.lineTo(
        second.x * width,
        second.y * height
      );

      const pulse =
        0.18 +
        (Math.sin(time * 0.00035 + group.phase) + 1) * 0.07;

      ctx.strokeStyle =
        `rgba(183, 158, 207, ${pulse})`;

      ctx.lineWidth = 0.85;

      ctx.stroke();

    });


    // Draw individual stars

    group.stars.forEach((star) => {

      const x = star.x * width;
      const y = star.y * height;

      const pulse =
        0.55 +
        (Math.sin(time * 0.001 + star.twinkle) + 1) * 0.2;


      // Outer glow

      ctx.beginPath();

      ctx.arc(
        x,
        y,
        star.radius * 3.8,
        0,
        Math.PI * 2
      );

      ctx.fillStyle =
        `rgba(180, 147, 207, ${pulse * 0.13})`;

      ctx.fill();


      // Star center

      ctx.beginPath();

      ctx.arc(
        x,
        y,
        star.radius,
        0,
        Math.PI * 2
      );

      ctx.fillStyle =
        `rgba(242, 234, 248, ${pulse})`;

      ctx.fill();

    });

  }


  // 9. ANIMATION LOOP

  function render(time = 0) {

    ctx.clearRect(0, 0, width, height);

    if (!reducedMotion) {
      updateConstellations(time);
    }

    drawBackgroundStars(time);

    constellations.forEach((group) => {
      drawConstellation(group, time);
    });

    if (!reducedMotion) {
      window.requestAnimationFrame(render);
    }

  }


  // 10. INITIALIZE CANVAS

  resizeCanvas();
  render();


  // 11. RESPONSIVE CANVAS

  let resizeTimer;

  window.addEventListener("resize", () => {

    window.clearTimeout(resizeTimer);

    resizeTimer = window.setTimeout(
      resizeCanvas,
      100
    );

  });


  // 12. SCROLL-DRIVEN ORBITAL ANIMATION

  const interlude = document.querySelector(".interlude");

  let scrollQueued = false;

  function updateScrollEffect() {

    if (!interlude) return;

    const rect = interlude.getBoundingClientRect();

    const viewport = window.innerHeight;

    const progress = Math.max(
      0,
      Math.min(
        1,
        (viewport - rect.top) / (viewport + rect.height)
      )
    );


    // Rotation

    interlude.style.setProperty(
      "--turn",
      `${progress * 135}deg`
    );


    // Scale

    interlude.style.setProperty(
      "--zoom",
      `${0.82 + progress * 0.24}`
    );


    // Vertical movement

    interlude.style.setProperty(
      "--lift",
      `${(progress - 0.5) * -34}px`
    );

    scrollQueued = false;

  }


  window.addEventListener(
    "scroll",

    () => {

      if (!scrollQueued) {

        window.requestAnimationFrame(
          updateScrollEffect
        );

        scrollQueued = true;

      }

    },

    { passive: true }

  );

  window.addEventListener(
    "resize",
    updateScrollEffect
  );

  updateScrollEffect();


  // 13. REVEAL SECTIONS ON SCROLL

  const revealTargets = document.querySelectorAll(

    ".section-index, " +
    ".section-heading, " +
    ".about-text, " +
    ".skills-area, " +
    ".section-title-row, " +
    ".project-card, " +
    ".achievement-item, " +
    ".creative-layout, " +
    ".creative-tile, " +
    ".contact-section .eyebrow, " +
    ".contact-section h2"

  );


  revealTargets.forEach((element) => {

    element.classList.add("js-reveal");

  });


  if (
    "IntersectionObserver" in window &&
    !reducedMotion
  ) {

    const observer = new IntersectionObserver(

      (entries, currentObserver) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {

            entry.target.classList.add("is-visible");

            currentObserver.unobserve(
              entry.target
            );

          }

        });

      },

      { threshold: 0.12 }

    );


    revealTargets.forEach((element) => {

      observer.observe(element);

    });

  } else {

    revealTargets.forEach((element) => {

      element.classList.add("is-visible");

    });

  }


  // 14. CONFIRM INITIALIZATION

  console.log(
    "Portfolio ready: canvas, constellations and scroll effects initialized."
  );

})();
