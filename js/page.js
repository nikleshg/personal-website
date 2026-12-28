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
  const code = p => { const a = make("a", "View the code"); a.href = p.link; return a; };
  document.documentElement.classList.add("js");
  document.querySelectorAll("[data-text]").forEach(el => el.textContent = S[el.dataset.text]);
  document.querySelectorAll("[data-link]").forEach(el => el.href = el.dataset.link === "email" ? `mailto:${S.email}` : S[el.dataset.link]);

  // one full screen per featured project
  S.projects.slice(0, 6).forEach((p, i) => {
    const section = make("section", "", "screen chapter"), col = make("div", "", "col");
    section.id = `project-${i + 1}`;
    section.dataset.shape = i + 1;
    col.append(make("h2", p.title), make("p", p.status ? `${p.status} · ${p.type}` : p.type, "kind"), make("p", p.line, "line"), make("p", p.text, "text"), make("p", p.tags, "tags"));
    if (p.link) col.append(code(p));
    section.append(col);
    $("#work").append(section);
    const dot = make("a");
    dot.href = `#project-${i + 1}`;
    dot.append(make("span", p.short));
    $("#rail").append(dot);
  });

  S.projects.slice(6).forEach(p => {
    const row = make("article", "", "job"), body = make("div");
    body.append(make("h3", p.title), make("p", p.tags, "org"), make("p", p.text));
    if (p.link) body.append(code(p));
    row.append(make("p", p.type, "when"), body);
    $("#others").append(row);
  });
  if (S.projects.length <= 6) $("#more").hidden = true;

  [["#jobs", S.experience], ["#schools", S.education]].forEach(([target, list]) => list.forEach(j => {
    const row = make("article", "", "job"), body = make("div");
    body.append(make("h3", j.role), make("p", j.org, "org"), make("p", j.text));
    row.append(make("p", j.when, "when"), body);
    $(target).append(row);
  }));
  S.toolkit.forEach(([k, v]) => $("#tools").append(make("dt", k), make("dd", v)));

  const seen = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.classList.add("seen")), { threshold: .25 });
  document.querySelectorAll(".chapter").forEach(c => seen.observe(c));
})();
