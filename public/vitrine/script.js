// Dados dos prestadores de serviço
// const produtos = [
//     {
//       nome: "João Silva",
//       email: "joao@email.com",
//       telefone: "(11) 99999-1111",
//       categoria: "Manutenção",
//       subcategoria: "Serviços Elétricos",
//       valor: "R$ 150,00",
//       avaliacao: "4.5"
//     },
//     {
//       nome: "Maria Souza",
//       email: "maria@email.com",
//       telefone: "(11) 98888-2222",
//       categoria: "Beleza",
//       subcategoria: "Cabeleireira",
//       valor: "R$ 80,00",
//       avaliacao: "4.8"
//     },
//     {
//       nome: "Carlos Pereira",
//       email: "carlos@email.com",
//       telefone: "(11) 97777-3333",
//       categoria: "Reforma",
//       subcategoria: "Serviços de Pintura",
//       valor: "R$ 500,00",
//       avaliacao: "4.7"
//     }
// ];

let zoomLevel = 1.0;

// function renderizarProdutos() {
//     const lista = document.getElementById("produtos-lista");
    
//     produtos.forEach(prod => {
//         card.className = "produto-card";
       
//         const buttonText = `Entrar em contato com ${prod.nome}, prestador de ${prod.subcategoria}`;
       
//         card.innerHTML = `
//           <div>
//               <h4>${prod.subcategoria}</h4>
//               <p><strong>Prestador:</strong> ${prod.nome}</p>
//               <p><strong>Contato:</strong> ${prod.telefone} | ${prod.email}</p>
//               <p><strong>Categoria:</strong> ${prod.categoria}</p>
//               <p><strong>Valor:</strong> ${prod.valor}</p>
//               <p><strong>Avaliação:</strong> <span role="img" aria-label="Avaliação de ${prod.avaliacao} de 5 estrelas">⭐</span> ${prod.avaliacao}</p>
//           </div>
//           <button class="action-btn" aria-label="${buttonText}">Entrar em Contato</button>
//         `;
//         lista.appendChild(card);
//     });
// }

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

// Apenas a inicialização dentro do DOMContentLoaded
document.addEventListener("DOMContentLoaded", function() {
    // renderizarProdutos();
    inicializarAcessibilidade();
});