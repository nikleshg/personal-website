// A small command console. Press "/" to open it.
(() => {
  const S = window.SITE;
  const $ = s => document.querySelector(s);
  const box = $("#console"), out = $("#out"), input = $("#cmd");
  const print = (text, cls = "") => {
    const line = document.createElement("p");
    line.textContent = text;
    line.className = cls;
    out.append(line);
    out.scrollTop = out.scrollHeight;
  };
  const go = id => { box.close(); document.getElementById(id).scrollIntoView(); };
  const commands = {
    help: () => print("whoami, projects, open <number>, goto <number>, work, experience, education, contact, clear, exit"),
    whoami: () => print(`${S.name}. ${S.intro}`),
    projects: () => S.projects.forEach((p, i) => print(`${i + 1}. ${p.title}`)),
    open: n => {
      const p = S.projects[n - 1];
      if (!p) return print("Type: open 1 (see 'projects' for the numbers)");
      print(p.text);
      print(p.tags);
    },
    education: () => go("education"),
    goto: n => { if (!document.getElementById(`project-${n}`)) return print("Type: goto 1 to 6"); go(`project-${n}`); },
    work: () => go("work"),
    experience: () => go("experience"),
    contact: () => { print(S.email); print(S.github); print(S.linkedin); },
    clear: () => out.replaceChildren(),
    exit: () => box.close()
  };
  function open() {
    if (box.open) return;
    box.showModal();
    if (!out.childElementCount) print("Type 'help' to see the commands.");
    input.focus();
  }
  $("#console-open").onclick = open;
  $("#console form").onsubmit = e => {
    e.preventDefault();
    const typed = input.value.trim();
    const [name, arg] = typed.toLowerCase().split(/\s+/);
    if (!name) return;
    print(`> ${typed}`, "you");
    input.value = "";
    if (Object.hasOwn(commands, name)) commands[name](+arg);
    else print(`Unknown command "${name}". Type 'help'.`);
  };
  addEventListener("keydown", e => {
    if (e.key === "/" && !e.metaKey && !e.ctrlKey && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); open(); }
  });
})();
