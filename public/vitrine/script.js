let zoomLevel = 1.0;

function ajustarZoom(factor) {
    zoomLevel = Math.max(0.8, Math.min(2.0, zoomLevel + factor));
    document.body.style.zoom = zoomLevel
}

function inicializarAcessibilidade() {
    const acessibilityBox = document.getElementById("acessibilityBox");
    const toggleButton = document.querySelector(".acessibility-toggle-btn");
    const zoomInBtn = document.getElementById("zoomInBtn");
    const zoomOutBtn = document.getElementById("zoomOutBtn");

    console.log("acessibilityBox:", acessibilityBox);
    console.log("toggleButton:", toggleButton);
    console.log("zoomInBtn:", zoomInBtn);
    console.log("zoomOutBtn:", zoomOutBtn);
    
    toggleButton.addEventListener("click", function() {
        const isExpanded = this.getAttribute("aria-expanded") === "true" || false;
        this.setAttribute("aria-expanded", !isExpanded);
        acessibilityBox.classList.toggle("active");
    });
    
    zoomInBtn.addEventListener("click", function() {
        ajustarZoom(0.2);
    });
    
    zoomOutBtn.addEventListener("click", function() {
        ajustarZoom(-0.2);
    });
}

function inicializarPesquisa() {
    const searchInput = document.getElementById("searchInput");
    const produtosLista = document.getElementById("produtos-lista");
    
    if (searchInput && produtosLista) {
        searchInput.addEventListener("input", function(e) {
            const searchTerm = e.target.value.toLowerCase().trim();
            const produtoCards = produtosLista.querySelectorAll(".produto-card");
            
            produtoCards.forEach(card => {
                const cardText = card.textContent.toLowerCase();
                
                if (cardText.includes(searchTerm)) {
                    card.style.display = "";
                } else {
                    card.style.display = "none";
                }
            });
        });
    }
}

// Apenas a inicialização dentro do DOMContentLoaded
document.addEventListener("DOMContentLoaded", function() {
    // renderizarProdutos();
    inicializarAcessibilidade();
    inicializarPesquisa();
});