let zoomLevel = 1.0;

function ajustarZoom(factor) {
    zoomLevel = Math.max(0.8, Math.min(2.0, zoomLevel + factor));
    document.body.style.zoom = zoomLevel;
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
    
    if (toggleButton) {
        toggleButton.addEventListener("click", function() {
            const isExpanded = this.getAttribute("aria-expanded") === "true" || false;
            this.setAttribute("aria-expanded", !isExpanded);
            acessibilityBox.classList.toggle("active");
        });
    }
    
    if (zoomInBtn) {
        zoomInBtn.addEventListener("click", function() {
            ajustarZoom(0.2);
        });
    }
    
    if (zoomOutBtn) {
        zoomOutBtn.addEventListener("click", function() {
            ajustarZoom(-0.2);
        });
    }
}

function inicializarPesquisa() {
    const searchInput = document.getElementById("searchInput");
    const produtosLista = document.getElementById("produtos-lista");
    
    if (searchInput && produtosLista) {
        
        const produtoCards = produtosLista.querySelectorAll(".produto-card");
        const userType = document.querySelector('meta[name="user-type"]').content;

        if (userType === 'Prestador'){
            produtoCards.forEach(card => {
                    console.log(card)
                    let editBtn = document.createElement('a');
                    let iconEdit = document.createElement('i');
                    editBtn.setAttribute('href',`/update_prod_serv?id_servicos=${card.dataset.id_servicos}`);
                    editBtn.setAttribute('class','editBtn');
                    iconEdit.setAttribute('class',"bi bi-pencil-square");
                    editBtn.appendChild(iconEdit)
                    card.prepend(editBtn);
                })
            };

        searchInput.addEventListener("input", function(e) {
            const searchTerm = e.target.value.toLowerCase().trim();
            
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

function verificarTipoUsuario() {
    // Verifica se existe a variável user no contexto (passada pelo EJS)
    // Assumindo que o user.tipo está disponível globalmente ou pode ser acessado
    
    // Opção 1: Se o tipo de usuário está em um elemento hidden na página
    const userTypeElement = document.getElementById("user-type");
    const userType = userTypeElement ? userTypeElement.value : null;
    
    // Opção 2: Se você passar o tipo via data-attribute no body ou outro elemento
    // const userType = document.body.dataset.userType;
    
    console.log("Tipo de usuário detectado:", userType);
    
    // Se for fornecedor, desabilita os botões de contato
    if (userType === 'Fornecedor' || userType === 'fornecedor') {
        desabilitarBotoesContato();
    }
}

function desabilitarBotoesContato() {
    const botoesContato = document.querySelectorAll(".action-btn");
    
    botoesContato.forEach(botao => {
        // Verifica se é um botão de "Entrar em Contato"
        if (botao.textContent.includes("Entrar em Contato")) {
            // Ocultar completamente o botão
            botao.style.display = "none";
        }
    });
}

// Inicialização quando o DOM estiver pronto
document.addEventListener("DOMContentLoaded", function() {
    inicializarAcessibilidade();
    inicializarPesquisa();
    verificarTipoUsuario();
});
