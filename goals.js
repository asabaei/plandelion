"use strict";
/* The Goals page. Every goal is a dandelion on a windowsill.
   It grows as you check off steps, and turns into a puffball when the goal is done. */

function goalSteps(g) { const steps = g.milestones || []; return { steps, done: steps.filter(x => x.done).length }; }
// 0.05 is a sprout, 0.95 is a full flower, 1 is a puffball
function goalGrowth(g) {
  if (goalDone(g)) return 1;
  const { steps, done } = goalSteps(g);
  return .05 + (steps.length ? .9 * done / steps.length : 0);
}
function goalCard(g) {
  const { steps, done } = goalSteps(g), id = esc(g.id), finished = goalDone(g), long = goalTerm(g) === "long";
  const date = g.targetDate ? new Date(g.targetDate + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
  const late = !finished && g.targetDate && g.targetDate < localDate();
  const status = finished ? "Done!" : steps.length ? `${done} of ${steps.length} steps` : "No steps yet";
  return `<article class="plot ${finished ? "plot-done" : ""}" id="goal-${id}">
    <canvas class="plot-view" height="68" data-goal="${id}" role="img" aria-label="${finished ? "A dandelion puffball" : "A dandelion growing"}, ${status}"></canvas>
    <div class="plot-note">
      <div class="plot-tags"><span>${long ? "Long-term" : "Short-term"}</span>${date ? `<span class="${late ? "plot-late" : ""}">By ${esc(date)}</span>` : ""}<b>${status}</b></div>
      <h2>${esc(g.title)}</h2>
      ${g.why ? `<p>${esc(g.why)}</p>` : ""}
      ${steps.map(x => `<label class="plot-step"><input type="checkbox" id="m-${esc(x.id)}" data-milestone="${id}:${esc(x.id)}" ${x.done ? "checked" : ""}><span>${esc(x.title)}</span></label>`).join("")}
      ${finished ? "" : `<form class="milestone-form plot-add" data-id="${id}"><input name="title" placeholder="Add a step" aria-label="New step for ${esc(g.title)}" required maxlength="120"><button>Add</button></form>`}
      <div class="plot-buttons"><button class="${finished ? "" : "primary"}" data-action="toggle-goal" data-id="${id}">${finished ? "Not done yet" : "I did it!"}</button>${finished ? "" : `<button data-action="goal-task" data-id="${id}">Add to planner</button>`}<button data-action="edit-goal" data-id="${id}">Edit</button></div>
    </div></article>`;
}
function goalsPage() {
  const shown = state.goals.filter(g => goalScope === "all" || goalTerm(g) === goalScope)
    .sort((a, b) => Number(goalDone(a)) - Number(goalDone(b)) || (a.targetDate || "9999").localeCompare(b.targetDate || "9999"));
  const done = state.goals.filter(goalDone).length, growing = state.goals.length - done;
  const count = state.goals.length ? `${growing} growing${done ? `, ${done} done` : ""}` : "Nothing planted yet";
  const filters = [["all", "All"], ["short", "Short-term"], ["long", "Long-term"]].map(([v, name]) => `<button class="${goalScope === v ? "on" : ""}" data-action="goal-filter" data-value="${v}" aria-pressed="${goalScope === v}">${name}</button>`).join("");
  const empty = `<button class="plot plot-new" data-action="new-goal"><canvas class="plot-view" height="68" data-goal="" aria-hidden="true"></canvas><span class="plot-note"><strong>${shown.length ? "Plant another goal" : "Plant a goal"}</strong><span>${shown.length ? "There’s room on the sill." : "Check off steps and watch it grow."}</span></span></button>`;
  return `${intro("My goals","")}<div class="garden">
    <div class="garden-bar"><div class="garden-filters" role="group" aria-label="Which goals to show">${filters}</div><span>${count}</span><button class="primary" data-action="new-goal">+ New goal</button></div>
    <div class="garden-plots">${shown.map(goalCard).join("")}${empty}</div></div>`;
}


// ---------- the growing part ----------
let gardenFrame = 0, lastGardenDraw = 0;
const plantSize = {}, plantWish = {};     // how grown each plant looks right now, and when its seeds blew away

function stopGarden() { cancelAnimationFrame(gardenFrame); gardenFrame = 0; }
function startGarden() {
  sizeGarden();
  lastGardenDraw = 0;
  gardenFrame = requestAnimationFrame(drawGardenPlots);
}
// every pixel stays 3 x 3, so a wider card just shows more of the view
function sizeGarden() {
  document.querySelectorAll(".plot-view").forEach(c => {
    const wide = Math.min(190, Math.ceil(c.parentElement.clientWidth / 3));
    if (wide && c.dataset.wide !== String(wide)) { c.dataset.wide = wide; c.width = wide; c.style.width = wide * 3 + "px"; }
  });
}
addEventListener("resize", () => { if (view === "goals") sizeGarden(); });
function drawGardenPlots(t) {
  if (view !== "goals" && view !== "desk") return;
  if (t - lastGardenDraw > 80) {
    lastGardenDraw = t;
    const still = reducedMotion(), look = deskLook();
    document.querySelectorAll(".plot-view,.plot-mini").forEach(c => {
      const box = c.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight || !c.dataset.wide && c.className === "plot-view") return;
      // each goal keeps its own bit of the view, even when you add or sort goals
      const i = state.goals.findIndex(x => x.id === c.dataset.goal), g = state.goals[i];
      if (!g) return DeskView.drawPlot(c, t, { ...look, still, shift: 0, grown: null });
      const goal = goalGrowth(g), before = plantSize[g.id];
      let now = goal;
      if (before !== undefined && !still && Math.abs(goal - before) > .03) now = before + (goal > before ? .03 : -.05);    // grow a bit each time
      if (now === 1 && before !== undefined && before < 1) plantWish[g.id] = t;
      plantSize[g.id] = now;
      (c.className === "plot-mini" ? DeskView.drawMini : DeskView.drawPlot)(c, t, { ...look, still, shift: i + 1, grown: Math.max(.05, Math.min(1, now)), since: t - (plantWish[g.id] ?? -99999) });
    });
  }
  gardenFrame = requestAnimationFrame(drawGardenPlots);
}
