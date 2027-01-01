{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => "$" + n.toLocaleString("en-US");
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
};
const FINISH = { // face, shaded side, light edge
  silver:["#d5d6d8","#94979c","#fff"], gunmetal:["#6c7076","#43474c","#a9aeb5"], black:["#34343a","#17171a","#73737c"],
  bronze:["#b07a45","#744a24","#e3b47f"], white:["#f6f4ef","#bdb9b2","#fff"]
};
const TYPE = {five:"Solid spoke", split:"Split spoke", multi:"Multi-spoke", mesh:"Mesh", turbine:"Turbine", steel:"Steel disc"};

/* ---------- Wheel drawing: light comes from the top left ---------- */
function wheel(w, finish) {
  const [face, dark, edge] = FINISH[finish], n = w.spokes, f = v => v.toFixed(1);
  const pt = (r, a) => `${f(r * Math.sin(a))} ${f(-r * Math.cos(a))}`;
  // A bar from radius r0/angle a0 to r1/angle a1, with the side facing away from the light shaded
  const bar = (r0, a0, h0, r1, a1, h1) => {
    const L0 = pt(r0, a0 - h0/r0), L1 = pt(r1, a1 - h1/r1), R0 = pt(r0, a0 + h0/r0), R1 = pt(r1, a1 + h1/r1);
    const M0 = pt(r0, a0), M1 = pt(r1, a1), a = (a0 + a1) / 2, lit = Math.cos(a) + Math.sin(a) < 0; // right side lit?
    const [S0, S1, E0, E1] = lit ? [L0, L1, R0, R1] : [R0, R1, L0, L1];
    return `<path d="M${L0}L${L1}L${R1}L${R0}Z" fill="${face}"/><path d="M${M0}L${M1}L${S1}L${S0}Z" fill="${dark}"/><path d="M${E0}L${E1}" stroke="${edge}" stroke-width=".9"/>`;
  };
  let s = "", T = Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = T * i / n, g = T / n;
    if (w.style === "five") s += bar(14, a, 7.5, 73, a, 52 / n);
    if (w.style === "multi") s += bar(14, a, 34 / n, 73, a, 36 / n);
    if (w.style === "turbine") s += bar(15, a, 34 / n, 46, a + .2, 46 / n) + bar(45, a + .2, 46 / n, 73, a + .5, 66 / n);
    if (w.style === "split") s += bar(38, a, 4, 73, a - g * .24, 4) + bar(38, a, 4, 73, a + g * .24, 4) + bar(14, a, 7, 42, a, 7);
    if (w.style === "mesh") s += bar(18, a, 2.2, 73, a + g, 2.2) + bar(18, a, 2.2, 73, a - g, 2.2);
  }
  if (w.style === "steel") {
    s = `<circle r="73" fill="${face}"/><circle r="60" fill="${dark}"/><circle cx="-1" cy="-1" r="57" fill="${face}"/><circle r="33" fill="${dark}"/><circle cx="1" cy="1" r="31" fill="${face}"/>`;
    for (let i = 0; i < n; i++) s += `<circle r="5" transform="translate(${pt(46, T * i / n)})" fill="#131112" stroke="${edge}" stroke-width=".8"/>`;
  }
  const b = +w.bolts[0].split("x")[0]; let lugs = "";
  for (let i = 0; i < b; i++) lugs += `<circle r="2.7" transform="translate(${pt(14.5, T * (i + .5) / b)})" fill="#131112" stroke="${edge}" stroke-width=".5"/>`;
  return `<svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="99" fill="#1b1a1b"/><circle r="93" fill="none" stroke="#343234" stroke-width="1.5"/><circle r="85" fill="none" stroke="#2c2a2c" stroke-width="5"/>
<circle r="80" fill="${dark}"/><path d="M-56.6 56.6A80 80 0 0 1 56.6-56.6" fill="none" stroke="${edge}" stroke-width="2"/><circle r="76" fill="${face}"/><circle r="72" fill="#131112"/>
<circle r="55" fill="#77736f"/><circle r="51" fill="#8f8a86"/><circle r="30" fill="#4a4745"/><path d="M39-41A57 57 0 0 1 54 18L32 11A34 34 0 0 0 23-25Z" fill="#cf2318"/>
${s}<circle r="21" fill="${dark}"/><circle cx="-.6" cy="-.6" r="19.8" fill="${face}"/>${lugs}<circle r="8.5" fill="${dark}"/><circle cx="-.5" cy="-.5" r="7.2" fill="${face}"/></svg>`;
}

/* ---------- Filters and grid ---------- */
const inch = s => parseInt(s), uniq = a => [...new Set(a)];
const sizes = uniq(WHEELS.flatMap(w => w.sizes.map(inch))).sort((a, b) => a - b);
const opts = (any, a, label = x => x) => (any ? `<option value="">${any}</option>` : "") + a.map(x => `<option value="${esc(x)}">${esc(label(x))}</option>`).join("");
const cap = s => s[0].toUpperCase() + s.slice(1);
const KEYS = ["q", "size", "bolt", "finish", "sort"];
$("size").innerHTML = opts("Any", sizes, x => x + " inch");
$("bolt").innerHTML = opts("Any", uniq(WHEELS.flatMap(w => w.bolts)).sort((a, b) => a.localeCompare(b, "en", {numeric:true})));
$("finish").innerHTML = opts("Any", Object.keys(FINISH), cap);
$("dia").innerHTML = sizes.map(s => `<button type="button" data-s="${s}" aria-label="${s} inch wheels">${s}″</button>`).join("");
const saved = store.get("wheel-filters", {});
KEYS.forEach(k => { $(k).value = saved[k] ?? ""; if ($(k).selectedIndex === -1) $(k).value = "" });

function grid() {
  const v = Object.fromEntries(KEYS.map(k => [k, $(k).value])), q = v.q.trim().toLowerCase();
  store.set("wheel-filters", v);
  const hit = WHEELS.filter(w => (!v.size || w.sizes.some(s => inch(s) === +v.size)) && (!v.bolt || w.bolts.includes(v.bolt)) &&
    (!v.finish || w.finishes.includes(v.finish)) && `${w.name} ${TYPE[w.style]} ${w.make}`.toLowerCase().includes(q));
  if (v.sort) { const k = v.sort.replace("-", ""), d = v.sort[0] === "-" ? -1 : 1; hit.sort((a, b) => d * (a[k] - b[k])) }
  $("count").textContent = `${hit.length} of ${WHEELS.length} wheels`;
  $("clear").hidden = !KEYS.some(k => v[k]);
  document.querySelectorAll("#dia button").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === v.size));
  $("grid").innerHTML = hit.map(w => {
    const d = w.sizes.map(inch);
    return `<a class="card" href="#${w.id}"><span class="pic">${wheel(w, v.finish || w.finishes[0])}</span>
<span class="row"><h3>${esc(w.name)}</h3><span class="price">${money(w.price)}</span></span>
<small>${TYPE[w.style]}, ${Math.min(...d)} to ${Math.max(...d)} inch</small><small>${w.bolts.join(", ")}</small></a>`;
  }).join("") || `<p class="empty">No wheels match these filters. Try another bolt pattern or diameter, or clear the filters.</p>`;
}
$("filters").addEventListener("input", grid);
$("filters").addEventListener("submit", e => e.preventDefault());
$("clear").onclick = () => { KEYS.forEach(k => $(k).value = ""); grid(); $("q").focus() };
$("dia").onclick = e => { const b = e.target.closest("button"); if (!b) return; $("size").value = b.dataset.s; grid(); $("catalog").scrollIntoView() };

/* ---------- Wheel details: each wheel has its own link, such as #harrow ---------- */
const dlg = $("dlg");
function route() {
  const w = WHEELS.find(x => "#" + x.id === location.hash);
  if (!w) { if (dlg.open) dlg.close(); return }
  const pick = (k, list) => list.includes($(k).value) ? $(k).value : list[0];
  dlg.innerHTML = `<div class="detail"><div class="pic" id="dpic"></div><div>
<div class="top"><h2 id="dname">${esc(w.name)}</h2><button id="dclose" type="button">Close</button></div>
<p><span class="price">${money(w.price)}</span> per wheel</p>
<dl>${[["Style", TYPE[w.style]], ["Construction", w.make], ["Offset", w.offset + " mm"], ["Centre bore", w.bore + " mm"], ["Load rating", w.load + " kg"], ["Weight from", w.kg + " kg"]].map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join("")}</dl>
<div class="picks"><label>Finish<select id="pf">${opts("", w.finishes, cap)}</select></label><label>Size<select id="ps">${opts("", w.sizes)}</select></label><label>Bolt pattern<select id="pb">${opts("", w.bolts)}</select></label></div>
<button class="go" id="add" type="button">Add 4 to quote list</button><p role="status" id="added"></p></div></div>`;
  $("pf").value = pick("finish", w.finishes); $("pb").value = pick("bolt", w.bolts);
  $("ps").value = w.sizes.find(s => inch(s) === +$("size").value) || w.sizes[0];
  const draw = () => $("dpic").innerHTML = wheel(w, $("pf").value); draw();
  $("pf").onchange = draw;
  $("dclose").onclick = () => shut();
  $("add").onclick = () => {
    const it = {id:w.id, finish:$("pf").value, size:$("ps").value, bolt:$("pb").value, qty:4};
    const same = list.find(x => ["id", "finish", "size", "bolt"].every(k => x[k] === it[k]));
    if (same) $("added").textContent = "Already on your quote list.";
    else { list.push(it); quote(); $("added").textContent = "Added to your quote list." }
  };
  if (!dlg.open) dlg.showModal();
}
const unlink = () => { if (WHEELS.some(w => "#" + w.id === location.hash)) history.replaceState(null, "", "#catalog") };
const shut = () => { unlink(); dlg.close() };
dlg.addEventListener("close", unlink); // also covers the Escape key
dlg.addEventListener("click", e => { if (e.target === dlg) shut() });
addEventListener("hashchange", route);

/* ---------- Quote list: kept in this visitor's browser ---------- */
const find = it => WHEELS.find(w => w.id === it.id);
let list = store.get("wheel-quote", []);
list = Array.isArray(list) ? list.filter(it => find(it)?.finishes.includes(it.finish)) : [];
const total = () => list.reduce((t, it) => t + find(it).price * it.qty, 0);
function quote() {
  store.set("wheel-quote", list);
  $("n").textContent = list.length;
  $("list").innerHTML = !list.length ? `<p>Nothing here yet. Open a wheel, choose its size and finish, and add it.</p>` :
    list.map((it, i) => { const w = find(it); return `<div class="item">${wheel(w, it.finish)}<div><h3>${esc(w.name)}</h3><small>${esc(cap(it.finish))}, ${esc(it.size)}, ${esc(it.bolt)}</small></div>
<div class="act"><select id="qty${i}" data-i="${i}" aria-label="Quantity of ${esc(w.name)}">${[1,2,3,4,5,6,7,8].map(n => `<option${n === it.qty ? " selected" : ""}>${n}</option>`).join("")}</select><span class="price">${money(w.price * it.qty)}</span><button class="link" type="button" data-rm="${i}" aria-label="Remove ${esc(w.name)}">Remove</button></div></div>` }).join("") +
    `<div class="sum"><span class="price">Total ${money(total())}</span><span><span role="status" id="copied"></span> <button class="go" id="copy" type="button">Copy list</button></span></div>`;
}
$("list").addEventListener("change", e => { const i = e.target.dataset.i; if (i) { list[i].qty = +e.target.value; quote(); $("qty" + i).focus() } });
$("list").addEventListener("click", async e => {
  if (e.target.dataset.rm) { list.splice(e.target.dataset.rm, 1); quote() }
  if (e.target.id === "copy") {
    const text = list.map(it => { const w = find(it); return `${it.qty} x ${w.name}, ${it.finish}, ${it.size}, ${it.bolt}: ${money(w.price * it.qty)}` }).join("\n") + `\nTotal: ${money(total())}`;
    try { await navigator.clipboard.writeText(text); $("copied").textContent = "Copied." } catch { $("copied").textContent = "Your browser blocked copying." }
  }
});

$("five").innerHTML = [0,1,2,3,4].map(i => { const a = Math.PI * 2 * i / 5; return `<circle cx="${110 + 42 * Math.sin(a)}" cy="${75 - 42 * Math.cos(a)}" r="6.5" class="hole"/>` }).join("");
$("big").innerHTML = wheel(WHEELS[0], "silver");
grid(); quote(); route();
}
