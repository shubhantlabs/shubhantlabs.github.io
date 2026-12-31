/* Astro Resume: real astronomical calculation (Sun + Moon positions,
   Lahiri ayanamsa) -> sidereal rashi, nakshatra and pada.
   Birth time is treated as IST. Scores are derived from chart factors:
   Moon strength, Sun (10th-house lord proxy), tithi and nakshatra group. */
const rad = (deg) => (deg * Math.PI) / 180;
const norm = (deg) => ((deg % 360) + 360) % 360;

function julianDay(date, time) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const utcHour = hh + mm / 60 - 5.5; // IST -> UTC
  let year = y,
    month = m;
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    d +
    B -
    1524.5 +
    utcHour / 24
  );
}

function moonLongitude(jd) {
  const T = (jd - 2451545) / 36525;
  const L0 = norm(218.3165 + 481267.8813 * T);
  const M = norm(134.9634 + 477198.8676 * T);
  const D = norm(297.8502 + 445267.1115 * T);
  const Ms = norm(357.5291 + 35999.0503 * T);
  const F = norm(93.2721 + 483202.0175 * T);
  return norm(
    L0 +
      6.289 * Math.sin(rad(M)) +
      1.274 * Math.sin(rad(2 * D - M)) +
      0.658 * Math.sin(rad(2 * D)) +
      0.214 * Math.sin(rad(2 * M)) -
      0.186 * Math.sin(rad(Ms)) -
      0.114 * Math.sin(rad(2 * F)),
  );
}

function sunLongitude(jd) {
  const T = (jd - 2451545) / 36525;
  const L0 = norm(280.4665 + 36000.7698 * T);
  const M = norm(357.5291 + 35999.0503 * T);
  return norm(L0 + 1.9148 * Math.sin(rad(M)) + 0.02 * Math.sin(rad(2 * M)));
}

function chart(date, time) {
  const jd = julianDay(date, time);
  const year = Number(date.split("-")[0]);
  const ayanamsa = 23.85 + 0.0139 * (year - 2000); // Lahiri, approx
  const moon = norm(moonLongitude(jd) - ayanamsa);
  const sun = norm(sunLongitude(jd) - ayanamsa);
  const rashiIndex = Math.floor(moon / 30);
  const nakIndex = Math.floor(moon / (360 / 27));
  const pada = Math.floor((moon % (360 / 27)) / (360 / 108)) + 1;
  const sunRashi = Math.floor(sun / 30);
  const tithi = Math.floor(norm(moon - sun) / 12) + 1;
  return { moon, sun, rashiIndex, nakIndex, pada, sunRashi, tithi };
}

/* Score from chart factors, not random: exalted/friendly signs score higher */
const MOON_STRENGTH = [7.5, 9.5, 7, 8.5, 7.5, 7, 8, 5.5, 8, 7, 6.5, 8.5]; // Taurus exalted, Scorpio weak
const SUN_STRENGTH = [9.5, 7, 7.5, 7, 9, 7.5, 5.5, 7, 8.5, 7.5, 7, 8]; // Aries exalted, Libra weak
function clampScore(v) {
  return Math.round(Math.max(4, Math.min(9.9, v)) * 10) / 10;
}

document.getElementById("score-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  const name = data.get("name");
  const c = chart(data.get("dob"), data.get("time"));
  const waxing = c.tithi <= 15 ? 0.6 : -0.2; // Shukla paksha Moon is stronger
  const career = clampScore(
    (MOON_STRENGTH[c.rashiIndex] + SUN_STRENGTH[c.sunRashi]) / 2 + waxing,
  );
  const leadership = clampScore(
    SUN_STRENGTH[c.sunRashi] + (c.rashiIndex === 4 ? 0.5 : 0),
  );
  const stability = clampScore(MOON_STRENGTH[c.rashiIndex] + waxing);
  const luck = clampScore(6.5 + ((c.nakIndex % 9) - 4) * 0.35 + waxing);
  const total = clampScore((career + leadership + stability + luck) / 4);
  const line = CAREER_LINES[c.rashiIndex % CAREER_LINES.length];
  const box = document.getElementById("score-result");
  box.hidden = false;
  box.innerHTML = `<div class="big-score">${total}<span>/10</span></div>
    <h3>${name} — Astro Score ${total}</h3>
    <p>🌙 Chandra Rashi: <b>${RASHIS[c.rashiIndex]}</b><br/>
    ⭐ Nakshatra: <b>${NAKSHATRAS[c.nakIndex]}</b> (Pada ${c.pada})<br/>
    ☀️ Surya Rashi: <b>${RASHIS[c.sunRashi]}</b> · Tithi: <b>${c.tithi}</b></p>
    <ul class="bars">
      <li>Career strength <b>${career}</b></li>
      <li>Leadership <b>${leadership}</b></li>
      <li>Stability <b>${stability}</b></li>
      <li>Lucky period <b>${luck}</b></li>
    </ul>
    <p>${line}</p>
    <a class="btn" href="#pricing">Unlock full Astro Resume — ₹199</a>`;
  box.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("waitlist-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  const list = JSON.parse(localStorage.getItem("astro_waitlist") || "[]");
  list.push({
    company: data.get("company"),
    email: data.get("email"),
    at: Date.now(),
  });
  localStorage.setItem("astro_waitlist", JSON.stringify(list));
  document.getElementById("waitlist-msg").textContent =
    "✅ You are on the waitlist. We will contact you at launch.";
  event.target.reset();
});
