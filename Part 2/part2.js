/**
 * Retorna la zona de resultats del document.
 */
function obtenirZonaResultats() {
  return (
    document.getElementById("resultats") ||
    document.querySelector(".zona-resultats") ||
    document.body
  );
}

/**
 * Obté el valor d'un camp provant possibles noms habituals al CSV d'Open Data BCN.
 */
function llegirCamp(registre, possiblesNoms) {
  for (let i = 0; i < possiblesNoms.length; i++) {
    const clau = possiblesNoms[i];
    if (registre[clau] !== undefined && registre[clau] !== null && registre[clau] !== "") {
      return registre[clau];
    }
  }
  return "";
}

/**
 * Normalitza el codi de districte (-1 -> "desconegut").
 */
function normalitzarDistricte(valor) {
  const num = Number(valor);
  if (num === -1 || Number.isNaN(num) || valor === "") {
    return "desconegut";
  }
  return String(num);
}

/**
 * 2.1 Mostrar el nombre total de registres d'accident de l'any carregat.
 */
function exercici01() {
  const zona = obtenirZonaResultats();
  const dades = Array.isArray(window.obj) ? window.obj : [];
  const total = dades.length;

  zona.innerHTML = `
    <h3>Exercici 2.1 — Total de registres (2025)</h3>
    <p class="dada-destacada">Total d'accidents registrats: ${total}</p>
  `;
}

/**
 * 2.2 Determinar quin dia de la setmana concentra més accidents.
 */
function exercici02() {
  const zona = obtenirZonaResultats();
  const dades = Array.isArray(window.obj) ? window.obj : [];
  const comptadorDies = {};

  for (let i = 0; i < dades.length; i++) {
    const diaRaw = llegirCamp(dades[i], [
      "Descripcio_dia_setmana",
      "Dia_de_setmana",
      "Dia_setmana",
      "dia_setmana"
    ]);
    const dia = String(diaRaw).trim() || "Sense especificar";
    comptadorDies[dia] = (comptadorDies[dia] || 0) + 1;
  }

  let millorDia = "Sense dades";
  let maximAccidents = 0;

  for (const dia in comptadorDies) {
    if (comptadorDies[dia] > maximAccidents) {
      maximAccidents = comptadorDies[dia];
      millorDia = dia;
    }
  }

  zona.innerHTML = `
    <h3>Exercici 2.2 — Dia de la setmana amb més accidents</h3>
    <p class="dada-destacada">${millorDia} (${maximAccidents} accidents)</p>
  `;
}

/**
 * 2.3 Comptar accidents per districte i generar dinàmicament una llista HTML.
 */
function exercici03() {
  const zona = obtenirZonaResultats();
  const dades = Array.isArray(window.obj) ? window.obj : [];
  const recompte = {};

  for (let i = 0; i < dades.length; i++) {
    const districteRaw = llegirCamp(dades[i], [
      "Codi_districte",
      "codi_districte",
      "Districte",
      "districte"
    ]);
    const clau = normalitzarDistricte(districteRaw);
    recompte[clau] = (recompte[clau] || 0) + 1;
  }

  const ul = document.createElement("ul");
  ul.className = "llista-districtes";

  const clausOrdenades = Object.keys(recompte).sort((a, b) => {
    if (a === "desconegut") return 1;
    if (b === "desconegut") return -1;
    return Number(a) - Number(b);
  });

  clausOrdenades.forEach((clau) => {
    const li = document.createElement("li");
    if (clau === "desconegut") {
      li.className = "districte-desconegut";
      li.innerHTML = `<span>Districte no identificat / desconegut (-1)</span><strong>${recompte[clau]}</strong>`;
    } else {
      li.innerHTML = `<span>Districte ${clau}</span><strong>${recompte[clau]}</strong>`;
    }
    ul.appendChild(li);
  });

  zona.innerHTML = "<h3>Exercici 2.3 — Accidents per districte</h3>";
  zona.appendChild(ul);
}

/**
 * 2.4 Fer funcionar el selector creat amb creaFormulari() i mostrar el total del districte.
 */
function exercici04() {
  const zona = obtenirZonaResultats();
  const dades = Array.isArray(window.obj) ? window.obj : [];

  if (typeof creaFormulari === "function") {
    creaFormulari();
  }

  const select = document.querySelector("select");
  if (!select) {
    zona.innerHTML += "<p>No s'ha trobat cap selector creat per creaFormulari().</p>";
    return;
  }

  const resultatSelector = document.createElement("p");
  resultatSelector.id = "resultat-districte-seleccionat";
  resultatSelector.className = "dada-destacada";
  resultatSelector.textContent = "Selecciona un districte per veure'n el total.";

  const contenidor = document.createElement("div");
  contenidor.className = "bloc-selector";
  contenidor.innerHTML = "<h3>Exercici 2.4 — Consulta per districte</h3>";
  contenidor.appendChild(resultatSelector);
  zona.appendChild(contenidor);

  select.addEventListener("change", () => {
    const clauSeleccionada = normalitzarDistricte(select.value);
    let totalDistricte = 0;

    for (let i = 0; i < dades.length; i++) {
      const districteRaw = llegirCamp(dades[i], [
        "Codi_districte",
        "codi_districte",
        "Districte",
        "districte"
      ]);
      if (normalitzarDistricte(districteRaw) === clauSeleccionada) {
        totalDistricte++;
      }
    }

    const etiqueta =
      clauSeleccionada === "desconegut"
        ? "Districte no identificat (-1)"
        : `Districte ${clauSeleccionada}`;

    resultatSelector.textContent = `${etiqueta}: ${totalDistricte} accidents`;
  });
}