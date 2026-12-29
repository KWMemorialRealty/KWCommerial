(() => {
  const siteRoot = new URL("../", document.currentScript.src);

  async function readData(file, signal) {
    const response = await fetch(new URL("data/" + file + ".json", siteRoot), {
      cache: "no-cache",
      signal,
    });
    if (!response.ok) throw new Error("Could not load " + file);
    return response.json();
  }

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function phoneLink(phone) {
    const digits = phone.replace(/[^0-9]/g, "");
    if (digits.length === 10) return "tel:+1" + digits;
    return digits ? "tel:" + (phone.trim().startsWith("+") ? "+" : "") + digits : "";
  }

  function emailLink(email) {
    return /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email) ? "mailto:" + email : "";
  }

  function agentCard(agent) {
    const card = element("div", "agent-card");
    const avatar = element("div", "avatar");
    const initials = agent.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
    const fallback = element("span", "ini", initials);
    fallback.setAttribute("aria-hidden", "true");
    if (typeof agent.photo === "string" && agent.photo.startsWith("/img/agents/")) {
      const photoUrl = new URL(agent.photo.slice(1), siteRoot);
      const photoDirectory = new URL("img/agents/", siteRoot);
      if (photoUrl.href.startsWith(photoDirectory.href)) {
        const image = element("img");
        image.alt = agent.name;
        image.loading = "lazy";
        image.addEventListener("error", () => image.replaceWith(fallback), { once: true });
        image.src = photoUrl.href;
        avatar.append(image);
      }
    }
    if (!avatar.firstChild) avatar.append(fallback);
    card.append(avatar, element("h3", "", agent.name));
    if (agent.role) card.append(element("span", "role", agent.role));

    const contact = element("p", "ac-contact");
    if (agent.phone && phoneLink(agent.phone)) {
      const link = element("a", "", agent.phone);
      link.href = phoneLink(agent.phone);
      contact.append(link);
    }
    if (agent.email && emailLink(agent.email)) {
      const link = element("a", "", agent.email);
      link.href = emailLink(agent.email);
      contact.append(link);
    }
    if (contact.childElementCount) card.append(contact);
    if (agent.bio && agent.bio.trim()) {
      const details = element("details");
      const bio = element("p", "agent-bio", agent.bio);
      details.append(element("summary", "", "About " + agent.name), bio);
      card.append(details);
    }
    return card;
  }

  function applyOffice(office) {
    const { street, locality, phone, email, hours } = office;
    if (![street, locality, phone, email, hours].every(value => typeof value === "string" && value.trim())) {
      throw new Error("Office contact details are incomplete");
    }
    const telephone = phoneLink(phone);
    const mail = emailLink(email);
    if (!telephone || !mail) throw new Error("Office phone or email is invalid");

    for (const field of document.querySelectorAll("[data-office]")) {
      field.textContent = office[field.dataset.office];
    }
    for (const link of document.querySelectorAll('[data-office-link="phone"]')) {
      link.href = telephone;
    }
    for (const link of document.querySelectorAll('[data-office-link="email"]')) {
      const query = link.getAttribute("href").match(/\?.*$/)?.[0] || "";
      link.href = mail + query;
    }
    for (const map of document.querySelectorAll("[data-office-map]")) {
      const address = street + ", " + locality;
      map.title = "Map to KW Commercial Texas, " + address;
      const url = new URL(map.src);
      const previousAddress = url.searchParams.get("q") || "";
      const normalize = value => value.replaceAll(",", "").replace(/\s+/g, " ").trim();
      if (normalize(previousAddress) !== normalize(address)) {
        url.searchParams.set("q", address);
        map.src = url.href;
      }
    }
  }

  const roster = document.querySelector("[data-agent-roster]");
  if (roster) {
    readData("agents", AbortSignal.timeout(8000)).then(({ agents }) => {
      if (!Array.isArray(agents) || agents.some(agent => typeof agent?.name !== "string" || !agent.name.trim())) {
        throw new Error("Agent roster contains an invalid record");
      }
      roster.replaceChildren(...agents.map(agentCard));
    }).catch(error => console.warn("Using the static agent roster.", error))
      .finally(() => document.documentElement.classList.remove("agent-roster-loading"));
  }
  readData("office").then(applyOffice).catch(error => console.warn("Using static office details.", error));
})();
