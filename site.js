/* Fischer Solutions site behaviour. Vanilla JavaScript, no libraries, no build step. */
(function () {
  "use strict";
  var doc = document;
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };

  doc.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Old section links ----------
     Sections of the previous site that have pages of their own now. */
  var MOVED = { "services#pricing": "pricing/", "services#process": "process/", "services#faq": "faq/", "#pricing-teaser": "pricing/", "#process": "process/", "#faq": "faq/" };
  var home = new URL(doc.querySelector(".logo").getAttribute("href"), window.location.href);
  var moved = MOVED[window.location.pathname.slice(home.pathname.length).replace(/\/(index\.html)?$/, "") + window.location.hash];
  if (moved) window.location.replace(new URL(moved, home));

  /* ---------- Menu ---------- */
  var toggle = doc.querySelector(".menu");
  var nav = doc.getElementById("nav");
  var setMenu = function (open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (!doc.body.classList.contains("after-hours")) return;
    // Here the open menu fills the screen, so the page behind it holds still and can't be tabbed into.
    doc.documentElement.classList.toggle("menu-open", open);
    doc.querySelectorAll("main, footer, .skip").forEach(function (el) { el.inert = open; });
  };
  window.matchMedia("(min-width: 861px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });
  toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Small scroll effects ---------- */
  var header = doc.querySelector(".top");
  var words = doc.getElementById("words");
  if (words) {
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

  /* ---------- Scroll effects ----------
     Each entry marks elements with data-fx and keeps their progress from 0 to 1 in --p.
     The stylesheet decides what the progress moves, using only transforms and opacity.
       enter  plays while the element comes up from the bottom edge
       grow   the same, over a longer stretch, for pictures
       pass   runs from the moment it appears until it has left
     Everything follows the scroll position, so it plays backwards too and nothing can stay hidden.
     Without JavaScript no element is marked, and the page is simply still. */
  var EFFECTS = [
    ["grow", "pull", ".work article:first-child figure"],
    ["grow", "frame", ".work .day figure, .wl article + article figure, .tb.gr img"],
    ["pass", "drift", ".about figure, .ban, .ab figure"],
    ["enter", "rise", ".svc > h2, .hd > *, .faq > h2, .aft h2, .bio > h2, .meta > *, .about .wide > div, .wl a > div, .cs .st section, .sl section > div:first-child, .nx a"],
    ["enter", "row", ".srows a, .faq details, .sl li, .sl details, .ways a, .cs dl > div"],
    ["enter", "roll", ".strip a"],
    ["enter", "step", ".aft li, .bio p"],
    ["light", "light", ".proc li"],
    ["enter", "words", ".end h2"]
  ];
  var effects = function () {
    var items = [], shown = -1, running = false, top = 0, vh = 0;
    doc.querySelectorAll(".end h2").forEach(function (h) {
      h.innerHTML = h.textContent.split(" ").map(function (w) { return "<span>" + w + "</span>"; }).join(" ");
      h.querySelectorAll("span").forEach(function (w, i) { w.style.setProperty("--i", String(i)); });
    });
    EFFECTS.forEach(function (e) {
      doc.querySelectorAll(e[2]).forEach(function (el) {
        el.setAttribute("data-fx", e[1]);
        el.style.setProperty("--i", String(Array.prototype.indexOf.call(el.parentNode.children, el) % 3));
        items.push({ el: el, kind: e[0], p: -1 });
      });
    });
    // The True Barbers window scrolls itself as it goes by, until the visitor takes over.
    var win = doc.querySelector(".cs ~ .tb .win"), own = false;
    if (win) {
      items.push({ el: win, kind: "window", p: -1 });
      ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (n) { win.addEventListener(n, function () { own = true; }, { passive: true }); });
    }
    // Positions come from the layout, not the moving boxes, so effects never feed back into themselves.
    // A sticky box is measured by its neighbour, which stays put.
    var place = function (el) {
      var y = 0;
      for (; el; el = el.offsetParent) {
        if (el.nextElementSibling && getComputedStyle(el).position === "sticky") el = el.nextElementSibling;
        y += el.offsetTop;
      }
      return y;
    };
    var measure = function () {
      vh = window.innerHeight;
      var max = Math.max(1, doc.documentElement.scrollHeight - vh);
      items.forEach(function (it) {
        var y = place(it.el), h = it.el.offsetHeight, a, b;
        if (it.kind === "pass") { a = y - vh; b = y + h; }
        else if (it.kind === "window") { a = y - vh * 0.35; b = y + h - vh * 0.45; }
        else if (it.kind === "grow") { a = y - vh; b = y - vh * 0.3; }
        else if (it.kind === "light") { a = y - vh * 0.85; b = y - vh * 0.4; }
        else { a = y - vh * 0.98; b = y - vh * 0.6; }
        // Already on screen at the top of the page: nothing to wait for.
        it.done = it.kind !== "pass" && it.kind !== "window" && a <= 0;
        // Near the end of the page, finish by the time scrolling runs out.
        if (it.kind !== "pass" && b > max - 8) { a -= b - (max - 8); b = max - 8; }
        it.a = a; it.b = b; it.p = -1;
      });
    };
    var draw = function (y) {
      items.forEach(function (it) {
        var p = it.done ? 1 : clamp((y - it.a) / (it.b - it.a));
        if (it.kind === "enter" || it.kind === "grow") p = 1 - (1 - p) * (1 - p);
        if (Math.abs(p - it.p) < 0.0005) return;
        it.p = p;
        if (it.kind === "window") { if (!own) win.scrollTop = p * (win.scrollHeight - win.clientHeight); }
        else it.el.style.setProperty("--p", p.toFixed(4));
      });
    };
    // Ease towards the scroll position so wheel steps don't show as jumps.
    var step = function () {
      var y = window.scrollY, d = y - top;
      top = shown < 0 || Math.abs(d) < 0.5 || Math.abs(d) > vh * 2 ? y : top + d * 0.18;
      shown = top; draw(top);
      if (top !== y) window.requestAnimationFrame(step); else running = false;
    };
    var go = function () { if (!running) { running = true; window.requestAnimationFrame(step); } };
    var again = function () { measure(); go(); };
    measure(); top = window.scrollY; shown = top; draw(top);
    window.addEventListener("scroll", go, { passive: true });
    window.addEventListener("resize", again);
    window.addEventListener("load", again);
    if ("ResizeObserver" in window) new ResizeObserver(again).observe(doc.body);
  };
  if (doc.body.classList.contains("after-hours")) effects();

  /* ---------- Laptop scene ----------
     1. The lid opens: pre-rendered frames drawn to a canvas.
     2. The camera moves in, and real page images are fitted to the laptop screen.
     3. The True Barbers page scrolls on that screen, then Fischer & Lewis slides up. */
  var hero = doc.getElementById("hero");
  // Visitors drive all of it by scrolling, so it runs with reduced motion set too.
  var startScene = function () {
    var stage = hero.querySelector(".stick"), rig = hero.querySelector(".rig"), canvas = doc.getElementById("seq");
    var ctx = canvas.getContext("2d"), screen = hero.querySelector(".screen");
    var layer = function (name, height) {
      var img = new Image(1440, height);
      img.alt = ""; img.className = name;
      return screen.appendChild(img);
    };
    var page = layer("page", 3756), bar = layer("bar", 166), second = layer("second", 900);
    var copy = hero.querySelector(".copy"), shade = hero.querySelector(".shade"), cue = hero.querySelector(".cue"), caps = hero.querySelectorAll(".cap");
    var COUNT = Number(canvas.getAttribute("data-count")), LAST = COUNT - 1, frames = [], drawn = -1;
    // Where the laptop screen sits in the last frame, as fractions of its width and height.
    var TL = [0.24866, 0.18511], TR = [0.75134, 0.18511], BR = [0.76326, 0.74336], BL = [0.23674, 0.74336];
    var SW = 1440, SH = 900, PAGE = 3756, W, H, VW, VH, narrow;
    var span = function (p, a, b) { return clamp((p - a) / (b - a)); };
    var soft = function (t) { return t * t * (3 - 2 * t); };
    var mix = function (a, b, t) { return a + (b - a) * t; };

    // Perspective transform that maps the SW x SH page onto the four screen corners.
    var fit = function () {
      var p = [TL, TR, BR, BL].map(function (c) { return [c[0] * W, c[1] * H]; });
      var dx1 = p[1][0] - p[2][0], dx2 = p[3][0] - p[2][0], sx = p[0][0] - p[1][0] + p[2][0] - p[3][0];
      var dy1 = p[1][1] - p[2][1], dy2 = p[3][1] - p[2][1], sy = p[0][1] - p[1][1] + p[2][1] - p[3][1];
      var det = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
      var a = p[1][0] - p[0][0] + g * p[1][0], b = p[3][0] - p[0][0] + h * p[3][0];
      var d = p[1][1] - p[0][1] + g * p[1][1], e = p[3][1] - p[0][1] + h * p[3][1];
      screen.style.transform = "matrix3d(" + [a / SW, d / SW, 0, g / SW, b / SH, e / SH, 0, h / SH, 0, 0, 1, 0, p[0][0], p[0][1], 0, 1].join(",") + ")";
    };
    var size = function () {
      W = rig.offsetWidth; H = rig.offsetHeight; VW = stage.clientWidth; VH = stage.clientHeight; narrow = VW / VH < 1.1;
      var r = Math.min(window.devicePixelRatio || 1, 2, 2240 / W);
      canvas.width = Math.round(W * r); canvas.height = Math.round(H * r);
      drawn = -1; fit();
    };
    // Draw the nearest frame that has loaded.
    var draw = function (index) {
      for (var d = 0; d < COUNT; d++) {
        var f = frames[index - d], g = frames[index + d];
        var best = f && f.ok ? index - d : g && g.ok ? index + d : -1;
        if (best < 0) continue;
        if (best !== drawn) { drawn = best; ctx.drawImage(frames[best], 0, 0, canvas.width, canvas.height); canvas.classList.add("ready"); }
        return;
      }
    };
    var fade = function (el, v) { el.style.opacity = v.toFixed(3); el.style.visibility = v > 0 ? "visible" : "hidden"; };

    var render = function (p) {
      draw(Math.round(span(p, 0, 0.34) * LAST));
      var gone = soft(span(p, 0.03, 0.11));
      fade(copy, 1 - gone); fade(shade, 1 - gone); copy.style.transform = "translateY(" + -28 * gone + "px)";
      fade(cue, 1 - span(p, 0.005, 0.04));

      var near = soft(span(p, 0.3, 0.46));
      var zoom = narrow ? 0.95 * VW / (0.5146 * W) : Math.min(0.62 * VH / (0.5583 * H), 0.86 * VW / (0.5146 * W));
      // Keep the laptop below the headline on phones, then bring it to the middle.
      var startX = narrow ? 0.07 * W : 0, startY = narrow ? 0.235 * VH : 0;
      var middle = narrow ? 0.46 * VH : Math.max(0.45 * VH, 0.31 * VH + 110);
      var endY = middle - VH / 2 + 0.0357 * H;
      rig.style.transform = "translate(" + startX * (1 - span(p, 0, 0.26)) + "px," + mix(mix(startY, narrow ? 0 : startY, gone), endY, near) + "px) scale(" + mix(1, Math.max(zoom, 1), near) + ")";

      fade(screen, span(p, 0.335, 0.375));
      var y = span(p, 0.42, 0.8) * (PAGE - SH);
      page.style.transform = "translateY(" + -y + "px)";
      var swap = soft(span(p, 0.82, 0.9)) * -SH;
      second.style.transform = "translateY(" + (SH + swap) + "px)";
      bar.style.transform = "translateY(" + swap + "px)";
      page.style.marginTop = swap + "px";

      var one = span(p, 0.4, 0.45) * (1 - span(p, 0.81, 0.84)), two = span(p, 0.88, 0.92);
      fade(caps[0], one); fade(caps[1], two);
    };

    // Ease towards the scroll position so wheel steps don't show as jumps.
    var shown = -1, running = false;
    var target = function () { return clamp((window.scrollY - hero.offsetTop) / (hero.offsetHeight - VH)); };
    var step = function () {
      var t = target();
      shown = shown < 0 || Math.abs(t - shown) < 0.0004 ? t : shown + (t - shown) * 0.16;
      render(shown);
      if (shown !== t) window.requestAnimationFrame(step); else running = false;
    };
    var go = function () { if (!running) { running = true; window.requestAnimationFrame(step); } };

    size(); go();
    // Nothing heavy loads until the page itself has finished. Then the first and last
    // frames, then every 8th, 4th, 2nd and the rest, so scrolling works early.
    // Phones get a smaller set, and data-saver or slow connections get a quarter of the frames.
    var load = function () {
      var net = navigator.connection || {}, slow = net.saveData || /2g|3g/.test(net.effectiveType || "");
      var base = canvas.getAttribute(W * Math.min(window.devicePixelRatio || 1, 2) <= 1300 || VW <= 760 ? "data-small" : "data-src");
      [page, bar, second].forEach(function (img) { img.src = screen.getAttribute("data-" + img.className); });
      var order = [0, LAST];
      (slow ? [4] : [8, 4, 2, 1]).forEach(function (gap) { for (var i = 0; i < COUNT; i += gap) if (order.indexOf(i) < 0) order.push(i); });
      order.forEach(function (i) {
        var img = new Image();
        img.decoding = "async";
        img.onload = function () { (img.decode ? img.decode().catch(function () {}) : Promise.resolve()).then(function () { img.ok = true; go(); }); };
        img.src = base + (i < 10 ? "0" : "") + i + ".webp";
        frames[i] = img;
      });
    };
    if (doc.readyState === "complete") load(); else window.addEventListener("load", load);
    window.addEventListener("scroll", go, { passive: true });
    window.addEventListener("resize", function () { size(); go(); });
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
