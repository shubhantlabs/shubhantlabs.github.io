const CATS=[["All","🛍️"],["Fashion","👕"],["Electronics","🎧"],["Home & Kitchen","🏠"],["Beauty","💄"],["Sports","🏏"],["Books","📚"],["Toys & Games","🧸"],["Grocery","🥦"]];
const P=[
["Classic Cotton T-Shirt","Fashion","👕",799,1299,4.3,2841],["Running Shoes","Fashion","👟",1999,2999,4.5,5120],["Denim Jacket","Fashion","🧥",1799,2799,4.4,1932],["Sunglasses UV400","Fashion","🕶️",999,1999,4.2,764],
["Wireless Headphones","Electronics","🎧",2499,3999,4.6,18342],["Smart Watch","Electronics","⌚",3499,5999,4.4,9876],["Bluetooth Speaker","Electronics","🔊",1499,2499,4.5,6543],["Smartphone 128GB","Electronics","📱",14999,19999,4.3,22110],["Laptop Stand","Electronics","💻",899,1499,4.6,3210],
["Ceramic Coffee Mug","Home & Kitchen","☕",399,699,4.7,4321],["Scented Candle Set","Home & Kitchen","🕯️",599,999,4.5,2109],["Air Fryer 4L","Home & Kitchen","🍟",4999,8999,4.6,7654],["Bedsheet Cotton King","Home & Kitchen","🛏️",1199,2199,4.3,3456],
["Vitamin C Serum","Beauty","🧴",499,899,4.4,8765],["Lipstick Matte Set","Beauty","💄",649,1099,4.3,5432],["Hair Dryer Pro","Beauty","💇",1599,2599,4.5,2987],
["Cricket Bat Kashmir Willow","Sports","🏏",1499,2499,4.6,1876],["Yoga Mat 6mm","Sports","🧘",699,1299,4.5,6543],["Dumbbell Set 10kg","Sports","🏋️",1299,2199,4.7,4321],
["Atomic Habits","Books","📖",499,799,4.8,31245],["Rich Dad Poor Dad","Books","📘",399,599,4.7,28976],["Indian Polity Laxmikanth","Books","📙",899,1195,4.8,15432],
["Remote Control Car","Toys & Games","🚗",1299,1999,4.4,3210],["Building Blocks 500pc","Toys & Games","🧱",999,1699,4.7,5432],["Board Game Family","Toys & Games","🎲",749,1199,4.6,2109],
["Organic Honey 500g","Grocery","🍯",349,549,4.6,7654],["Almonds Premium 500g","Grocery","🌰",549,899,4.5,9876],["Masala Combo Pack","Grocery","🌶️",299,499,4.4,4321]];
const IMG=["1521572163474-6864f9cf17ab", "1542291026-7eec264c27ff", "1495121605193-b116b5b9c5fe", "1572635196237-14b3f281503f", "1505740420928-5e560c06d30e", "1546868871-7041f2a55e12", "1608043152269-423dbba4e7e1", "1511707171634-5f897ff02aa9", "1496181133206-80ce9b88a853", "1514228742587-6b1558fcca3d", "1603006905003-be475563bc59", "1585515320310-259814833e62", "1522771739844-6a9f6d5f14af", "1620916566398-39f1143ab7be", "1586495777744-4413f21062fa", "1522338242992-e1a54906a8da", "1531415074968-036ba1b575da", "1601925260368-ae2f83cf8b7f", "1571019613454-1cb2f99b2d8b", "1544716278-ca5e3f4abd8c", "1541963463532-d68292c34b19", "1512820790803-83ca734da794", "1594787318286-3d835c1d207f", "1558060370-d644479cb6f7", "1610890716171-6b1bb98ffd09", "1471943311424-646960669fbc", "1508061253366-f7da158b6d46", "1596040033229-a9821ebd058d"];
try{const ov=JSON.parse(localStorage.getItem("shubhant_overrides")||"{}");
Object.keys(ov).forEach(i=>{if(P[i]){if(ov[i].price)P[i][3]=ov[i].price;P[i].stock=ov[i].stock}});
const custom=JSON.parse(localStorage.getItem("shubhant_custom")||"[]");
custom.forEach(c=>{P.push([c.name,c.cat,c.emo||"🛍️",c.price,c.mrp||c.price,4.5,12]);IMG.push(c.img||"1441986300917-64674bd600d8")});}catch(e){}
let cat="All",cart={};
const fmt=n=>"₹"+n.toLocaleString("en-IN");
const stars=r=>"★".repeat(Math.round(r))+"☆".repeat(5-Math.round(r));
document.getElementById("catbar").innerHTML=CATS.map(([c,e])=>`<button data-cat="${c}" class="${c==='All'?'on':''}" onclick="setCat('${c}')">${e} ${c}</button>`).join("");
const TILEIMG={"Fashion":0,"Electronics":4,"Home & Kitchen":11,"Beauty":14,"Sports":16,"Books":19,"Toys & Games":23,"Grocery":27};
document.getElementById("tiles").innerHTML=CATS.slice(1).map(([c,e])=>`<div class="tile" onclick="setCat('${c}')"><h3>${e} ${c} | Up to 60% off</h3><img loading="lazy" src="https://images.unsplash.com/photo-${IMG[TILEIMG[c]]}?w=640&q=80&auto=format&fit=crop" alt="${c}"><p>Shop now →</p></div>`).join("");
function setCat(c){cat=c;document.querySelectorAll(".catbar button").forEach(b=>b.classList.toggle("on",b.dataset.cat===c));
document.getElementById("gridtitle").textContent=c==="All"?"Today's Deals":c;render();window.scrollTo({top:document.getElementById("gridtitle").offsetTop-90,behavior:"smooth"})}
function render(){const q=document.getElementById("search").value.toLowerCase();
document.getElementById("grid").innerHTML=P.map((p,i)=>({p,i})).filter(({p})=>p.stock!==0&&(cat==="All"||p[1]===cat)&&p[0].toLowerCase().includes(q))
.map(({p,i})=>{const off=Math.round((1-p[3]/p[4])*100);return `<div class="card"><img loading="lazy" src="https://images.unsplash.com/photo-${IMG[i]}?w=640&q=80&auto=format&fit=crop" alt="${p[0]}" onerror="this.outerHTML='<div class=emo>${p[2]}</div>'"><h3>${p[0]}</h3>
<div class="stars">${stars(p[5])} ${p[5]} <span>(${p[6].toLocaleString("en-IN")})</span></div>
<span class="off">${off}% off</span><div class="price">${fmt(p[3])} <s>${fmt(p[4])}</s></div>
<div class="delivery">FREE delivery <b>Tomorrow</b> · Shubhant Choice ✓</div>
<button class="add" onclick="add(${i})">Add to Cart</button></div>`}).join("")||"<p>No products found. Try another search.</p>"}
function add(i){cart[i]=(cart[i]||0)+1;update();const t=document.getElementById("toast");t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1400)}
function ch(i,d){cart[i]+=d;if(cart[i]<=0)delete cart[i];update()}
function update(){const ids=Object.keys(cart);
document.getElementById("count").textContent=ids.reduce((s,i)=>s+cart[i],0);
document.getElementById("items").innerHTML=ids.length?ids.map(i=>`<div class="row"><div><strong>${P[i][2]} ${P[i][0]}</strong><br>${fmt(P[i][3])} · In stock</div><div class="qty"><button onclick="ch(${i},-1)">−</button> ${cart[i]} <button onclick="ch(${i},1)">+</button></div></div>`).join(""):"<p style='color:#565959'>Your cart is empty.</p>";
document.getElementById("total").textContent=fmt(ids.reduce((s,i)=>s+P[i][3]*cart[i],0))}
function toggleCart(){document.getElementById("drawer").classList.toggle("open")}
function checkout(){if(!Object.keys(cart).length){alert("Your cart is empty.");return}
const ids=Object.keys(cart);const order={id:"SL"+Date.now().toString().slice(-6),date:new Date().toLocaleString("en-IN"),items:ids.map(i=>({name:P[i][0],qty:cart[i],price:P[i][3]})),total:ids.reduce((s,i)=>s+P[i][3]*cart[i],0),status:"New"};
try{const orders=JSON.parse(localStorage.getItem("shubhant_orders")||"[]");orders.unshift(order);localStorage.setItem("shubhant_orders",JSON.stringify(orders))}catch(e){}
alert("🎉 Order "+order.id+" placed! Admin dashboard me order dikh jayega. Live store me payment yahi UPI/cards/COD se hoga.");cart={};update();toggleCart()}
render();update();
