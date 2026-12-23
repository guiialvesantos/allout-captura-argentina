// Formulário do Linqer CRM: visual da landing, textos em espanhol e telefone argentino.
// O envio é feito pelo próprio CRM (forms.js). Aqui só ajustamos e redirecionamos.
const FORM_COPY = {
  button: "Sumarme a la Comunidad VIP",
  fields: {
    name: { label: "Nombre", placeholder: "Tu nombre:", autocomplete: "name" },
    email: { label: "Email", placeholder: "Tu mejor email:", autocomplete: "email" },
    phone: { label: "WhatsApp", placeholder: "Tu WhatsApp: 11 2345 6789" },
  },
};

const FORM_CSS = `
  * { font-family: 'DM Sans', -apple-system, sans-serif; }
  .lq-form { max-width: none; padding: 0; gap: 12px; border: 0; border-radius: 0; background: transparent; }
  .lq-title, .lq-desc, .lq-powered, .lq-btn + div:empty { display: none; }
  .lq-field { gap: 0; }
  .lq-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .lq-input, .lq-phone-box {
    height: 62px; border: 1px solid #e1e1e1; border-radius: 10px;
    background: #fdfdfc; box-shadow: inset 0 4px 20px 0 rgba(227, 227, 227, .5);
  }
  .lq-input { padding: 0 21px; }
  .lq-input, .lq-phone-number { font-size: 16px; letter-spacing: -.48px; color: #202020; }
  .lq-phone-number { padding: 0 16px; }
  .lq-input::placeholder, .lq-phone-number::placeholder { color: #6f6f71; opacity: 1; }
  .lq-input:focus, .lq-phone-box:focus-within {
    border-color: #cad65f; outline: 2px solid #cad65f; outline-offset: -2px;
    box-shadow: inset 0 4px 20px 0 rgba(227, 227, 227, .5);
  }
  .lq-phone-trigger { padding: 0 12px 0 21px; }
  .lq-phone-sep { margin: 16px 0; background: #e1e1e1; }
  .lq-phone-menu { border-radius: 10px; }
  .lq-phone-menu-item.lq-active { background: #f6ffa7; }
  .lq-btn {
    height: 62px; margin: 0; padding: 0 16px; border: 0; border-radius: 10px;
    background: linear-gradient(160deg, #45d4ef, #22b8d5 50%, #11abc8 75%, #009dbb);
    box-shadow: inset 0 4px 20px 0 rgba(227, 227, 227, .5);
    color: #fdfdfc; font-size: 15px; font-weight: 700; letter-spacing: -.54px; text-transform: uppercase;
    transition: transform .15s ease;
  }
  .lq-btn:hover { opacity: 1; transform: translateY(-1px); }
  .lq-btn:focus-visible { outline: 3px solid #cad65f; outline-offset: 2px; }
  .lq-consent {
    padding: 14px 16px; gap: 12px; border-radius: 10px; background: rgba(255, 255, 255, .94);
    color: #202020; font-size: 15px; letter-spacing: -.3px; cursor: pointer;
  }
  .lq-consent input { width: 20px; height: 20px; accent-color: #009dbb; }
  .lq-consent a { color: #00708a; }
  .lq-message { border-radius: 10px; font-size: 16px; }
  @media (min-width: 1024px) {
    .lq-input, .lq-phone-box, .lq-btn { height: 66px; }
    .lq-btn { font-size: 17px; }
  }
`;

const container = document.querySelector("[data-linqer-form]");
const statusEl = document.getElementById("form-status");
let root = null;

function setStatus(message, state) {
  statusEl.textContent = message;
  statusEl.dataset.state = state || "";
}

// Deixa o celular argentino no formato do WhatsApp: 9 + código de área + número.
// Aceita com ou sem 54, 0, 9 e 15. Devolve null se o número não fechar.
function normalizeArgentinePhone(value) {
  let d = value.replace(/\D/g, "").replace(/^00/, "");
  if (d.length > 10 && d.startsWith("54")) d = d.slice(2);
  if (d.length > 10 && d.startsWith("9")) d = d.slice(1);
  d = d.replace(/^0/, "");
  if (d.length === 12) {
    const areas = d.startsWith("11") ? [2] : [3, 4];
    const area = areas.find((n) => d.slice(n, n + 2) === "15");
    if (area) d = d.slice(0, area) + d.slice(area + 2);
  }
  return d.length === 10 ? "9" + d : null;
}

function validate(event) {
  const stop = (message, field) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    setStatus(message, "error");
    if (field) field.focus();
  };
  const name = root.querySelector('[name="name"]');
  const email = root.querySelector('[name="email"]');
  const phone = root.querySelector(".lq-phone-number");

  for (const field of [name, email, phone]) {
    if (field && !field.value.trim()) return stop("Completá tu nombre, email y WhatsApp para continuar.", field);
  }
  if (email && !email.checkValidity()) return stop("Revisá tu email: parece que falta algo.", email);
  if (phone && root.querySelector(".lq-phone").dataset.dialCode === "54") {
    const normalized = normalizeArgentinePhone(phone.value);
    if (!normalized) return stop("Revisá tu WhatsApp: código de área y número, sin 0 ni 15.", phone);
    phone.value = normalized;
  }
  const consent = root.querySelector("[data-consent]");
  if (consent && !consent.checked) return stop("Tenés que aceptar para continuar.", consent);
  setStatus("", "");
}

function translateFeedback() {
  const success = root.querySelector(".lq-success");
  if (success && !success.dataset.done) {
    success.dataset.done = "true";
    success.textContent = "¡Listo! Recibimos tus datos.";
    // Avisa a gracias.html para disparar o evento Lead do Meta
    try { sessionStorage.setItem("allout_lead", "1"); } catch (e) {}
    window.location.href = "gracias.html";
    return;
  }
  const error = root.querySelector(".lq-error");
  if (error) {
    const tooMany = /muitos envios/i.test(error.textContent);
    error.remove();
    setStatus(tooMany
      ? "Hubo muchos envíos seguidos. Esperá unos minutos y probá de nuevo."
      : "No pudimos enviar tus datos. Probá de nuevo en unos minutos.", "error");
  }
}

function setPhonePlaceholder() {
  const phone = root.querySelector(".lq-phone-number");
  if (!phone) return;
  const isArgentina = root.querySelector(".lq-phone").dataset.dialCode === "54";
  phone.placeholder = isArgentina ? FORM_COPY.fields.phone.placeholder : "Tu WhatsApp:";
}

function setupForm() {
  const shadow = container.firstElementChild && container.firstElementChild.shadowRoot;
  if (root || !shadow || !shadow.querySelector("form")) return;
  root = shadow;

  const style = document.createElement("style");
  style.textContent = FORM_CSS;
  root.appendChild(style);

  root.querySelector(".lq-btn").textContent = FORM_COPY.button;
  Object.entries(FORM_COPY.fields).forEach(([key, copy]) => {
    const node = root.querySelector(`[data-key="${key}"]`);
    if (!node) return;
    const input = node.matches("input") ? node : node.querySelector("input");
    input.placeholder = copy.placeholder;
    input.setAttribute("aria-label", copy.label);
    if (copy.autocomplete) input.autocomplete = copy.autocomplete;
  });

  // O CRM abre em +55 (Brasil): selecionamos a Argentina no próprio menu dele.
  const names = { Brasil: "Brasil", Bolívia: "Bolivia", Colômbia: "Colombia", Equador: "Ecuador", Paraguai: "Paraguay", Peru: "Perú", Uruguai: "Uruguay", Espanha: "España", Alemanha: "Alemania", França: "Francia", Itália: "Italia", Japão: "Japón", Índia: "India", "Coreia do Sul": "Corea del Sur", Austrália: "Australia", Rússia: "Rusia", Turquia: "Turquía", "África do Sul": "Sudáfrica", "Arábia Saudita": "Arabia Saudita", "Emirados Árabes": "Emiratos Árabes", "Países Baixos": "Países Bajos", Suíça: "Suiza", Suécia: "Suecia", Noruega: "Noruega" };
  root.querySelectorAll(".lq-phone-menu-item").forEach((item) => {
    const [, name, code] = item.children;
    if (code.textContent === "+54") item.click();
    name.textContent = names[name.textContent] || name.textContent;
    item.addEventListener("click", setPhonePlaceholder);
  });
  setPhonePlaceholder();
  const trigger = root.querySelector(".lq-phone-trigger");
  if (trigger) trigger.setAttribute("aria-label", "Elegir país");

  // A frase do aceite vem do CRM (é a que fica no registro); aqui só traduzimos o link.
  const policy = root.querySelector(".lq-consent a");
  if (policy) policy.textContent = "Política de privacidad";

  root.addEventListener("submit", validate, true);
  new MutationObserver(translateFeedback).observe(root, { childList: true, subtree: true });
}

new MutationObserver(setupForm).observe(container, { childList: true });
setupForm();

setTimeout(() => {
  if (!root) setStatus("No pudimos cargar el formulario. Recargá la página para intentar de nuevo.", "error");
}, 12000);

// Botão da seção de benefícios leva até o formulário
document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
  btn.addEventListener("click", () => {
    container.scrollIntoView({ behavior: "smooth", block: "center" });
    const first = root && root.querySelector('[name="name"]');
    if (first) first.focus({ preventScroll: true });
  });
});
