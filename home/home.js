let botaoAbrir = document.querySelector(".menu");
let botaoFechar = document.getElementById("fechar-menu");
let menuLateral = document.getElementById("menu-lateral");

botaoAbrir.addEventListener("click", function() {

    menuLateral.classList.add("aberto");
    
});

botaoFechar.addEventListener("click", function() {

    menuLateral.classList.remove("aberto");

});

/* CARROSSEL */

const carrossel = document.getElementById("carrossel");
const slides = document.getElementById("slides");
const pontos = document.querySelectorAll("#pontos .ponto");
const botaoAnterior = document.getElementById("anterior");
const botaoProximo = document.getElementById("proximo");

const INTERVALO = 5000;
const originais = Array.from(slides.children);
const total = originais.length;

/* cópias do último e do primeiro banner para a rotação ser contínua */
const copiaPrimeiro = originais[0].cloneNode(true);
const copiaUltimo = originais[total - 1].cloneNode(true);
copiaPrimeiro.setAttribute("aria-hidden", "true");
copiaUltimo.setAttribute("aria-hidden", "true");
slides.appendChild(copiaPrimeiro);
slides.insertBefore(copiaUltimo, originais[0]);

let posicao = 1; /* 1 = primeiro banner de verdade */
let timer = null;
let andando = false;
let trava = null;

function mover(animar) {
    slides.style.transition = animar ? "" : "none";
    slides.style.transform = "translateX(-" + posicao * 100 + "%)";
}

function atualizarPontos() {
    const real = ((posicao - 1) % total + total) % total;

    pontos.forEach(function (ponto, i) {
        const ativo = i === real;
        ponto.classList.toggle("ativo", ativo);
        ponto.setAttribute("aria-selected", ativo);
    });
}

function proximo() {
    if (andando) return;
    andando = true;
    posicao++;
    mover(true);
    atualizarPontos();
    trava = setTimeout(finalizar, 700);
}

function anterior() {
    if (andando) return;
    andando = true;
    posicao--;
    mover(true);
    atualizarPontos();
    trava = setTimeout(finalizar, 700);
}

/* ao chegar numa cópia, volta sem animação para o banner de verdade */
function finalizar() {
    clearTimeout(trava);
    if (posicao === total + 1) {
        posicao = 1;
        mover(false);
    } else if (posicao === 0) {
        posicao = total;
        mover(false);
    }

    slides.offsetWidth; /* força o navegador a aplicar o salto */
    andando = false;
}

slides.addEventListener("transitionend", function (e) {
    if (e.target === slides) finalizar();
});

function iniciar() {
    parar();
    timer = setInterval(proximo, INTERVALO);
}

function parar() {
    clearInterval(timer);
}

/* setinhas */
botaoProximo.addEventListener("click", function () {
    proximo();
    iniciar();
});

botaoAnterior.addEventListener("click", function () {
    anterior();
    iniciar();
});

/* bolinhas */
pontos.forEach(function (ponto, i) {
    ponto.addEventListener("click", function () {
        andando = false;
        posicao = i + 1;
        mover(true);
        atualizarPontos();
        iniciar();
    });
});

/* pausa quando o mouse está em cima */
carrossel.addEventListener("mouseenter", parar);
carrossel.addEventListener("mouseleave", iniciar);

/* arrastar com o dedo no celular */
let inicioX = 0;

carrossel.addEventListener("touchstart", function (e) {
    inicioX = e.touches[0].clientX;
    parar();
}, { passive: true });

carrossel.addEventListener("touchend", function (e) {
    const diferenca = e.changedTouches[0].clientX - inicioX;

    if (Math.abs(diferenca) > 50) {
        if (diferenca < 0) {
            proximo();
        } else {
            anterior();
        }
    }

    iniciar();
}, { passive: true });

/* pausa quando a aba fica escondida */
document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
        parar();
    } else {
        iniciar();
    }
});

/* posição inicial e rotação automática */
mover(false);
atualizarPontos();
iniciar();

/* PESQUISA */

const formPesquisa = document.getElementById("form-pesquisa");
const campoPesquisa = document.getElementById("campo-pesquisa");
const cardsProdutos = document.querySelectorAll(".card-produto");
const semResultado = document.getElementById("sem-resultado");

/* tira acentos e maiúsculas: "Tênis" e "tenis" viram a mesma coisa */
function normalizar(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function pesquisar() {
    const busca = normalizar(campoPesquisa.value.trim());
    let encontrados = 0;

    cardsProdutos.forEach(function (card) {
        const nome = normalizar(card.querySelector("h3").textContent);
        const achou = nome.includes(busca);

        card.hidden = !achou;

        if (achou) encontrados++;
    });

    semResultado.hidden = encontrados > 0;
}

/* filtra enquanto digita */
campoPesquisa.addEventListener("input", pesquisar);

/* Enter ou clique na lupa: filtra e desce até os produtos */
formPesquisa.addEventListener("submit", function (e) {
    e.preventDefault();
    pesquisar();
    document.getElementById("mais-vendidos").scrollIntoView({ behavior: "smooth" });
});

/* MENUS DAS CATEGORIAS (Roupas, Sapatos...) */

const categorias = document.querySelectorAll(".categoria");
const semMouse = window.matchMedia("(hover: none)");

function fecharCategorias() {
    categorias.forEach(function (categoria) {
        categoria.classList.remove("aberta");
    });
}

/* no computador abre ao passar o mouse (CSS); no celular abre com o toque */
categorias.forEach(function (categoria) {
    categoria.addEventListener("click", function (e) {
        if (!semMouse.matches) return;
        if (e.target.closest(".submenu")) return;

        const estavaAberta = categoria.classList.contains("aberta");

        fecharCategorias();

        if (!estavaAberta) categoria.classList.add("aberta");
    });
});

/* clicar fora fecha */
document.addEventListener("click", function (e) {
    if (!e.target.closest(".categoria")) fecharCategorias();
});

/* Esc fecha */
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        fecharCategorias();

        if (document.activeElement && document.activeElement.closest(".categoria")) {
            document.activeElement.blur();
        }
    }
});

/* FAVORITAR E ADICIONAR AO CARRINHO (o ícone fica laranja ao clicar) */

const botoesFavorito = document.querySelectorAll(".favorito");
const botoesComprar = document.querySelectorAll(".comprar");

botoesFavorito.forEach(function (botao) {
    botao.addEventListener("click", function () {
        const ativo = botao.classList.toggle("ativo");
        botao.setAttribute("aria-pressed", ativo);
    });
});

botoesComprar.forEach(function (botao) {
    botao.addEventListener("click", function () {
        const ativo = botao.classList.toggle("ativo");
        botao.setAttribute("aria-pressed", ativo);
    });
});