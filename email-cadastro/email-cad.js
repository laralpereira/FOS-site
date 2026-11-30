const formEmail = document.getElementById("etapa-email");
const etapaConfirmacao = document.getElementById("etapa-confirmacao");

const campoBox = document.getElementById("campo-email");
const inputEmail = document.getElementById("email");
const erro = document.getElementById("erro-email");

const msgConfirmacao = document.getElementById("msg-confirmacao");
const emailEnviado = document.getElementById("email-enviado");
const feedback = document.getElementById("feedback");
const btnReenviar = document.getElementById("btn-reenviar");
const btnTrocar = document.getElementById("btn-trocar");

let timerFeedback;

function validarEmail() {
  const valor = inputEmail.value.trim();
  let mensagem = "";

  if (!valor) {
    mensagem = "Preencha o e-mail.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
    mensagem = "Digite um e-mail válido.";
  }

  erro.textContent = mensagem;
  campoBox.classList.toggle("invalido", mensagem !== "");
  if (mensagem) inputEmail.focus();

  return mensagem === "";
}

// Aqui entraria a chamada ao back-end que envia o código por e-mail
function enviarCodigo(email) {
  try {
    // guarda o e-mail para a próxima página (código) poder mostrá-lo
    sessionStorage.setItem("emailCadastro", email);
  } catch (e) {}
}

function mostrarFeedback(texto) {
  feedback.textContent = texto;
  clearTimeout(timerFeedback);
  timerFeedback = setTimeout(() => (feedback.textContent = ""), 4000);
}

function irParaEtapaEmail() {
  etapaConfirmacao.hidden = true;
  formEmail.hidden = false;
  feedback.textContent = "";
}

// Limpa o erro assim que o usuário volta a digitar
inputEmail.addEventListener("input", () => {
  if (campoBox.classList.contains("invalido")) validarEmail();
});

// "Enviar código" (clique ou Enter): valida, envia e mostra a confirmação
formEmail.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (!validarEmail()) return;

  const email = inputEmail.value.trim();
  enviarCodigo(email);

  emailEnviado.textContent = email;
  formEmail.hidden = true;
  etapaConfirmacao.hidden = false;
  msgConfirmacao.focus();
});

// "Reenviar código"
btnReenviar.addEventListener("click", () => {
  enviarCodigo(inputEmail.value.trim());
  mostrarFeedback("Código reenviado!");
});

// "Usar outro e-mail": volta para a primeira etapa
btnTrocar.addEventListener("click", () => {
  irParaEtapaEmail();
  inputEmail.focus();
  inputEmail.select();
});

// Sempre que a página abrir (inclusive ao voltar pelo navegador), começa do zero
function reiniciar() {
  formEmail.reset();
  inputEmail.value = "";
  erro.textContent = "";
  campoBox.classList.remove("invalido");
  irParaEtapaEmail();
}

window.addEventListener("pageshow", () => {
  reiniciar();
  setTimeout(() => {
    if (!formEmail.hidden) inputEmail.value = "";
  }, 100);
});