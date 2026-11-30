const form = document.getElementById("form-codigo");
const btnCadastro = document.getElementById("btn-cadastro");

const campoBox = document.getElementById("campo-codigo");
const inputCodigo = document.getElementById("codigo");
const erro = document.getElementById("erro-codigo");

function validarCodigo() {
  const valor = inputCodigo.value.trim();
  const mensagem = valor ? "" : "Digite o código enviado para o seu e-mail.";

  erro.textContent = mensagem;
  campoBox.classList.toggle("invalido", mensagem !== "");
  if (mensagem) inputCodigo.focus();

  return mensagem === "";
}

// Limpa o erro assim que o usuário volta a digitar
inputCodigo.addEventListener("input", () => {
  if (campoBox.classList.contains("invalido")) validarCodigo();
});

// Clique na âncora "Página de Cadastro": só segue o link se o código foi preenchido
btnCadastro.addEventListener("click", (evento) => {
  if (!validarCodigo()) evento.preventDefault();
});

// Enter dentro do campo faz o mesmo que clicar no botão
form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  // Aqui entraria a conferência do código no back-end
  if (validarCodigo()) window.location.href = btnCadastro.getAttribute("href");
});

// Sempre que a página abrir (inclusive ao voltar pelo navegador), começa com o campo vazio
function limparCampo() {
  form.reset();
  inputCodigo.value = "";
  erro.textContent = "";
  campoBox.classList.remove("invalido");
}

window.addEventListener("pageshow", () => {
  limparCampo();
  setTimeout(limparCampo, 100);
});