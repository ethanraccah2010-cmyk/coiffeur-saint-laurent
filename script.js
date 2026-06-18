/* =========================================================================
   COIFFURE SAINT LAURENT — script.js (JavaScript vanilla, aucune dépendance)
   -------------------------------------------------------------------------
   Même logique technique que le site de référence, mais SANS backend :
   le formulaire est une simple « demande de rendez-vous » envoyée à Formspree.

   1. Navigation mobile (hamburger)
   2. Nav transparente → sombre/opaque au scroll
   3. Reveal au scroll (IntersectionObserver)
   4. Année du footer automatique
   5. Fallback images manquantes → placeholder élégant (jamais d'image cassée)
   6. Lightbox galerie
   7. Formulaire de demande de RDV (honeypot + envoi Formspree, sans rechargement)
   ========================================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -----------------------------------------------------------------------
     1. NAVIGATION MOBILE (hamburger)
     --------------------------------------------------------------------- */
  var nav = document.querySelector("[data-nav]");
  var toggle = document.querySelector("[data-nav-toggle]");

  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    // Ferme le menu mobile au clic sur un lien
    nav.querySelectorAll(".nav__mobile a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });

    // Ferme avec la touche Échap
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* -----------------------------------------------------------------------
     2. NAV TRANSPARENTE → SOMBRE/OPAQUE AU SCROLL
     --------------------------------------------------------------------- */
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* -----------------------------------------------------------------------
     3. REVEAL AU SCROLL (IntersectionObserver)
     --------------------------------------------------------------------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    // Fallback : tout visible si pas d'IntersectionObserver ou mouvement réduit
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* -----------------------------------------------------------------------
     4. ANNÉE DU FOOTER AUTOMATIQUE
     --------------------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* -----------------------------------------------------------------------
     5. FALLBACK IMAGES MANQUANTES → PLACEHOLDER ÉLÉGANT
     --------------------------------------------------------------------- */
  function placeholderMarkup(label) {
    return (
      '<div class="img-ph" role="img" aria-label="' + (label || "Photo à venir") + '">' +
        '<div class="img-ph__inner">' +
          '<i class="fa-solid fa-scissors" aria-hidden="true"></i>' +
          '<span>Coiffure Saint Laurent</span>' +
          '<small>Photo à venir</small>' +
        '</div>' +
      '</div>'
    );
  }

  // Remplace une <img> cassée par le placeholder, en conservant le conteneur.
  function swapToPlaceholder(img) {
    var label = img.getAttribute("alt") || "Photo à venir";
    var ph = document.createElement("div");
    ph.innerHTML = placeholderMarkup(label);
    var node = ph.firstChild;
    if (img.parentNode) {
      img.parentNode.replaceChild(node, img);
    }
  }

  document.querySelectorAll("img[data-fallback]").forEach(function (img) {
    // Pas de src → placeholder direct
    if (!img.getAttribute("src")) {
      swapToPlaceholder(img);
      return;
    }
    // Le script étant en bas de page, l'image a souvent déjà fini de charger
    // (ou échoué) : on teste tout de suite si elle est cassée/vide.
    if (img.complete) {
      if (img.naturalWidth === 0) { swapToPlaceholder(img); }
      return;
    }
    img.addEventListener("error", function () { swapToPlaceholder(img); });
    img.addEventListener("load", function () {
      if (img.naturalWidth === 0) { swapToPlaceholder(img); }
    });
  });

  /* -----------------------------------------------------------------------
     6. LIGHTBOX GALERIE (vanilla, sans librairie)
     --------------------------------------------------------------------- */
  var lightbox = document.querySelector("[data-lightbox]");
  if (lightbox) {
    var lbWrap = lightbox.querySelector(".lightbox__img-wrap");
    var btnClose = lightbox.querySelector(".lightbox__close");
    var btnPrev = lightbox.querySelector(".lightbox__prev");
    var btnNext = lightbox.querySelector(".lightbox__next");
    var cells = Array.prototype.slice.call(document.querySelectorAll("[data-lb-item]"));
    var current = 0;

    function renderSlide(index) {
      var cell = cells[index];
      if (!cell) return;
      var img = cell.querySelector("img");
      lbWrap.innerHTML = "";
      if (img && img.getAttribute("src") && img.naturalWidth !== 0) {
        var big = document.createElement("img");
        big.src = img.getAttribute("src");
        big.alt = img.getAttribute("alt") || "Réalisation Coiffure Saint Laurent";
        lbWrap.appendChild(big);
      } else {
        // Reflète le placeholder dans la lightbox
        lbWrap.innerHTML = placeholderMarkup(
          (img && img.getAttribute("alt")) || "Photo à venir"
        );
      }
    }

    function openAt(index) {
      current = index;
      renderSlide(current);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      btnClose.focus();
    }
    function close() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
    function go(dir) {
      current = (current + dir + cells.length) % cells.length;
      renderSlide(current);
    }

    cells.forEach(function (cell, i) {
      cell.addEventListener("click", function () { openAt(i); });
      cell.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openAt(i); }
      });
    });

    btnClose.addEventListener("click", close);
    btnPrev.addEventListener("click", function () { go(-1); });
    btnNext.addEventListener("click", function () { go(1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) close();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    });
  }

  /* -----------------------------------------------------------------------
     7. FORMULAIRE — DEMANDE DE RENDEZ-VOUS (sans backend)
     -----------------------------------------------------------------------
     - Validation HTML5 + retours visuels champ par champ.
     - Honeypot « _gotcha » : laissé vide par un humain, rempli par un bot.
     - Envoi en AJAX vers Formspree (action du <form>) : la page ne recharge pas,
       un message de confirmation ou d'erreur s'affiche.
     --------------------------------------------------------------------- */
  var form = document.querySelector("[data-rdv-form]");
  if (form) {
    var feedback = document.querySelector("[data-form-feedback]");
    var defaultOkMsg = feedback ? feedback.querySelector("span").textContent : "";
    var TEL = "06 59 06 55 87";
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitHtml = submitBtn ? submitBtn.innerHTML : "";

    function setError(field, on) {
      var wrap = field.closest(".field");
      if (wrap) wrap.classList.toggle("has-error", on);
    }
    function validateField(field) {
      var valid = field.checkValidity();
      setError(field, !valid);
      return valid;
    }

    // Validation à la volée (on ignore honeypot et champs cachés).
    form.querySelectorAll(".field input:not([type=hidden]), .field select, .field textarea").forEach(function (field) {
      field.addEventListener("blur", function () { validateField(field); });
      field.addEventListener("input", function () {
        var wrap = field.closest(".field");
        if (wrap && wrap.classList.contains("has-error")) { validateField(field); }
      });
    });

    function setSending(on) {
      if (!submitBtn) return;
      submitBtn.disabled = on;
      submitBtn.innerHTML = on
        ? '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Envoi en cours…'
        : submitHtml;
    }

    function showFeedback(type, customMsg) {
      if (!feedback) {
        if (type === "error") alert(customMsg || "Une erreur est survenue.");
        return;
      }
      var icon = feedback.querySelector("i");
      var text = feedback.querySelector("span");
      var isError = type === "error";

      feedback.classList.toggle("is-error", isError);
      if (icon) {
        icon.className = isError ? "fa-solid fa-circle-exclamation" : "fa-solid fa-circle-check";
      }
      if (text) {
        text.textContent = customMsg || (isError
          ? "Une erreur est survenue. Réessayez ou appelez le " + TEL + "."
          : defaultOkMsg);
      }
      feedback.classList.add("is-visible");
      feedback.setAttribute("role", isError ? "alert" : "status");
      feedback.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });

      if (!isError) {
        window.setTimeout(function () { feedback.classList.remove("is-visible"); }, 9000);
      }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Honeypot rempli → on simule un succès silencieux (on n'envoie rien).
      if (form._gotcha && form._gotcha.value) {
        showFeedback("ok");
        form.reset();
        return;
      }

      // Validation des champs visibles obligatoires.
      var fields = form.querySelectorAll(".field input:not([type=hidden]), .field select, .field textarea");
      var allValid = true;
      var firstInvalid = null;
      fields.forEach(function (field) {
        if (!validateField(field)) {
          allValid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });
      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // ★ À CONFIGURER : remplacez l'action du <form> par votre identifiant
      //   Formspree (https://formspree.io/f/XXXXXXXX). Tant qu'il reste le
      //   placeholder, on affiche directement la confirmation côté client.
      var action = form.getAttribute("action") || "";
      var isPlaceholder = !action || action.indexOf("XXXXXXXX") !== -1;

      if (isPlaceholder) {
        // Mode maquette : pas d'envoi réel, confirmation immédiate.
        setSending(true);
        window.setTimeout(function () {
          setSending(false);
          showFeedback("ok");
          form.reset();
        }, 600);
        return;
      }

      // Envoi réel vers Formspree (AJAX, sans rechargement de page).
      setSending(true);
      fetch(action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      })
        .then(function (r) {
          if (r.ok) {
            showFeedback("ok");
            form.reset();
          } else {
            showFeedback("error", "L'envoi a échoué. Réessayez ou appelez le " + TEL + ".");
          }
        })
        .catch(function () {
          showFeedback("error", "Connexion impossible. Réessayez ou appelez le " + TEL + ".");
        })
        .finally(function () { setSending(false); });
    });
  }
})();
