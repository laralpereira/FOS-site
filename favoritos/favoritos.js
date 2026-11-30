
let botaoAbrir = document.querySelector(".menu");
let botaoFechar = document.getElementById("fechar-menu");
let menuLateral = document.getElementById("menu-lateral");

botaoAbrir.addEventListener("click", function() {

    menuLateral.classList.add("aberto");
    
});

botaoFechar.addEventListener("click", function() {

    menuLateral.classList.remove("aberto");

});
