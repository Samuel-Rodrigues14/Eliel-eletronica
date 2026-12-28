(() => {
  const chave = "eliel-consentimento-mapa-v1";
  const aviso = document.getElementById("cookie-banner");
  const soNecessarios = document.getElementById("cookies-essenciais");
  const permitirMapa = document.getElementById("cookies-mapa");
  const preferencias = document.getElementById("preferencias-cookies");
  if (!aviso || !soNecessarios || !permitirMapa || !preferencias) return;

  const notificar = (mapa) => {
    window.dispatchEvent(
      new CustomEvent("eliel:consentimento", { detail: { mapa } }),
    );
  };

  let escolha;
  try {
    escolha = localStorage.getItem(chave);
  } catch (error) {
    console.warn("Não foi possível ler a preferência de cookies.", error);
  }

  if (escolha === "mapa-permitido" || escolha === "so-necessarios") {
    aviso.hidden = true;
    notificar(escolha === "mapa-permitido");
  } else {
    aviso.hidden = false;
  }

  let abriuPelasPreferencias = false;
  const salvarEscolha = (mapa) => {
    try {
      localStorage.setItem(chave, mapa ? "mapa-permitido" : "so-necessarios");
    } catch (error) {
      console.warn("Não foi possível salvar a preferência de cookies.", error);
    }
    notificar(mapa);
    aviso.hidden = true;
    if (abriuPelasPreferencias) preferencias.focus();
    abriuPelasPreferencias = false;
  };

  soNecessarios.addEventListener("click", () => salvarEscolha(false));
  permitirMapa.addEventListener("click", () => salvarEscolha(true));
  preferencias.addEventListener("click", () => {
    abriuPelasPreferencias = true;
    aviso.hidden = false;
    soNecessarios.focus();
  });
})();
