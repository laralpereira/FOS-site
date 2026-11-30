const usuario = document.getElementById("usuario");
const usuarioNome = document.getElementById("usuario-nome");
const usuarioInicial = document.getElementById("usuario-inicial");

// Deixa o nome "bonitinho": Maria da Silva (preposições em minúsculo)
const PREPOSICOES = ["da", "de", "do", "das", "dos", "e"];

function formatarNome(texto) {
  return texto
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((palavra, i) =>
      i > 0 && PREPOSICOES.includes(palavra)
        ? palavra
        : palavra.charAt(0).toUpperCase() + palavra.slice(1)
    )
    .join(" ");
}

let nome = "";
let sobrenome = "";

try {
  // salvos pela página de cadastro
  nome = sessionStorage.getItem("nomeCadastro") || "";
  sobrenome = sessionStorage.getItem("sobrenomeCadastro") || "";
} catch (e) {}

const nomeCompleto = formatarNome(`${nome} ${sobrenome}`);

if (nomeCompleto) {
  usuarioNome.textContent = nomeCompleto;
  usuarioInicial.textContent = nomeCompleto.charAt(0);
  usuario.hidden = false;
}