"use strict";
const $ = id => document.getElementById(id);
const phone = window.Phone; // provided by MainActivity; missing in a normal browser
const TASKS = [["read", "Read", 10], ["lab", "Hands-on lab", 40], ["note", "Notes and Git push", 10]];

let S = {
  days: {}, lesson: 0, custom: "", reads: [], book: "The Cuckoo's Egg", goal: 2, urges: 0,
  time: "10:00", work: "23456", timer: null, chat: [],
  ai: { url: "https://openrouter.ai/api/v1", model: "openrouter/free", key: "" }
};
try { S = { ...S, ...JSON.parse((phone && phone.load()) || "{}") }; } catch (e) { /* start fresh */ }
const save = () => { if (phone) phone.save(JSON.stringify(S)); };

const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const done = k => S.days[k] || [];
const isWork = d => S.work.includes(String(d.getDay() + 1));
function el(tag, text, cls) { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }

let toastT;
function toast(m) { $("toast").textContent = m; $("toast").hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $("toast").hidden = true, 3500); }

// Work days in a row with all three tasks done. Days off never break it, nor does an unfinished today.
function streak() {
  let n = 0; const d = new Date();
  for (let i = 0; i < 400; i++, d.setDate(d.getDate() - 1)) {
    if (done(key(d)).length === 3) n++;
    else if (i && isWork(d)) break;
  }
  return n;
}

function tick(id, on) {
  const k = key(), a = done(k).filter(x => x !== id);
  if (on) a.push(id);
  S.days[k] = a; save(); draw();
  if (on && a.length === 3) toast("Focus hour complete. Today's port is up.");
}

function draw() {
  const now = new Date(), k = key(), d = done(k), left = 3 - d.length;
  $("hello").textContent = left ? (left === 3 ? "Ready for your focus hour?" : `${left} to go today`) : "Today is done. Nice work.";
  $("sub").textContent = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  $("month").textContent = now.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const n = streak(); $("streak").textContent = n === 1 ? "1 day streak" : `${n} day streak`;

  const P = $("ports"); P.replaceChildren();
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  for (let i = 1; i <= last; i++) {
    const c = done(key(new Date(now.getFullYear(), now.getMonth(), i))).length;
    const p = el("div", null, "port" + (c === 3 ? " full" : c ? " part" : "") + (i === now.getDate() ? " now" : ""));
    p.append(el("i"), String(i));
    p.setAttribute("aria-label", `Day ${i}: ${c} of 3 done`); p.setAttribute("role", "img");
    P.append(p);
  }

  const T = $("tasks"); T.replaceChildren();
  for (const [id, name, min] of TASKS) {
    const on = d.includes(id), r = el("div", null, "task");
    const b = el("button", on ? "✓" : "", "tick"); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", `${name} done`);
    b.onclick = () => tick(id, !on);
    const w = el("div"); w.append(el("b", id === "read" ? `Read ${S.goal} pages` : name), el("p", `${min} minutes`, "soft"));
    const s = el("button", "Start"); s.setAttribute("aria-label", `Start ${name} timer`); s.onclick = () => startTimer(id, name, min);
    r.append(b, w, s); T.append(r);
  }

  const L = LESSONS[S.lesson];
  $("lWeek").textContent = S.custom ? "Lab from your coach" : L ? `Lab ${S.lesson + 1} of 20, ${WEEKS[Math.floor(S.lesson / 5)]}` : "All 20 labs finished";
  $("lTitle").textContent = S.custom ? "Today's lab" : L ? L.t : "Ask your coach for the next one";
  $("lSteps").replaceChildren(...(S.custom ? [S.custom] : L ? L.s : ["Open Coach and tap New lab", "Or improve your backup project"]).map(x => el("li", x)));
  $("lHint").hidden = !!S.custom || !L; $("lCode").textContent = L ? L.h : ""; $("lHint").open = false;
  $("lNext").hidden = !S.custom && !L; $("lNext").textContent = S.custom ? "Finish this lab" : "Finish lab and unlock the next";
  $("urge").textContent = S.urges ? `You've chosen the lab over reels ${S.urges} ${S.urges === 1 ? "time" : "times"}.` : "Give your lab five minutes. After that, you decide.";

  const total = S.reads.reduce((a, r) => a + r.p, 0);
  $("rSub").textContent = `${total} ${total === 1 ? "page" : "pages"} so far. Goal: ${S.goal} a day.`;
  $("rList").replaceChildren(...(S.reads.length ? S.reads.slice(-8).reverse().map(r => { const x = el("div", null, "task"), y = el("div"); y.append(el("p", r.n), el("p", `${r.b}, ${r.p} ${r.p === 1 ? "page" : "pages"}, ${r.d}`, "soft")); x.append(y); return x; }) : [el("p", "Your first note will appear here.", "soft")]));
  drawTimer();
}

$("lNext").onclick = () => {
  if (S.custom) S.custom = ""; else S.lesson++;
  tick("lab", true);
};

// Timer: stores the end time, so it survives closing the app.
function startTimer(id, name, min) {
  S.timer = { id, name, end: Date.now() + min * 60000 };
  if (phone) phone.timer(String(S.timer.end));
  save(); drawTimer(); $("timerCard").scrollIntoView({ block: "center" });
}
function stopTimer() { S.timer = null; if (phone) phone.timer("0"); save(); drawTimer(); }
function drawTimer() {
  $("timerCard").hidden = !S.timer; if (!S.timer) return;
  const s = Math.max(0, Math.ceil((S.timer.end - Date.now()) / 1000));
  $("tName").textContent = S.timer.name;
  $("clock").textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  if (!s) { const t = S.timer; S.timer = null; save(); if (t.id === "urge") toast("Five minutes done. Keep going?"); else tick(t.id, true); drawTimer(); }
}
$("tStop").onclick = stopTimer;
$("urgeBtn").onclick = () => { S.urges++; startTimer("urge", "Five minutes of lab", 5); draw(); };
let shown = key();
setInterval(() => { drawTimer(); if (key() !== shown) { shown = key(); draw(); } }, 1000);

// Reading
$("rBook").value = S.book;
$("rForm").onsubmit = e => {
  e.preventDefault();
  S.book = $("rBook").value.trim() || "Untitled";
  S.reads.push({ d: key(), b: S.book, p: Number($("rPages").value), n: $("rNote").value.trim() });
  $("rPages").value = $("rNote").value = "";
  const today = S.reads.filter(r => r.d === key()).reduce((a, r) => a + r.p, 0);
  if (today >= S.goal) tick("read", true); else { save(); draw(); }
  toast(today >= S.goal ? "Saved. Reading goal reached." : `Saved. ${S.goal - today} to go today.`);
};

// Coach
let busy = 0, seq = 0;
function drawChat() {
  $("cSub").textContent = S.ai.key ? "It can quiz you, unblock you and suggest labs. AI can be wrong, so check commands first." : "Add a free API key in Settings to turn the coach on. Everything else works without it.";
  $("chat").replaceChildren(...S.chat.map(m => {
    const b = el("div", m.content, "msg " + m.role), t = m.role === "assistant" && m.content.match(/^\W*TASK:\W*(.+)$/m);
    if (t) { const u = el("button", "Use as my lab"); u.style.cssText = "display:block;margin-top:10px"; u.onclick = () => { S.custom = t[1].replace(/\*+$/, "").slice(0, 600); save(); draw(); tab("today"); toast("Lab updated."); }; b.append(u); }
    return b;
  }));
  if (busy) $("chat").append(el("div", "Thinking…", "msg"));
  document.querySelectorAll("[data-ask],#cSend").forEach(b => b.disabled = !!busy);
}
function ask(text) {
  if (!text || busy) return;
  if (!S.ai.key) { toast("Add your API key in Settings first."); tab("setup"); return; }
  if (!phone) { toast("The coach works in the installed app."); return; }
  S.chat.push({ role: "user", content: text });
  busy = ++seq; drawChat(); window.scrollTo(0, document.body.scrollHeight);
  const L = LESSONS[S.lesson], lab = S.custom || (L ? `${L.t}: ${L.s.join("; ")}` : "all 20 labs finished");
  const sys = `You are a friendly, direct study coach on a phone. The user is a network engineer who knows Cisco, Forescout and Linux but is a beginner at Python and Git. He wants one focused hour a day instead of watching reels, and is building a reading habit. Today's lab: ${lab}. Done today: ${done(key()).join(", ") || "nothing yet"}. Streak: ${streak()}. Reading: ${S.book}. Keep replies under 120 words, plain text, no markdown. Give simple steps and explain why. Labs are for home lab equipment only. If you propose a new lab, put it on one line starting with TASK: and he will choose whether to use it.`;
  phone.ask(busy, S.ai.url.replace(/\/+$/, "") + "/chat/completions", S.ai.key,
    JSON.stringify({ model: S.ai.model, messages: [{ role: "system", content: sys }, ...S.chat.slice(-12)] }));
}
window.onAi = (id, ok, text) => {
  if (id !== busy) return;
  busy = 0; let out = "";
  if (ok) { try { out = JSON.parse(text).choices[0].message.content || ""; } catch (e) { /* handled below */ } }
  if (out) { S.chat.push({ role: "assistant", content: out.trim() }); S.chat = S.chat.slice(-40); }
  else {
    const m = S.chat.pop(); $("cIn").value = m ? m.content : "";
    toast(/40[13]/.test(text) ? "The API key was refused. Check it in Settings." : /402/.test(text) ? "This model needs credit. Pick a free one in Settings." : /429/.test(text) ? "Free limit reached. Try again later." : /404/.test(text) ? "Model or address not found. Check Settings." : /^(No conn|The addr)/.test(text) ? text + ". Your message is still here." : "The coach didn't answer. Try again.");
  }
  save(); drawChat(); window.scrollTo(0, document.body.scrollHeight);
};
$("cForm").onsubmit = e => { e.preventDefault(); const t = $("cIn").value.trim(); if (S.ai.key && !busy) $("cIn").value = ""; ask(t); };
document.querySelectorAll("[data-ask]").forEach(b => b.onclick = () => ask(b.dataset.ask));

// Settings
$("sTime").value = S.time; $("sGoal").value = S.goal;
$("aUrl").value = S.ai.url; $("aModel").value = S.ai.model; $("aKey").value = S.ai.key;
let work = S.work;
"Sun Mon Tue Wed Thu Fri Sat".split(" ").forEach((n, i) => {
  const c = String(i + 1), b = el("button", n[0]); b.type = "button"; b.setAttribute("aria-label", n);
  b.setAttribute("aria-pressed", work.includes(c));
  b.onclick = () => { work = work.includes(c) ? work.replace(c, "") : work + c; b.setAttribute("aria-pressed", work.includes(c)); };
  $("sDays").append(b);
});
$("sForm").onsubmit = e => {
  e.preventDefault(); S.time = $("sTime").value; S.goal = Number($("sGoal").value); S.work = work; save(); draw();
  const [h, m] = S.time.split(":").map(Number); if (phone) phone.reminder(work, h, m);
  toast(work ? `Reminder set for ${S.time}.` : "Reminder off.");
};
$("aForm").onsubmit = e => {
  e.preventDefault(); const url = $("aUrl").value.trim();
  if (!url.startsWith("https://")) { toast("The address must start with https://"); return; }
  S.ai = { url, model: $("aModel").value.trim(), key: $("aKey").value.trim() }; save(); drawChat(); toast("AI settings saved.");
};

// Tabs
let cur = "today";
function tab(t) {
  cur = t; ["today", "read", "coach", "setup"].forEach(x => $(x).hidden = x !== t);
  document.querySelectorAll("nav button").forEach(b => b.dataset.tab === t ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  window.scrollTo(0, 0);
}
document.querySelectorAll("nav button").forEach(b => b.onclick = () => tab(b.dataset.tab));
window.goBack = () => { if (cur === "today") return false; tab("today"); return true; };

draw(); drawChat(); tab("today");
