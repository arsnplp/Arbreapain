/* L'Arbre à Pain : interactions
   GSAP + ScrollTrigger + Lenis sont chargés avant ce fichier (assets/vendor). */
(function () {
  const doc = document.documentElement;

  // Mentions datées (horaires exceptionnels) : retirées dès le lendemain de leur dernier jour, sans attendre une mise à jour du site.
  const jour = new Date();
  const iso = jour.getFullYear() + "-" + String(jour.getMonth() + 1).padStart(2, "0") + "-" + String(jour.getDate()).padStart(2, "0");
  document.querySelectorAll("[data-jusqu]").forEach((el) => { if (iso > el.dataset.jusqu) el.remove(); });
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fin = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  const large = () => window.innerWidth > 820;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const aGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";

  /* ---------- Rideau entre les pages ---------- */
  const rideau = $(".rideau");
  const lever = () => rideau && rideau.classList.add("is-leve");
  window.addEventListener("pageshow", () => {
    if (!rideau) return;
    rideau.classList.remove("is-ferme", "is-pret");
    requestAnimationFrame(() => requestAnimationFrame(lever));
  });
  if (rideau && !calme) {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (/^(mailto|tel):/.test(a.getAttribute("href"))) return;
      e.preventDefault();
      rideau.classList.remove("is-leve");
      rideau.classList.add("is-pret");
      void rideau.offsetWidth;
      rideau.classList.remove("is-pret");
      rideau.classList.add("is-ferme");
      setTimeout(() => (location.href = a.href), 520);
    });
  }

  /* ---------- Menu mobile ---------- */
  const burger = $(".burger");
  if (burger) {
    burger.addEventListener("click", () => {
      const ouvert = doc.classList.toggle("menu-ouvert");
      burger.setAttribute("aria-expanded", ouvert);
    });
    $$(".volet a").forEach((a) => a.addEventListener("click", () => doc.classList.remove("menu-ouvert")));
  }

  /* ---------- Défilement fluide ---------- */
  let lenis = null;
  if (!calme && typeof Lenis !== "undefined" && fin) {
    lenis = new Lenis({ lerp: 0.11 });
    if (aGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const boucle = (t) => { lenis.raf(t); requestAnimationFrame(boucle); };
      requestAnimationFrame(boucle);
    }
  }

  /* ---------- En-tête qui se range ---------- */
  const tete = $(".tete");
  let dernier = 0;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (tete && !doc.classList.contains("menu-ouvert")) tete.classList.toggle("is-cachee", y > dernier && y > 400);
    dernier = y;
  }, { passive: true });

  /* ---------- Apparitions ---------- */
  const vus = new IntersectionObserver((entrees) => {
    entrees.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-vu"); vus.unobserve(e.target); } });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  $$("[data-monte]").forEach((el) => { el.innerHTML = `<span class="m">${el.innerHTML}</span>`; vus.observe(el); });

  /* ---------- Photos : repli propre si l'image ne charge pas ---------- */
  $$(".ph img, .affiche__cadre img").forEach((img) => {
    const vide = () => { const p = img.closest(".ph"); p ? p.classList.add("ph--vide") : (img.style.opacity = 0); };
    if (img.complete && img.naturalWidth === 0) vide();
    img.addEventListener("error", vide);
  });

  /* ---------- Boutons : l'onde part du point de contact ---------- */
  $$(".btn").forEach((b) => {
    const pose = (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--x", e.clientX - r.left + "px");
      b.style.setProperty("--y", e.clientY - r.top + "px");
    };
    b.addEventListener("pointerenter", pose);
    b.addEventListener("pointerdown", pose);
  });

  /* ---------- Miettes au clic ---------- */
  const teintes = ["#C8A04A", "#EBD49A", "#B4472A", "#F4C92E", "#FBF0E4"];
  if (!calme) {
    document.addEventListener("pointerdown", (e) => {
      if (e.target.closest("input,textarea,select")) return;
      for (let i = 0; i < 9; i++) {
        const m = document.createElement("i");
        m.className = "miette";
        const t = 5 + Math.random() * 8;
        m.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${t}px;height:${t}px;background:${teintes[i % teintes.length]}`;
        document.body.appendChild(m);
        const a = Math.random() * Math.PI * 2;
        const d = 40 + Math.random() * 80;
        m.animate([
          { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 30}px)) rotate(${Math.random() * 360}deg) scale(1)`, opacity: 1, offset: 0.45 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.25}px), calc(-50% + ${Math.sin(a) * d + 90}px)) rotate(${Math.random() * 720}deg) scale(.3)`, opacity: 0 }
        ], { duration: 750 + Math.random() * 350, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => m.remove();
      }
    });
  }

  /* ---------- Curseur ---------- */
  const curseur = $(".curseur");
  if (curseur && fin && !calme) {
    let cx = -100, cy = -100, x = -100, y = -100;
    window.addEventListener("pointermove", (e) => { cx = e.clientX; cy = e.clientY; });
    const suit = () => {
      x += (cx - x) * 0.22; y += (cy - y) * 0.22;
      curseur.style.transform = `translate(${x}px,${y}px)`;
      requestAnimationFrame(suit);
    };
    suit();
    document.addEventListener("pointerover", (e) => {
      const mot = e.target.closest("[data-curseur]");
      const lien = e.target.closest("a,button");
      curseur.classList.toggle("is-mot", !!mot);
      curseur.classList.toggle("is-lien", !mot && !!lien);
      curseur.textContent = mot ? mot.dataset.curseur : "";
    });
  } else if (curseur) curseur.remove();

  /* ---------- Version coupée : active le clic seulement si l'image existe ---------- */
  const sansCoupe = (f) => {
    f.classList.add("sans-coupe"); f.classList.remove("fruit--clic");
    ["role", "tabindex", "aria-pressed", "aria-label", "data-curseur"].forEach((a) => f.removeAttribute(a));
    const im = $(".fruit__coupe", f); if (im) im.remove();
    const sc = f.closest(".creation__scene, .hero__fruit"); if (sc) sc.classList.add("sans-coupe-parent");
    if (f.closest(".hero")) { document.documentElement.classList.add("hero-sans-coupe"); const d = $(".hero__defile"); if (d) d.lastChild.textContent = "Faites défiler"; }
  };
  $$(".fruit").forEach((f) => {
    const im = $(".fruit__coupe", f);
    if (!im) { if (f.classList.contains("fruit--clic")) sansCoupe(f); return; }
    const rate = () => { if (/\.webp$/.test(im.src)) im.src = im.src.replace(/\.webp$/, ".png"); else sansCoupe(f); };
    const ok = () => document.documentElement.classList.add("a-coupe");
    im.addEventListener("load", ok);
    if (im.complete && im.naturalWidth > 0) ok();
    im.addEventListener("error", rate);
    if (im.complete && im.naturalWidth === 0) rate();
  });

  /* ---------- Créations : un clic, un coup de couteau ---------- */
  $$(".creation").forEach((c) => {
    const f = $(".fruit", c);
    if (!f) return;
    const coupe = () => {
      if (f.classList.contains("sans-coupe")) return;
      const etat = f.classList.toggle("is-coupe");
      c.classList.toggle("is-coupee", etat);
      f.setAttribute("aria-pressed", etat);
      f.dataset.curseur = etat ? "Refermer" : "Couper";
      if (curseur) curseur.textContent = f.dataset.curseur;
    };
    f.addEventListener("click", coupe);
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); coupe(); } });
  });

  /* ---------- Ingrédients : la photo suit la souris ---------- */
  const flotte = $(".flotte");
  if (flotte && fin) {
    const img = $("img", flotte);
    let fx = 0, fy = 0, tx = 0, ty = 0, actif = false;
    $$(".ingredients li").forEach((li) => {
      li.addEventListener("pointerenter", () => { img.src = li.dataset.photo; flotte.classList.add("is-la"); actif = true; });
      li.addEventListener("pointerleave", () => { flotte.classList.remove("is-la"); actif = false; });
    });
    window.addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; });
    const glisse = () => {
      fx += (tx - fx) * 0.12; fy += (ty - fy) * 0.12;
      const penche = Math.max(-14, Math.min(14, (tx - fx) * 0.12));
      if (actif || flotte.classList.contains("is-la")) flotte.style.transform = `translate(${fx + 40}px,${fy}px) translate(0,-50%) rotate(${penche - 4}deg)`;
      requestAnimationFrame(glisse);
    };
    glisse();
  }

  /* ---------- Appel final : la lumière suit la souris ---------- */
  $$(".appel").forEach((a) => a.addEventListener("pointermove", (e) => {
    const r = a.getBoundingClientRect();
    a.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
    a.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
  }));

  /* ---------- Mur de réalisations : voir plus, vidéos, visionneuse ---------- */
  // Vidéos muettes « data-auto » : lecture quand elles arrivent à l'écran, pause quand on les quitte
  const autos = $$("video[data-auto]");
  if (autos.length && "IntersectionObserver" in window) {
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const veille = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting && !calme ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: 0.35 });
    autos.forEach((v) => veille.observe(v));
  }

  const mur = $("[data-mur]");
  if (mur) {
    const plus = $("[data-mur-plus]");
    if (plus) plus.addEventListener("click", () => {
      mur.classList.add("est-ouvert"); plus.setAttribute("aria-expanded", "true"); plus.style.display = "none";
      if (typeof ScrollTrigger !== "undefined") setTimeout(() => ScrollTrigger.refresh(), 60);
    });
    const vues = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }), { threshold: 0.35 });
    $$("video", mur).forEach((v) => vues.observe(v));
    const boite = document.createElement("div");
    boite.className = "visionneuse"; boite.setAttribute("role", "dialog"); boite.setAttribute("aria-modal", "true"); boite.setAttribute("aria-label", "Réalisation en grand");
    boite.innerHTML = '<div class="visionneuse__media"></div><button type="button" data-ferme aria-label="Fermer">\u00d7</button><button type="button" data-prec aria-label="Précédente">\u2039</button><button type="button" data-suiv aria-label="Suivante">\u203a</button>';
    document.body.appendChild(boite);
    const zone = $(".visionneuse__media", boite);
    let courant = 0;
    const visibles = () => $$(".tuile:not([data-clone])", mur).filter((t) => !t.closest("li[hidden]")).sort((a, b) => a.dataset.i - b.dataset.i);
    const montre = (i) => {
      const liste = visibles(); courant = (i + liste.length) % liste.length;
      const t = liste[courant], v = $("video", t), im = $("img:not(.pastille img)", t);
      zone.innerHTML = (v ? `<video src="${v.getAttribute("src")}" controls autoplay loop playsinline></video>` : `<img src="${t.dataset.grand || $(":scope > img", t).getAttribute("src")}" alt="${t.dataset.titre}">`) + `<p>${t.dataset.titre}</p>` + (t.dataset.commande ? `<p class="visionneuse__action"><a class="btn btn--clair" href="${t.dataset.commande}">${t.dataset.appel || "Commander"}</a></p>` : "");
      boite.classList.toggle("a-commande", !!t.dataset.commande); boite.classList.toggle("est-portrait", t.dataset.format === "portrait"); boite.classList.toggle("est-paysage", t.dataset.format === "paysage");
      boite.classList.add("est-ouverte"); if (lenis) lenis.stop();
    };
    const ferme = () => { boite.classList.remove("est-ouverte"); zone.innerHTML = ""; if (lenis) lenis.start(); };
    mur.addEventListener("click", (e) => { const t = e.target.closest(".tuile"); if (!t) return; const k = visibles().indexOf(t); montre(k < 0 ? +t.dataset.i : k); });
    boite.addEventListener("click", (e) => {
      if (e.target.closest("[data-prec]")) montre(courant - 1);
      else if (e.target.closest("[data-suiv]")) montre(courant + 1);
      else if (!e.target.closest("img,video,a")) ferme();
    });
    document.addEventListener("keydown", (e) => {
      if (!boite.classList.contains("est-ouverte")) return;
      if (e.key === "Escape") ferme(); if (e.key === "ArrowLeft") montre(courant - 1); if (e.key === "ArrowRight") montre(courant + 1);
    });
  }

  /* ---------- Formulaire de devis (envoi vers la plateforme ACCO, sans quitter la page) ---------- */
  const form = $(".formulaire");
  if (form) form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const retour = $(".formulaire__retour", form);
    const bouton = $("button[type=submit]", form);
    bouton.disabled = true;
    retour.textContent = "Envoi en cours…";
    try {
      const rep = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      const json = await rep.json().catch(() => ({}));
      if (rep.ok && json.ok) { retour.textContent = "Merci ! Nous vous répondons très vite."; form.reset(); }
      else retour.textContent = json.error || "L'envoi n'a pas abouti. Réessayez dans un instant.";
    } catch (err) {
      retour.textContent = "L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez.";
    }
    bouton.disabled = false;
  });

  /* ---------- Manifeste : les mots se lisent au défilement ---------- */
  $$(".manifeste").forEach((m) => {
    m.innerHTML = m.textContent.trim().split(/\s+/).map((w) => `<span class="mot">${w}</span>`).join(" ");
  });

  if (!aGsap || calme) {
    $$(".manifeste .mot").forEach((m) => m.classList.add("is-lu"));
    $$(".ans__chiffre").forEach((c) => (c.textContent = c.dataset.cible));
    const hf = $(".hero .fruit"); if (hf) hf.classList.add("fruit--clic");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  $$(".manifeste").forEach((m) => {
    const mots = $$(".mot", m);
    ScrollTrigger.create({
      trigger: m, start: "top 78%", end: "bottom 45%", scrub: true,
      onUpdate: (s) => { const n = Math.round(s.progress * mots.length); mots.forEach((w, i) => w.classList.toggle("is-lu", i < n)); }
    });
  });

  /* ---------- Hero : la poire passe sous la lame ---------- */
  const hero = $(".hero");
  if (hero) {
    const fruit = $(".fruit", hero);
    const tl = gsap.timeline({
      scrollTrigger: { trigger: hero, start: "top top", end: "+=170%", pin: $(".hero__scene", hero), scrub: 0.6, anticipatePin: 1 }
    });
    tl.to(hero, { "--rature": 1, duration: 0.5, ease: "power2.inOut" }, 0)
      .to(fruit, { "--cut": () => (fruit.classList.contains("sans-coupe") ? 0 : 1), duration: 1.4, ease: "none" }, 0.2)
      .to(hero, { backgroundColor: "#FBF0E4", color: "#2B140C", duration: 1.1, ease: "none" }, 0.5)
      .to(".hero__t1", { opacity: 0, y: -40, duration: 0.4 }, 0.85)
      .fromTo(".hero__t2", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.5 }, 1.3)
      .to(".etiquette", { opacity: () => (fruit.classList.contains("sans-coupe") ? 0 : 1), stagger: 0.14, duration: 0.35 }, 1.5)
      .to({}, { duration: 0.5 });
    gsap.from(".hero__t1 .ligne", { yPercent: 115, duration: 1.2, stagger: 0.09, ease: "expo.out", delay: 0.55 });
    gsap.from(fruit, { scale: 0.4, rotate: 40, opacity: 0, duration: 1.4, ease: "expo.out", delay: 0.6 });
  }

  /* ---------- Collection : défilement horizontal, un monde de couleur par création ---------- */
  const coll = $(".collection");
  if (coll && large()) {
    const piste = $(".collection__piste", coll);
    const dist = () => piste.scrollWidth - window.innerWidth;
    const defile = gsap.to(piste, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: coll, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    $$(".creation[data-monde]", coll).forEach((c) => {
      ScrollTrigger.create({
        trigger: c, containerAnimation: defile, start: "left 62%", end: "right 62%",
        onToggle: (s) => s.isActive && gsap.to(coll, { backgroundColor: c.dataset.monde, color: c.dataset.encre || "#2B140C", duration: 0.7, overwrite: "auto" })
      });
      gsap.fromTo($(".creation__scene", c), { rotate: -5, y: 26 }, { rotate: 4, y: -10, ease: "none", scrollTrigger: { trigger: c, containerAnimation: defile, start: "left right", end: "right left", scrub: true } });
    });
  }

  /* ---------- Cartes empilées ---------- */
  const cartes = $$(".carte");
  // Sur téléphone, une carte plus haute que l'écran ne se fige qu'une fois son bas visible (--h = sa hauteur), pour que son bouton reste atteignable.
  const hautCartes = () => cartes.forEach((c) => c.style.setProperty("--h", c.offsetHeight + "px"));
  if (cartes.length) { hautCartes(); addEventListener("resize", hautCartes); addEventListener("load", hautCartes); }
  cartes.forEach((c, i) => {
    if (i === cartes.length - 1) return;
    gsap.to(c, { scale: 0.93, ease: "none", scrollTrigger: { trigger: cartes[i + 1], start: "top bottom", end: "top 120px", scrub: true } });
  });

  /* ---------- 28 ans ---------- */
  $$(".ans__chiffre").forEach((c) => {
    const o = { v: 0 };
    gsap.to(o, { v: +c.dataset.cible, duration: 2.2, ease: "power3.out", snap: { v: 1 }, onUpdate: () => (c.textContent = o.v), scrollTrigger: { trigger: c, start: "top 82%" } });
    gsap.fromTo(c, { "--reflet": "100%" }, { "--reflet": "0%", ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- Page équipe ---------- */
  $$("[data-zoom]").forEach((el) => gsap.fromTo(el, { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
  $$(".affiche__cadre").forEach((el) => gsap.to(el, { clipPath: "inset(6% 4% 0% 4% round 40px)", ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } }));
  $$("[data-glisse]").forEach((el) => gsap.fromTo(el, { xPercent: 4 }, { xPercent: -+el.dataset.glisse * 2, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
  $$(".grandit").forEach((el) => gsap.fromTo(el, { scale: 0.62, rotate: -7, y: 80 }, { scale: 1, rotate: 0, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "center 55%", scrub: 0.4 } }));
  $$(".metier").forEach((el, i) => gsap.from(el, { rotate: i % 2 ? 5 : -5, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: true } }));
  $$(".arche").forEach((el) => gsap.from(el, { clipPath: "inset(100% 0 0 0 round 999px 999px 28px 28px)", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 75%" } }));


  /* ---------- Parallaxes discrets ---------- */
  $$("[data-derive]").forEach((el) => {
    gsap.fromTo(el, { yPercent: -+el.dataset.derive }, { yPercent: +el.dataset.derive, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
  });
  $$(".entree__fruit").forEach((el) => gsap.to(el, { rotate: 38, yPercent: 26, ease: "none", scrollTrigger: { trigger: el.closest(".entree"), start: "top top", end: "bottom top", scrub: true } }));
  $$(".pied__mot").forEach((el) => gsap.from(el, { yPercent: 60, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } }));

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
