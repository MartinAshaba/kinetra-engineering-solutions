/* Kinetra Academy practice-quiz engine.
   A page defines window.KINETRA_QUIZ = { title, url, questions: [...] } and a <div id="quiz-root">.
   Question types:
     {type:"mcq",   q, o:[...], a:[index], e}        one answer
     {type:"multi", q, o:[...], a:[i, j], e}         select all that apply
     {type:"num",   q, a:number, unit:"mm", tol:0.02, e}  typed numeric answer, tol = relative tolerance
   Feedback is given after each question; a score and review are shown at the end. */
(function () {
  const cfg = window.KINETRA_QUIZ, root = document.getElementById("quiz-root");
  if (!cfg || !root) return;
  const Q = cfg.questions, n = Q.length;
  let i = 0, results = Array(n).fill(null), checked = false, picks = [];

  const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
  const parseNum = s => { s = String(s).trim().replace(/\s/g, "").replace(/,/g, "").replace(/[×x]10\^?/i, "e"); const v = Number(s); return s === "" || isNaN(v) ? null : v; };
  const fmt = v => Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(3) : String(+v.toPrecision(4));
  const same = (a, b) => a.length === b.length && a.every(v => b.includes(v));

  function start() {
    root.innerHTML = "";
    const box = el("div", "pq-intro");
    box.append(el("p", "pq-lead", `${n} questions. Answer each one, press Check, and read the explanation before moving on. For calculations, type the number only. The unit is shown beside the box.`));
    const b = el("button", "btn orange", "Start practice quiz →"); b.type = "button";
    b.onclick = () => { i = 0; results = Array(n).fill(null); render(); };
    box.append(b); root.append(box);
  }

  function render() {
    checked = false; picks = [];
    const q = Q[i]; root.innerHTML = "";
    const meta = el("div", "meta"); meta.append(el("span", null, `QUESTION ${i + 1} OF ${n}`), el("span", null, q.type === "num" ? "CALCULATION" : q.type === "multi" ? "SELECT ALL THAT APPLY" : "ONE ANSWER"));
    const track = el("div", "track"), bar = el("div", "bar"); bar.style.width = `${i / n * 100}%`; track.append(bar);
    root.append(meta, track, el("p", "qtext", `${i + 1}. ${q.q}`));
    const area = el("div", "options"); root.append(area);
    let input;
    if (q.type === "num") {
      const wrap = el("div", "numwrap");
      input = el("input"); input.type = "text"; input.inputMode = "decimal"; input.placeholder = "Your answer"; input.autocomplete = "off";
      input.addEventListener("input", () => { check.disabled = parseNum(input.value) === null; });
      input.addEventListener("keydown", e => { if (e.key === "Enter" && !check.disabled) check.click(); });
      wrap.append(input); if (q.unit) wrap.append(el("span", "qunit", q.unit));
      area.append(wrap);
    } else {
      q.o.forEach((t, k) => {
        const lab = el("label", "option"), inp = el("input");
        inp.type = q.type === "multi" ? "checkbox" : "radio"; inp.name = "pq";
        inp.addEventListener("change", () => {
          if (checked) return;
          if (q.type === "multi") picks = inp.checked ? [...picks, k] : picks.filter(v => v !== k); else picks = [k];
          area.querySelectorAll(".option").forEach((o, j) => o.classList.toggle("picked", picks.includes(j)));
          check.disabled = q.type === "multi" ? picks.length !== q.a.length : picks.length === 0;
        });
        lab.append(inp, el("span", null, t)); area.append(lab);
      });
    }
    const note = el("p", "hint", q.type === "multi" ? `Select ${q.a.length} answers.` : q.type === "num" ? `Answers within ${Math.round((q.tol ?? 0.02) * 100)}% of the exact value are accepted.` : "Select one answer.");
    const fb = el("div", "feedback hidden");
    const actions = el("div", "qactions");
    const back = el("button", "btn ghost", "← Previous"); back.type = "button"; back.disabled = i === 0;
    back.onclick = () => { i--; render(); };
    const check = el("button", "btn orange", "Check answer"); check.type = "button"; check.disabled = true;
    check.onclick = () => {
      if (!checked) {
        let ok, given;
        if (q.type === "num") { const v = parseNum(input.value); ok = Math.abs(v - q.a) <= Math.abs(q.a) * (q.tol ?? 0.02) + 1e-12; given = v; input.disabled = true; }
        else { ok = same(picks, q.a); given = picks.slice(); area.querySelectorAll("input").forEach(x => x.disabled = true);
          area.querySelectorAll(".option").forEach((o, j) => { if (q.a.includes(j)) o.classList.add("right"); else if (picks.includes(j)) o.classList.add("wrongpick"); }); }
        results[i] = { ok, given }; checked = true;
        fb.className = "feedback " + (ok ? "good" : "bad"); fb.innerHTML = "";
        fb.append(el("strong", null, ok ? "✓ Correct" : "✗ Not quite"));
        if (q.type === "num") fb.append(el("div", null, `Correct answer: ${fmt(q.a)}${q.unit ? " " + q.unit : ""}${ok ? "" : `  ·  Your answer: ${fmt(given)}`}`));
        fb.append(el("div", "why", q.e));
        check.textContent = i === n - 1 ? "See my score →" : "Next question →";
      } else if (i === n - 1) finish(); else { i++; render(); root.scrollIntoView({ behavior: "smooth", block: "start" }); }
    };
    actions.append(back, check);
    root.append(note, fb, actions);
    if (q.type === "num") setTimeout(() => input.focus({ preventScroll: true }), 50);
  }

  function finish() {
    const score = results.filter(r => r && r.ok).length, pct = Math.round(score / n * 100);
    root.innerHTML = "";
    const sb = el("div", "scorebox"), s = el("div", "score", `${score}/${n}`), t = el("div");
    t.append(el("strong", null, `${pct}%`), el("p", null, pct >= 80 ? "Excellent. You are ready for the next topic." : pct >= 60 ? "Good effort. Re-read the notes for the questions you missed, then try again." : "Go back over the notes and worked examples above, then try again."));
    sb.append(s, t); root.append(sb);
    const acts = el("div", "result-actions");
    const share = el("a", "btn orange", "Share on WhatsApp"); share.target = "_blank"; share.rel = "noopener noreferrer";
    share.href = "https://wa.me/?text=" + encodeURIComponent(`I scored ${score}/${n} on the Kinetra Academy practice quiz: ${cfg.title}. Try it: ${cfg.url}`);
    const again = el("button", "btn ghost", "Try again"); again.type = "button"; again.onclick = () => { i = 0; results = Array(n).fill(null); render(); };
    acts.append(share, again); root.append(acts);
    root.append(el("h3", "pq-revhead", "Review"));
    Q.forEach((q, k) => {
      const r = results[k] || { ok: false }, d = el("div", "review");
      d.append(el("div", "status " + (r.ok ? "ok" : "no"), r.ok ? "✓ CORRECT" : "✗ REVIEW THIS ONE"), el("strong", null, `${k + 1}. ${q.q}`));
      d.append(el("div", null, "Correct answer: " + (q.type === "num" ? `${fmt(q.a)}${q.unit ? " " + q.unit : ""}` : q.a.map(j => q.o[j]).join("; "))));
      d.append(el("div", "why", q.e)); root.append(d);
    });
    root.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  start();
})();
