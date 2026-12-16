// ---------- Musique ----------
const musique = new Audio("music/musique.mp3");
musique.loop = true;
musique.volume = 0.5;
let musiqueCoupee = false;

const boutonSon = document.createElement("button");
boutonSon.className = "son";
boutonSon.type = "button";
document.body.appendChild(boutonSon);

function majBouton() {
  boutonSon.textContent = musiqueCoupee ? "🔇" : "🎵";
  boutonSon.setAttribute("aria-label", musiqueCoupee ? "Lancer la musique" : "Couper la musique");
}

function lancerMusique() {
  if (!musiqueCoupee && musique.paused) musique.play().catch(() => {});
}

musique.addEventListener("play", majBouton);
musique.addEventListener("pause", majBouton);
majBouton();

// Essaie dès l'ouverture, sinon au premier toucher
lancerMusique();
["pointerup", "touchend", "keydown"].forEach((type) =>
  document.addEventListener(type, (e) => {
    if (!e.target.closest(".son")) lancerMusique();
  })
);

// ---------- Changement d'écran ----------
function afficherPage(nom) {
  document.querySelectorAll("main.page").forEach((page) => {
    page.hidden = page.id !== "page-" + nom;
  });
  window.scrollTo(0, 0);
  if (nom === "cadeau") initGratter();
}

// ---------- Carte à gratter ----------
let gratterPret = false;
function initGratter() {
  if (gratterPret) return;
  gratterPret = true;
  const canvas = document.getElementById("couche");
  const largeur = canvas.clientWidth, hauteur = canvas.clientHeight;
  canvas.width = largeur;
  canvas.height = hauteur;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#f2cd84";
  ctx.fillRect(0, 0, largeur, hauteur);
  ctx.fillStyle = "#8a6a2e";
  ctx.font = "26px 'Gochi Hand', cursive";
  ctx.textAlign = "center";
  ctx.fillText("gratte ici ✨", largeur / 2, hauteur / 2);

   let gratte = false, coups = 0, confettisFaits = false;
  const gratter = (e) => {
    const r = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(e.clientX - r.left, e.clientY - r.top, 24, 0, Math.PI * 2);
    ctx.fill();
    if (++coups % 10) return;
    const px = ctx.getImageData(0, 0, largeur, hauteur).data;
    let vides = 0;
    for (let i = 3; i < px.length; i += 160) if (px[i] === 0) vides++;
    if (!confettisFaits && vides / (px.length / 160) > 0.4) {
      confettisFaits = true;
      confettis();
    }
  };
  canvas.addEventListener("pointerdown", (e) => { gratte = true; canvas.setPointerCapture(e.pointerId); gratter(e); });
  canvas.addEventListener("pointermove", (e) => { if (gratte) gratter(e); });
  canvas.addEventListener("pointerup", () => (gratte = false));
}

// ---------- Clics ----------
document.addEventListener("click", (e) => {
  if (e.target.closest(".son")) {
    musiqueCoupee = !musique.paused;
    if (musiqueCoupee) musique.pause();
    else lancerMusique();
    majBouton();
    return;
  }

  lancerMusique();

  const lien = e.target.closest("[data-page]");
  if (lien) {
    afficherPage(lien.dataset.page);
    return;
  }

  const declencheur = e.target.closest("[data-ouvrir]");
  if (declencheur) {
    const contenu = document.getElementById(declencheur.dataset.ouvrir);
    contenu.classList.replace("cache", "visible");
    declencheur.remove();
  }
});

// ---------- Neige et confettis ----------
function tomber(classe, duree, preparer) {
  const el = document.createElement("span");
  el.className = classe;
  el.setAttribute("aria-hidden", "true");
  el.style.left = Math.random() * 95 + "vw";
  el.style.animationDuration = duree + "s";
  preparer(el);
  el.addEventListener("animationend", () => el.remove());
  document.body.appendChild(el);
}

setInterval(() => {
  if (document.hidden) return;
  tomber("flocon", 7 + Math.random() * 6, (el) => {
    el.textContent = "❄";
    el.style.fontSize = 8 + Math.random() * 14 + "px";
    el.style.opacity = 0.3 + Math.random() * 0.5;
  });
}, 450);

function confettis() {
  const couleurs = ["#f2cd84", "#b8323f", "#fff8ec", "#3f8f6b"];
  for (let i = 0; i < 90; i++) {
    tomber("confetti", 2.5 + Math.random() * 2.5, (el) => {
      el.style.background = couleurs[i % couleurs.length];
      el.style.animationDelay = Math.random() * 0.8 + "s";
    });
  }
}