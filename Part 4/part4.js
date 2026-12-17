const botoMenu = document.querySelector(".boto-menu");
const navegacio = document.querySelector(".navegacio");
const enllacosNavegacio = document.querySelectorAll(".navegacio a");
const seccions = document.querySelectorAll("main section[id]");

function tancaMenu() {
  if (!botoMenu || !navegacio) return;
  botoMenu.setAttribute("aria-expanded", "false");
  navegacio.classList.remove("obert");
}

if (botoMenu && navegacio) {
  botoMenu.addEventListener("click", () => {
    const obert = botoMenu.getAttribute("aria-expanded") === "true";
    botoMenu.setAttribute("aria-expanded", String(!obert));
    navegacio.classList.toggle("obert", !obert);
  });

  enllacosNavegacio.forEach((enllac) => {
    enllac.addEventListener("click", tancaMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") tancaMenu();
  });
}

if ("IntersectionObserver" in window) {
  const observadorSeccions = new IntersectionObserver((entrades) => {
    entrades.forEach((entrada) => {
      if (!entrada.isIntersecting) return;

      enllacosNavegacio.forEach((enllac) => {
        const actiu = enllac.getAttribute("href") === `#${entrada.target.id}`;
        enllac.classList.toggle("actiu", actiu);
        if (actiu) enllac.setAttribute("aria-current", "location");
        else enllac.removeAttribute("aria-current");
      });
    });
  }, {
    rootMargin: "-25% 0px -60% 0px",
  });

  seccions.forEach((seccio) => observadorSeccions.observe(seccio));
}
