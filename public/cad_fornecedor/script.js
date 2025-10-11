// Validação em tempo real e feedback de acessibilidade
document.querySelectorAll('.input-field').forEach(input => {
    const errorMsg = input.parentElement.querySelector('.error-message');
    
    input.addEventListener('blur', function() {
        if (this.hasAttribute('required') && !this.value.trim()) {
            this.setAttribute('aria-invalid', 'true');
            if (errorMsg) {
                errorMsg.style.display = 'block';
            }
        } else {
            this.setAttribute('aria-invalid', 'false');
            if (errorMsg) {
                errorMsg.style.display = 'none';
            }
        }
    });

    input.addEventListener('input', function() {
        if (this.value.trim() && errorMsg) {
            errorMsg.style.display = 'none';
            this.setAttribute('aria-invalid', 'false');
        }
    });
});

// Contador de caracteres para textarea
const textarea = document.getElementById('descricao');
const counterDiv = document.createElement('div');
counterDiv.setAttribute('aria-live', 'polite');
counterDiv.className = 'field-instruction';
counterDiv.style.textAlign = 'right';
textarea.parentElement.appendChild(counterDiv);

function updateCounter() {
    const remaining = 500 - textarea.value.length;
    counterDiv.textContent = `${remaining} caracteres restantes`;
    
    if (remaining < 50) {
        counterDiv.style.color = '#dc3545';
    } else {
        counterDiv.style.color = '#6c757d';
    }
}

textarea.addEventListener('input', updateCounter);
updateCounter();

// Validação de formulário
document.querySelector('form').addEventListener('submit', function(e) {
    const form = document.querySelector('form');
    e.preventDefault();
    
    let isValid = true;
    const requiredFields = this.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.setAttribute('aria-invalid', 'true');
            const errorMsg = field.parentElement.querySelector('.error-message');
            if (errorMsg) {
                errorMsg.style.display = 'block';
            }
            isValid = false;
        }
    });

    if (isValid) {
        alert('Formulário preenchido corretamente! Usuário cadastrado.');
        form.submit();
    } else {
        // Focar no primeiro campo com erro
        const firstError = this.querySelector('[aria-invalid="true"]');
        if (firstError) {
            firstError.focus();
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
});

// Anuncio de navegação por teclado
document.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
    }
});

document.addEventListener('mousedown', function() {
    document.body.classList.remove('keyboard-navigation');
});

// JavaScript para a funcionalidade de acessibilidade
document.addEventListener('DOMContentLoaded', function() {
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