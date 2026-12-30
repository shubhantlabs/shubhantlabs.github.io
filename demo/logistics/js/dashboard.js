/*
  Logistics Management System — dashboard logic
  Shows distribution orders, drivers, trucks and clients.
  Status can be changed and new orders can be added.
  Data is saved in the browser for demo; the Laravel API
  endpoints are listed in the README for live use.
*/
const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
};

let orders = store.get("logistics_orders", DEMO_DATA.orders);

function badge(status) {
  const cls =
    status === "Delivered" ? "done" : status === "In Transit" ? "route" : "";
  return `<span class="badge ${cls}">${status}</span>`;
}

function render() {
  document.getElementById("kOrders").textContent = orders.length;
  document.getElementById("kTransit").textContent = orders.filter(
    (o) => o.status === "In Transit",
  ).length;
  document.getElementById("kDelivered").textContent = orders.filter(
    (o) => o.status === "Delivered",
  ).length;
  document.getElementById("kTrucks").textContent = DEMO_DATA.trucks.length;

  document.getElementById("orderRows").innerHTML = orders
    .map(
      (o, i) => `<tr>
        <td><strong>${o.code}</strong></td><td>${o.client}</td><td>${o.city}</td>
        <td>${o.driver}</td><td>${o.truck}</td><td>${o.qty}</td>
        <td>${badge(o.status)}</td>
        <td><select onchange="setStatus(${i}, this.value)">
          ${["Pending", "In Transit", "Delivered"].map((s) => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
        </select></td></tr>`,
    )
    .join("");

  document.getElementById("driverRows").innerHTML = DEMO_DATA.drivers
    .map(
      (d) =>
        `<tr><td><strong>${d.name}</strong></td><td>${d.phone}</td><td>${d.licence}</td><td>${d.trips} trips</td></tr>`,
    )
    .join("");

  document.getElementById("truckRows").innerHTML = DEMO_DATA.trucks
    .map(
      (t) =>
        `<tr><td><strong>${t.register}</strong></td><td>${t.model}</td><td>${t.category}</td><td>${badge(t.status === "Available" ? "Delivered" : "In Transit").replace(/Delivered|In Transit/, t.status)}</td></tr>`,
    )
    .join("");

  document.getElementById("clientRows").innerHTML = DEMO_DATA.clients
    .map(
      (c) =>
        `<tr><td><strong>${c.name}</strong></td><td>${c.city}</td><td>${c.orders} orders</td></tr>`,
    )
    .join("");
}

function setStatus(index, status) {
  orders[index].status = status;
  store.set("logistics_orders", orders);
  render();
  toast("Order status updated ✅");
}

function addOrder(event) {
  event.preventDefault();
  orders.unshift({
    code: "DST-" + (1000 + orders.length + 1),
    client: document.getElementById("oClient").value,
    city: document.getElementById("oCity").value,
    driver: document.getElementById("oDriver").value,
    truck: DEMO_DATA.trucks[0].register,
    qty: Number(document.getElementById("oQty").value),
    status: "Pending",
  });
  store.set("logistics_orders", orders);
  event.target.reset();
  render();
  toast("New distribution order added ✅");
}

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 1600);
}

render();
