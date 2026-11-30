let botaoAbrir = document.querySelector(".menu");
let botaoFechar = document.getElementById("fechar-menu");
let menuLateral = document.getElementById("menu-lateral");

botaoAbrir.addEventListener("click", function() {

    menuLateral.classList.add("aberto");

});

botaoFechar.addEventListener("click", function() {

    menuLateral.classList.remove("aberto");

});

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

/* UTILIDADES (guardar dados no navegador, formatar valores) */

const CHAVE_CARRINHO = "forceOneCarrinho";
const CHAVE_FAVORITOS = "forceOneFavoritos";
const CHAVE_AVALIACOES = "forceOneAvaliacoes";

const QUANTIDADE_MAXIMA = 10;

function lerStorage(chave, padrao) {
    try {
        const dados = localStorage.getItem(chave);
        return dados === null ? padrao : JSON.parse(dados);
    } catch (e) {
        return padrao;
    }
}

function salvarStorage(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
    } catch (e) {}
}

function formatarReais(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/* evita que um nome com < > " quebre o HTML */
function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
}

/* AVISO (adicionado, removido, favoritado...) */

const aviso = document.getElementById("aviso");
const avisoTexto = document.getElementById("aviso-texto");
const avisoAcao = document.getElementById("aviso-acao");
const avisoFechar = document.getElementById("aviso-fechar");

let timerAviso = null;
let acaoDoAviso = null;

function fecharAviso() {
    clearTimeout(timerAviso);
    aviso.hidden = true;
}

/* acao (opcional) = { texto: "Desfazer", aoClicar: function } */
function mostrarAviso(mensagem, acao) {
    avisoTexto.textContent = mensagem;

    acaoDoAviso = acao ? acao.aoClicar : null;
    avisoAcao.hidden = !acao;
    if (acao) avisoAcao.textContent = acao.texto;

    /* reinicia a animação de entrada se já estava aberto */
    aviso.hidden = true;
    aviso.offsetWidth;
    aviso.hidden = false;

    clearTimeout(timerAviso);
    timerAviso = setTimeout(fecharAviso, 5000);
}

avisoAcao.addEventListener("click", function () {
    const acao = acaoDoAviso;

    fecharAviso();
    if (acao) acao();
});

avisoFechar.addEventListener("click", fecharAviso);

/* DADOS DO CARRINHO
   Os itens ficam no mesmo lugar que a página do produto usa (forceOneCarrinho).
   Na primeira visita (nada guardado ainda) entram estes itens de exemplo.
   Quando não precisar mais deles, é só apagar a lista ITENS_EXEMPLO (deixe []). */

const ITENS_EXEMPLO = [
    {
        id: "tenis-nike-air-max-plus-fem",
        nome: "Tênis Nike Air Max Plus Feminino",
        preco: 414,
        imagem: "../carrinho/img/tenis.JPG",
        cor: "Branca",
        tamanho: "40",
        quantidade: 1
    },
    {
        id: "jaqueta-azuluka-masc",
        nome: "Jaqueta Azuluka Masculina",
        preco: 249.86,
        imagem: "../carrinho/img/jaqueta.JPG",
        cor: "Preta",
        tamanho: "M",
        quantidade: 1
    },
    {
        id: "camiseta-puma-neymar",
        nome: "Camiseta Puma Neymar JR.",
        preco: 102.99,
        imagem: "../carrinho/img/camiseta.JPG",
        cor: "Preta",
        tamanho: "G",
        quantidade: 1
    }
];

const CORES = ["Branca", "Preta", "Cinza", "Azul", "Laranja"];
const TAMANHOS_CALCADO = ["34", "35", "36", "37", "38", "39", "40", "41", "42", "43", "44"];
const TAMANHOS_ROUPA = ["P", "M", "G", "GG"];

function carregarCarrinho() {
    const salvo = lerStorage(CHAVE_CARRINHO, null);

    if (salvo === null) {
        salvarStorage(CHAVE_CARRINHO, ITENS_EXEMPLO);
        return JSON.parse(JSON.stringify(ITENS_EXEMPLO));
    }

    if (!Array.isArray(salvo)) return [];

    return salvo
        .filter(function (item) {
            return item && typeof item.preco === "number";
        })
        .map(function (item) {
            item.quantidade = Math.min(QUANTIDADE_MAXIMA, Math.max(1, Number(item.quantidade) || 1));
            return item;
        });
}

let carrinho = carregarCarrinho();

function salvarCarrinho() {
    salvarStorage(CHAVE_CARRINHO, carrinho);
}

/* "Branca" -> "cor-branca" (nome da classe do CSS) */
function classeCor(nome) {
    return "cor-" + nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/* número = calçado (34, 40...); letra = roupa (P, M, G...) */
function opcoesTamanho(item) {
    if (!item.tamanho) return [];

    return /^\d+$/.test(item.tamanho) ? TAMANHOS_CALCADO : TAMANHOS_ROUPA;
}

function mesmoItem(a, b) {
    return a.id === b.id && a.cor === b.cor && a.tamanho === b.tamanho;
}

/* MOSTRAR OS ITENS DO CARRINHO E O RESUMO */

const listaCarrinho = document.getElementById("lista-carrinho");
const resumoItens = document.getElementById("resumo-itens");

const subtotalTitulo = document.getElementById("subtotal-titulo");
const subtotalValor = document.getElementById("subtotal-valor");
const valorFrete = document.getElementById("valor-frete");
const valorTotal = document.getElementById("valor-total");
const btnFinalizar = document.getElementById("btn-finalizar");

function htmlItem(item, indice) {
    const nome = escapar(item.nome);

    const tamanho = item.tamanho
        ? '<div class="opcao">' +
              '<span class="rotulo">Tamanho:</span>' +
              '<button type="button" class="tamanho" data-acao="abrir-tamanho" aria-haspopup="true" aria-expanded="false" ' +
              'title="Trocar tamanho" aria-label="Tamanho ' + escapar(item.tamanho) + '. Trocar tamanho">' +
              escapar(item.tamanho) + '</button>' +
          '</div>'
        : "";

    const cor = item.cor
        ? '<div class="opcao">' +
              '<span class="rotulo">Cor:</span>' +
              '<button type="button" class="cor ' + classeCor(item.cor) + '" data-acao="abrir-cor" aria-haspopup="true" aria-expanded="false" ' +
              'title="Cor: ' + escapar(item.cor) + ' (clique para trocar)" aria-label="Cor ' + escapar(item.cor) + '. Trocar cor"></button>' +
          '</div>'
        : "";

    return '<div class="item-carrinho" data-indice="' + indice + '">' +
        '<img src="' + escapar(item.imagem) + '" alt="' + nome + '" class="foto-carrinho">' +
        '<h3 class="nome-carrinho">' + nome + '</h3>' +
        '<div class="opcoes-produto">' + tamanho + cor + '</div>' +
        '<div class="preco-area">' +
            '<h3 class="preco-carrinho">' + formatarReais(item.preco * item.quantidade) + '</h3>' +
            '<div class="quantidade">' +
                '<button type="button" class="qtd-btn" data-acao="menos" aria-label="Diminuir quantidade"' + (item.quantidade <= 1 ? " disabled" : "") + '>−</button>' +
                '<span aria-live="polite">' + item.quantidade + '</span>' +
                '<button type="button" class="qtd-btn" data-acao="mais" aria-label="Aumentar quantidade"' + (item.quantidade >= QUANTIDADE_MAXIMA ? " disabled" : "") + '>+</button>' +
            '</div>' +
        '</div>' +
    '</div>';
}

function htmlResumo(item, indice) {
    const detalhes = [];

    if (item.cor) detalhes.push(escapar(item.cor));
    if (item.tamanho) detalhes.push("Tam. " + escapar(item.tamanho));
    detalhes.push(item.quantidade + (item.quantidade === 1 ? " unidade" : " unidades"));

    return '<div class="resumo-item" data-indice="' + indice + '">' +
        '<img src="' + escapar(item.imagem) + '" alt="' + escapar(item.nome) + '">' +
        '<div class="resumo-dados">' +
            '<p>' + escapar(item.nome) + '</p>' +
            '<small>' + detalhes.join(" · ") + '</small>' +
            '<span>' + formatarReais(item.preco * item.quantidade) + '</span>' +
        '</div>' +
        '<button type="button" class="btn-excluir" data-acao="excluir" aria-label="Excluir ' + escapar(item.nome) + ' do carrinho" title="Excluir">' +
            '<i class="fa-solid fa-trash"></i>' +
        '</button>' +
    '</div>';
}

function renderizarCarrinho(indiceDestaque) {
    fecharPopovers();

    if (carrinho.length === 0) {
        listaCarrinho.innerHTML =
            '<div class="carrinho-vazio">' +
                '<i class="fa-solid fa-cart-shopping"></i>' +
                '<h3>Seu carrinho está vazio</h3>' +
                '<p>Que tal dar uma olhada nos produtos?</p>' +
                '<a href="../home/home.html" class="btn-finalizar">Ver produtos</a>' +
            '</div>';

        resumoItens.innerHTML = '<p class="resumo-vazio">Nenhum item no carrinho.</p>';
    } else {
        listaCarrinho.innerHTML = carrinho.map(htmlItem).join("");
        resumoItens.innerHTML = carrinho.map(htmlResumo).join("");
    }

    if (typeof indiceDestaque === "number") {
        const item = listaCarrinho.querySelector('.item-carrinho[data-indice="' + indiceDestaque + '"]');

        if (item) item.classList.add("destaque");
    }

    atualizarTotais();
}

/* SUBTOTAL, FRETE E TOTAL */

let freteEscolhido = null;   /* { nome, valor } depois de calcular o CEP */
let regiaoFrete = null;      /* região do CEP calculado */

function atualizarTotais() {
    const unidades = carrinho.reduce(function (soma, item) {
        return soma + item.quantidade;
    }, 0);

    const subtotal = carrinho.reduce(function (soma, item) {
        return soma + item.preco * item.quantidade;
    }, 0);

    const frete = freteEscolhido && carrinho.length ? freteEscolhido.valor : 0;

    subtotalTitulo.textContent = "Subtotal (" + unidades + (unidades === 1 ? " item" : " itens") + ")";
    subtotalValor.textContent = formatarReais(subtotal);

    valorFrete.textContent = freteEscolhido && carrinho.length
        ? freteEscolhido.nome + " · " + formatarReais(frete)
        : "A calcular";

    valorTotal.textContent = formatarReais(subtotal + frete);

    /* sem itens: não deixa finalizar */
    btnFinalizar.classList.toggle("desativado", carrinho.length === 0);
    btnFinalizar.setAttribute("aria-disabled", carrinho.length === 0);
}

btnFinalizar.addEventListener("click", function (e) {
    if (carrinho.length === 0) {
        e.preventDefault();
        mostrarAviso("Adicione um produto ao carrinho para finalizar a compra.");
    }
});

/* TROCAR TAMANHO E COR (clique na bolinha) */

function fecharPopovers() {
    document.querySelectorAll(".popover").forEach(function (popover) {
        popover.remove();
    });

    document.querySelectorAll(".item-carrinho.com-popover").forEach(function (item) {
        item.classList.remove("com-popover");
    });

    document.querySelectorAll('[aria-expanded="true"]').forEach(function (botao) {
        botao.setAttribute("aria-expanded", "false");
    });
}

function abrirPopover(botao, campo, indice) {
    const estavaAberto = botao.getAttribute("aria-expanded") === "true";

    fecharPopovers();

    /* clicar de novo na mesma bolinha fecha */
    if (estavaAberto) return;

    const item = carrinho[indice];
    const opcoes = campo === "tamanho" ? opcoesTamanho(item) : (item.cores || CORES);

    const popover = document.createElement("div");
    popover.className = "popover";
    popover.setAttribute("role", "group");
    popover.setAttribute("aria-label", campo === "tamanho" ? "Escolher tamanho" : "Escolher cor");

    opcoes.forEach(function (valor) {
        const opcao = document.createElement("button");

        opcao.type = "button";
        opcao.setAttribute("aria-label", valor);

        if (campo === "tamanho") {
            opcao.className = "op-tamanho";
            opcao.textContent = valor;
        } else {
            opcao.className = "op-cor " + classeCor(valor);
            opcao.title = valor;
        }

        if (valor === item[campo]) opcao.classList.add("selecionada");

        opcao.addEventListener("click", function () {
            trocarOpcao(indice, campo, valor);
        });

        popover.appendChild(opcao);
    });

    botao.parentElement.appendChild(popover);
    botao.setAttribute("aria-expanded", "true");
    botao.closest(".item-carrinho").classList.add("com-popover");
}

function trocarOpcao(indice, campo, valor) {
    const item = carrinho[indice];

    if (item[campo] === valor) {
        fecharPopovers();
        return;
    }

    item[campo] = valor;

    /* se já existe outro item igual (mesmo produto, cor e tamanho), junta os dois */
    const igual = carrinho.findIndex(function (outro, i) {
        return i !== indice && mesmoItem(outro, item);
    });

    let destaque = indice;

    if (igual !== -1) {
        carrinho[igual].quantidade = Math.min(QUANTIDADE_MAXIMA, carrinho[igual].quantidade + item.quantidade);
        carrinho.splice(indice, 1);

        destaque = igual > indice ? igual - 1 : igual;

        mostrarAviso("Você já tinha esse item: as quantidades foram somadas.");
    }

    salvarCarrinho();
    renderizarCarrinho(destaque);
}

/* QUANTIDADE E EXCLUIR */

let excluindo = false;

function excluirItem(indice) {
    if (excluindo) return;
    excluindo = true;

    /* anima o item sumindo na lista e no resumo */
    document.querySelectorAll('[data-indice="' + indice + '"]').forEach(function (elemento) {
        elemento.classList.add("saindo");
    });

    setTimeout(function () {
        const removido = carrinho.splice(indice, 1)[0];

        salvarCarrinho();
        renderizarCarrinho();
        excluindo = false;

        mostrarAviso(removido.nome + " foi removido do carrinho.", {
            texto: "Desfazer",
            aoClicar: function () {
                const posicao = Math.min(indice, carrinho.length);

                carrinho.splice(posicao, 0, removido);
                salvarCarrinho();
                renderizarCarrinho(posicao);
            }
        });
    }, 300);
}

function mudarQuantidade(indice, mudanca) {
    const item = carrinho[indice];
    const nova = item.quantidade + mudanca;

    if (nova < 1 || nova > QUANTIDADE_MAXIMA) return;

    item.quantidade = nova;

    salvarCarrinho();
    renderizarCarrinho();
}

/* um só "ouvidor" para todos os botões da lista (eles são recriados a cada mudança) */
listaCarrinho.addEventListener("click", function (e) {
    const botao = e.target.closest("[data-acao]");
    if (!botao) return;

    const item = botao.closest(".item-carrinho");
    const indice = Number(item.dataset.indice);

    switch (botao.dataset.acao) {
        case "abrir-tamanho":
            abrirPopover(botao, "tamanho", indice);
            break;
        case "abrir-cor":
            abrirPopover(botao, "cor", indice);
            break;
        case "mais":
            mudarQuantidade(indice, 1);
            break;
        case "menos":
            mudarQuantidade(indice, -1);
            break;
    }
});

/* lixeira do resumo (subtotal) */
resumoItens.addEventListener("click", function (e) {
    const botao = e.target.closest('[data-acao="excluir"]');
    if (!botao) return;

    excluirItem(Number(botao.closest(".resumo-item").dataset.indice));
});

/* clicar fora fecha a caixinha de tamanho/cor */
document.addEventListener("click", function (e) {
    if (!e.target.closest(".opcao")) fecharPopovers();
});

/* Esc fecha tudo */
document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;

    fecharCategorias();
    fecharPopovers();

    if (!aviso.hidden) fecharAviso();

    if (document.activeElement && document.activeElement.closest(".categoria")) {
        document.activeElement.blur();
    }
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
        freteEscolhido = null;
        regiaoFrete = null;
        erroCep.textContent = "Digite um CEP com 8 números.";
        atualizarTotais();
        campoCep.focus();
        return;
    }

    regiaoFrete = REGIOES_FRETE[cep[0]];

    resultadoFrete.innerHTML =
        '<li><label>' +
            '<input type="radio" name="frete" value="economico" checked>' +
            '<div><strong>Econômico</strong><small>' + regiaoFrete.economico[1] + ' dias úteis</small></div>' +
            '<strong>' + formatarReais(regiaoFrete.economico[0]) + '</strong>' +
        '</label></li>' +
        '<li><label>' +
            '<input type="radio" name="frete" value="expresso">' +
            '<div><strong>Expresso</strong><small>' + regiaoFrete.expresso[1] + ' dias úteis</small></div>' +
            '<strong>' + formatarReais(regiaoFrete.expresso[0]) + '</strong>' +
        '</label></li>';

    resultadoFrete.hidden = false;

    /* começa no econômico; o cliente pode trocar para o expresso */
    freteEscolhido = { nome: "Econômico", valor: regiaoFrete.economico[0] };
    atualizarTotais();
});

resultadoFrete.addEventListener("change", function (e) {
    if (e.target.name !== "frete" || !regiaoFrete) return;

    freteEscolhido = e.target.value === "expresso"
        ? { nome: "Expresso", valor: regiaoFrete.expresso[0] }
        : { nome: "Econômico", valor: regiaoFrete.economico[0] };

    atualizarTotais();
});

/* PRODUTOS SUGERIDOS: favoritar, avaliar e adicionar ao carrinho */

const cards = document.querySelectorAll(".card");

let favoritos = lerStorage(CHAVE_FAVORITOS, []);
let avaliacoes = lerStorage(CHAVE_AVALIACOES, {});

if (!Array.isArray(favoritos)) favoritos = [];

function dadosDoCard(card) {
    return {
        id: card.dataset.id,
        nome: card.dataset.nome,
        preco: Number(card.dataset.preco),
        imagem: card.dataset.imagem
    };
}

cards.forEach(function (card) {
    const dados = dadosDoCard(card);

    /* ----- CORAÇÃO: favoritar / desfavoritar ----- */
    const btnCoracao = card.querySelector(".coracao-card");
    const iconeCoracao = btnCoracao.querySelector("i");

    function pintarCoracao(favorito) {
        btnCoracao.classList.toggle("favoritado", favorito);
        btnCoracao.setAttribute("aria-pressed", favorito);
        iconeCoracao.classList.toggle("fa-solid", favorito);
        iconeCoracao.classList.toggle("fa-regular", !favorito);
    }

    pintarCoracao(favoritos.some(function (f) { return f.id === dados.id; }));

    btnCoracao.addEventListener("click", function () {
        const ja = favoritos.some(function (f) { return f.id === dados.id; });

        if (ja) {
            favoritos = favoritos.filter(function (f) { return f.id !== dados.id; });
            mostrarAviso(dados.nome + " saiu dos favoritos.");
        } else {
            favoritos.push({ id: dados.id, nome: dados.nome, preco: dados.preco, imagem: dados.imagem });
            mostrarAviso(dados.nome + " foi para os favoritos!", {
                texto: "Ver favoritos",
                aoClicar: function () {
                    window.location.href = "../favoritos/favoritos.html";
                }
            });
        }

        salvarStorage(CHAVE_FAVORITOS, favoritos);
        pintarCoracao(!ja);

        /* pulinho do coração */
        btnCoracao.classList.remove("pulou");
        btnCoracao.offsetWidth;
        btnCoracao.classList.add("pulou");
    });

    /* ----- ESTRELAS: passe o mouse para ver, clique para avaliar ----- */
    const areaEstrelas = card.querySelector(".avaliacao");
    const botoesEstrela = areaEstrelas.querySelectorAll(".estrela-btn");
    const textoNota = card.querySelector(".avaliacao-texto");

    function pintarEstrelas(nota) {
        botoesEstrela.forEach(function (botao, i) {
            botao.querySelector(".estrela").classList.toggle("ativa", i < nota);
        });
    }

    /* mostra a nota do cliente; sem nota, mostra as 5 estrelas como antes */
    function mostrarNotaSalva() {
        const nota = avaliacoes[dados.id];

        pintarEstrelas(nota || 5);
        textoNota.textContent = nota ? "Sua avaliação: " + nota + " de 5" : "";
    }

    botoesEstrela.forEach(function (botao, i) {
        botao.addEventListener("mouseenter", function () { pintarEstrelas(i + 1); });
        botao.addEventListener("focus", function () { pintarEstrelas(i + 1); });
        botao.addEventListener("blur", mostrarNotaSalva);

        botao.addEventListener("click", function () {
            avaliacoes[dados.id] = i + 1;
            salvarStorage(CHAVE_AVALIACOES, avaliacoes);
            mostrarNotaSalva();
        });
    });

    areaEstrelas.addEventListener("mouseleave", mostrarNotaSalva);

    mostrarNotaSalva();

    /* ----- ADICIONAR AO CARRINHO ----- */
    const btnAdicionar = card.querySelector(".btn-carrinho");
    let timerBotao = null;

    btnAdicionar.addEventListener("click", function () {
        const cores = card.dataset.cores ? card.dataset.cores.split(",") : null;

        /* cor e tamanho começam no primeiro/padrão; dá para trocar no carrinho */
        const novo = {
            id: dados.id,
            nome: dados.nome,
            preco: dados.preco,
            imagem: dados.imagem,
            cor: cores ? cores[0] : CORES[0],
            tamanho: card.dataset.tamanho || "",
            quantidade: 1
        };

        if (cores) novo.cores = cores;

        const indiceExistente = carrinho.findIndex(function (item) {
            return mesmoItem(item, novo);
        });

        let indiceDestaque;
        let mensagem;

        if (indiceExistente !== -1) {
            const existente = carrinho[indiceExistente];

            if (existente.quantidade >= QUANTIDADE_MAXIMA) {
                mostrarAviso("Você já tem " + QUANTIDADE_MAXIMA + " unidades de " + dados.nome + " no carrinho.");
                return;
            }

            existente.quantidade++;
            indiceDestaque = indiceExistente;
            mensagem = "Mais uma unidade de " + dados.nome + " no carrinho!";
        } else {
            carrinho.push(novo);
            indiceDestaque = carrinho.length - 1;
            mensagem = dados.nome + " foi adicionado ao carrinho!";
        }

        salvarCarrinho();
        renderizarCarrinho(indiceDestaque);

        /* o carrinho fica lá em cima: o aviso leva até ele */
        mostrarAviso(mensagem, {
            texto: "Ver carrinho",
            aoClicar: function () {
                document.getElementById("carrinho").scrollIntoView({ behavior: "smooth" });
            }
        });

        /* o botão confirma por 1,5 segundo */
        btnAdicionar.textContent = "Adicionado ✓";
        clearTimeout(timerBotao);
        timerBotao = setTimeout(function () {
            btnAdicionar.textContent = "Adicionar ao Carrinho";
        }, 1500);
    });
});

/* COMEÇA */

renderizarCarrinho();