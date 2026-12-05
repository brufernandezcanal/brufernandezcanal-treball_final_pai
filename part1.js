const formulari = document.getElementById("formulariRegistre");
const camps = Array.from(formulari.querySelectorAll("input, select"));
const btnEsborrar = document.getElementById("btnEsborrar");
const resumEnviament = document.getElementById("resumEnviament");

const SIGNES_ESPECIALS = ["!", "@", "#", "$", "%", "&", "?"];

let permetreCanviFocus = false;

/**
 * Capitalitza la primera lletra de cada paraula separada per espais.
 */
function capitalitzarParaules(text) {
  return text
    .trim()
    .split(/\s+/)
    .filter((paraula) => paraula.length > 0)
    .map((paraula) => paraula.charAt(0).toUpperCase() + paraula.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Comprova si un caràcter és un dígit del 0 al 9 sense usar regex.
 */
function esDigit(char) {
  return char >= "0" && char <= "9";
}

/**
 * Comprova si un caràcter és una lletra majúscula bàsica o accentuada.
 */
function esMajuscula(char) {
  return char !== char.toLowerCase() && char === char.toUpperCase();
}

/**
 * Comprova si un caràcter és una lletra minúscula.
 */
function esMinuscula(char) {
  return char !== char.toUpperCase() && char === char.toLowerCase();
}

/**
 * Mostra o neteja l'estat visual i el missatge d'error d'un camp.
 */
function establirEstatCamp(element, missatgeError) {
  const errorEl = document.getElementById(`error-${element.id}`);
  if (missatgeError) {
    element.classList.add("no-valid");
    element.classList.remove("valid");
    if (errorEl) errorEl.textContent = missatgeError;
    return false;
  }
  element.classList.remove("no-valid");
  element.classList.add("valid");
  if (errorEl) errorEl.textContent = "";
  return true;
}

/**
 * Valida un camp concret segons el seu identificador.
 */
function validarCamp(element) {
  const id = element.id;

  if (id === "nomCognoms") {
    const formatat = capitalitzarParaules(element.value);
    element.value = formatat;
    const parts = formatat.split(" ").filter((p) => p.length > 0);
    if (parts.length < 2) {
      return establirEstatCamp(element, "Introdueix almenys nom i un cognom.");
    }
    return establirEstatCamp(element, "");
  }

  if (id === "rangEdat") {
    if (!element.value) {
      return establirEstatCamp(element, "Has de seleccionar un rang d'edat.");
    }
    return establirEstatCamp(element, "");
  }

  if (id === "codiPostal") {
    const valor = element.value.trim();
    if (valor.length !== 5) {
      return establirEstatCamp(element, "El codi postal ha de tenir exactament 5 dígits.");
    }
    for (let i = 0; i < valor.length; i++) {
      if (!esDigit(valor[i])) {
        return establirEstatCamp(element, "El codi postal només pot contenir dígits.");
      }
    }
    return establirEstatCamp(element, "");
  }

  if (id === "correu") {
    const valor = element.value.trim();
    const primeraArrova = valor.indexOf("@");
    const ultimaArrova = valor.lastIndexOf("@");

    if (primeraArrova <= 0 || primeraArrova !== ultimaArrova) {
      return establirEstatCamp(element, "El correu ha de contenir una sola @.");
    }
    const domini = valor.slice(primeraArrova + 1);
    if (domini.indexOf(".") === -1 || domini.startsWith(".") || domini.endsWith(".")) {
      return establirEstatCamp(element, "Després de la @ hi ha d'haver com a mínim un punt.");
    }
    return establirEstatCamp(element, "");
  }

  if (id === "contrasenya") {
    const valor = element.value;
    let majuscules = 0;
    let minuscules = 0;
    let digits = 0;
    let especials = 0;

    for (let i = 0; i < valor.length; i++) {
      const ch = valor[i];
      if (esDigit(ch)) digits++;
      else if (SIGNES_ESPECIALS.includes(ch)) especials++;
      else if (esMajuscula(ch)) majuscules++;
      else if (esMinuscula(ch)) minuscules++;
    }

    if (
      valor.length < 8 ||
      majuscules < 1 ||
      minuscules < 1 ||
      digits < 2 ||
      especials < 1
    ) {
      return establirEstatCamp(
        element,
        "Calen mínim 8 caràcters, 1 majúscula, 1 minúscula, 2 dígits i 1 signe especial (!,@,#,$,%,&,?)."
      );
    }
    return establirEstatCamp(element, "");
  }

  if (id === "confirmacio") {
    const contrasenyaValor = document.getElementById("contrasenya").value;
    if (!element.value || element.value !== contrasenyaValor) {
      return establirEstatCamp(element, "La confirmació no coincideix amb la contrasenya.");
    }
    return establirEstatCamp(element, "");
  }

  if (id === "privacitat") {
    if (!element.checked) {
      return establirEstatCamp(element, "Cal acceptar la política de privacitat.");
    }
    return establirEstatCamp(element, "");
  }

  return true;
}

/**
 * Impedeix avançar a un camp posterior si algun camp anterior no és vàlid.
 */
function gestionarCanviDeCamp(event) {
  if (permetreCanviFocus) return;

  const indexNou = camps.indexOf(event.target);
  if (indexNou <= 0) return;

  for (let i = 0; i < indexNou; i++) {
    const campAnterior = camps[i];
    if (!validarCamp(campAnterior)) {
      permetreCanviFocus = true;
      campAnterior.focus();
      permetreCanviFocus = false;
      break;
    }
  }
}

/**
 * Alterna entre mostrar i ocultar el text d'un camp de contrasenya.
 */
function configurarBotonsVisibilitat() {
  const botons = document.querySelectorAll(".btn-visibilitat");
  botons.forEach((boto) => {
    boto.addEventListener("click", () => {
      permetreCanviFocus = true;
      const input = document.getElementById(boto.dataset.target);
      const esPassword = input.type === "password";
      input.type = esPassword ? "text" : "password";
      boto.textContent = esPassword ? "Ocultar" : "Mostrar";
      permetreCanviFocus = false;
    });
  });
}

/**
 * Restableix tots els camps, estats i missatges del formulari.
 */
function esborrarFormulari() {
  permetreCanviFocus = true;
  formulari.reset();
  camps.forEach((camp) => {
    camp.classList.remove("valid", "no-valid");
    const errorEl = document.getElementById(`error-${camp.id}`);
    if (errorEl) errorEl.textContent = "";
  });
  document.querySelectorAll(".btn-visibilitat").forEach((boto) => {
    const input = document.getElementById(boto.dataset.target);
    input.type = "password";
    boto.textContent = "Mostrar";
  });
  resumEnviament.classList.add("ocult");
  resumEnviament.innerHTML = "";
  permetreCanviFocus = false;
}

// Esdeveniments dels camps
camps.forEach((camp) => {
  camp.addEventListener("focusin", gestionarCanviDeCamp);
  camp.addEventListener("input", () => {
    if (camp.id !== "nomCognoms") {
      validarCamp(camp);
    }
  });
  camp.addEventListener("change", () => validarCamp(camp));
  camp.addEventListener("blur", () => {
    if (!permetreCanviFocus) {
      validarCamp(camp);
    }
  });
});

configurarBotonsVisibilitat();
btnEsborrar.addEventListener("click", esborrarFormulari);

// Enviament del formulari
formulari.addEventListener("submit", (event) => {
  event.preventDefault();

  let totValid = true;
  for (let i = 0; i < camps.length; i++) {
    const esValid = validarCamp(camps[i]);
    if (!esValid && totValid) {
      totValid = false;
      permetreCanviFocus = true;
      camps[i].focus();
      permetreCanviFocus = false;
    }
  }

  if (!totValid) {
    resumEnviament.classList.add("ocult");
    return;
  }

  const nom = document.getElementById("nomCognoms").value;
  const edat = document.getElementById("rangEdat").value;
  const cp = document.getElementById("codiPostal").value;
  const correu = document.getElementById("correu").value;

  resumEnviament.innerHTML = `
    <h2>Inscripció validada correctament</h2>
    <ul>
      <li><strong>Nom i cognoms:</strong> ${nom}</li>
      <li><strong>Rang d'edat:</strong> ${edat}</li>
      <li><strong>Codi postal:</strong> ${cp}</li>
      <li><strong>Correu electrònic:</strong> ${correu}</li>
    </ul>
  `;
  resumEnviament.classList.remove("ocult");
});