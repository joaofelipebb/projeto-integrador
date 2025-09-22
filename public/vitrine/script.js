document.addEventListener('DOMContentLoaded', function() {
    // Dados dos produtos/prestadores
    const produtos = [
        {
          nome: "João Silva",
          email: "joao@email.com",
          telefone: "(11) 99999-1111",
          categoria: "Manutenção",
          subcategoria: "Serviços Elétricos",
          valor: "R$ 150,00",
          avaliacao: "4.5"
        },
        {
          nome: "Maria Souza",
          email: "maria@email.com",
          telefone: "(11) 98888-2222",
          categoria: "Beleza",
          subcategoria: "Cabeleireira",
          valor: "R$ 80,00",
          avaliacao: "4.8"
        },
        {
          nome: "Carlos Pereira",
          email: "carlos@email.com",
          telefone: "(11) 97777-3333",
          categoria: "Reforma",
          subcategoria: "Serviços de Pintura",
          valor: "R$ 500,00",
          avaliacao: "4.7"
        }
    ];

    const lista = document.getElementById("produtos-lista");

    // Verifica se a lista de produtos existe na página antes de continuar
    if (lista) {
        produtos.forEach(prod => {
            const card = document.createElement("div");
            card.className = "produto-card";
            card.innerHTML = `
              <div>
                  <h4>${prod.subcategoria}</h4>
                  <p><strong>Prestador:</strong> ${prod.nome}</p>
                  <p><strong>Contato:</strong> ${prod.telefone} | ${prod.email}</p>
                  <p><strong>Categoria:</strong> ${prod.categoria}</p>
                  <p><strong>Valor:</strong> ${prod.valor}</p>
                  <p><strong>Avaliação:</strong> ⭐ ${prod.avaliacao}</p>
              </div>
              <button class="action-btn">Entrar em Contato</button>
            `;
            lista.appendChild(card);
        });
    }
    
    // Adiciona funcionalidade ao link "Voltar"
    const backLink = document.querySelector('.back-link');
    if (backLink) {
        backLink.addEventListener('click', function(e) {
            e.preventDefault(); // Impede a navegação padrão do link
            alert('Link para painel de controle');
            // Em uma aplicação real, você usaria:
            // window.location.href = '/dashboard.html';
        });
    }
});