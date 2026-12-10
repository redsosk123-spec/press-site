const API_URL = "https://script.google.com/macros/s/https://script.google.com/macros/s/AKfycbwlYhkO2Im6rrwzc7Bc4xaKSZXYbHgB5lkyvG7fLSotFaK6WqnxLWdTPe-E5ycTX9NP9A/exec";

const DEFAULT_DATA = [
{press:1,size:"185/65/14 NOVA",right:4,left:10},
{press:2,size:"165/65/13 SUN",right:9,left:14},
{press:3,size:"185/65/14 NOVA",right:3,left:9},
{press:4,size:"165/65/13 VENUS",right:15,left:20},
{press:5,size:"165/65/13 VENUS",right:24,left:20},
{press:6,size:"185/65/14 MERCURY",right:9,left:11},
{press:7,size:"185/60/14 PLANET",right:4,left:3},
{press:8,size:"175/70/13 VENUS",right:15,left:19},
{press:9,size:"175/60/13 URANUS",right:10,left:9},
{press:10,size:"185/60/14 PLANET",right:2,left:1},
{press:11,size:"175/60/13 SUN",right:2,left:4},
{press:12,size:"185/65/14 MERCURY",right:14,left:12},
{press:13,size:"185/65/14 NOVA",right:5,left:7},
{press:14,size:"175/60/13 MARS",right:6,left:7},
{press:15,size:"205/60/14 MERCURY",right:18,left:17},
{press:16,size:"205/60/14 MERCURY",right:21,left:22},
{press:17,size:"185/65/14 NOVA",right:6,left:2},
{press:18,size:"195/14 SOLAR",right:4,left:1},
{press:19,size:"185/65/14",right:7,left:5},
{press:20,size:"185/60/14 PLANET",right:6,left:5},
{press:21,size:"205/55/16 SKY",right:4,left:2},
{press:22,size:"205/60/15 MERCURY",right:1,left:2},
{press:23,size:"205/60/15 MERCURY",right:14,left:18},
{press:24,size:"205/60/15 MERCURY",right:21,left:17},
{press:25,size:"205/55/16 SKY",right:3,left:6},
{press:26,size:"185/65/15 NOVA",right:8,left:6},
{press:27,size:"195/65/15 URANUS",right:9,left:3},
{press:28,size:"185/65/15 MERCURY",right:3,left:7},
{press:29,size:"195/65/15 URANUS",right:6,left:8},
{press:30,size:"185/65/15 MERCURY",right:4,left:2},
{press:31,size:"185/65/15 MERCURY",right:1,left:8},
{press:32,size:"185/65/15 MERCURY",right:5,left:6},
{press:33,size:"205/60/15 MERCURY",right:7,left:8},
{press:34,size:"205/60/15 MERCURY",right:15,left:13},
{press:35,size:"205/60/15 MERCURY",right:6,left:19},
{press:36,size:"185/65/15 URANUS",right:17,left:10},
{press:37,size:"185/65/15 URANUS",right:14,left:20},
{press:38,size:"185/65/15 URANUS",right:9,left:19},
{press:39,size:"185/65/15 URANUS",right:18,left:16},
{press:40,size:"195/65/15",right:1,left:4},
{press:41,size:"700/16 PLUTO",right:1,left:5},
{press:42,size:"205/60/14 MERCURY",right:6,left:20}
];

let data = JSON.parse(JSON.stringify(DEFAULT_DATA));
let isAdmin = false;
let adminPassword = "";
let sizeOptionsBuilt = false;

const tbody = document.getElementById("tbody");
const searchInput = document.getElementById("searchInput");
const sizeFilter = document.getElementById("sizeFilter");
const countLabel = document.getElementById("countLabel");
const sheetState = document.getElementById("sheetState");
const adminBtn = document.getElementById("adminBtn");
const adminPanel = document.getElementById("adminPanel");

function faNum(n){ return String(n).replace(/[0-9]/g, d=>"0123456789"[d]); }
function faNum2(n){ return String(n).replace(/[0-9]/g, d=>"۰۱۲۳۴۵۶۷۸۹"[d]); }
function norm(s){ return String(s||"").toLowerCase().replace(/[۰-۹]/g, d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/ي/g,"ی").replace(/ك/g,"ک").trim(); }

function buildSizeOptions(){
if(sizeOptionsBuilt) return;
const uniq = [...new Set(data.map(d=>d.size))].sort();
sizeFilter.innerHTML = '<option value="">همه سایزها</option>';
uniq.forEach(s=>{
const o=document.createElement("option"); o.value=s; o.textContent=s; sizeFilter.appendChild(o);
});
sizeOptionsBuilt=true;
}

function getFiltered(){
const q = norm(searchInput.value);
const sf = sizeFilter.value;
return data.filter(r=>{
if(sf && r.size!==sf) return false;
if(!q) return true;
return norm(r.press+" "+r.size+" "+r.right+" "+r.left).includes(q);
});
}

function render(){
buildSizeOptions();
const rows = getFiltered().sort((a,b)=>a.press-b.press);
countLabel.textContent = faNum2(rows.length);
document.getElementById("opTh").classList.toggle("hidden", !isAdmin);
tbody.innerHTML = "";
rows.forEach(r=>{
const idx = data.indexOf(r);
const tr=document.createElement("tr");
if(!isAdmin){
tr.innerHTML = '<td><span class="press-badge">'+faNum2(r.press)+'</span></td><td class="size-cell">'+r.size+'</td><td>'+faNum2(r.right)+'</td><td>'+faNum2(r.left)+'</td>';
}else{
tr.innerHTML = '<td><input data-k="press" data-idx="'+idx+'" value="'+r.press+'"></td><td><input data-k="size" data-idx="'+idx+'" value="'+r.size+'" style="direction:ltr"></td><td><input data-k="right" data-idx="'+idx+'" value="'+r.right+'"></td><td><input data-k="left" data-idx="'+idx+'" value="'+r.left+'"></td><td><button class="btn danger small" onclick="delRow('+idx+')">حذف</button></td>';
}
tbody.appendChild(tr);
});
if(isAdmin) bindEditInputs();
}

function bindEditInputs(){
tbody.querySelectorAll("input").forEach(inp=>{
inp.addEventListener("change", ()=>{
const idx = Number(inp.getAttribute("data-idx"));
const k = inp.getAttribute("data-k");
if(!data[idx]) return;
if(k==="size") data[idx][k]=inp.value.trim();
else if(k==="press") data[idx][k]=parseInt(inp.value)||0;
else data[idx][k]=Number(inp.value)||0;
});
});
}

async function loadFromServer(){
sheetState.textContent = "در حال خواندن از سرور...";
if(API_URL.indexOf("PUT_YOUR_LINK_HERE")>=0){
sheetState.textContent = "لینک سرور تنظیم نشده، نمایش نسخه پیش‌فرض";
render();
return;
}
try{
const res = await fetch(API_URL);
const arr = await res.json();
if(Array.isArray(arr) && arr.length){
data = arr.map(o=>({press:Number(o.press), size:String(o.size), right:Number(o.right), left:Number(o.left)}));
sizeOptionsBuilt=false;
sheetState.textContent = "متصل به دیتابیس مرکزی";
}else{
sheetState.textContent = "سرور خالی است";
}
}catch(e){
sheetState.textContent = "خطا در اتصال، نمایش نسخه پیش‌فرض";
}
render();
}

window.delRow = function(idx){
if(!confirm("این ردیف حذف شود؟")) return;
data.splice(idx,1);
sizeOptionsBuilt=false;
render();
};

searchInput.addEventListener("input", render);
sizeFilter.addEventListener("change", render);
document.getElementById("clearBtn").onclick=()=>{searchInput.value="";sizeFilter.value="";render();};
document.getElementById("shareBtn").onclick=async()=>{
try{ await navigator.clipboard.writeText(location.href); alert("لینک نمایش کپی شد"); }catch(e){ prompt("این لینک را کپی کن:", location.href); }
};

adminBtn.onclick=()=>{
if(isAdmin) return;
const p = prompt("رمز ادمین را وارد کن:");
if(!p) return;
adminPassword = p;
isAdmin = true;
adminPanel.classList.remove("hidden");
adminBtn.textContent = "حالت ادمین فعال";
render();
};

document.getElementById("logoutBtn").onclick=()=>{isAdmin=false;adminPassword="";adminPanel.classList.add("hidden");adminBtn.textContent="ورود ادمین";render();};

document.getElementById("addRowBtn").onclick=()=>{
let m=0;
data.forEach(x=>{if(x.press>m)m=x.press;});
data.push({press:m+1,size:"185/65/15 MERCURY",right:0,left:0});
sizeOptionsBuilt=false;
render();
};

document.getElementById("exportBtn").onclick=()=>{
let csv="press,size,right,left\n"+data.map(r=>[r.press,'"'+r.size+'"',r.right,r.left].join(",")).join("\n");
const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"});
const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="press.csv"; a.click();
};

document.getElementById("saveBtn").onclick=async()=>{
const btn=document.getElementById("saveBtn");
const old=btn.textContent;
btn.textContent="در حال انتشار...";
try{
const res = await fetch(API_URL, {method:"POST", body: JSON.stringify({password: adminPassword, data: data})});
const out = await res.json();
if(out && out.ok) alert("منتشر شد. حالا همه با رفرش می‌بینند");
else alert("رمز اشتباه است، ذخیره نشد");
}catch(e){ alert("خطا در اتصال به سرور"); }
btn.textContent=old;
};

render();
loadFromServer();
