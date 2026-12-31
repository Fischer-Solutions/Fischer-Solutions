/* ==========================================================================
   Fischer Solutions — site behaviour
   Hand-written vanilla JavaScript. No libraries, no build step.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Year stamps ---------- */
  doc.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Header state on scroll ---------- */
  var header = doc.getElementById("site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    // Check once after the first layout instead of forcing one during script startup.
    window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Late hash changes ----------
     Pages opened with a #hash keep every section laid out (see the has-hash
     class set in <head>), so normal deep links land correctly. If the hash
     changes later without a reload, re-align the target after it has rendered. */
  var alignHashTarget = function () {
    if (window.location.hash.length < 2) return;
    var id = window.location.hash.slice(1);
    var target = null;
    try {
      target = doc.getElementById(decodeURIComponent(id));
    } catch (err) {
      target = doc.getElementById(id);
    }
    if (!target) return;
    target.scrollIntoView();
    window.requestAnimationFrame(function () {
      target.scrollIntoView();
    });
  };
  window.addEventListener("hashchange", function () {
    // Lay every section out (see .has-hash in the stylesheet) so the landing
    // position is exact, then align the target once that layout has happened.
    root.classList.add("has-hash");
    window.requestAnimationFrame(alignHashTarget);
  });

  /* ---------- Mobile menu ---------- */
  var toggle = doc.getElementById("navToggle");
  var menu = doc.getElementById("mobileMenu");

  if (toggle && menu) {
    var main = doc.getElementById("main");
    var footer = doc.querySelector(".site-footer");
    var inertTargets = [main, footer].filter(Boolean);
    var focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    var isOpen = false;

    var menuFocusables = function () {
      return Array.prototype.slice
        .call(menu.querySelectorAll(focusableSelector))
        .filter(function (el) {
          return el.offsetParent !== null || el.getClientRects().length > 0;
        });
    };

    var openMenu = function () {
      if (isOpen) return;
      isOpen = true;
      menu.classList.add("is-open");
      doc.body.classList.add("menu-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
      inertTargets.forEach(function (el) {
        el.setAttribute("inert", "");
      });
      window.requestAnimationFrame(function () {
        var first = menuFocusables()[0];
        if (first) first.focus();
      });
    };

    var closeMenu = function (returnFocus) {
      if (!isOpen) return;
      isOpen = false;
      menu.classList.remove("is-open");
      doc.body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      inertTargets.forEach(function (el) {
        el.removeAttribute("inert");
      });
      if (returnFocus) toggle.focus();
    };

    toggle.addEventListener("click", function () {
      if (isOpen) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });

    menu.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest("a") : null;
      if (link) closeMenu(false);
    });

    doc.addEventListener("keydown", function (event) {
      if (!isOpen) return;

      if (event.key === "Escape" || event.key === "Esc") {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      if (event.key !== "Tab") return;

      // Keep keyboard focus inside the toggle + open menu while it is showing.
      var items = [toggle].concat(menuFocusables());
      var first = items[0];
      var last = items[items.length - 1];
      var active = doc.activeElement;

      if (event.shiftKey) {
        if (active === first || !menu.contains(active)) {
          if (active === toggle) {
            event.preventDefault();
            last.focus();
          } else if (!menu.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        }
      } else if (active === last) {
        event.preventDefault();
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (isOpen && window.innerWidth > 1020) closeMenu(false);
    });

    // If the page is restored from the back/forward cache, start closed.
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) closeMenu(false);
    });
  }

  /* ---------- Scroll reveals ---------- */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll("[data-reveal]"));

  if (revealItems.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
      );

      // The observer also fires once on the next frame for anything already in
      // view, so no extra layout reads are needed here.
      revealItems.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  /* ---------- Contact form ---------- */
  var form = doc.getElementById("contactForm");

  if (form) {
    // Two ways to deliver a message:
    // - no data-endpoint: open the visitor's own email app with the message filled in;
    // - data-endpoint set: POST the message as JSON to that form service.
    // A new service also has to be added to connect-src in the page's Content-Security-Policy.
    var ENDPOINT = form.getAttribute("data-endpoint") || "";
    var ACCESS_KEY = form.getAttribute("data-access-key") || "";
    var EMAIL = "contact@fischersolutions.nx.kg";
    var THANKS_URL = form.getAttribute("data-thanks") || "thank-you/";
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitLabel = submitBtn ? submitBtn.querySelector("[data-submit-label]") : null;
    var statusBox = doc.getElementById("formStatus");
    var submitText = submitLabel ? submitLabel.textContent : "";
    var submitting = false;

    // The browser's own validation stays on for visitors without JavaScript.
    form.noValidate = true;

    var fields = {
      name: form.querySelector("#cf-name"),
      email: form.querySelector("#cf-email"),
      business: form.querySelector("#cf-business"),
      projectType: form.querySelector("#cf-project"),
      budget: form.querySelector("#cf-budget"),
      preferredContact: form.querySelector("#cf-contact"),
      message: form.querySelector("#cf-message"),
      honeypot: form.querySelector("#cf-honey")
    };

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var validators = {
      name: function (value) {
        if (!value.trim()) return "Please add your name.";
        if (value.trim().length < 2) return "That name looks a little short.";
        return "";
      },
      email: function (value) {
        if (!value.trim()) return "Please add an email address so I can reply.";
        if (!emailPattern.test(value.trim())) return "Please check the email address — it looks incomplete.";
        return "";
      },
      projectType: function (value) {
        if (!value) return "Pick the option that fits best. You can change it later.";
        return "";
      },
      message: function (value) {
        var trimmed = value.trim();
        if (!trimmed) return "Tell me a little about the project.";
        if (trimmed.length < 10) return "A sentence or two helps — at least 10 characters, please.";
        return "";
      }
    };

    var touchField = function (field) {
      if (!field || !field.name || !validators[field.name]) return true;
      var errorEl = form.querySelector('[data-error-for="' + field.name + '"]');
      var message = validators[field.name](field.value);
      var isBad = Boolean(message);

      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.toggle("is-visible", isBad);
      }

      if (isBad) {
        field.setAttribute("aria-invalid", "true");
      } else {
        field.removeAttribute("aria-invalid");
      }

      return !isBad;
    };

    Object.keys(fields).forEach(function (key) {
      var field = fields[key];
      if (!field || !validators[field.name]) return;

      field.addEventListener("blur", function () {
        touchField(field);
      });

      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") touchField(field);
      });

      field.addEventListener("change", function () {
        if (field.getAttribute("aria-invalid") === "true") touchField(field);
      });
    });

    /* Preselect a package from links like contact/?package=growth#contact-form */
    var packageMap = {
      starter: "Starter — $150",
      growth: "Growth — $200",
      premium: "Premium — $300+",
      redesign: "Website redesign",
      care: "Hosting & care plan",
      "local-search": "Local search setup",
      notsure: "Not sure yet"
    };

    try {
      var params = new URLSearchParams(window.location.search);
      var wanted = (params.get("package") || "").toLowerCase();
      if (Object.prototype.hasOwnProperty.call(packageMap, wanted) && fields.projectType) {
        fields.projectType.value = packageMap[wanted];
        fields.projectType.removeAttribute("aria-invalid");
        var projectError = form.querySelector('[data-error-for="projectType"]');
        if (projectError) projectError.classList.remove("is-visible");
      }
    } catch (err) {
      /* URLSearchParams is widely supported; ignore if unavailable. */
    }

    var hideStatus = function () {
      if (!statusBox) return;
      statusBox.classList.remove("is-visible", "form-status--info");
      statusBox.textContent = "";
    };

    var setSubmitting = function (state) {
      submitting = state;
      if (!submitBtn) return;
      submitBtn.disabled = state;
      if (submitLabel) {
        submitLabel.textContent = state ? "Sending…" : submitText;
      }
    };

    var buildMessage = function () {
      var lines = [];
      lines.push("Name: " + (fields.name ? fields.name.value.trim() : ""));
      if (fields.email) lines.push("Email: " + fields.email.value.trim());
      if (fields.business && fields.business.value.trim()) lines.push("Business: " + fields.business.value.trim());
      if (fields.projectType) lines.push("Project: " + fields.projectType.value);
      if (fields.budget && fields.budget.value) lines.push("Budget: " + fields.budget.value);
      if (fields.preferredContact) lines.push("Preferred contact: " + fields.preferredContact.value);
      lines.push("");
      lines.push(fields.message ? fields.message.value.trim() : "");
      return lines.join("\r\n");
    };

    var buildMailto = function () {
      var business = fields.business ? fields.business.value.trim() : "";
      return (
        "mailto:" + EMAIL +
        "?subject=" + encodeURIComponent("Project inquiry" + (business ? " — " + business : "")) +
        "&body=" + encodeURIComponent(buildMessage())
      );
    };

    var makeLink = function (href, text) {
      var link = doc.createElement("a");
      link.href = href;
      link.textContent = text;
      return link;
    };

    var makeCopyButton = function () {
      var button = doc.createElement("button");
      button.type = "button";
      button.className = "btn btn--ghost btn--sm";
      button.textContent = "Copy the message";
      button.addEventListener("click", function () {
        navigator.clipboard.writeText(buildMessage()).then(
          function () {
            button.textContent = "Copied";
          },
          function () {
            button.textContent = "Couldn’t copy — please select the text above";
          }
        );
      });
      return button;
    };

    // parts: strings and elements, in reading order.
    var showStatus = function (title, parts, isInfo) {
      if (!statusBox) return;
      hideStatus();
      var text = doc.createElement("p");
      var strong = doc.createElement("strong");
      strong.textContent = title;
      text.appendChild(strong);
      parts.forEach(function (part) {
        text.appendChild(typeof part === "string" ? doc.createTextNode(part) : part);
      });
      statusBox.appendChild(text);
      if (navigator.clipboard) statusBox.appendChild(makeCopyButton());
      statusBox.classList.toggle("form-status--info", Boolean(isInfo));
      statusBox.classList.add("is-visible");
      statusBox.focus();
    };

    var openInEmail = function () {
      var href = buildMailto();
      showStatus(
        "Almost there — press send in your email app.",
        [
          " Your message should now be open there, already filled in. Nothing opened? ",
          makeLink(href, "Try again"),
          ", or copy the message and email it to ",
          makeLink("mailto:" + EMAIL, EMAIL),
          ". You can also call ",
          makeLink("tel:+13177588631", "317-758-8631"),
          "."
        ],
        true
      );
      window.location.href = href;
    };

    var showFailure = function () {
      showStatus("That didn’t go through.", [
        " Something blocked the form — it may just be a connection hiccup. Please try again, or ",
        makeLink(buildMailto(), "open your email app with this message already filled in"),
        ", or call ",
        makeLink("tel:+13177588631", "317-758-8631"),
        "."
      ]);
    };

    var validateAll = function () {
      var firstInvalid = null;
      Object.keys(validators).forEach(function (name) {
        var field = fields[name];
        if (!field) return;
        var ok = touchField(field);
        if (!ok && !firstInvalid) firstInvalid = field;
      });
      return firstInvalid;
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (submitting) return;

      hideStatus();

      // Honeypot: bots that fill the hidden field get a silent "success".
      if (fields.honeypot && fields.honeypot.value) {
        window.location.assign(THANKS_URL);
        return;
      }

      var firstInvalid = validateAll();
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (!ENDPOINT) {
        openInEmail();
        return;
      }

      var labelOf = function (field) {
        if (!field || !field.value) return "";
        if (field.tagName === "SELECT") {
          var option = field.options[field.selectedIndex];
          return option ? option.textContent.trim() : "";
        }
        return field.value.trim();
      };

      var name = fields.name.value.trim();
      var business = fields.business ? fields.business.value.trim() : "";
      var payload = {
        name: name,
        email: fields.email.value.trim(),
        business: business || "Not provided",
        projectType: labelOf(fields.projectType),
        budget: labelOf(fields.budget) || "Not sure yet",
        preferredContact: labelOf(fields.preferredContact) || "No preference",
        message: fields.message.value.trim(),
        _replyto: fields.email.value.trim(),
        _subject: "Project inquiry — " + name + (business ? " (" + business + ")" : ""),
        _template: "table",
        _captcha: "false",
        _honey: ""
      };
      if (ACCESS_KEY) payload.access_key = ACCESS_KEY;

      setSubmitting(true);

      var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = controller ? window.setTimeout(function () { controller.abort(); }, 20000) : null;

      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      })
        .then(function (response) {
          return response.text().then(function (text) {
            var data = null;
            try {
              data = text ? JSON.parse(text) : null;
            } catch (err) {
              data = null;
            }
            if (!response.ok) throw new Error("Request failed with status " + response.status);
            // A page of HTML with a 200 status is not a delivery confirmation.
            if (!data) throw new Error("Unexpected reply from the form service.");
            if ((data.success === false || data.success === "false")) {
              throw new Error(data.message || "The form service rejected the message.");
            }
            return data;
          });
        })
        .then(function () {
          if (timer) window.clearTimeout(timer);
          window.location.assign(THANKS_URL);
        })
        .catch(function () {
          if (timer) window.clearTimeout(timer);
          setSubmitting(false);
          showFailure();
        });
    });
  }
})();
