/* Fischer Solutions site behaviour. Vanilla JavaScript, no libraries, no build step. */
(function () {
  "use strict";
  var doc = document;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };

  doc.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Menu ---------- */
  var toggle = doc.querySelector(".menu");
  var nav = doc.getElementById("nav");
  var setMenu = function (open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Small scroll effects ---------- */
  var header = doc.querySelector(".top");
  var words = doc.getElementById("words");
  if (words && !still) {
    words.innerHTML = words.textContent.split(" ").map(function (w) { return "<span class=\"dim\">" + w + "</span>"; }).join(" ");
    words = words.querySelectorAll("span");
  } else { words = null; }

  var ticking = false;
  var update = function () {
    ticking = false;
    header.classList.toggle("on", window.scrollY > 24);
    if (words) {
      var vh = window.innerHeight, b = words[0].parentNode.getBoundingClientRect();
      var n = clamp((vh * 0.82 - b.top) / (b.height + vh * 0.3)) * words.length;
      words.forEach(function (w, i) { w.classList.toggle("dim", i >= n); });
    }
  };
  var request = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();

  /* ---------- Laptop scene ----------
     Plays by itself once the page has loaded:
     1. A short silent video opens the lid.
     2. Real page images are fitted to the laptop screen: the True Barbers page scrolls,
        then Fischer & Lewis slides up.
     It stops there. Visitors can pause or replay it, and it waits while off screen.
     With reduced motion set, nothing moves: the sites fade from one to the next instead. */
  var hero = doc.getElementById("hero");
  var startScene = function () {
    var rig = hero.querySelector(".rig"), film = hero.querySelector(".film"), screen = hero.querySelector(".screen");
    var caps = hero.querySelectorAll(".cap"), toggle = hero.querySelector(".toggle"), full = hero.querySelector(".full");
    var layer = function (name, height) {
      var img = new Image(1440, height);
      img.alt = ""; img.className = name;
      return screen.appendChild(img);
    };
    var page = layer("page", 3756), bar = layer("bar", 166), second = layer("second", 900);
    // Where the laptop screen sits in the open picture, as fractions of its width and height.
    var TL = [0.24866, 0.18511], TR = [0.75134, 0.18511], BR = [0.76326, 0.74336], BL = [0.23674, 0.74336];
    var SW = 1440, SH = 900, PAGE = 3756;
    var span = function (t, a, b) { return clamp((t - a) / (b - a)); };
    var soft = function (t) { return t * t * (3 - 2 * t); };
    var fade = function (el, v) { el.style.opacity = v.toFixed(3); el.style.visibility = v > 0 ? "visible" : "hidden"; };

    // Perspective transform that maps the SW x SH page onto the four screen corners.
    var fit = function () {
      var W = rig.offsetWidth, H = rig.offsetHeight;
      var p = [TL, TR, BR, BL].map(function (c) { return [c[0] * W, c[1] * H]; });
      var dx1 = p[1][0] - p[2][0], dx2 = p[3][0] - p[2][0], sx = p[0][0] - p[1][0] + p[2][0] - p[3][0];
      var dy1 = p[1][1] - p[2][1], dy2 = p[3][1] - p[2][1], sy = p[0][1] - p[1][1] + p[2][1] - p[3][1];
      var det = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
      var a = p[1][0] - p[0][0] + g * p[1][0], b = p[3][0] - p[0][0] + h * p[3][0];
      var d = p[1][1] - p[0][1] + g * p[1][1], e = p[3][1] - p[0][1] + h * p[3][1];
      screen.style.transform = "matrix3d(" + [a / SW, d / SW, 0, g / SW, b / SH, e / SH, 0, h / SH, 0, 0, 1, 0, p[0][0], p[0][1], 0, 1].join(",") + ")";
    };

    // Both draw the laptop screen at t seconds after the lid is open.
    var moving = function (t) {
      var q = span(t, 1.1, 8.1), swap = soft(span(t, 8.8, 9.7)) * -SH;
      fade(screen, span(t, 0, 0.35));
      fade(page, 1); fade(second, 1);
      page.style.transform = "translateY(" + (swap - (0.35 * q + 0.65 * soft(q)) * (PAGE - SH)) + "px)";
      bar.style.transform = "translateY(" + swap + "px)";
      second.style.transform = "translateY(" + (SH + swap) + "px)";
      fade(caps[0], span(t, 0.3, 0.7) * (1 - span(t, 8.8, 9.1)));
      fade(caps[1], span(t, 9.4, 9.8));
    };
    var fading = function (t) {
      var next = span(t, 4.2, 4.6);
      fade(screen, 1);
      fade(page, next < 1 ? 1 - span(t, 3.8, 4.2) * (1 - next) : 1);
      page.style.transform = "translateY(" + (t < 4.2 ? 0 : -SERVICES) + "px)";
      bar.style.transform = second.style.transform = "none";
      fade(second, span(t, 8.2, 8.8));
      fade(caps[0], 1 - span(t, 8.2, 8.5));
      fade(caps[1], span(t, 8.5, 8.8));
    };
    var SERVICES = 1240, END = 10;

    var calm = still, video = null, last = null, phase = "wait", t = 0, then = 0, paused = false, away = false, looping = false;
    var label = function () { toggle.textContent = phase === "done" ? "Replay" : paused ? "Play" : "Pause"; };
    var tick = function (now) {
      if (phase !== "screen" || paused || away) { looping = false; return; }
      t = Math.min(END, t + Math.min(0.1, (now - then) / 1000)); then = now;
      (calm ? fading : moving)(t);
      if (t < END) { window.requestAnimationFrame(tick); return; }
      looping = false; phase = "done"; label();
    };
    var run = function () {
      if (phase === "lid" && video) {
        if (paused || away) video.pause();
        else { var p = video.play(); if (p) p.catch(function (e) { if (e.name !== "AbortError") opened(); }); }
      } else if (phase === "screen" && !looping && !paused && !away) {
        looping = true; then = performance.now(); window.requestAnimationFrame(tick);
      }
    };
    // The lid is open: show the sharp still, then start the laptop screen once its pictures are in.
    var opened = function () {
      if (phase === "screen" || phase === "done") return;
      phase = "loading"; last.classList.add("on");
      assets.then(function () { if (phase === "loading") { phase = "screen"; t = 0; run(); } });
    };
    var assets;
    var begin = function () {
      toggle.hidden = false; paused = false; t = 0;
      if (calm) { phase = "loading"; label(); assets.then(function () { phase = "screen"; run(); }); return; }
      fade(screen, 0); fade(caps[0], 0); fade(caps[1], 0);
      if (!video) { phase = "lid"; label(); opened(); return; }
      video.classList.add("on"); last.classList.remove("on");
      video.currentTime = 0; phase = "lid"; label(); run();
    };
    var prepare = function () {
      if (video || calm) { begin(); return; }
      var net = navigator.connection || {};
      // Data saver and slow connections skip the video and go straight to the open laptop.
      if (net.saveData || /2g|3g/.test(net.effectiveType || "")) { begin(); return; }
      var el = doc.createElement("video"), started = false;
      el.muted = true; el.playsInline = true; el.setAttribute("muted", ""); el.setAttribute("playsinline", ""); el.preload = "auto";
      var start = function (ok) { if (started) return; started = true; if (ok) { video = el; film.insertBefore(el, last); } begin(); };
      el.addEventListener("canplaythrough", function () { start(true); });
      el.addEventListener("error", function () { if (started) opened(); else start(false); });
      el.addEventListener("ended", opened);
      window.setTimeout(function () { start(el.readyState >= 3); }, 7000);
      el.src = film.getAttribute(el.canPlayType('video/mp4; codecs="avc1.64001f"') ? "data-mp4" : "data-webm");
      el.load();
    };
    var load = function () {
      last = new Image(1920, 1080); last.alt = ""; last.src = film.getAttribute("data-last"); film.appendChild(last);
      [page, bar, second].forEach(function (img) { img.src = screen.getAttribute("data-" + img.className); });
      assets = Promise.all([last, page, bar, second].map(function (img) { return img.decode ? img.decode().catch(function () {}) : null; }));
      prepare();
    };

    toggle.addEventListener("click", function () {
      if (phase === "done") begin(); else { paused = !paused; label(); run(); }
    });
    if (calm) {
      full.hidden = false;
      full.addEventListener("click", function () { calm = false; full.hidden = true; toggle.focus(); prepare(); });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { away = e[e.length - 1].intersectionRatio < 0.2; run(); }, { threshold: [0, 0.2, 0.4] }).observe(rig);
    }
    window.addEventListener("resize", fit);
    fit();
    if (doc.readyState === "complete") load(); else window.addEventListener("load", load);
  };
  if (hero && hero.querySelector(".rig")) startScene();

  /* ---------- Contact form ---------- */
  var form = doc.getElementById("contactForm");

  if (form) {
    // Two ways to deliver a message:
    // - no data-endpoint: open the visitor's own email app with the message filled in;
    // - data-endpoint set: POST the message to that form service.
    // A new service also has to be added to connect-src in the page's Content-Security-Policy.
    var ENDPOINT = form.getAttribute("data-endpoint") || "";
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
      phone: form.querySelector("#cf-phone"),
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
      phone: function (value) {
        if (!value.trim()) return "Please add a phone number.";
        var digits = value.replace(/\D/g, "");
        // Ten digits for a US number, up to fifteen with a country code. Extensions are fine.
        if (digits.length < 10 || digits.length > 20 || /[^\d\s().+\-extEXT#,]/.test(value)) return "Please check the phone number, including the area code.";
        return "";
      },
      business: function (value) {
        return value.trim() ? "" : "Please add your business name.";
      },
      projectType: function (value) {
        if (!value) return "Pick the option that fits best. You can change it later.";
        return "";
      },
      budget: function (value) {
        return value ? "" : "Pick a range, or “Not sure yet”.";
      },
      preferredContact: function (value) {
        return value ? "" : "Tell me how you’d like to hear back.";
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
      if (fields.phone) lines.push("Phone: " + fields.phone.value.trim());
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
      button.className = "btn line";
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
      Array.prototype.forEach.call(form.elements, function (field) {
        if (!validators[field.name]) return;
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
        phone: fields.phone.value.trim(),
        business: business,
        projectType: labelOf(fields.projectType),
        budget: labelOf(fields.budget),
        preferredContact: labelOf(fields.preferredContact),
        message: fields.message.value.trim(),
        _replyto: fields.email.value.trim(),
        _subject: "Project inquiry — " + name + (business ? " (" + business + ")" : ""),
        _gotcha: ""
      };
      var body = new FormData();
      Object.keys(payload).forEach(function (key) { body.append(key, payload[key]); });

      setSubmitting(true);

      var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = controller ? window.setTimeout(function () { controller.abort(); }, 20000) : null;

      fetch(ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: body,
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
            // FormSubmit answers { ok: true, id } or { ok: false, error: { code, message } }.
            if (data.ok !== true) throw new Error((data.error && data.error.message) || "The form service rejected the message.");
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
