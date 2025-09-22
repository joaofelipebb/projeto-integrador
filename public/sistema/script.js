// Função para anunciar informações para leitores de tela
function announceToScreenReader(message) {
    const announcement = document.getElementById('sr-announcement');
    if (announcement) {
        announcement.textContent = message;
        
        // Limpa a mensagem após um tempo
        setTimeout(() => {
            announcement.textContent = '';
        }, 3000);
    }
}

// Inicialização quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    // Anuncia que o dashboard foi carregado
    announceToScreenReader('Dashboard carregado. Use Tab para navegar pelos botões.');

    // Adiciona eventos de teclado para melhor acessibilidade
    const botoes = document.querySelectorAll('.botao');
    botoes.forEach(botao => {
        botao.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click(); // Simula o clique no botão
            }
        });
    });

    // Adiciona a confirmação de saída para o botão de logout
    const logoutButton = document.querySelector('.botao-sair');
    if (logoutButton) {
        logoutButton.addEventListener('click', function(e) {
            const confirmation = confirm('Tem certeza que deseja sair do sistema?');
            if (!confirmation) {
                e.preventDefault(); // Cancela a navegação se o usuário clicar em "Cancelar"
            }
        });
    }
});