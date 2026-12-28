const $ = (id) => document.getElementById(id);
let timerAviso;
const informar = (mensagem) => {
  const feedback = $("feedback-site");
  if (!feedback) return;
  clearTimeout(timerAviso);
  feedback.textContent = mensagem;
  feedback.hidden = false;
  requestAnimationFrame(() => feedback.classList.add("visivel"));
  timerAviso = setTimeout(() => {
    feedback.classList.remove("visivel");
    timerAviso = setTimeout(() => {
      feedback.hidden = true;
    }, 220);
  }, 2800);
};

// Teclado
let synth;
let avisoAudioExibido = false;
const teclas = {},
  notas = [];
for (const o of [4, 5])
  for (const n of [
    "C",
    "C#",
    "D",
    "D#",
    "E",
    "F",
    "F#",
    "G",
    "G#",
    "A",
    "A#",
    "B",
  ])
    notas.push(n + o);
let brancas = 0;
for (const n of notas) {
  const b = document.createElement("button"),
    preta = n.includes("#");
  b.className = preta ? "pr" : "br";
  b.setAttribute("aria-label", "Nota " + n);
  if (preta) b.style.left = (brancas * 100) / 14 - 2.2 + "%";
  else brancas++;
  b.onpointerdown = () => tocar(n);
  b.onclick = (e) => {
    if (!e.detail) tocar(n);
  };
  $("teclado").append(b);
  teclas[n] = b;
}
async function tocar(n) {
  teclas[n].classList.add("on");
  setTimeout(() => teclas[n].classList.remove("on"), 180);
  if (!window.Tone) {
    if (!avisoAudioExibido) {
      informar("O teclado visual funciona, mas o áudio não está disponível.");
      avisoAudioExibido = true;
    }
    return;
  }
  await Tone.start();
  synth || ligar();
  synth.triggerAttackRelease(n, "8n");
}
addEventListener("keydown", (e) => {
  const i = "awsedftgyhujk".indexOf(e.key.toLowerCase());
  if (
    i >= 0 &&
    !e.repeat &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.target.matches("input,select,textarea")
  )
    tocar(notas[i]);
});

// Pedais
const ativos = {};
let fx = {};
function ligar() {
  fx = {
    Drive: new Tone.Distortion(0.5),
    Chorus: new Tone.Chorus(3, 3, 0.8).start(),
    Delay: new Tone.FeedbackDelay("8n", 0.35),
    Reverb: new Tone.Reverb(3),
  };
  for (const n in fx) fx[n].wet.value = ativos[n] ? 0.6 : 0;
  synth = new Tone.PolySynth(Tone.Synth, {
    volume: -12,
    oscillator: { type: "triangle8" },
    envelope: { attack: 0.005, decay: 1.4, sustain: 0.04, release: 1.2 },
  });
  synth.chain(...Object.values(fx), Tone.getDestination());
}
for (const n of ["Drive", "Chorus", "Delay", "Reverb"]) {
  const b = document.createElement("button");
  b.textContent = n;
  b.setAttribute("aria-pressed", false);
  b.onclick = () => {
    ativos[n] = !ativos[n];
    b.setAttribute("aria-pressed", ativos[n]);
    if (fx[n]) fx[n].wet.value = ativos[n] ? 0.6 : 0;
    informar(
      `Efeito ${n} ${ativos[n] ? "ativado. Toque uma tecla para ouvir." : "desativado."}`,
    );
  };
  $("pedais").append(b);
}

// No celular, o botão flutuante só aparece depois dos botões do topo
new IntersectionObserver(([e]) =>
  document
    .querySelector(".flutua")
    .classList.toggle("oculta", e.isIntersecting),
).observe(document.querySelector(".ctas"));
