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
    toggle.textContent = open ? "Close" : "Menu";
  };
  toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Scroll-driven parts ---------- */
  var header = doc.querySelector(".top");
  var hero = doc.getElementById("hero");
  var canvas = doc.getElementById("seq");
  var copy = doc.querySelector(".stick .copy");
  var cap = doc.querySelector(".cap");
  var words = doc.getElementById("words");
  var steps = doc.querySelector(".proc ol");
  var COUNT = 32, frames = [], current = -1, ctx = null;
  var play = Boolean(hero && canvas && !still && window.matchMedia("(min-width: 761px)").matches);

  if (words && !still) {
    words.innerHTML = words.textContent.split(" ").map(function (w) { return "<span class=\"dim\">" + w + "</span>"; }).join(" ");
    words = words.querySelectorAll("span");
  } else { words = null; }

  // Draw the nearest frame that has loaded, covering the canvas.
  var draw = function (index) {
    var best = -1;
    for (var d = 0; d < COUNT && best < 0; d++) {
      if (frames[index - d] && frames[index - d].ok) best = index - d;
      else if (frames[index + d] && frames[index + d].ok) best = index + d;
    }
    if (best < 0 || best === current) return;
    current = best;
    var img = frames[best], w = canvas.width, h = canvas.height;
    var s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    ctx.drawImage(img, (w - img.naturalWidth * s) / 2, (h - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
    canvas.classList.add("ready");
  };
  var size = function () {
    var r = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * r);
    canvas.height = Math.round(canvas.clientHeight * r);
    current = -1;
  };

  var ticking = false;
  var update = function () {
    ticking = false;
    var vh = window.innerHeight;
    header.classList.toggle("on", window.scrollY > 24);
    if (play) {
      var p = clamp(window.scrollY / (hero.offsetHeight - vh));
      draw(Math.round(clamp(p / 0.86) * (COUNT - 1)));
      var out = clamp((p - 0.12) / 0.2);
      copy.style.opacity = String(1 - out);
      copy.style.transform = "translateY(" + -28 * out + "px)";
      copy.style.visibility = out === 1 ? "hidden" : "visible";
      var inn = clamp((p - 0.78) / 0.12);
      cap.style.opacity = String(inn);
      cap.classList.toggle("show", inn > 0);
    }
    if (words) {
      var b = words[0].parentNode.getBoundingClientRect();
      var n = clamp((vh * 0.82 - b.top) / (b.height + vh * 0.3)) * words.length;
      words.forEach(function (w, i) { w.classList.toggle("dim", i >= n); });
    }
    if (steps && !still) {
      var t = steps.getBoundingClientRect().top;
      steps.style.setProperty("--p", clamp((vh * 0.9 - t) / (vh * 0.6)).toFixed(3));
    }
  };
  var request = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } };

  if (play) {
    ctx = canvas.getContext("2d");
    size();
    // First frame, then every fourth, then the gaps, so scrubbing works early.
    var order = [0];
    [4, 2, 1].forEach(function (gap) { for (var i = 0; i < COUNT; i += gap) if (order.indexOf(i) < 0) order.push(i); });
    order.forEach(function (i) {
      var img = new Image();
      img.onload = function () { img.ok = true; current = -1; request(); };
      img.src = canvas.getAttribute("data-src") + (i < 10 ? "0" : "") + i + ".webp";
      frames[i] = img;
    });
  }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", function () { if (play) size(); request(); });
  update();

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
