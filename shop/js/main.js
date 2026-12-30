/* Main features & logic. Data is in the separate data file (products.js / menu.js). */


try {
  const ov = JSON.parse(localStorage.getItem("shubhant_overrides") || "{}");
  Object.keys(ov).forEach((i) => {
    if (P[i]) {
      if (ov[i].price) P[i][3] = ov[i].price;
      P[i].stock = ov[i].stock;
    }
  });
  const custom = JSON.parse(localStorage.getItem("shubhant_custom") || "[]");
  custom.forEach((c) => {
    P.push([c.name, c.cat, c.emo || "🛍️", c.price, c.mrp || c.price, 4.5, 12]);
    IMG.push(c.img || "classic-cotton-t-shirt.jpg");
  });
} catch (e) {}
let cat = "All",
  cart = {};
const fmt = (n) => "₹" + n.toLocaleString("en-IN");
const stars = (r) => "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r));
document.getElementById("catbar").innerHTML = CATS.map(
  ([c, e]) =>
    `<button data-cat="${c}" class="${c === "All" ? "on" : ""}" onclick="setCat('${c}')">${e} ${c}</button>`,
).join("");
const TILEIMG = {
  Fashion: 0,
  Electronics: 4,
  "Home & Kitchen": 11,
  Beauty: 14,
  Sports: 16,
  Books: 19,
  "Toys & Games": 23,
  Grocery: 27,
};
document.getElementById("tiles").innerHTML = CATS.slice(1)
  .map(
    ([c, e]) =>
      `<div class="tile" onclick="setCat('${c}')"><h3>${e} ${c} | Up to 60% off</h3><img loading="lazy" src="images/${IMG[TILEIMG[c]]}" alt="${c}"><p>Shop now →</p></div>`,
  )
  .join("");
function setCat(c) {
  cat = c;
  document
    .querySelectorAll(".catbar button")
    .forEach((b) => b.classList.toggle("on", b.dataset.cat === c));
  document.getElementById("gridtitle").textContent =
    c === "All" ? "Today's Deals" : c;
  render();
  window.scrollTo({
    top: document.getElementById("gridtitle").offsetTop - 90,
    behavior: "smooth",
  });
}
function render() {
  const q = document.getElementById("search").value.toLowerCase();
  document.getElementById("grid").innerHTML =
    P.map((p, i) => ({ p, i }))
      .filter(
        ({ p }) =>
          p.stock !== 0 &&
          (cat === "All" || p[1] === cat) &&
          p[0].toLowerCase().includes(q),
      )
      .map(({ p, i }) => {
        const off = Math.round((1 - p[3] / p[4]) * 100);
        return `<div class="card"><img loading="lazy" src="images/${IMG[i]}" alt="${p[0]}" onerror="this.outerHTML='<div class=emo>${p[2]}</div>'"><h3>${p[0]}</h3>
<div class="stars">${stars(p[5])} ${p[5]} <span>(${p[6].toLocaleString("en-IN")})</span></div>
<span class="off">${off}% off</span><div class="price">${fmt(p[3])} <s>${fmt(p[4])}</s></div>
<div class="delivery">FREE delivery <b>Tomorrow</b> · Shubhant Choice ✓</div>
<button class="add" onclick="add(${i})">Add to Cart</button></div>`;
      })
      .join("") || "<p>No products found. Try another search.</p>";
}
function add(i) {
  cart[i] = (cart[i] || 0) + 1;
  update();
  const t = document.getElementById("toast");
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1400);
}
function ch(i, d) {
  cart[i] += d;
  if (cart[i] <= 0) delete cart[i];
  update();
}
function update() {
  const ids = Object.keys(cart);
  document.getElementById("count").textContent = ids.reduce(
    (s, i) => s + cart[i],
    0,
  );
  document.getElementById("items").innerHTML = ids.length
    ? ids
        .map(
          (i) =>
            `<div class="row"><div><strong>${P[i][2]} ${P[i][0]}</strong><br>${fmt(P[i][3])} · In stock</div><div class="qty"><button onclick="ch(${i},-1)">−</button> ${cart[i]} <button onclick="ch(${i},1)">+</button></div></div>`,
        )
        .join("")
    : "<p style='color:#565959'>Your cart is empty.</p>";
  document.getElementById("total").textContent = fmt(
    ids.reduce((s, i) => s + P[i][3] * cart[i], 0),
  );
}
function toggleCart() {
  document.getElementById("drawer").classList.toggle("open");
}
function checkout() {
  if (!Object.keys(cart).length) {
    alert("Your cart is empty.");
    return;
  }
  const ids = Object.keys(cart);
  const order = {
    id: "SL" + Date.now().toString().slice(-6),
    date: new Date().toLocaleString("en-IN"),
    items: ids.map((i) => ({ name: P[i][0], qty: cart[i], price: P[i][3] })),
    total: ids.reduce((s, i) => s + P[i][3] * cart[i], 0),
    status: "New",
  };
  try {
    const orders = JSON.parse(localStorage.getItem("shubhant_orders") || "[]");
    orders.unshift(order);
    localStorage.setItem("shubhant_orders", JSON.stringify(orders));
  } catch (e) {}
  alert(
    "🎉 Order " +
      order.id +
      " placed! Admin dashboard me order dikh jayega. Live store me payment yahi UPI/cards/COD se hoga.",
  );
  cart = {};
  update();
  toggleCart();
}
render();
update();
