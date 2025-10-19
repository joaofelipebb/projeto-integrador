const submitBtn = document.querySelector('.submit-button');

// Validação em tempo real e feedback de acessibilidade
document.querySelectorAll('.input-field').forEach(input => {
    const errorMsg = input.parentElement.querySelector('.error-message');
    
    // Validação do e-mail em função separada
    if (input.id === 'email') {
        return; // Pula o email
    }
    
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
    e.preventDefault();
    
    let isValid = true;
    const requiredFields = this.querySelectorAll('[required]');
    
    // Verifica campos obrigatórios
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.setAttribute('aria-invalid', 'true');
            const errorMsg = field.parentElement.querySelector('.error-message');
            if (errorMsg) {
                errorMsg.textContent = field.previousElementSibling?.textContent?.includes('E-mail') 
                    ? 'Por favor, informe um e-mail válido'
                    : `Por favor, preencha este campo`;
                errorMsg.style.color = '#dc3545';
                errorMsg.style.display = 'block';
            }
            isValid = false;
        }
    });
    
    // Verifica se o email está com erro (duplicado)
    const emailField = document.getElementById('email');
    if (emailField && emailField.getAttribute('aria-invalid') === 'true') {
        isValid = false;
        
        const errorMsg = emailField.parentElement.querySelector('.error-message');
        if (errorMsg && errorMsg.style.display === 'none') {
            errorMsg.textContent = 'Este email já está cadastrado.';
            errorMsg.style.color = '#dc3545';
            errorMsg.style.display = 'block';
        }
    }

    if (isValid) {
        // Remove o alert ou personalize
        submitBtn.textContent = 'Cadastrando...';
        submitBtn.disabled = true;
        this.submit();
    } else {
        // Focar no primeiro campo com erro
        const firstError = this.querySelector('[aria-invalid="true"]');
        if (firstError) {
            firstError.focus();
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
});

// Verificação de email em tempo real
const emailInput = document.getElementById('email');
let emailCheckTimeout;

emailInput.addEventListener('input', function() {
    clearTimeout(emailCheckTimeout);
    
    const email = this.value.trim();
    const errorMsg = this.parentElement.querySelector('.error-message');
    
    this.classList.remove('checking');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        this.setAttribute('aria-invalid', 'false');
        this.style.borderColor = '#6c757d';
        if (errorMsg) {
            errorMsg.style.display = 'none';
        }
        return;
    }
    
    this.classList.add('checking');
    
    emailCheckTimeout = setTimeout(async () => {
        try {
            const response = await fetch('/check-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email: email })
            });

            emailInput.classList.remove('checking');
            
            const data = await response.json();
            
            if (!data.available) {
                emailInput.setAttribute('aria-invalid', 'true');
                emailInput.style.borderColor = '#dc3545';
                if (errorMsg) {
                    errorMsg.textContent = '❌ Este email já está cadastrado. Tente fazer login.';
                    errorMsg.style.display = 'block';
                }
            } else {
                emailInput.setAttribute('aria-invalid', 'false');
                emailInput.style.borderColor = '#28a745';
                if (errorMsg) {
                    errorMsg.textContent = '✓ Email disponível';
                    errorMsg.style.display = 'block';
                    errorMsg.style.color = '#28a745';
                }
                
                // Remove a mensagem de sucesso após 3 segundos
                setTimeout(() => {
                    if (errorMsg.style.color === 'rgb(40, 167, 69)') {
                        errorMsg.style.display = 'none';
                    }
                }, 3000);
            }
        } catch (error) {
            emailInput.classList.remove('checking');
            console.error('Erro ao verificar email:', error);
            if (errorMsg) {
                errorMsg.textContent = '⚠️ Não foi possível verificar o email. Tente novamente.';
                errorMsg.style.display = 'block';
                errorMsg.style.color = '#ffc107';
            }
        }
    }, 500);
});

// Reseta a cor da mensagem quando o usuário começa a digitar de novo
emailInput.addEventListener('focus', function() {
    const errorMsg = this.parentElement.querySelector('.error-message');
    if (errorMsg && errorMsg.style.color === 'rgb(40, 167, 69)') {
        errorMsg.style.display = 'none';
        errorMsg.style.color = '#dc3545';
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