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
    const searchInput = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search");
    const cards = document.querySelectorAll(".produto-card");
    
    searchInput.addEventListener("input", function() {
        const termo = this.value.toLowerCase().trim();
        
        clearBtn.classList.toggle("active", termo.length > 0);
        
        cards.forEach(card => {
            const texto = card.textContent.toLowerCase();
            if (texto.includes(termo)) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }
        });
    });
    
    clearBtn.addEventListener("click", function() {
        searchInput.value = "";
        clearBtn.classList.remove("active");
        cards.forEach(card => card.style.display = "");
        searchInput.focus();
    });
}

// Apenas a inicialização dentro do DOMContentLoaded
document.addEventListener("DOMContentLoaded", function() {
    // renderizarProdutos();
    inicializarAcessibilidade();
});