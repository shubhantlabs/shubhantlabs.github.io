/* Astro Resume: deterministic demo score from birth details + waitlist */
function hashCode(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i++)
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return hash;
}
function scoreFrom(seed, salt) {
  return Math.round((5 + (hashCode(seed + salt) % 50) / 10) * 10) / 10; // 5.0 - 9.9
}
document.getElementById("score-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  const name = data.get("name"),
    dob = data.get("dob"),
    time = data.get("time"),
    place = data.get("place");
  const seed = dob + time + place.toLowerCase();
  const career = scoreFrom(seed, "career"),
    leadership = scoreFrom(seed, "leader");
  const stability = scoreFrom(seed, "stable"),
    luck = scoreFrom(seed, "luck");
  const total =
    Math.round(((career + leadership + stability + luck) / 4) * 10) / 10;
  const rashi = RASHIS[hashCode(seed + "rashi") % 12];
  const nakshatra = NAKSHATRAS[hashCode(seed + "nak") % 27];
  const line = CAREER_LINES[hashCode(seed + "line") % CAREER_LINES.length];
  const box = document.getElementById("score-result");
  box.hidden = false;
  box.innerHTML = `<div class="big-score">${total}<span>/10</span></div>
    <h3>${name} — Astro Score ${total}</h3>
    <p>🌙 Rashi: <b>${rashi}</b> · ⭐ Nakshatra: <b>${nakshatra}</b></p>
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
