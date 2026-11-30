/* Site behavior. Content lives in config.js and projects.js. */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const config = window.SITE_CONFIG || {};
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Toast ---------- */
  const toast = $("#toast");
  let toastTimer;
  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3800);
  }

  /* ---------- Personal details ---------- */
  function applyConfig() {
    $$("[data-config]").forEach((el) => {
      const value = config[el.dataset.config];
      if (value) el.textContent = value;
    });

    const channels = {
      email:    { url: (v) => `mailto:${v}`, label: (v) => v },
      telegram: { url: (v) => `https://t.me/${encodeURIComponent(v)}`, label: (v) => `@${v}` },
      github:   { url: (v) => `https://github.com/${encodeURIComponent(v)}`, label: (v) => `github.com/${v}` },
      fiverr:   { url: (v) => `https://www.fiverr.com/${encodeURIComponent(v)}`, label: (v) => `fiverr.com/${v}` }
    };

    $$("[data-channel]").forEach((link) => {
      const key = link.dataset.channel;
      const value = String(config[key] || "").trim().replace(/^@/, "");
      if (value) {
        link.href = channels[key].url(value);
        $("small", link).textContent = channels[key].label(value);
        if (key !== "email") {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
      } else {
        link.href = "#contact";
        link.removeAttribute("target");
        link.addEventListener("click", (event) => {
          event.preventDefault();
          notify(`The ${$("strong", link).textContent} link hasn't been added yet.`);
        });
      }
    });

    $("#year").textContent = new Date().getFullYear();
  }

  /* ---------- Header and navigation ---------- */
  function setupNavigation() {
    const header = $("#siteHeader");
    const toggle = $("#menuToggle");
    const links = $$("#primaryNav a");

    function setMenu(open) {
      toggle.setAttribute("aria-expanded", String(open));
      header.classList.toggle("open", open);
    }

    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    links.forEach((link) => link.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && header.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (!header.contains(event.target)) setMenu(false);
    });
    header.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
    });
    window.matchMedia("(min-width: 821px)").addEventListener("change", () => setMenu(false));

    /* Highlight the section being read */
    const sections = $$("main section[id]");
    let queued = false;
    function update() {
      queued = false;
      header.classList.toggle("scrolled", window.scrollY > 12);
      const line = window.innerHeight * 0.35;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = sections[0];
      sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s; });
      if (atEnd) current = sections[sections.length - 1];
      links.forEach((link) => {
        if (link.getAttribute("href") === `#${current.id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }
    const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
  }

  /* ---------- Hero: code tabs and request animation ---------- */
  function setupLab() {
    const tabs = $$('[role="tab"]');
    const status = $("#labStatus");
    const button = $("#runRequest");
    const packet = $(".packet");
    const nodes = $$(".node");
    let run = 0;

    function selectTab(tab, focus) {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !selected;
      });
      if (focus) tab.focus();
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => selectTab(tab));
      tab.addEventListener("keydown", (event) => {
        const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
        if (!(event.key in moves)) return;
        event.preventDefault();
        selectTab(tabs[(moves[event.key] + tabs.length) % tabs.length], true);
      });
    });

    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reducedMotion.matches ? 0 : ms));
    const steps = [
      { node: 0, at: "0%",   text: "Browser sends a request" },
      { node: 1, at: "50%",  text: "API checks the input" },
      { node: 2, at: "100%", text: "Database saves the record" },
      { node: 1, at: "50%",  text: "API builds the response" },
      { node: 0, at: "0%",   text: "201 Created. Record saved." }
    ];

    async function sendRequest() {
      const id = ++run;
      button.disabled = true;
      status.classList.remove("success");
      packet.style.opacity = "1";
      for (const step of steps) {
        packet.style.left = step.at;
        status.textContent = step.text;
        await wait(650);
        if (id !== run) return;
        nodes.forEach((n, i) => n.classList.toggle("active", i === step.node));
        await wait(250);
      }
      packet.style.opacity = "0";
      status.classList.add("success");
      button.disabled = false;
    }

    button.addEventListener("click", sendRequest);
    if (!reducedMotion.matches) setTimeout(sendRequest, 1100);
  }

  /* ---------- Projects ---------- */
  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function projectButton(label, icon, url, style, projectName) {
    const available = /^https?:\/\//i.test(url || "");
    const el = element(available ? "a" : "button", `btn btn-small ${style}${available ? "" : " is-pending"}`);
    el.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#${icon}"/></svg>`;
    el.append(label);
    el.append(element("span", "sr-only", ` for ${projectName}${available ? " (opens in a new tab)" : " (not available yet)"}`));
    if (available) {
      el.href = url;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    } else {
      el.type = "button";
      el.addEventListener("click", () => notify(`${label} link for ${projectName} isn't available yet.`));
    }
    return el;
  }

  function projectCard(project) {
    const card = element("article", "card project glass reveal");

    const media = element("div", "project-media");
    const img = element("img");
    Object.assign(img, { src: project.image, alt: project.alt || "", width: 800, height: 500, loading: "lazy", decoding: "async" });
    media.append(img);

    const body = element("div", "project-body");
    const title = element("div", "project-title");
    title.append(element("h3", "", project.name));
    if (project.status) {
      const badge = element("span", "status", project.status);
      badge.dataset.live = String(project.status.toLowerCase() === "live");
      title.append(badge);
    }

    const tags = element("ul", "tags");
    tags.setAttribute("aria-label", "Technologies used");
    project.tech.forEach((t) => tags.append(element("li", "", t)));

    const actions = element("div", "project-actions");
    actions.append(
      projectButton("Live Demo", "i-external", project.demoUrl, "btn-primary", project.name),
      projectButton("GitHub", "i-branch", project.githubUrl, "btn-ghost", project.name)
    );

    body.append(title, tags, element("p", "", project.description), actions);
    card.append(media, body);
    return card;
  }

  function setupProjects() {
    const grid = $("#projectGrid");
    const bar = $("#filters");
    const projects = window.PROJECTS || [];
    const cards = projects.map((p) => ({ tech: p.tech, el: projectCard(p) }));
    cards.forEach((c) => grid.append(c.el));

    const filters = (window.PROJECT_FILTERS || []).filter((f) => projects.some((p) => p.tech.includes(f)));
    if (!filters.length) return;

    ["All", ...filters].forEach((filter) => {
      const button = element("button", "", filter);
      button.type = "button";
      button.setAttribute("aria-pressed", String(filter === "All"));
      button.addEventListener("click", () => {
        $$("button", bar).forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        let shown = 0;
        cards.forEach((c) => {
          const match = filter === "All" || c.tech.includes(filter);
          c.el.hidden = !match;
          if (match) { shown += 1; c.el.classList.add("visible"); }
        });
        $("#filterStatus").textContent = `Showing ${shown} ${shown === 1 ? "project" : "projects"}.`;
      });
      bar.append(button);
    });
  }

  /* ---------- Reveal on scroll and card glow ---------- */
  function setupEffects() {
    const items = $$(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.08 });
      items.forEach((item) => observer.observe(item));
    } else {
      items.forEach((item) => item.classList.add("visible"));
    }

    $$(".service").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const box = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - box.left}px`);
        card.style.setProperty("--my", `${event.clientY - box.top}px`);
      });
    });
  }

  /* ---------- Contact form ---------- */
  function setupForm() {
    const form = $("#contactForm");
    const message = $("#message");
    const submit = $("#submitButton");
    const result = $("#formResult");
    const resultText = $("#formResultText");
    const preview = $("#messagePreview");
    const openMail = $("#openMail");
    const copy = $("#copyMessage");

    const rules = {
      name: (v) => !v ? "Enter your name." : v.length < 2 ? "Use at least 2 characters for your name." : "",
      email: (v) => !v ? "Enter your email address." : !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(v) ? "Enter an email like name@example.com." : "",
      service: (v) => v ? "" : "Choose a service.",
      message: (v) => !v ? "Describe your project." : v.length < 20 ? `Add a little more detail (${20 - v.length} more characters).` : ""
    };

    function validate(field) {
      const error = rules[field.name](field.value.trim());
      $(`#${field.name}Error`).textContent = error;
      field.setAttribute("aria-invalid", String(Boolean(error)));
      return !error;
    }

    Object.keys(rules).forEach((key) => {
      const field = form.elements[key];
      field.addEventListener("blur", () => { if (field.value.trim()) validate(field); });
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") validate(field);
        result.hidden = true;
      });
    });
    message.addEventListener("input", () => { $("#messageCount").textContent = `${message.value.length} / ${message.maxLength}`; });

    function showResult(text, type = "", options = {}) {
      resultText.textContent = text;
      result.className = `form-result ${type}`;
      preview.hidden = !options.body;
      copy.hidden = !options.body;
      preview.value = options.body || "";
      openMail.hidden = !options.mailto;
      if (options.mailto) openMail.href = options.mailto;
      result.hidden = false;
      result.focus({ preventScroll: true });
      result.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "auto" : "smooth" });
    }

    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(preview.value);
        notify("Message copied.");
      } catch {
        preview.select();
        notify("Copying is blocked here. The text is selected, so copy it manually.");
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const fields = Object.keys(rules).map((key) => form.elements[key]);
      const invalid = fields.filter((field) => !validate(field));
      if (invalid.length) { result.hidden = true; invalid[0].focus(); return; }
      if (form.elements.company.value) return; // spam trap

      const data = Object.fromEntries(fields.map((f) => [f.name, f.value.trim()]));
      const subject = `Project enquiry: ${data.service}`;
      const body = `Name: ${data.name}\nEmail: ${data.email}\nService: ${data.service}\n\n${data.message}`;
      const address = String(config.email || "").trim();
      const mailto = address ? `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : "";

      if (!config.formEndpoint) {
        showResult(
          mailto
            ? `Your message is ready but not sent yet. Open your email app, or copy it and send it to ${address}.`
            : "Your message has not been sent because this form isn't connected yet. You can copy it and send it another way.",
          "", { body, mailto }
        );
        return;
      }

      submit.disabled = true;
      submit.textContent = "Sending message…";
      try {
        const response = await fetch(config.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ ...data, subject })
        });
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        form.reset();
        fields.forEach((f) => f.removeAttribute("aria-invalid"));
        $("#messageCount").textContent = `0 / ${message.maxLength}`;
        showResult("Message sent. Thank you for getting in touch.", "success");
      } catch {
        showResult("The message could not be sent. Check your connection and try again, or copy it below.", "failure", { body, mailto });
      } finally {
        submit.disabled = false;
        submit.textContent = "Send message";
      }
    });
  }

  applyConfig();
  setupProjects();
  setupNavigation();
  setupLab();
  setupEffects();
  setupForm();
})();
