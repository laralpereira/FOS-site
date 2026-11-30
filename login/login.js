const form = document.getElementById("form-login");
const btnEntrar = document.getElementById("btn-entrar");

const campos = [
  {
    input: document.getElementById("email"),
    box: document.getElementById("campo-email"),
    erro: document.getElementById("erro-email"),
    validar(valor) {
      if (!valor) return "Preencha o e-mail.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) return "Digite um e-mail válido.";
      return "";
    },
  },
  {
    input: document.getElementById("senha"),
    box: document.getElementById("campo-senha"),
    erro: document.getElementById("erro-senha"),
    validar(valor) {
      if (!valor) return "Preencha a senha.";
      return "";
    },
  },
];

function validarCampo(campo) {
  const mensagem = campo.validar(campo.input.value.trim());
  campo.erro.textContent = mensagem;
  campo.box.classList.toggle("invalido", mensagem !== "");
  return mensagem === "";
}

function validarFormulario() {
  let tudoOk = true;
  let primeiroInvalido = null;

  campos.forEach((campo) => {
    if (!validarCampo(campo)) {
      tudoOk = false;
      if (!primeiroInvalido) primeiroInvalido = campo.input;
    }
  });

  if (primeiroInvalido) primeiroInvalido.focus();
  return tudoOk;
}

// Limpa o erro assim que o usuário volta a digitar
campos.forEach((campo) => {
  campo.input.addEventListener("input", () => {
    if (campo.box.classList.contains("invalido")) validarCampo(campo);
  });
});

// Clique na âncora "Entrar": só segue o link se estiver tudo preenchido
btnEntrar.addEventListener("click", (evento) => {
  if (!validarFormulario()) evento.preventDefault();
});

// Enter dentro dos campos faz o mesmo que clicar em "Entrar"
form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (validarFormulario()) window.location.href = btnEntrar.getAttribute("href");
});

// Sempre que a página abrir (inclusive ao voltar pelo navegador), começa com os campos vazios
function limparCampos() {
  form.reset();
  campos.forEach((campo) => {
    campo.input.value = "";
    campo.erro.textContent = "";
    campo.box.classList.remove("invalido");
  });
}

window.addEventListener("pageshow", () => {
  limparCampos();
  // o navegador pode preencher um instante depois de carregar, então limpa de novo
  setTimeout(limparCampos, 100);
});