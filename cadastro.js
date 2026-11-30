const form = document.getElementById("form-cadastro");
const btnCriar = document.getElementById("btn-criar");

const ANO_ATUAL = new Date().getFullYear();
const ANO_MIN = 1900;

const $ = (id) => document.getElementById(id);

const nome = $("nome");
const sobrenome = $("sobrenome");
const senha = $("senha");
const dia = $("dia");
const mes = $("mes");
const ano = $("ano");
const termos = $("termos");

/* ---------- utilitários ---------- */
function mostrarErro(caixa, erroEl, mensagem) {
  erroEl.textContent = mensagem;
  caixa.classList.toggle("invalido", mensagem !== "");
  return mensagem === "";
}

/* ---------- nome e sobrenome ---------- */
function validarNome() {
  const msg = nome.value.trim() ? "" : "Digite seu nome.";
  return mostrarErro($("campo-nome"), $("erro-nome"), msg);
}

function validarSobrenome() {
  const msg = sobrenome.value.trim() ? "" : "Digite seu sobrenome.";
  return mostrarErro($("campo-sobrenome"), $("erro-sobrenome"), msg);
}

/* ---------- senha (os quadradinhos ganham o check sozinhos) ---------- */
const regras = {
  tamanho: (s) => s.length >= 8,
  complexidade: (s) => /[a-z]/.test(s) && /[A-Z]/.test(s) && /\d/.test(s),
};

function atualizarRegras() {
  document.querySelectorAll(".regra").forEach((item) => {
    const cumprida = regras[item.dataset.regra](senha.value);
    item.classList.toggle("ok", cumprida);
    item.querySelector(".sr-only").textContent = cumprida ? " (cumprido)" : " (pendente)";
  });
}

function validarSenha() {
  let msg = "";
  if (!senha.value) msg = "Crie uma senha.";
  else if (!regras.tamanho(senha.value) || !regras.complexidade(senha.value)) {
    msg = "A senha precisa cumprir os requisitos abaixo.";
  }
  return mostrarErro($("campo-senha"), $("erro-senha"), msg);
}

/* ---------- data de nascimento ---------- */
const limites = {
  dia: { min: 1, max: 31 },
  ano: { min: ANO_MIN, max: ANO_ATUAL },
};

// deixa só números nos campos de dia e ano
[dia, ano].forEach((campo) => {
  campo.addEventListener("input", () => {
    campo.value = campo.value.replace(/\D/g, "").slice(0, campo.maxLength);
  });

  // setas do teclado também mudam o valor
  campo.addEventListener("keydown", (evento) => {
    if (evento.key === "ArrowUp" || evento.key === "ArrowDown") {
      evento.preventDefault();
      passo(campo, evento.key === "ArrowUp" ? 1 : -1);
    }
  });
});

function passo(campo, direcao) {
  const { min, max } = limites[campo.id];
  let valor = parseInt(campo.value, 10);

  if (isNaN(valor)) {
    // campo vazio: dia começa em 1 (↑) ou 31 (↓); ano começa no ano atual
    valor = campo.id === "dia" ? (direcao > 0 ? 1 : 31) : ANO_ATUAL;
  } else {
    valor = Math.min(max, Math.max(min, valor + direcao));
  }

  campo.value = String(valor);
  campo.dispatchEvent(new Event("input", { bubbles: true }));
}

// botões das setinhas (mousedown evita tirar o foco do campo)
document.querySelectorAll(".seta").forEach((botao) => {
  botao.addEventListener("mousedown", (evento) => evento.preventDefault());
  botao.addEventListener("click", () => {
    passo($(botao.dataset.alvo), Number(botao.dataset.dir));
  });
});

function validarData() {
  const d = parseInt(dia.value, 10);
  const m = parseInt(mes.value, 10);
  const a = parseInt(ano.value, 10);
  let msg = "";

  if (!dia.value || !mes.value || !ano.value) {
    msg = "Preencha a data de nascimento.";
  } else if (ano.value.length < 4 || a < ANO_MIN || a > ANO_ATUAL) {
    msg = "Digite um ano válido.";
  } else {
    const data = new Date(a, m - 1, d);
    const existe =
      data.getFullYear() === a && data.getMonth() === m - 1 && data.getDate() === d;

    if (!existe) msg = "Essa data não existe.";
    else if (data > new Date()) msg = "A data não pode ser no futuro.";
  }

  $("erro-data").textContent = msg;
  ["campo-dia", "campo-mes", "campo-ano"].forEach((id) =>
    $(id).classList.toggle("invalido", msg !== "")
  );
  return msg === "";
}

/* ---------- termos ---------- */
function validarTermos() {
  const msg = termos.checked ? "" : "Aceite os termos para continuar.";
  return mostrarErro($("termos-label"), $("erro-termos"), msg);
}

/* ---------- limpa o erro assim que o usuário corrige ---------- */
function revalidarSeInvalido(caixaId, validar) {
  if ($(caixaId).classList.contains("invalido")) validar();
}

nome.addEventListener("input", () => revalidarSeInvalido("campo-nome", validarNome));
sobrenome.addEventListener("input", () => revalidarSeInvalido("campo-sobrenome", validarSobrenome));
senha.addEventListener("input", () => {
  atualizarRegras();
  revalidarSeInvalido("campo-senha", validarSenha);
});
[dia, mes, ano].forEach((campo) => {
  campo.addEventListener("input", () => revalidarSeInvalido("campo-dia", validarData));
  campo.addEventListener("change", () => revalidarSeInvalido("campo-dia", validarData));
});
termos.addEventListener("change", () => revalidarSeInvalido("termos-label", validarTermos));

/* ---------- envio ---------- */
// guarda o nome para a página de boas-vindas mostrar
function guardarNome() {
  try {
    sessionStorage.setItem("nomeCadastro", nome.value.trim());
    sessionStorage.setItem("sobrenomeCadastro", sobrenome.value.trim());
  } catch (e) {}
}

function validarFormulario() {
  const resultados = [
    [validarNome(), nome],
    [validarSobrenome(), sobrenome],
    [validarSenha(), senha],
    [validarData(), !dia.value ? dia : !mes.value ? mes : ano],
    [validarTermos(), termos],
  ];

  const primeiroInvalido = resultados.find(([ok]) => !ok);
  if (primeiroInvalido) primeiroInvalido[1].focus();
  return !primeiroInvalido;
}

// Clique na âncora "Criar uma conta": só segue o link se tudo estiver certo
btnCriar.addEventListener("click", (evento) => {
  if (!validarFormulario()) evento.preventDefault();
  else guardarNome();
});

// Enter dentro dos campos faz o mesmo que clicar em "Criar uma conta"
form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  // Aqui entraria o envio dos dados para o back-end
  if (validarFormulario()) {
    guardarNome();
    window.location.href = btnCriar.getAttribute("href");
  }
});

/* ---------- sempre abre vazio (inclusive ao voltar pelo navegador) ---------- */
function limparFormulario() {
  form.reset();
  document.querySelectorAll(".erro").forEach((e) => (e.textContent = ""));
  document.querySelectorAll(".invalido").forEach((e) => e.classList.remove("invalido"));
  atualizarRegras();
}

window.addEventListener("pageshow", () => {
  limparFormulario();
  setTimeout(limparFormulario, 100);
});