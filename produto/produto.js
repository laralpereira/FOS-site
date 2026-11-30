let botaoAbrir = document.querySelector(".menu");
let botaoFechar = document.getElementById("fechar-menu");
let menuLateral = document.getElementById("menu-lateral");

botaoAbrir.addEventListener("click", function() {

    menuLateral.classList.add("aberto");
    
});

botaoFechar.addEventListener("click", function() {

    menuLateral.classList.remove("aberto");

});

// ===== GALERIA: TROCA AUTOMÁTICA + CLIQUE NAS MINIATURAS =====
const fotoPrincipal = document.querySelector('.foto-principal');
const miniaturas = document.querySelectorAll('.miniaturas img');
const galeria = document.querySelector('.galeria-produto');

const INTERVALO = 3000; // tempo entre trocas (ms)
let indiceAtual = 0;
let timer;

function mostrarFoto(indice) {
    indiceAtual = indice;
    fotoPrincipal.src = miniaturas[indice].src;
    fotoPrincipal.alt = miniaturas[indice].alt;

    miniaturas.forEach((img, i) => {
        img.classList.toggle('ativa', i === indice);
    });
}

function proximaFoto() {
    mostrarFoto((indiceAtual + 1) % miniaturas.length);
}

function iniciarTroca() {
    pararTroca();
    timer = setInterval(proximaFoto, INTERVALO);
}

function pararTroca() {
    clearInterval(timer);
}

// Clique em uma miniatura: mostra a foto e reinicia o tempo
miniaturas.forEach((img, i) => {
    img.addEventListener('click', () => {
        mostrarFoto(i);
        iniciarTroca();
    });
});

// Pausa quando o mouse está sobre a galeria
galeria.addEventListener('mouseenter', pararTroca);
galeria.addEventListener('mouseleave', iniciarTroca);

// Começa
mostrarFoto(0);
iniciarTroca();

/* PESQUISA (leva a busca para a home, onde ficam os produtos) */

const formPesquisa = document.getElementById("form-pesquisa");
const campoPesquisa = document.getElementById("campo-pesquisa");

formPesquisa.addEventListener("submit", function (e) {
    e.preventDefault();

    const busca = campoPesquisa.value.trim();

    if (!busca) {
        campoPesquisa.focus();
        return;
    }

    window.location.href = "../home/home.html?busca=" + encodeURIComponent(busca);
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

/* ESCOLHER COR E TAMANHO */

const botoesCor = document.querySelectorAll(".cores .cor");
const botoesTamanho = document.querySelectorAll(".tamanhos button");
const textoCor = document.getElementById("cor-escolhida");
const textoTamanho = document.getElementById("tamanho-escolhido");
const caixaTamanhos = document.getElementById("tamanhos");
const erroTamanho = document.getElementById("erro-tamanho");

let corEscolhida = document.querySelector(".cor.selecionada").dataset.cor;
let tamanhoEscolhido = "";

/* marca só um botão do grupo como escolhido */
function escolher(botoes, escolhido, classe) {
    botoes.forEach(function (botao) {
        const ativo = botao === escolhido;

        botao.classList.toggle(classe, ativo);
        botao.setAttribute("aria-pressed", ativo);
    });
}

botoesCor.forEach(function (botao) {
    botao.addEventListener("click", function () {
        corEscolhida = botao.dataset.cor;
        textoCor.textContent = corEscolhida;
        escolher(botoesCor, botao, "selecionada");
    });
});

botoesTamanho.forEach(function (botao) {
    botao.addEventListener("click", function () {
        tamanhoEscolhido = botao.dataset.tamanho;
        textoTamanho.textContent = tamanhoEscolhido;
        erroTamanho.textContent = "";
        escolher(botoesTamanho, botao, "selecionado");
    });
});

/* CALCULAR FRETE (simulado: o valor depende da região do CEP) */

const formFrete = document.getElementById("form-frete");
const campoCep = document.getElementById("cep");
const erroCep = document.getElementById("erro-cep");
const resultadoFrete = document.getElementById("resultado-frete");

/* primeiro número do CEP = região do Brasil */
const REGIOES_FRETE = {
    "0": { nome: "São Paulo", economico: [14.9, "4 a 6"], expresso: [24.9, "1 a 2"] },
    "1": { nome: "São Paulo", economico: [14.9, "4 a 6"], expresso: [24.9, "1 a 2"] },
    "2": { nome: "Sudeste", economico: [19.9, "6 a 8"], expresso: [32.9, "2 a 3"] },
    "3": { nome: "Sudeste", economico: [19.9, "6 a 8"], expresso: [32.9, "2 a 3"] },
    "4": { nome: "Nordeste", economico: [29.9, "9 a 12"], expresso: [46.9, "4 a 5"] },
    "5": { nome: "Nordeste", economico: [29.9, "9 a 12"], expresso: [46.9, "4 a 5"] },
    "6": { nome: "Norte", economico: [34.9, "10 a 14"], expresso: [54.9, "5 a 7"] },
    "7": { nome: "Centro-Oeste", economico: [27.9, "8 a 11"], expresso: [41.9, "3 a 5"] },
    "8": { nome: "Sul", economico: [24.9, "7 a 9"], expresso: [37.9, "3 a 4"] },
    "9": { nome: "Sul", economico: [24.9, "7 a 9"], expresso: [37.9, "3 a 4"] }
};

function formatarReais(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/* máscara 00000-000 */
campoCep.addEventListener("input", function () {
    const numeros = campoCep.value.replace(/\D/g, "").slice(0, 8);

    campoCep.value = numeros.length > 5 ? numeros.slice(0, 5) + "-" + numeros.slice(5) : numeros;

    erroCep.textContent = "";
});

formFrete.addEventListener("submit", function (e) {
    e.preventDefault();

    const cep = campoCep.value.replace(/\D/g, "");

    if (cep.length !== 8) {
        resultadoFrete.hidden = true;
        erroCep.textContent = "Digite um CEP com 8 números.";
        campoCep.focus();
        return;
    }

    const regiao = REGIOES_FRETE[cep[0]];

    resultadoFrete.innerHTML =
        "<li><div><strong>Econômico</strong><small>" + regiao.economico[1] + " dias úteis</small></div>" +
        "<strong>" + formatarReais(regiao.economico[0]) + "</strong></li>" +
        "<li><div><strong>Expresso</strong><small>" + regiao.expresso[1] + " dias úteis</small></div>" +
        "<strong>" + formatarReais(regiao.expresso[0]) + "</strong></li>";

    resultadoFrete.hidden = false;
});

/* ADICIONAR AO CARRINHO + NOTIFICAÇÃO */

const CHAVE_CARRINHO = "forceOneCarrinho";
const TEMPO_NOTIFICACAO = 8000;

const PRODUTO = {
    id: "tenis-nike-air-max-plus-fem",
    nome: "Tênis Nike Air Max Plus Feminino",
    preco: 414,
    imagem: "../produto/img/tenis.JPG"
};

const btnAdicionar = document.getElementById("btn-adicionar");
const notificacao = document.getElementById("notificacao-carrinho");
const btnFecharNotificacao = document.getElementById("fechar-notificacao");

let timerNotificacao = null;

function lerCarrinho() {
    try {
        const dados = localStorage.getItem(CHAVE_CARRINHO);
        return dados ? JSON.parse(dados) : [];
    } catch (e) {
        return [];
    }
}

function salvarCarrinho(carrinho) {
    try {
        localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
    } catch (e) {}
}

function fecharNotificacao() {
    clearTimeout(timerNotificacao);
    notificacao.hidden = true;
}

function iniciarTimerNotificacao() {
    clearTimeout(timerNotificacao);
    timerNotificacao = setTimeout(fecharNotificacao, TEMPO_NOTIFICACAO);
}

function mostrarNotificacao(item, carrinho, jaEstava) {
    /* a notificação mostra só o produto que acabou de ser adicionado:
       1 unidade e o preço normal dele */
    const detalhes = "Cor: " + item.cor + " · Tam.: " + item.tamanho;

    document.getElementById("notificacao-titulo").textContent = jaEstava
        ? "Este produto já está no carrinho!"
        : "Produto adicionado ao carrinho!";
    document.getElementById("notificacao-imagem").src = item.imagem;
    document.getElementById("notificacao-nome").textContent = item.nome;
    document.getElementById("notificacao-detalhes").textContent = detalhes;
    document.getElementById("notificacao-preco").textContent = formatarReais(item.preco);
    document.getElementById("notificacao-unidades").textContent = "1 unidade";
    document.getElementById("notificacao-total").textContent = formatarReais(item.preco);

    /* reinicia a animação de entrada se já estava aberta */
    notificacao.hidden = true;
    notificacao.offsetWidth;
    notificacao.hidden = false;

    iniciarTimerNotificacao();
}

btnAdicionar.addEventListener("click", function () {
    /* o tamanho é obrigatório */
    if (!tamanhoEscolhido) {
        erroTamanho.textContent = "Selecione um tamanho.";

        caixaTamanhos.classList.remove("tremer");
        caixaTamanhos.offsetWidth;
        caixaTamanhos.classList.add("tremer");
        return;
    }

    const carrinho = lerCarrinho();

    let item = carrinho.find(function (produto) {
        return produto.id === PRODUTO.id && produto.cor === corEscolhida && produto.tamanho === tamanhoEscolhido;
    });

    /* mesmo produto, cor e tamanho: não repete, só avisa que já está no carrinho
       (a quantidade será alterada na página do carrinho) */
    const jaEstava = !!item;

    if (!jaEstava) {
        item = {
            id: PRODUTO.id,
            nome: PRODUTO.nome,
            preco: PRODUTO.preco,
            imagem: PRODUTO.imagem,
            cor: corEscolhida,
            tamanho: tamanhoEscolhido,
            quantidade: 1
        };

        carrinho.push(item);
    }

    salvarCarrinho(carrinho);
    mostrarNotificacao(item, carrinho, jaEstava);
});

/* fechar no X, com Esc, e não fecha sozinha enquanto o mouse está em cima */
btnFecharNotificacao.addEventListener("click", fecharNotificacao);

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !notificacao.hidden) fecharNotificacao();
});

notificacao.addEventListener("mouseenter", function () {
    clearTimeout(timerNotificacao);
});

notificacao.addEventListener("mouseleave", iniciarTimerNotificacao);