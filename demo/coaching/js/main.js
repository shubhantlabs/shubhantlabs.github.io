/* Main features & logic. Data is in the separate data file (products.js / menu.js). */
function pick(c) {
  document.getElementById("eCourse").value = c;
  document.getElementById("admission").scrollIntoView({ behavior: "smooth" });
}
function enquire(e) {
  e.preventDefault();
  const o = {
    id: "RA" + Date.now().toString().slice(-6),
    date: new Date().toLocaleString("en-IN"),
    items: `${eName.value} · ${ePhone.value} · ${eCourse.value} · ${eClass.value}`,
    status: "New",
  };
  try {
    const a = JSON.parse(localStorage.getItem("rankup_enquiries") || "[]");
    a.unshift(o);
    localStorage.setItem("rankup_enquiries", JSON.stringify(a));
  } catch (err) {}
  alert(
    "✅ Enquiry " +
      o.id +
      " mil gayi! Institute admin dashboard me dikhegi, hum jald call karenge.",
  );
  e.target.reset();
}
