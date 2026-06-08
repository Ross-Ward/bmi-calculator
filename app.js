/* FOUNDRY-BUILT · BMI / Health Metrics Calculator — Foundry Tools
   Hand-written, zero dependencies. BMI, BMR (Mifflin-St Jeor), ideal weight (Devine),
   body-fat estimate (Deurenberg). Metric & imperial. All math in the browser. */
(function () {
  "use strict";
  const { el } = RW;
  const app = document.getElementById("app");

  let units = "metric"; // metric | imperial
  const state = { sex: "male" };

  function num(id) { const n = document.getElementById(id); const v = n ? parseFloat(n.value) : NaN; return isNaN(v) ? 0 : v; }
  function heightCm() { return units === "metric" ? num("h") : (num("ft") * 12 + num("in")) * 2.54; }
  function weightKg() { return units === "metric" ? num("w") : num("lb") * 0.45359237; }

  function bmiCategory(b) {
    if (b < 18.5) return ["Underweight", "warn"];
    if (b < 25)   return ["Healthy weight", "ok"];
    if (b < 30)   return ["Overweight", "warn"];
    return ["Obese", "err"];
  }

  function field(label, control) { return el("div.rw-field", null, el("label.rw-label", null, label), control); }
  function input(id, ph) { return el("input", { id, type: "number", placeholder: ph || "", min: "0", step: "any" }); }
  function tab(label, u) {
    return el("button" + (units === u ? ".rw-btn" : ".rw-btn.ghost"), { onclick: () => { units = u; render(); } }, label);
  }
  function stat(value, label, cls) {
    return el("div.rw-stat", null, el("b" + (cls ? "." + cls : ""), null, value), el("span", null, label));
  }

  function render() {
    app.replaceChildren();
    const tabs = el("div.rw-row", { style: { marginBottom: ".9rem" } }, tab("Metric", "metric"), tab("Imperial", "imperial"));

    const sexSel = el("select", { id: "sex" },
      el("option", { value: "male", selected: state.sex === "male" ? "" : null }, "Male"),
      el("option", { value: "female", selected: state.sex === "female" ? "" : null }, "Female"));

    const sexAge = el("div.rw-grid.cols-2", null, field("Sex", sexSel), field("Age", input("age", "years")));
    const body = units === "metric"
      ? el("div.rw-grid.cols-2", null, field("Height", input("h", "cm")), field("Weight", input("w", "kg")))
      : el("div.rw-grid.cols-2", null,
          field("Height", el("div.rw-row", null, input("ft", "ft"), input("in", "in"))),
          field("Weight", input("lb", "lb")));

    const out = el("div", { id: "out", style: { marginTop: "1rem" } });
    app.append(el("div.rw-card", null, tabs, sexAge, body), out);
    app.querySelectorAll("input,select").forEach(n => n.addEventListener("input", calc));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    calc();
  }

  function calc() {
    const sel = document.getElementById("sex"); if (sel) state.sex = sel.value;
    const h = heightCm(), w = weightKg(), age = num("age");
    const out = document.getElementById("out");
    if (!h || !w) { out.replaceChildren(el("p.rw-note", null, "Enter height and weight to see your results.")); return; }

    const m = h / 100, bmi = w / (m * m);
    const [cat, cls] = bmiCategory(bmi);
    const bmr = state.sex === "male" ? 10 * w + 6.25 * h - 5 * age + 5 : 10 * w + 6.25 * h - 5 * age - 161;
    const over5ft = Math.max(0, h / 2.54 - 60);
    const idealKg = (state.sex === "male" ? 50 : 45.5) + 2.3 * over5ft;
    const bf = 1.20 * bmi + 0.23 * age - 10.8 * (state.sex === "male" ? 1 : 0) - 5.4;
    const show = kg => units === "metric" ? kg.toFixed(1) + " kg" : (kg / 0.45359237).toFixed(1) + " lb";

    out.replaceChildren(el("div.rw-card", null,
      el("div.rw-stats", null,
        stat(bmi.toFixed(1), "BMI", cls),
        stat(age ? Math.round(bmr) + "" : "—", "BMR kcal/day"),
        stat(show(idealKg), "Ideal weight"),
        stat(age ? Math.max(0, bf).toFixed(1) + "%" : "—", "Body fat est.")),
      el("p", { style: { marginTop: ".9rem" } }, "Category: ", el("b." + cls, null, cat)),
      el("p.rw-note", null, "BMR = calories burned at rest (Mifflin-St Jeor). Estimates only — not medical advice.")));
  }

  render();
})();
