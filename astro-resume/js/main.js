/* Astro Resume app: resume builder, company shortlist, admin.
   Data is saved in localStorage for this demo (no payment yet). */
const store = {
  read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
};

function allCandidates() {
  return [...DEMO_CANDIDATES, ...store.read("astro_candidates", [])];
}

function renderStats() {
  const resumes = store.read("astro_resumes", []).length;
  const companies = store.read("astro_waitlist", []).length;
  document.getElementById("site-stats").textContent =
    `✨ ${allCandidates().length} candidates · 📄 ${resumes} Astro Resumes built · 🏢 ${companies} companies on waitlist`;
}

/* ---------- Resume builder ---------- */
document.getElementById("resume-form").addEventListener("submit", (event) => {
  event.preventDefault();
  runProcessThen(() => buildResume(event.target));
});

function runProcessThen(done) {
  const overlay = document.getElementById("process-overlay");
  const step = document.getElementById("process-step");
  const fill = document.getElementById("process-fill");
  const steps = [
    "🌙 Reading your birth chart…",
    "☀️ Calculating Sun and Moon positions…",
    "⭐ Finding rashi and nakshatra…",
    "🪐 Checking career house strength…",
    "✨ Generating your Astro Score…",
  ];
  overlay.hidden = false;
  steps.forEach((text, i) => {
    setTimeout(() => {
      step.textContent = text;
      fill.style.width = `${((i + 1) / steps.length) * 100}%`;
    }, i * 620);
  });
  setTimeout(
    () => {
      overlay.hidden = true;
      fill.style.width = "0";
      done();
    },
    steps.length * 620 + 350,
  );
}

function buildResume(form) {
  const event = { target: form };
  const d = new FormData(event.target);
  const p = astroProfile(d.get("dob"), d.get("time"));
  const resume = {
    name: d.get("name"),
    role: d.get("role"),
    skills: d.get("skills"),
    experience: d.get("experience"),
    place: d.get("place"),
    score: p.total,
    rashi: p.rashi,
    nakshatra: p.nakshatra,
    at: Date.now(),
  };
  const resumes = store.read("astro_resumes", []);
  resumes.push(resume);
  store.write("astro_resumes", resumes);

  const box = document.getElementById("resume-result");
  box.hidden = false;
  box.classList.remove("reveal-3d");
  void box.offsetWidth;
  box.classList.add("reveal-3d");
  box.innerHTML = `<div class="resume-card" id="resume-card">
      <div class="big-score">${p.total}<span>/10</span></div>
      <h3>${resume.name}</h3>
      <p><b>${resume.role}</b> · ${resume.experience} yrs experience</p>
      <p>🛠️ ${resume.skills}</p>
      <p>🌙 Chandra Rashi: <b>${p.rashi}</b><br/>
      ⭐ Nakshatra: <b>${p.nakshatra}</b> (Pada ${p.pada})<br/>
      ☀️ Surya Rashi: <b>${p.sunRashiName}</b> · Tithi: <b>${p.tithi}</b></p>
      <ul class="bars">
        <li>Career strength <b>${p.career}</b></li>
        <li>Leadership <b>${p.leadership}</b></li>
        <li>Stability <b>${p.stability}</b></li>
        <li>Lucky period <b>${p.luck}</b></li>
      </ul>
      <p>${CAREER_LINES[p.rashiIndex % CAREER_LINES.length]}</p>${dashaTimeline(p, d.get("dob"))}
    </div>
    <button class="btn" onclick="window.print()">🖨️ Print / Save PDF</button>
    <p class="note">✅ Saved. Companies can now see you in the shortlist below.</p>`;
  box.scrollIntoView({ behavior: "smooth" });
  renderCandidates(document.querySelector("#filter-form input").value);
  renderAdmin();
  renderStats();
}

/* Vimshottari dasha timeline (4th dimension: your time periods) */
const DASHA_LORDS = [
  ["Ketu", 7],
  ["Shukra", 20],
  ["Surya", 6],
  ["Chandra", 10],
  ["Mangal", 7],
  ["Rahu", 18],
  ["Guru", 16],
  ["Shani", 19],
  ["Budh", 17],
];
function dashaTimeline(profile, dob) {
  const lordIndex = profile.nakIndex % 9;
  const nakSpan = 360 / 27;
  const elapsedFraction = (profile.moon % nakSpan) / nakSpan;
  const birthYear = Number(dob.split("-")[0]);
  let year = birthYear;
  let html = '<h4>🕰️ Your dasha timeline</h4><ul class="bars">';
  for (let i = 0; i < 5; i++) {
    const [lord, years] = DASHA_LORDS[(lordIndex + i) % 9];
    const span = i === 0 ? Math.round(years * (1 - elapsedFraction)) : years;
    const current =
      new Date().getFullYear() >= year &&
      new Date().getFullYear() < year + span;
    html += `<li>${current ? "▶ " : ""}${lord} Mahadasha <b>${year}–${year + span}</b></li>`;
    year += span;
  }
  return html + "</ul>";
}

/* ---------- Company shortlist ---------- */
function rankCandidates(skill) {
  const wanted = (skill || "").trim().toLowerCase();
  return allCandidates()
    .map((c) => {
      const p = astroProfile(c.dob, c.time);
      const skillMatch =
        wanted && c.skills.some((s) => s.toLowerCase().includes(wanted))
          ? 3
          : 0;
      const rankScore =
        Math.round(
          (p.total + skillMatch + Math.min(c.experience || 0, 5) * 0.2) * 10,
        ) / 10;
      return { ...c, profile: p, rankScore, skillMatch: skillMatch > 0 };
    })
    .sort((a, b) => b.rankScore - a.rankScore);
}

function renderCandidates(skill) {
  const list = rankCandidates(skill);
  document.getElementById("candidate-list").innerHTML = list
    .map(
      (c, i) => `
    <article class="candidate ${i === 0 ? "top" : ""}">
      <div class="rank">#${i + 1}</div>
      <div class="cand-main">
        <h4>${c.name} ${i === 0 ? "👑 Top pick" : ""}</h4>
        <p>${c.role || "Candidate"} · ${c.experience || 0} yrs · ${c.skills.join(", ")} ${c.skillMatch ? "✅ skill match" : ""}</p>
        <p>🌙 ${c.profile.rashi} · ⭐ ${c.profile.nakshatra}</p>
      </div>
      <div class="cand-score"><b>${c.profile.total}</b><span>Astro</span><b>${c.rankScore}</b><span>Rank</span></div>
    </article>`,
    )
    .join("");
}

document.getElementById("filter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  renderCandidates(new FormData(event.target).get("skill"));
});

document
  .getElementById("candidate-form")
  .addEventListener("submit", (event) => {
    event.preventDefault();
    const d = new FormData(event.target);
    const added = store.read("astro_candidates", []);
    added.push({
      name: d.get("name"),
      role: "Candidate",
      skills: d
        .get("skills")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      experience: 0,
      dob: d.get("dob"),
      time: d.get("time"),
    });
    store.write("astro_candidates", added);
    event.target.reset();
    renderCandidates(document.querySelector("#filter-form input").value);
    renderAdmin();
    renderStats();
  });

document.getElementById("waitlist-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const d = new FormData(event.target);
  const list = store.read("astro_waitlist", []);
  list.push({
    company: d.get("company"),
    email: d.get("email"),
    at: Date.now(),
  });
  store.write("astro_waitlist", list);
  document.getElementById("waitlist-msg").textContent =
    "✅ You are on the waitlist. We will contact you at launch.";
  event.target.reset();
  renderAdmin();
  renderStats();
});

/* ---------- Admin ---------- */
function renderAdmin() {
  const resumes = store.read("astro_resumes", []);
  const companies = store.read("astro_waitlist", []);
  const candidates = allCandidates();
  const avg = candidates.length
    ? Math.round(
        (candidates.reduce(
          (sum, c) => sum + astroProfile(c.dob, c.time).total,
          0,
        ) /
          candidates.length) *
          10,
      ) / 10
    : 0;
  document.getElementById("admin-kpis").innerHTML = `
    <article class="card price"><h3>Candidates</h3><p class="amount">${candidates.length}</p></article>
    <article class="card price"><h3>Resumes built</h3><p class="amount">${resumes.length}</p></article>
    <article class="card price"><h3>Companies waiting</h3><p class="amount">${companies.length}</p></article>
    <article class="card price"><h3>Average Astro Score</h3><p class="amount">${avg}</p></article>`;
  document.getElementById("admin-lists").innerHTML = `
    <h3>Latest resumes</h3>
    ${
      resumes.length
        ? `<ul class="bars">${resumes
            .slice(-5)
            .reverse()
            .map((r) => `<li>${r.name} — ${r.role} <b>${r.score}/10</b></li>`)
            .join("")}</ul>`
        : "<p class='note'>No resumes yet. Build the first one above.</p>"
    }
    <h3>Company waitlist</h3>
    ${
      companies.length
        ? `<ul class="bars">${companies
            .slice(-5)
            .reverse()
            .map((c) => `<li>${c.company} <b>${c.email}</b></li>`)
            .join("")}</ul>`
        : "<p class='note'>No companies yet.</p>"
    }`;
}

renderCandidates("");
renderAdmin();
renderStats();
