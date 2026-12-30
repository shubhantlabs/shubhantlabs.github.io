/* Admin dashboard logic — reads orders/enquiries saved by the website. */

const fmt = (n) => "₹" + Number(n).toLocaleString("en-IN");
const get = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  } catch (e) {
    return d;
  }
};
const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
function toast() {
  const t = document.getElementById("toast");
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1500);
}
function render() {
  const orders = get("shubhant_orders", []),
    ov = get("shubhant_overrides", {}),
    custom = get("shubhant_custom", []);
  document.getElementById("kRevenue").textContent = fmt(
    orders.reduce((s, o) => s + o.total, 0),
  );
  document.getElementById("kOrders").textContent = orders.length;
  document.getElementById("kProducts").textContent = P.length + custom.length;
  document.getElementById("kNew").textContent = orders.filter(
    (o) => o.status === "New",
  ).length;
  const last = orders.slice(0, 7).reverse(),
    max = Math.max(1, ...last.map((o) => o.total));
  document.getElementById("bars").innerHTML = last.length
    ? last
        .map(
          (o) =>
            `<div class="bar"><i style="height:${Math.max(14, (o.total / max) * 130)}px"></i><span>${o.id}<br>${fmt(o.total)}</span></div>`,
        )
        .join("")
    : "<p class='muted'>Abhi orders nahi hain. Store se ek demo order karke dekho!</p>";
  document.getElementById("orderList").innerHTML = orders.length
    ? `<table><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>${orders
        .map(
          (
            o,
            i,
          ) => `<tr><td><strong>${o.id}</strong></td><td>${o.date}</td><td>${o.items.map((x) => x.name + " ×" + x.qty).join(", ")}</td><td><strong>${fmt(o.total)}</strong></td>
 <td><select onchange="setStatus(${i},this.value)">${["New", "Shipped", "Delivered"].map((s) => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`,
        )
        .join("")}</tbody></table>`
    : "<p class='muted'>Koi order nahi hai abhi. <a href='../' style='color:#d63d6e;font-weight:800'>Store kholo</a>, cart me product daalo, checkout karo — order yahan dikhega.</p>";
  document.getElementById("plist").innerHTML =
    P.map((p, i) => {
      const o = ov[i] || {};
      return `<tr><td><strong>${p[2]} ${p[0]}</strong></td><td>${p[1]}</td>
 <td><input class="price" type="number" id="price${i}" value="${o.price || p[3]}"></td>
 <td><select id="stock${i}"><option value="1" ${o.stock !== 0 ? "selected" : ""}>In stock</option><option value="0" ${o.stock === 0 ? "selected" : ""}>Out of stock</option></select></td>
 <td><button class="btn" onclick="saveProduct(${i})">Save</button></td></tr>`;
    }).join("") +
    custom
      .map(
        (c) =>
          `<tr><td><strong>🛍️ ${c.name}</strong> <span class="badge">NEW</span></td><td>${c.cat}</td><td>${fmt(c.price)}</td><td>In stock</td><td>—</td></tr>`,
      )
      .join("");
}
function saveProduct(i) {
  const ov = get("shubhant_overrides", {});
  ov[i] = {
    price: Number(document.getElementById("price" + i).value),
    stock: Number(document.getElementById("stock" + i).value),
  };
  set("shubhant_overrides", ov);
  toast();
}
function setStatus(i, s) {
  const orders = get("shubhant_orders", []);
  orders[i].status = s;
  set("shubhant_orders", orders);
  render();
  toast();
}
function addProduct(e) {
  e.preventDefault();
  const custom = get("shubhant_custom", []);
  custom.push({
    name: document.getElementById("npName").value,
    cat: document.getElementById("npCat").value,
    price: Number(document.getElementById("npPrice").value),
    mrp:
      Number(document.getElementById("npMrp").value) ||
      Number(document.getElementById("npPrice").value),
  });
  set("shubhant_custom", custom);
  e.target.reset();
  render();
  toast();
}
render();
