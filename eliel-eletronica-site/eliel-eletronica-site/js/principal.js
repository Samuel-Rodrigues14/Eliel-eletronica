const $ = (id) => document.getElementById(id);
let timerFeedback;
function mostrarFeedback(mensagem) {
  const feedback = $("feedback-site");
  if (!feedback) return;

  clearTimeout(timerFeedback);
  feedback.textContent = mensagem;
  feedback.hidden = false;
  requestAnimationFrame(() => feedback.classList.add("visivel"));
  timerFeedback = setTimeout(() => {
    feedback.classList.remove("visivel");
    timerFeedback = setTimeout(() => {
      feedback.hidden = true;
    }, 220);
  }, 2800);
}

const menuToggle = $("menu-toggle");
const navMenu = $("menu-principal");

if (menuToggle && navMenu) {
  const header = menuToggle.closest("header");
  header.classList.add("menu-habilitado");

  const definirMenu = (aberto) => {
    navMenu.classList.toggle("aberto", aberto);
    menuToggle.setAttribute("aria-expanded", String(aberto));
    menuToggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  };

  menuToggle.addEventListener("click", () => {
    definirMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  navMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) definirMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("aberto")) {
      definirMenu(false);
      menuToggle.focus();
    }
  });
}

const brl = (v) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const ler = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const salvar = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

// Loja: troque null pelo preço em reais quando houver
const ZAP = "https://wa.me/5584988564994?text=";
const produtos = [
  ["Fonte para teclado", "Compatível conforme o modelo do instrumento.", null],
  ["Pedal de sustain", "Para teclados com entrada de pedal.", null],
  ["Fonte para pedaleira", "Informe marca e modelo.", null],
  ["Cabo P10", "Para instrumento, pedaleira e amplificador.", null],
  ["Pedaleira BOSS ME-70", "", 1499.99],
  ["Teclado", "", null],
];
let carro = ler("eliel-carro", {});
const preco = (v) => (v ? brl(v) : "Preço sob consulta");
const catalogo = $("produtos");
if (catalogo) {
  catalogo.innerHTML = produtos
    .slice(0, 4)
    .map(
      (p, i) =>
        `<article class="item"><div><h3>${p[0]}</h3><p>${p[1]}</p></div><span>${preco(p[2])}</span><button data-add="${i}">Adicionar</button></article>`,
    )
    .join("");
}
const total = () =>
  Object.entries(carro).reduce(
    (s, [i, q]) => s + q * (produtos[i]?.[2] || 0),
    0,
  );
function carrinho() {
  const e = Object.entries(carro).filter(([i]) => produtos[i]);
  $("qtd").textContent = e.reduce((s, [, q]) => s + q, 0);
  $("itens").innerHTML = e.length
    ? e
        .map(
          ([i, q]) =>
            `<div class="linha"><span>${q} × ${produtos[i][0]}<br>${preco(q * produtos[i][2])}</span><button data-rm="${i}">Remover</button></div>`,
        )
        .join("") +
      (total() ? `<p class="preco">Itens com preço: ${brl(total())}</p>` : "")
    : "<p>Nenhum item ainda. Escolha na loja.</p>";
  $("pedido").hidden = !e.length;
  salvar("eliel-carro", carro);
}
document.addEventListener("click", (e) => {
  const d = e.target.dataset;
  if (d.add) {
    carro[d.add] = (carro[d.add] || 0) + 1;
    carrinho();
    mostrarFeedback(`${produtos[d.add][0]} adicionado ao pedido.`);
  }
  if (d.rm) {
    const nome = produtos[d.rm][0];
    if (--carro[d.rm] < 1) delete carro[d.rm];
    carrinho();
    mostrarFeedback(`${nome} removido do pedido.`);
  }
});
$("abrir").onclick = () => $("carrinho").showModal();
$("fechar").onclick = () => $("carrinho").close();
$("concluir").onclick = function (e) {
  if (!$("pedido").reportValidity()) return e.preventDefault();
  const itens = Object.entries(carro)
    .map(([i, q]) => q + "x " + produtos[i][0])
    .join("\n");
  this.href =
    ZAP +
    encodeURIComponent(
      `Olá! Sou ${$("cliente").value} e quero pedir:\n${itens}${carro[5] && $("busca").value ? "\nTeclado procurado: " + $("busca").value : ""}${total() ? "\nItens com preço: " + brl(total()) : ""}\nPagamento: ${$("pg").value}`,
    );
};

// Agendamento
let periodo = "";
$("data").min = new Date().toLocaleDateString("sv");
function horarios() {
  const d = $("data").value,
    dia = d ? new Date(d + "T12:00").getDay() : 1;
  const ops = dia == 0 ? [] : dia == 6 ? ["Manhã"] : ["Manhã", "Tarde"];
  if (!ops.includes(periodo)) {
    periodo = "";
    $("aviso").textContent = "";
  }
  $("horas").innerHTML = ops.length
    ? ops
        .map(
          (h) =>
            `<button type="button" data-h="${h}" aria-pressed="${h == periodo}">${h}</button>`,
        )
        .join("")
    : "Sem atendimento no domingo. Escolha outra data.";
}
$("horas").onclick = (e) => {
  if (e.target.dataset.h) {
    periodo = e.target.dataset.h;
    horarios();
    $("aviso").textContent = `Período da ${periodo.toLowerCase()} selecionado.`;
  }
};
$("data").onchange = horarios;
for (const t of [
  "Tecla falhando",
  "Não liga",
  "Som com ruído",
  "Botão sem resposta",
  "Mau contato",
]) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = t;
  b.onclick = () => {
    $("defeito").value += ($("defeito").value ? ", " : "") + t;
    $("aviso-defeito").textContent = `“${t}” foi adicionado à descrição.`;
  };
  $("chips").append(b);
}
$("marcar").onclick = function (e) {
  if (!$("form").reportValidity()) return e.preventDefault();
  if (!periodo) {
    $("aviso").textContent = "Escolha um período antes de continuar.";
    $("horas").querySelector("button")?.focus();
    return e.preventDefault();
  }
  this.href =
    ZAP +
    encodeURIComponent(
      `Olá! Sou ${$("nome").value} e quero agendar um conserto.\n${$("inst").value}: ${$("modelo").value}\nDefeito: ${$("defeito").value}\nData: ${$("data").value.split("-").reverse().join("/")}, ${periodo}`,
    );
  $("aviso").textContent =
    "Solicitação preparada. Revise os dados no WhatsApp e envie para concluir.";
};
$("form").onsubmit = $("pedido").onsubmit = (e) => e.preventDefault();
carrinho();
horarios();

// Mapa: se o ambiente bloquear o quadro, fica o cartão com o link
const mapa = document.createElement("iframe");
mapa.title = "Mapa da Eliel Eletrônica";
mapa.loading = "lazy";
document.addEventListener("securitypolicyviolation", (e) => {
  if (/frame|child/.test(e.effectiveDirective)) mapa.remove();
});
window.addEventListener("eliel:consentimento", (e) => {
  if (e.detail?.mapa) {
    if (!mapa.isConnected) $("mapa").append(mapa);
    mapa.src =
      "https://maps.google.com/maps?q=-5.798563,-35.219063&z=17&hl=pt-BR&output=embed";
  } else {
    mapa.removeAttribute("src");
    mapa.remove();
  }
});

if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const revelar = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visivel");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 },
  );
  document.querySelectorAll("main > section, footer").forEach((secao) => {
    secao.classList.add("revelar");
    revelar.observe(secao);
  });
}
