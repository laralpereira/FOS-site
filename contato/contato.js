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

/* UTILIDADES */

/* tira acentos e deixa minúsculo: "Troca" e "troca" e "tróca" ficam iguais */
function normalizar(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/* PERGUNTAS FREQUENTES (clique para abrir a resposta) */

const perguntas = document.querySelectorAll(".pergunta");
const campoBusca = document.getElementById("buscar-pergunta");
const tituloPerguntas = document.getElementById("titulo-perguntas");
const semResultado = document.getElementById("sem-resultado");

function definirAberta(pergunta, aberta) {
    pergunta.classList.toggle("aberta", aberta);
    pergunta.querySelector(".pergunta-botao").setAttribute("aria-expanded", aberta);
}

/* abre uma pergunta e fecha as outras (só uma aberta por vez) */
function abrirPergunta(id, rolar) {
    const alvo = document.getElementById(id);

    if (!alvo || !alvo.classList.contains("pergunta")) return false;

    /* se a busca escondeu essa pergunta, limpa a busca */
    if (alvo.hidden) {
        campoBusca.value = "";
        filtrarPerguntas();
    }

    perguntas.forEach(function (pergunta) {
        definirAberta(pergunta, pergunta === alvo);
    });

    if (rolar) alvo.scrollIntoView({ behavior: "smooth", block: "center" });

    return true;
}

perguntas.forEach(function (pergunta) {
    pergunta.querySelector(".pergunta-botao").addEventListener("click", function () {
        if (pergunta.classList.contains("aberta")) {
            definirAberta(pergunta, false);
        } else {
            abrirPergunta(pergunta.id, false);
        }
    });
});

/* os atalhos de cima (Trocas, Pedidos, Reembolso) abrem a pergunta certa */
document.querySelectorAll('.card-atalho[href^="#"]').forEach(function (atalho) {
    atalho.addEventListener("click", function (e) {
        const id = atalho.getAttribute("href").slice(1);

        if (abrirPergunta(id, true)) {
            e.preventDefault();
            history.replaceState(null, "", "#" + id);
        }
    });
});

/* chegou na página com #trocas, #pedido etc. no endereço */
function abrirPeloEndereco() {
    if (location.hash.length > 1) abrirPergunta(location.hash.slice(1), true);
}

window.addEventListener("hashchange", abrirPeloEndereco);
abrirPeloEndereco();

/* BUSCA DE PERGUNTAS */

function filtrarPerguntas() {
    const termos = normalizar(campoBusca.value).split(/\s+/).filter(Boolean);
    let visiveis = 0;

    perguntas.forEach(function (pergunta) {
        const texto = normalizar(pergunta.textContent);
        const combina = termos.every(function (termo) {
            return texto.includes(termo);
        });

        pergunta.hidden = !combina;
        if (combina) visiveis++;
    });

    semResultado.hidden = visiveis !== 0;
    tituloPerguntas.textContent = termos.length ? "Resultados da busca:" : "Perguntas Frequentes:";
}

campoBusca.addEventListener("input", filtrarPerguntas);

/* Enter abre a primeira pergunta encontrada */
campoBusca.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;

    e.preventDefault();

    const primeira = Array.from(perguntas).find(function (pergunta) {
        return !pergunta.hidden;
    });

    if (primeira && campoBusca.value.trim()) abrirPergunta(primeira.id, true);
});

/* "Tire suas dúvidas" (rodapé): leva até o campo de perguntas */
document.getElementById("btn-duvidas").addEventListener("click", function (e) {
    e.preventDefault();

    document.querySelector(".busca-ajuda").scrollIntoView({ behavior: "smooth", block: "center" });
    campoBusca.focus({ preventScroll: true });
});

/* CHAT (assistente simulado: responde por palavras-chave) */

const chat = document.getElementById("chat");
const chatMensagens = document.getElementById("chat-mensagens");
const chatSugestoes = document.getElementById("chat-sugestoes");
const chatForm = document.getElementById("chat-form");
const chatCampo = document.getElementById("chat-campo");
const btnChat = document.getElementById("btn-chat");
const btnFecharChat = document.getElementById("chat-fechar");

/* palavras-chave (sem acento) -> resposta curta + pergunta completa da página */
const RESPOSTAS_CHAT = [
    {
        palavras: ["cancel"],
        faq: "cancelamento",
        texto: "Você pode cancelar o pedido em Meus pedidos, desde que ele ainda não tenha sido enviado."
    },
    {
        palavras: ["troca", "trocar", "devol", "arrepend"],
        faq: "trocas",
        texto: "Dá para pedir troca ou devolução em Meus pedidos. O arrependimento vale por 7 dias corridos após receber o produto."
    },
    {
        palavras: ["reembolso", "vale", "estorno", "dinheiro de volta"],
        faq: "reembolso",
        texto: "O reembolso volta pela mesma forma de pagamento: Pix, estorno no cartão ou vale para nova compra."
    },
    {
        palavras: ["nota fiscal", "nfe", "nf-e", "danfe"],
        faq: "nota-fiscal",
        texto: "A nota fiscal é enviada para o seu e-mail e também fica nos detalhes do pedido, em Meus pedidos."
    },
    {
        palavras: ["nao recebi", "atras", "demor", "rastre", "entrega", "chegou"],
        faq: "pedido",
        texto: "Confira o prazo do frete e o código de rastreio em Meus pedidos. Se o prazo já passou, fale com a gente informando o número do pedido."
    },
    {
        palavras: ["pedido", "compra", "status"],
        faq: "pedidos",
        texto: "Você acompanha cada etapa da compra (recebido, pago, em separação, enviado e entregue) em Meus pedidos."
    },
    {
        palavras: ["e-mail", "email", "atendente", "humano", "pessoa"],
        email: true,
        texto: "Claro! Você pode escrever para a nossa equipe pelo formulário de e-mail."
    }
];

const SUGESTOES_CHAT = [
    "Trocas e devoluções",
    "Meus pedidos",
    "Reembolso",
    "Cancelar compra",
    "Falar por e-mail"
];

let chatIniciado = false;

function adicionarMensagem(texto, autor, acoes) {
    const mensagem = document.createElement("div");
    const balao = document.createElement("p");

    mensagem.className = "chat-msg msg-" + autor;
    balao.textContent = texto;
    mensagem.appendChild(balao);

    if (acoes && acoes.length) {
        const area = document.createElement("div");

        area.className = "chat-acoes";

        acoes.forEach(function (acao) {
            const botao = document.createElement("button");

            botao.type = "button";
            botao.textContent = acao.texto;
            botao.addEventListener("click", acao.aoClicar);
            area.appendChild(botao);
        });

        mensagem.appendChild(area);
    }

    chatMensagens.appendChild(mensagem);
    chatMensagens.scrollTop = chatMensagens.scrollHeight;
}

/* mostra "digitando..." por um instante antes da resposta */
function responderBot(texto, acoes) {
    const digitando = document.createElement("div");

    digitando.className = "chat-msg msg-bot msg-digitando";
    digitando.innerHTML = "<p><span></span><span></span><span></span></p>";
    chatMensagens.appendChild(digitando);
    chatMensagens.scrollTop = chatMensagens.scrollHeight;

    setTimeout(function () {
        digitando.remove();
        adicionarMensagem(texto, "bot", acoes);
    }, 700);
}

function acoesDeEmail() {
    return [{ texto: "Abrir formulário", aoClicar: abrirModalEmail }];
}

function enviarMensagemChat(texto) {
    const limpo = texto.trim();

    if (!limpo) return;

    adicionarMensagem(limpo, "usuario");

    const normal = normalizar(limpo);

    /* cumprimentos */
    if (/^(oi|ola|opa|bom dia|boa tarde|boa noite)\b/.test(normal)) {
        responderBot("Olá! Sobre o que você quer falar? Escolha um assunto abaixo ou escreva a sua dúvida.");
        return;
    }

    const resposta = RESPOSTAS_CHAT.find(function (item) {
        return item.palavras.some(function (palavra) {
            return normal.includes(palavra);
        });
    });

    if (!resposta) {
        responderBot(
            "Não encontrei essa resposta por aqui. Escolha um dos assuntos abaixo ou envie a sua dúvida por e-mail.",
            acoesDeEmail()
        );
        return;
    }

    if (resposta.email) {
        responderBot(resposta.texto, acoesDeEmail());
        return;
    }

    responderBot(resposta.texto, [{
        texto: "Ver resposta completa",
        aoClicar: function () {
            abrirPergunta(resposta.faq, true);

            /* no celular o chat cobre a tela: fecha para mostrar a resposta */
            if (window.innerWidth < 700) fecharChat();
        }
    }]);
}

function abrirChat() {
    chat.hidden = false;

    if (!chatIniciado) {
        chatIniciado = true;

        adicionarMensagem("Olá! Eu sou o assistente virtual da Force One Sports.", "bot");
        adicionarMensagem("Escolha um assunto abaixo ou escreva a sua dúvida.", "bot");

        SUGESTOES_CHAT.forEach(function (rotulo) {
            const botao = document.createElement("button");

            botao.type = "button";
            botao.textContent = rotulo;
            botao.addEventListener("click", function () {
                enviarMensagemChat(rotulo);
            });
            chatSugestoes.appendChild(botao);
        });
    }

    chatCampo.focus();
}

function fecharChat() {
    chat.hidden = true;
}

chatForm.addEventListener("submit", function (e) {
    e.preventDefault();

    enviarMensagemChat(chatCampo.value);
    chatCampo.value = "";
    chatCampo.focus();
});

btnFecharChat.addEventListener("click", function () {
    fecharChat();
    btnChat.focus({ preventScroll: true });
});

/* JANELA DE E-MAIL */

const EMAIL_ATENDIMENTO = "atendimento@forceonesports.com";

const modalEmail = document.getElementById("modal-email");
const formEmail = document.getElementById("form-email");
const sucessoEmail = document.getElementById("email-sucesso");
const campoNome = document.getElementById("email-nome");
const campoEmail = document.getElementById("email-endereco");
const campoAssunto = document.getElementById("email-assunto");
const campoMensagem = document.getElementById("email-mensagem");
const btnCopiar = document.getElementById("btn-copiar-email");

let focoAnterior = null;

function abrirModalEmail() {
    focoAnterior = document.activeElement;

    formEmail.hidden = false;
    sucessoEmail.hidden = true;
    modalEmail.hidden = false;
    document.body.classList.add("modal-aberto");

    campoNome.focus();
}

function fecharModalEmail() {
    modalEmail.hidden = true;
    document.body.classList.remove("modal-aberto");

    formEmail.reset();
    formEmail.querySelectorAll(".campo").forEach(function (campo) {
        mostrarErro(campo.querySelector("input, select, textarea"), "");
    });

    if (focoAnterior) focoAnterior.focus({ preventScroll: true });
}

function mostrarErro(campo, mensagem) {
    const caixa = campo.closest(".campo");

    caixa.classList.toggle("invalido", !!mensagem);
    caixa.querySelector(".erro").textContent = mensagem;
}

/* digitar de novo apaga o erro daquele campo */
[campoNome, campoEmail, campoAssunto, campoMensagem].forEach(function (campo) {
    campo.addEventListener("input", function () { mostrarErro(campo, ""); });
    campo.addEventListener("change", function () { mostrarErro(campo, ""); });
});

formEmail.addEventListener("submit", function (e) {
    e.preventDefault();

    let primeiroInvalido = null;

    function checar(campo, valido, mensagem) {
        mostrarErro(campo, valido ? "" : mensagem);

        if (!valido && !primeiroInvalido) primeiroInvalido = campo;
    }

    checar(campoNome, campoNome.value.trim().length >= 2, "Digite o seu nome.");
    checar(campoEmail, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(campoEmail.value.trim()), "Digite um e-mail válido.");
    checar(campoAssunto, campoAssunto.value !== "", "Escolha um assunto.");
    checar(campoMensagem, campoMensagem.value.trim().length >= 10, "Escreva a sua mensagem (mínimo de 10 letras).");

    if (primeiroInvalido) {
        primeiroInvalido.focus();
        return;
    }

    /* sem servidor, abrimos o app de e-mail do cliente com a mensagem pronta */
    const assunto = "[" + campoAssunto.value + "] Contato pelo site Force One Sports";
    const corpo = campoMensagem.value.trim() +
        "\n\n---\nNome: " + campoNome.value.trim() +
        "\nE-mail para resposta: " + campoEmail.value.trim();

    window.location.href = "mailto:" + EMAIL_ATENDIMENTO +
        "?subject=" + encodeURIComponent(assunto) +
        "&body=" + encodeURIComponent(corpo);

    formEmail.hidden = true;
    sucessoEmail.hidden = false;
    document.getElementById("email-sucesso-titulo").focus();
});

btnCopiar.addEventListener("click", function () {
    navigator.clipboard.writeText(EMAIL_ATENDIMENTO).then(function () {
        btnCopiar.textContent = "Copiado ✓";
    }).catch(function () {
        btnCopiar.textContent = EMAIL_ATENDIMENTO;
    });

    setTimeout(function () {
        btnCopiar.textContent = "Copiar endereço";
    }, 2500);
});

document.getElementById("modal-fechar").addEventListener("click", fecharModalEmail);
document.getElementById("btn-fechar-sucesso").addEventListener("click", fecharModalEmail);

/* clicar no fundo escuro fecha */
modalEmail.addEventListener("click", function (e) {
    if (e.target === modalEmail) fecharModalEmail();
});

/* Tab fica preso dentro da janela enquanto ela está aberta */
modalEmail.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;

    const focaveis = Array.from(modalEmail.querySelectorAll("button, input, select, textarea, [tabindex='-1']"))
        .filter(function (el) {
            return !el.closest("[hidden]") && el.tabIndex !== -1;
        });

    if (!focaveis.length) return;

    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];

    if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
    }
});

/* BOTÕES "ACESSAR O CHAT" E "ENVIAR E-MAIL" (e os links dentro da busca) */

document.addEventListener("click", function (e) {
    const gatilho = e.target.closest("[data-abrir]");

    if (!gatilho) return;

    e.preventDefault();

    if (gatilho.dataset.abrir === "chat") abrirChat();
    if (gatilho.dataset.abrir === "email") abrirModalEmail();
});

/* Esc fecha: janela de e-mail, depois chat, e os submenus */
document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;

    fecharCategorias();

    if (!modalEmail.hidden) {
        fecharModalEmail();
        return;
    }

    if (!chat.hidden && chat.contains(document.activeElement)) {
        fecharChat();
        btnChat.focus({ preventScroll: true });
        return;
    }

    if (document.activeElement && document.activeElement.closest(".categoria")) {
        document.activeElement.blur();
    }
});