const form = document.getElementById("form-redefinir");
const btnContinuar = document.getElementById("btn-continuar");

const campo = {
  input: document.getElementById("email"),
  box: document.getElementById("campo-email"),
  erro: document.getElementById("erro-email"),
};

function validarEmail() {
  const valor = campo.input.value.trim();
  let mensagem = "";

  if (!valor) {
    mensagem = "Preencha o e-mail.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
    mensagem = "Digite um e-mail válido.";
  }

  campo.erro.textContent = mensagem;
  campo.box.classList.toggle("invalido", mensagem !== "");
  if (mensagem) campo.input.focus();

  return mensagem === "";
}

// Limpa o erro assim que o usuário volta a digitar
campo.input.addEventListener("input", () => {
  if (campo.box.classList.contains("invalido")) validarEmail();
});

// Clique na âncora "Continuar": só segue o link se o e-mail estiver certo
btnContinuar.addEventListener("click", (evento) => {
  if (!validarEmail()) evento.preventDefault();
});

// Enter dentro do campo faz o mesmo que clicar em "Continuar"
form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (validarEmail()) window.location.href = btnContinuar.getAttribute("href");
});

// Sempre que a página abrir (inclusive ao voltar pelo navegador), começa com o campo vazio
function limparCampo() {
  form.reset();
  campo.input.value = "";
  campo.erro.textContent = "";
  campo.box.classList.remove("invalido");
}

window.addEventListener("pageshow", () => {
  limparCampo();
  setTimeout(limparCampo, 100);
});