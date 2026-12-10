// Navegació suau i marcatge visual de l'enllaç actiu
const enllacosMenu = document.querySelectorAll(".menu-navegacio a");

enllacosMenu.forEach((enllac) => {
  enllac.addEventListener("click", (event) => {
    const destiId = enllac.getAttribute("href");
    if (destiId && destiId.startsWith("#")) {
      event.preventDefault();
      const seccio = document.querySelector(destiId);
      if (seccio) {
        seccio.scrollIntoView({ behavior: "smooth" });
      }
      enllacosMenu.forEach((item) => item.classList.remove("actiu"));
      enllac.classList.add("actiu");
    }
  });
});