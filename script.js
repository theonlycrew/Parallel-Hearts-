const $ = id => document.getElementById(id);
const KEY = "parallelHearts";
let id = "class", hearts = 0, typing, full = "";
function show(next){
  id = next;
  const s = S[id];
  clearInterval(typing);
  localStorage.setItem(KEY, JSON.stringify({id, hearts}));
  if (s.c) $("chapter").textContent = s.c;
  $("hearts").textContent = "❤ " + hearts;
  $("art").src = $("art").dataset.src = `images/${s.img}.jpg`;
  $("blur").style.backgroundImage = `url(images/${s.img}.jpg)`;
  $("stage").className = "";
  void $("stage").offsetWidth;
  $("stage").className = "enter" + (s.fx ? " " + s.fx : "");
  $("who").textContent = s.w || "";
  $("choices").innerHTML = "";
  full = s.t;
  let i = 0;
  $("text").textContent = "";
  typing = setInterval(() => {
    $("text").textContent = full.slice(0, ++i);
    if (i >= full.length) finish();
  }, 22);
}
function finish(){
  clearInterval(typing);
  $("text").textContent = full;
  if ($("choices").children.length) return;
  const s = S[id];
  s.o.forEach(([label, next, h]) => add(label, () => { hearts = Math.max(0, hearts + h); show(next); }));
  if (s.end) add(`Ending: ${s.end}. Play again`, () => begin("class", 0));
}
function add(label, action){
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = action;
  $("choices").appendChild(b);
}
function begin(start, h){
  hearts = h;
  $("title").hidden = true;
  $("game").hidden = false;
  $("chapter").textContent = S[start].c || "Parallel Hearts";
  show(start);
}
const saved = JSON.parse(localStorage.getItem(KEY) || "null");
if (saved && S[saved.id]) {
  $("resume").hidden = false;
  $("resume").onclick = () => begin(saved.id, saved.hearts);
}
$("start").onclick = () => begin("class", 0);
$("home").onclick = () => location.reload();
$("box").onclick = finish;
$("art").onclick = () => $("stage").classList.toggle("zoom");
for (let i = 0; i < 18; i++) {
  const p = document.createElement("i");
  p.className = "petal";
  p.style.cssText = `left:${Math.random()*100}%;animation-duration:${7+Math.random()*8}s;animation-delay:-${Math.random()*9}s`;
  $("petals").appendChild(p);
}
