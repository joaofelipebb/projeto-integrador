// Função para anunciar informações para leitores de tela
function announceToScreenReader(message) {
    const announcement = document.getElementById('sr-announcement');
    announcement.textContent = message;
    
    // Limpa a mensagem após um tempo
    setTimeout(() => {
        announcement.textContent = '';
    }, 3000);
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
                this.click();
            }
        });
    });

    // JavaScript para a funcionalidade de acessibilidade
    const acessibilityBox = document.getElementById("acessibilityBox");
    const toggleButton = acessibilityBox.querySelector(".acessibility-toggle-btn");
    const zoomInBtn = document.getElementById("zoomInBtn");
    const zoomOutBtn = document.getElementById("zoomOutBtn");

    let zoomLevel = 1.0;

    function adjustZoom(factor) {
        zoomLevel = Math.max(0.8, Math.min(2.0, zoomLevel + factor));
        document.body.style.fontSize = `${zoomLevel * 100}%`;
    }

    toggleButton.addEventListener("click", function() {
        const isExpanded = this.getAttribute("aria-expanded") === "true" || false;
        this.setAttribute("aria-expanded", !isExpanded);
        acessibilityBox.classList.toggle("active");
    });

    zoomInBtn.addEventListener("click", function() {
        adjustZoom(0.2);
    });

    zoomOutBtn.addEventListener("click", function() {
        adjustZoom(-0.2);
    });
});