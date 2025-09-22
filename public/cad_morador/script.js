// Validação e acessibilidade em JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const form = document.querySelector('form');
    const inputs = document.querySelectorAll('.form-input, .date-field, .select-field');
    const radioGroups = document.querySelectorAll('[role="radiogroup"]');

    // Função para mostrar mensagem de erro
    function showError(input, message) {
        const errorElement = document.getElementById(input.getAttribute('aria-describedby').split(' ')[0]);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.setAttribute('aria-live', 'assertive');
        }
        input.setAttribute('aria-invalid', 'true');
    }

    // Função para limpar erro
    function clearError(input) {
        const errorElement = document.getElementById(input.getAttribute('aria-describedby').split(' ')[0]);
        if (errorElement) {
            errorElement.textContent = '';
        }
        input.setAttribute('aria-invalid', 'false');
    }

    // Validação em tempo real
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });

        input.addEventListener('input', function() {
            if (this.getAttribute('aria-invalid') === 'true') {
                validateField(this);
            }
        });
    });

    // Função de validação individual de campos
    function validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let message = '';

        if (field.hasAttribute('required') && !value) {
            isValid = false;
            message = 'Este campo é obrigatório';
        } else if (field.type === 'email' && value && !isValidEmail(value)) {
            isValid = false;
            message = 'Por favor, insira um e-mail válido';
        } else if (field.type === 'tel' && value && !isValidPhone(value)) {
            isValid = false;
            message = 'Por favor, insira um telefone válido';
        } else if (field.name === 'senha' && value && value.length < 6) {
            isValid = false;
            message = 'A senha deve ter pelo menos 6 caracteres';
        }

        if (isValid) {
            clearError(field);
        } else {
            showError(field, message);
        }

        return isValid;
    }

    // Validação de e-mail
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Validação de telefone
    function isValidPhone(phone) {
        const phoneRegex = /^[\(\)\s\-\+\d]{10,}$/;
        return phoneRegex.test(phone);
    }

    // Validação do formulário no envio
    form.addEventListener('submit', function(e) {
        let isFormValid = true;

        // Validar todos os campos
        inputs.forEach(input => {
            if (!validateField(input)) {
                isFormValid = false;
            }
        });

        // Validar grupos de radio
        radioGroups.forEach(group => {
            const radios = group.querySelectorAll('input[type="radio"]');
            const isChecked = Array.from(radios).some(radio => radio.checked);
            
            if (!isChecked) {
                const errorId = group.getAttribute('aria-describedby');
                const errorElement = document.getElementById(errorId);
                if (errorElement) {
                    errorElement.textContent = 'Por favor, selecione uma opção';
                    errorElement.setAttribute('aria-live', 'assertive');
                }
                isFormValid = false;
            }
        });

        if (!isFormValid) {
            e.preventDefault();
            // Focar no primeiro campo com erro
            const firstError = document.querySelector('[aria-invalid="true"]');
            if (firstError) {
                firstError.focus();
            }
        }
    });

    // Melhorias de navegação por teclado
    document.addEventListener('keydown', function(e) {
        // Esc para limpar campo focado
        if (e.key === 'Escape' && document.activeElement.classList.contains('form-input')) {
            document.activeElement.value = '';
        }
    });

    // Anunciar mudanças importantes para leitores de tela
    const submitButton = document.querySelector('.submit-button');
    submitButton.addEventListener('click', function() {
        this.setAttribute('aria-pressed', 'true');
        setTimeout(() => {
            this.removeAttribute('aria-pressed');
        }, 100);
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