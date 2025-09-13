// =======================
// بيانات اللاعب
// =======================
let player = {
  name: "Guest",
  gold: 50,
  food: 30,
  mana: 0,
  soldiers: 0,
  knights: 0,
  mages: 0,
  cannons: 0,
  archers: 0,
  navy: 0,
  wins: 0,
  buildings: {
    goldMine: 1,
    farm: 1,
    mageTower: 1,
    barracks: 1,
    archery: 1,
    dock: 1
  },
  heroes: {}
};

let isGuest = false;

// =======================
// تسجيل دخول / تسجيل
// =======================
function login() {
  const username = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const stored = localStorage.getItem("player_" + username);
  if (!stored) { alert("هذا المستخدم غير موجود!"); return; }
  const data = JSON.parse(stored);
  if (data.password !== password) { alert("كلمة المرور خاطئة!"); return; }
  player = data.player;
  player.name = username;
  isGuest = false;
  startGame();
}

function signup() {
  const username = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  if (!username || !password) { alert("يرجى إدخال اسم مستخدم وكلمة مرور!"); return; }
  if (localStorage.getItem("player_" + username)) { alert("هذا المستخدم موجود بالفعل!"); return; }
  localStorage.setItem("player_" + username, JSON.stringify({ password, player }));
  player.name = username;
  isGuest = false;
  startGame();
}

function playAsGuest() {
  isGuest = true;
  player.name = "Guest" + Math.floor(Math.random() * 1000);
  startGame();
}

function logout() { location.reload(); }

// =======================
// شاشة اللعبة
// =======================
function startGame() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("game-screen").classList.remove("hidden");
  document.getElementById("player-name").innerText = player.name;
  updateUI();
  setInterval(generateResources, 3000);
  loadLeaderboard();
}

// =======================
// تحديث واجهة اللعبة
// =======================
function updateUI() {
  document.getElementById("gold").innerText = player.gold;
  document.getElementById("food").innerText = player.food;
  document.getElementById("mana").innerText = player.mana;
  document.getElementById("soldiers").innerText = player.soldiers;
  document.getElementById("knights").innerText = player.knights;
  document.getElementById("mages").innerText = player.mages;
  document.getElementById("cannons").innerText = player.cannons;
  document.getElementById("archers").innerText = player.archers;
  document.getElementById("navy").innerText = player.navy;

  // تحديث أزرار المباني مع السعر الحالي
  const buildingsCost = { goldMine: 50, farm: 40, mageTower: 60, barracks: 70, archery: 50, dock: 80 };
  for (let b in player.buildings) {
    const btn = document.querySelector(`#buildings button[onclick*="${b}"]`);
    const cost = buildingsCost[b] * player.buildings[b];
    btn.textContent = `${b} (ترقية: ${cost} ذهب)`;
  }
}

// =======================
// الموارد والجيش
// =======================
function generateResources() {
  player.gold += 5 + player.buildings.goldMine;
  player.food += 3 + player.buildings.farm;
  player.mana += 2 + player.buildings.mageTower;
  updateUI();
  saveProgress();
}

function trainSoldier() { if(player.gold>=10 && player.food>=5){player.gold-=10;player.food-=5;player.soldiers++;updateUI();saveProgress();} else alert("ليس لديك موارد كافية!"); }
function trainKnight() { if(player.gold>=20 && player.food>=10){player.gold-=20;player.food-=10;player.knights++;updateUI();saveProgress();} else alert("ليس لديك موارد كافية!"); }
function trainMage() { if(player.gold>=30 && player.food>=15){player.gold-=30;player.food-=15;player.mages++;updateUI();saveProgress();} else alert("ليس لديك موارد كافية!"); }
function trainCannon() { if(player.gold>=50 && player.food>=25){player.gold-=50;player.food-=25;player.cannons++;updateUI();saveProgress();} else alert("ليس لديك موارد كافية!"); }
function trainArcher() { if(player.gold>=15 && player.food>=10){player.gold-=15;player.food-=10;player.archers++;updateUI();saveProgress();} else alert("ليس لديك موارد كافية!"); }
function trainNavy() { if(player.gold>=40 && player.food>=20){player.gold-=40;player.food-=20;player.navy++;updateUI();saveProgress();} else alert("ليس لديك موارد كافية!"); }

function attackEnemy() {
  const power = player.soldiers*2 + player.knights*5 + player.mages*7 + player.cannons*10 + player.archers*4 + player.navy*8;
  const enemy = Math.floor(Math.random()*50);
  if(power>enemy){ alert("انتصار! قوة العدو: "+enemy); player.wins++; player.gold+=10; player.food+=5; player.mana+=5; }
  else{ alert("هزيمة... قوة العدو: "+enemy); player.soldiers=Math.max(0,player.soldiers-Math.floor(Math.random()*2)); player.knights=Math.max(0,player.knights-Math.floor(Math.random()*1)); }
  updateUI(); saveProgress(); updateLeaderboard();
}

// =======================
// السوق
// =======================
function buyGold(){ if(player.food>=20){player.food-=20;player.gold+=10; updateUI(); saveProgress();} else alert("طعام غير كافي!"); }
function sellGold(){ if(player.gold>=10){player.gold-=10;player.food+=15; updateUI(); saveProgress();} else alert("ذهب غير كافي!"); }
function buyMana(){ if(player.gold>=30){player.gold-=30;player.mana+=20; updateUI(); saveProgress();} else alert("ذهب غير كافي!"); }
function sellMana(){ if(player.mana>=20){player.mana-=20;player.gold+=25; updateUI(); saveProgress();} else alert("مانا غير كافي!"); }

// =======================
// المباني
// =======================
function upgradeBuilding(name){
  const baseCost = { goldMine:50,farm:40,mageTower:60,barracks:70,archery:50,dock:80 };
  const cost = baseCost[name]*player.buildings[name];
  if(player.gold>=cost){ player.gold-=cost; player.buildings[name]++; updateUI(); saveProgress(); }
  else alert("ذهب غير كافي للترقية!");
}

// =======================
// الأبطال
// =======================
function unlockHero(name){
  const cost = {arthur:100,merlin:120,lancelot:150,morgana:180};
  if(player.gold>=cost[name] && !player.heroes[name]){ player.gold-=cost[name]; player.heroes[name]=true; updateUI(); saveProgress(); alert(name+" تم فتحه!"); }
  else alert("لا يمكنك فتح هذا البطل!");
}

// =======================
// التعاويذ
// =======================
function castFireball(){ if(player.mana>=10){player.mana-=10; alert("Fireball أطلقت على العدو!"); updateUI(); saveProgress();} else alert("مانا غير كافي!"); }
function castHeal(){ if(player.mana>=8){player.mana-=8; player.soldiers+=2; player.knights+=1; updateUI(); saveProgress(); alert("تم الشفاء!"); } else alert("مانا غير كافي!"); }
function castBoost(){ if(player.mana>=15){player.mana-=15; player.soldiers+=3; updateUI(); saveProgress(); alert("Boost نشط!"); } else alert("مانا غير كافي!"); }

// =======================
// حفظ/تحميل التقدم
// =======================
function saveProgress(){
  if(isGuest){ localStorage.setItem('guestPlayer',JSON.stringify(player)); }
  else { 
    localStorage.setItem("player_"+player.name,JSON.stringify({ password: (localStorage.getItem("player_"+player.name)? JSON.parse(localStorage.getItem("player_"+player.name)).password:""), player }));
  }
}

// =======================
// لوحة الصدارة
// =======================
function updateLeaderboard(){
  let leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]");
  const idx = leaderboard.findIndex(p=>p.name===player.name);
  if(idx>-1) leaderboard[idx].wins=player.wins;
  else leaderboard.push({name:player.name,wins:player.wins});
  leaderboard.sort((a,b)=>b.wins-a.wins);
  localStorage.setItem("leaderboard",JSON.stringify(leaderboard));
  loadLeaderboard();
}

function loadLeaderboard(){
  const leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]");
  const list = document.getElementById("leaderboard-list"); list.innerHTML="";
  leaderboard.slice(0,10).forEach(p=>{
    let li=document.createElement("li");
    li.textContent=`${p.name}: ${p.wins} انتصار`;
    list.appendChild(li);
  });
}
