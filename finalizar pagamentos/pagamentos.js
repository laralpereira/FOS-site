let botaoAbrir = document.querySelector(".menu");
let botaoFechar = document.getElementById("fechar-menu");
let menuLateral = document.getElementById("menu-lateral");

botaoAbrir.addEventListener("click", function() {

    menuLateral.classList.add("aberto");
    
});

botaoFechar.addEventListener("click", function() {

    menuLateral.classList.remove("aberto");

});

/* FINALIZAR COMPRA COM CARTÃO */

const formularioCartao = document.querySelector(".form-cartao");

formularioCartao.addEventListener("submit", function(event) {

    event.preventDefault();

    const confirmar = confirm("Deseja confirmar o pagamento com cartão?");

    if (confirmar) {
        alert("Compra confirmada! Obrigada por comprar na Force One Sport.");

        window.location.href = "../pagamento finalizado/pfinalizado.html";
    }

});


/* FINALIZAR COMPRA COM PIX */

const botaoPix = document.querySelector(".btn-pix");

botaoPix.addEventListener("click", function() {

    const confirmar = confirm("Deseja finalizar sua compra com PIX?");

    if (confirmar) {
        alert("Compra encaminhada para pagamento via PIX!");

        window.location.href = "../pagamento finalizado/pfinalizado.html";
    }

});


/* ALTERAR ENDEREÇO */

const botaoEndereco = document.querySelector(".btn-endereco");
const enderecoTexto = document.querySelector("#endereco-atual");

botaoEndereco.addEventListener("click", function() {

    const novoEndereco = prompt("Digite seu novo endereço de entrega:");

    if (novoEndereco && novoEndereco.trim() !== "") {

        enderecoTexto.textContent = novoEndereco;

        alert("Endereço de entrega atualizado!");

    }

});

