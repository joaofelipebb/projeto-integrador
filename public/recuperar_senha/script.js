// Função para gerenciar acessibilidade do campo de data de nascimento
function toggleDataNascimento() {
    const tipoUsuario = document.querySelector('select[name="tipo_usuario"]').value;
    const dataNascimentoGroup = document.getElementById('data_nascimento_group');
    const dataNascimentoInput = document.getElementById('data_nascimento');
    const dataNascimentoLabel = document.getElementById('data_nascimento_label');

    if (tipoUsuario === 'morador') {
        dataNascimentoGroup.classList.remove('hidden-accessible');
        dataNascimentoGroup.classList.add('show');
        dataNascimentoInput.required = true;
        dataNascimentoInput.setAttribute('aria-hidden', 'false');
        dataNascimentoLabel.classList.add('required');

        // Anuncia mudança para leitores de tela
        announceToScreenReader('Campo de data de nascimento agora é obrigatório');
    } else {
        dataNascimentoGroup.classList.add('hidden-accessible');
        dataNascimentoGroup.classList.remove('show');
        dataNascimentoInput.required = false;
        dataNascimentoInput.value = '';
        dataNascimentoInput.setAttribute('aria-hidden', 'true');
        dataNascimentoLabel.classList.remove('required');

        if (tipoUsuario === 'prestador') {
            announceToScreenReader('Campo de data de nascimento não é necessário para fornecedores');
        }
    }
}

// Função para anunciar informações para leitores de tela
function announceToScreenReader(message) {
    const announcement = document.getElementById('sr-announcement');
    announcement.textContent = message;

    // Limpa a mensagem após um tempo para não poluir o leitor de tela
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
            errorElement.textContent = field.validationMessage;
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

// Inicialização quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    // Configura estado inicial
    const dataNascimentoGroup = document.getElementById('data_nascimento_group');
    const dataNascimentoInput = document.getElementById('data_nascimento');

    if (dataNascimentoGroup && dataNascimentoInput) {
        dataNascimentoGroup.classList.add('hidden-accessible');
        dataNascimentoInput.setAttribute('aria-hidden', 'true');
    }

    // Adiciona listeners de validação
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
            if (input.getAttribute('aria-invalid') === 'true') {
                validateField(input);
            }
        });
    });

    // Foco no primeiro elemento do formulário
    const tipoUsuarioSelect = document.querySelector('select[name="tipo_usuario"]');
    if (tipoUsuarioSelect) {
        tipoUsuarioSelect.focus();
    }

    // JavaScript para a funcionalidade de acessibilidade
    const acessibilityBox = document.getElementById("acessibilityBox");
    if (acessibilityBox) {
        const toggleButton = acessibilityBox.querySelector(".acessibility-toggle-btn");
        const zoomInBtn = document.getElementById("zoomInBtn");
        const zoomOutBtn = document.getElementById("zoomOutBtn");

        let zoomLevel = 1.0;

        function adjustZoom(factor) {
            zoomLevel = Math.max(0.8, Math.min(2.0, zoomLevel + factor));
            document.body.style.fontSize = `${zoomLevel * 100}%`;
        }

        if (toggleButton) {
            toggleButton.addEventListener("click", function() {
                const isExpanded = this.getAttribute("aria-expanded") === "true" || false;
                this.setAttribute("aria-expanded", !isExpanded);
                acessibilityBox.classList.toggle("active");
            });
        }

        if (zoomInBtn) {
            zoomInBtn.addEventListener("click", function() {
                adjustZoom(0.2);
            });
        }

        if (zoomOutBtn) {
            zoomOutBtn.addEventListener("click", function() {
                adjustZoom(-0.2);
            });
        }
    }
});