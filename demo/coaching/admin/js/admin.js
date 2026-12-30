/* Admin dashboard logic — reads orders/enquiries saved by the website. */
const KEY = "rankup_enquiries";
const get = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch (e) {
    return [];
  }
};
function render() {
  const a = get();
  document.getElementById("k1").textContent = a.length;
  document.getElementById("k2").textContent = a.filter(
    (o) => o.status === "New",
  ).length;
  document.getElementById("k3").textContent = a.filter(
    (o) => o.status === "Admitted",
  ).length;
  document.getElementById("list").innerHTML = a.length
    ? `<table><thead><tr><th>ID</th><th>Date</th><th>Student Details</th><th>Status</th></tr></thead><tbody>${a
        .map(
          (
            o,
            i,
          ) => `<tr><td><strong>${o.id}</strong></td><td>${o.date}</td><td>${o.items}</td>
<td><select onchange="setS(${i},this.value)">${["New", "Called", "Demo Done", "Admitted"].map((s) => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`,
        )
        .join("")}</tbody></table>`
    : "<p class='muted'>Abhi enquiries nahi hain. Website se admission form bharke dekho — lead yahan dikhegi.</p>";
}
function setS(i, s) {
  const a = get();
  a[i].status = s;
  localStorage.setItem(KEY, JSON.stringify(a));
  render();
}
render();
