// JavaScript para melhorar a acessibilidade
document.addEventListener('DOMContentLoaded', function() {
    // Foco automático no primeiro campo após carregamento
    const firstInput = document.getElementById('produto_servico');
    if (firstInput) {
        firstInput.focus();
    }

    // Formatação automática do campo valor
    const valorInput = document.getElementById('valor');
    valorInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/[^\d,.-]/g, '');
        // Permite apenas números, vírgula e ponto
        e.target.value = value;
    });

    // Validação em tempo real com feedback acessível
    const form = document.querySelector('form');
    const feedbackArea = document.getElementById('feedback-area');

    form.addEventListener('enviar', function(e) {
        e.preventDefault();
        
        // Validação básica
        const produto = document.getElementById('produto_servico').value.trim();
        const valor = document.getElementById('valor').value.trim();

        let errors = [];

        if (!produto) {
            errors.push('Nome do produto ou serviço é obrigatório');
        } else if (produto.length > 100) {
            errors.push('Nome do produto ou serviço deve ter no máximo 100 caracteres');
        }

        if (!valor) {
            errors.push('Valor é obrigatório');
        } else if (!/^\d+([.,]\d{2})?$/.test(valor)) {
            errors.push('Valor deve estar no formato correto (ex: 100,00 ou 100.00)');
        }

        if (errors.length > 0) {
            feedbackArea.innerHTML = `
                <div class="error-message" role="alert">
                    <strong>Erros encontrados:</strong>
                    <ul style="text-align: left; margin: 10px 0; padding-left: 20px;">
                        ${errors.map(error => `<li>${error}</li>`).join('')}
                    </ul>
                </div>
            `;
            
            // Foca no primeiro campo com erro
            if (!produto) {
                document.getElementById('produto_servico').focus();
            } else if (!valor || !/^\d+([.,]\d{2})?$/.test(valor)) {
                document.getElementById('valor').focus();
            }
            
            // Scroll para a mensagem de erro
            feedbackArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            form.submit();
            feedbackArea.innerHTML = `
                <div class="success-message" role="status">
                    <strong>Produto ou serviço cadastrado com sucesso!</strong>
                    <p>O item "${produto}" no valor de R$ ${valor} foi adicionado ao sistema.</p>
                </div>
            `;
            
            // Limpa o formulário após sucesso
            setTimeout(() => {
                form.reset();
                firstInput.focus();
            }, 2000);
        }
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