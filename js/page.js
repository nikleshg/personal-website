// Fills the page from content.js.
(() => {
  const S = window.SITE;
  const $ = s => document.querySelector(s);
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  document.querySelectorAll("[data-text]").forEach(el => el.textContent = S[el.dataset.text]);
  document.querySelectorAll("[data-link]").forEach(el => el.href = el.dataset.link === "email" ? `mailto:${S.email}` : S[el.dataset.link]);

  S.projects.forEach(p => {
    const item = make("details"), head = make("summary"), body = make("div");
    item.name = "project";
    item.dataset.type = p.type;
    head.append(make("h3", p.title), make("span", p.line, "line"), make("span", p.status ? `${p.status} · ${p.type}` : p.type, "type"));
    body.append(make("p", p.text), make("p", p.tags, "tags"));
    if (p.link) { const a = make("a", "View the code"); a.href = p.link; body.append(a); }
    item.append(head, body);
    $("#projects").append(item);
  });

  ["All", ...new Set(S.projects.map(p => p.type))].forEach(type => {
    const b = make("button", type);
    b.setAttribute("aria-pressed", type === "All");
    b.onclick = () => {
      [...$("#filters").children].forEach(c => c.setAttribute("aria-pressed", c === b));
      [...$("#projects").children].forEach(d => d.hidden = type !== "All" && d.dataset.type !== type);
    };
    $("#filters").append(b);
  });

  [["#jobs", S.experience], ["#schools", S.education]].forEach(([target, list]) => list.forEach(j => {
    const row = make("article", "", "job"), body = make("div");
    body.append(make("h3", j.role), make("p", j.org, "org"), make("p", j.text));
    row.append(make("p", j.when, "when"), body);
    $(target).append(row);
  }));

  S.toolkit.forEach(([k, v]) => $("#tools").append(make("dt", k), make("dd", v)));
})();
