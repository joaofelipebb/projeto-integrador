// Função para anunciar informações para leitores de tela
function announceToScreenReader(message) {
    const announcement = document.getElementById('sr-announcement');
    announcement.textContent = message;
    
    // Limpa a mensagem após um tempo
    setTimeout(() => {
        announcement.textContent = '';
    }, 3000);
}

// Validação em tempo real acessível
function validateField(field) {
    const isValid = field.checkValidity();
    const errorElement = document.getElementById(field.name + '_error');
    
    if (!isValid && field.value.length > 0) {
        if (errorElement) {
            errorElement.textContent = field.validationMessage || 'Código deve ter exatamente 6 dígitos numéricos';
            errorElement.setAttribute('aria-live', 'polite');
            errorElement.style.display = 'block';
        }
        field.setAttribute('aria-invalid', 'true');
    } else {
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
        field.setAttribute('aria-invalid', 'false');
    }
}

// Função para formatar entrada de código
function formatCode(input) {
    // Remove caracteres não numéricos
    let value = input.value.replace(/\D/g, '');
    
    // Limita a 6 dígitos
    if (value.length > 6) {
        value = value.substring(0, 6);
    }
    
    input.value = value;
    
    // Valida em tempo real
    validateField(input);
    
    // Anuncia quando completo
    if (value.length === 6) {
        announceToScreenReader('Código de 6 dígitos inserido. Pressione Enter ou clique em Verificar para continuar.');
    }
}

// Inicialização quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    const codigoInput = document.getElementById('codigo');
    const form = document.getElementById('verificar-form');
    
    // Foco no campo de código
    codigoInput.focus();
    
    // Adiciona listeners
    codigoInput.addEventListener('input', () => formatCode(codigoInput));
    codigoInput.addEventListener('blur', () => validateField(codigoInput));
    
    // Adiciona listener para o formulário
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const container = document.querySelector('.container');
        container.classList.add('loading');
        
        // Simulação de verificação
        setTimeout(() => {
            container.classList.remove('loading');
            const isCodeValid = codigoInput.value === '123456'; // Código de teste
            const feedbackDiv = document.createElement('div');
            
            feedbackDiv.classList.add('message');
            feedbackDiv.classList.add(isCodeValid ? 'success' : 'error');
            feedbackDiv.textContent = isCodeValid ? 'Código verificado com sucesso! Redirecionando...' : 'Código incorreto. Tente novamente.';
            
            const existingMessage = document.querySelector('.message');
            if (existingMessage) {
                existingMessage.remove();
            }
            form.parentElement.insertBefore(feedbackDiv, form);

            if (isCodeValid) {
                announceToScreenReader('Código verificado com sucesso. Redirecionando.');
                // Em um caso real, você faria o redirecionamento aqui:
                // window.location.href = "cad_nov_senha.html"; 
            } else {
                announceToScreenReader('Código incorreto. Por favor, tente novamente.');
            }
            
            // Remove a mensagem após alguns segundos
            setTimeout(() => {
               if (feedbackDiv.parentElement) {
                   feedbackDiv.remove();
               }
            }, 5000);

        }, 2000);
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