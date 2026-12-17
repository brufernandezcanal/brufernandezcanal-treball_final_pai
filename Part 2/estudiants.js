const NOMS_DISTRICTES = {
  "1": "Ciutat Vella",
  "2": "Eixample",
  "3": "Sants-Montjuïc",
  "4": "Les Corts",
  "5": "Sarrià-Sant Gervasi",
  "6": "Gràcia",
  "7": "Horta-Guinardó",
  "8": "Nou Barris",
  "9": "Sant Andreu",
  "10": "Sant Martí",
  "-1": "Districte desconegut / No identificat"
};

const DIES_SETMANA = new Set([
  "dilluns",
  "dimarts",
  "dimecres",
  "dijous",
  "divendres",
  "dissabte",
  "diumenge"
]);

function getResultatsContainer() {
  return document.getElementById("resultats");
}

function normalitzaClau(clau) {
  return String(clau || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function buscaValorCamp(registre, candidates) {
  if (!registre || typeof registre !== "object") return undefined;

  for (const cand of candidates) {
    if (cand in registre && registre[cand] !== undefined && registre[cand] !== null) {
      return registre[cand];
    }
  }

  const objectiu = new Set(candidates.map(normalitzaClau));
  for (const clau of Object.keys(registre)) {
    if (objectiu.has(normalitzaClau(clau))) {
      return registre[clau];
    }
  }

  return undefined;
}

function obtenirDiaSetmana(registre) {
  const candidat = buscaValorCamp(registre, [
    "Descripcio_dia_setmana",
    "descripcioDiaSetmana",
    "descripcio_dia_setmana",
    "diaSetmana",
    "dia_setmana",
    "diaSet",
    "dia"
  ]);

  if (candidat !== undefined && candidat !== null) {
    const net = String(candidat).trim();
    if (DIES_SETMANA.has(net.toLowerCase())) {
      return net;
    }
  }

  // Fallback infal·lible: busca el valor que sigui un dia de la setmana en català
  if (registre && typeof registre === "object") {
    for (const clau of Object.keys(registre)) {
      const val = registre[clau];
      if (typeof val === "string") {
        const net = val.trim();
        if (DIES_SETMANA.has(net.toLowerCase())) {
          return net;
        }
      }
    }
  }

  return "Desconegut";
}

function normalitzaCodiDistricte(valor) {
  if (valor === undefined || valor === null) return "-1";
  const net = String(valor).trim();
  if (net === "" || net === "-1") return "-1";
  return net;
}

function comprovaDadesCarregades(container) {
  if (!container) return false;
  if (!Array.isArray(obj) || obj.length === 0) {
    container.innerHTML = `
      <div class="res-bloc">
        <p class="res-titol">Sense dades</p>
        <p class="res-text">Carrega primer el fitxer CSV de 2025 per consultar els resultats.</p>
      </div>
    `;
    return false;
  }
  return true;
}

function obtenirRecompteDistrictes() {
  const recompte = {};

  for (let i = 0; i < obj.length; i++) {
    const registre = obj[i];
    const codiRaw = buscaValorCamp(registre, ["Codi_districte", "codiDistricte", "codi_districte", "districte", "nDist"]);
    const nomRaw = buscaValorCamp(registre, ["Nom_districte", "nomDistricte", "nom_districte"]);

    const codi = normalitzaCodiDistricte(codiRaw);
    const nom = codi === "-1"
      ? "Districte desconegut / No identificat"
      : (nomRaw !== undefined && String(nomRaw).trim() !== ""
          ? String(nomRaw).trim()
          : (NOMS_DISTRICTES[codi] || `Districte ${codi}`));

    if (!recompte[codi]) {
      recompte[codi] = { nom, total: 0 };
    }
    recompte[codi].total += 1;
  }

  return recompte;
}

function exercici01() {
  const container = getResultatsContainer();
  if (!comprovaDadesCarregades(container)) return;

  const total = obj.length;

  container.innerHTML = `
    <div class="res-bloc">
      <p class="res-titol">Nombre total d'accidents</p>
      <p class="res-xifra">${total.toLocaleString("ca-ES")}</p>
      <p class="res-text">Registres totals del fitxer CSV carregat.</p>
    </div>
  `;
}

function exercici02() {
  const container = getResultatsContainer();
  if (!comprovaDadesCarregades(container)) return;

  const recompteDies = {};

  for (let i = 0; i < obj.length; i++) {
    const dia = obtenirDiaSetmana(obj[i]);
    recompteDies[dia] = (recompteDies[dia] || 0) + 1;
  }

  let diaMesAccidents = "";
  let maxim = 0;

  for (const dia in recompteDies) {
    if (recompteDies[dia] > maxim) {
      maxim = recompteDies[dia];
      diaMesAccidents = dia;
    }
  }

  container.innerHTML = `
    <div class="res-bloc">
      <p class="res-titol">Dia de la setmana amb més accidents</p>
      <p class="res-xifra">${diaMesAccidents}</p>
      <p class="res-text">${maxim.toLocaleString("ca-ES")} accidents registrats.</p>
    </div>
  `;
}

function exercici03() {
  const container = getResultatsContainer();
  if (!comprovaDadesCarregades(container)) return;

  const recompte = obtenirRecompteDistrictes();

  const codisOrdenats = Object.keys(recompte).sort((a, b) => {
    if (a === "-1") return 1;
    if (b === "-1") return -1;
    return Number(a) - Number(b);
  });

  const filesHtml = codisOrdenats.map((codi) => {
    const item = recompte[codi];
    const etiqueta = codi === "-1" ? item.nom : `${codi}. ${item.nom}`;
    const classeExtra = codi === "-1" ? " res-item--desconegut" : "";

    return `
      <li class="res-item${classeExtra}">
        <span>${etiqueta}</span>
        <span class="res-valor">${item.total.toLocaleString("ca-ES")}</span>
      </li>
    `;
  }).join("");

  container.innerHTML = `
    <div class="res-bloc">
      <p class="res-titol">Accidents per districte</p>
      <ul class="res-llista">${filesHtml}</ul>
    </div>
  `;
}

function exercici04() {
  const container = getResultatsContainer();
  if (!comprovaDadesCarregades(container)) return;

  if (typeof creaFormulari === "function") {
    creaFormulari();
  }

  const select = container.querySelector("select") || document.querySelector("select");
  if (!select) {
    container.insertAdjacentHTML("beforeend", `
      <div class="res-bloc">
        <p class="res-titol">Dades d'un districte seleccionat</p>
        <p class="res-text">No s'ha trobat cap selector generat per creaFormulari().</p>
      </div>
    `);
    return;
  }

  let blocResultat = document.getElementById("detall-districte-bloc");
  if (!blocResultat) {
    blocResultat = document.createElement("div");
    blocResultat.id = "detall-districte-bloc";
    blocResultat.className = "res-bloc res-detall";
    select.insertAdjacentElement("afterend", blocResultat);
  }

  const recompte = obtenirRecompteDistrictes();

  function actualitzaDistricte() {
    let codi = normalitzaCodiDistricte(select.value);
    const textOpcio = select.options[select.selectedIndex]
      ? select.options[select.selectedIndex].text.trim()
      : "";

    if (!recompte[codi] && textOpcio) {
      const trobat = Object.entries(recompte).find(
        ([, dades]) => dades.nom.toLowerCase() === textOpcio.toLowerCase()
      );
      if (trobat) {
        codi = trobat[0];
      }
    }

    const dades = recompte[codi];
    const total = dades ? dades.total : 0;
    const nom = dades ? dades.nom : (textOpcio || NOMS_DISTRICTES[codi] || `Districte ${codi}`);

    blocResultat.innerHTML = `
      <p class="res-titol">Dades del districte seleccionat</p>
      <p class="res-xifra">${total.toLocaleString("ca-ES")}</p>
      <p class="res-text">${nom}</p>
    `;
  }

  if (!select.dataset.boundExercici04) {
    select.dataset.boundExercici04 = "1";
    select.addEventListener("change", actualitzaDistricte);
  }

  actualitzaDistricte();
}

function connectaMenuExercicis() {
  const accions = [
    { prefix: "exercici 01", label: "Nombre total d'accidents", fn: exercici01 },
    { prefix: "exercici 02", label: "Dia de la setmana amb més accidents", fn: exercici02 },
    { prefix: "exercici 03", label: "Accidents per districte", fn: exercici03 },
    { prefix: "exercici 04", label: "Dades d'un districte seleccionat", fn: exercici04 }
  ];

  const elements = document.querySelectorAll("a, button");

  elements.forEach((el) => {
    const text = (el.textContent || "").trim().toLowerCase();
    const match = accions.find((a) => text.startsWith(a.prefix));
    if (match && !el.dataset.boundExercici) {
      el.dataset.boundExercici = "1";
      el.textContent = match.label;
      el.addEventListener("click", (event) => {
        if (el.tagName === "A") {
          event.preventDefault();
        }
        match.fn();
      });
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", connectaMenuExercicis);
} else {
  connectaMenuExercicis();
}