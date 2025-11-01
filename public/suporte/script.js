// ==========================================
// GERENCIAMENTO DE ABAS
// ==========================================
document.addEventListener('DOMContentLoaded', async function() {
const moradorTab = document.getElementById('morador-tab');
const prestadorTab = document.getElementById('prestador-tab');
const moradorContent = document.getElementById('morador-content');
const prestadorContent = document.getElementById('prestador-content');

moradorTab.addEventListener('click', () => {
    moradorTab.classList.add('active');
    prestadorTab.classList.remove('active');
    moradorContent.classList.add('active');
    prestadorContent.classList.remove('active');
    
    moradorTab.setAttribute('aria-selected', 'true');
    prestadorTab.setAttribute('aria-selected', 'false');
    moradorTab.setAttribute('tabindex', '0');
    prestadorTab.setAttribute('tabindex', '-1');
});

prestadorTab.addEventListener('click', () => {
    prestadorTab.classList.add('active');
    moradorTab.classList.remove('active');
    prestadorContent.classList.add('active');
    moradorContent.classList.remove('active');
    
    prestadorTab.setAttribute('aria-selected', 'true');
    moradorTab.setAttribute('aria-selected', 'false');
    prestadorTab.setAttribute('tabindex', '0');
    moradorTab.setAttribute('tabindex', '-1');
});

// ==========================================
// GERENCIAMENTO DE FAQ
// ==========================================
const faqQuestions = document.querySelectorAll('.faq-question');

faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
        const answer = question.nextElementSibling;
        const isExpanded = question.getAttribute('aria-expanded') === 'true';
        
        if (isExpanded) {
            answer.style.height = '0';
            answer.style.padding = '0 15px';
            question.setAttribute('aria-expanded', 'false');
        } else {
            answer.style.height = answer.scrollHeight + 'px';
            answer.style.padding = '15px';
            question.setAttribute('aria-expanded', 'true');
        }
    });
});

// ==========================================
// ENVIO DE FORMULÁRIO - MORADOR
// ==========================================
const contactFormMorador = document.getElementById('contact-form-morador');

if (contactFormMorador) {
    contactFormMorador.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = contactFormMorador.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        const formData = {
            tipo_usuario: 'morador',
            nome: document.getElementById('nome_morador').value,
            email: document.getElementById('email_morador').value,
            mensagem: document.getElementById('mensagem_morador').value
        };

        try {
            const response = await fetch('/suporte/enviar', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.status === 'success') {
                alert('✅ ' + result.message);
                contactFormMorador.reset();
            } else {
                alert('❌ ' + result.message);
            }

        } catch (error) {
            console.error('Erro:', error);
            alert('❌ Erro de rede. Verifique sua conexão e tente novamente.');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

// ==========================================
// ENVIO DE FORMULÁRIO - PRESTADOR
// ==========================================
const contactFormPrestador = document.getElementById('contact-form-prestador');

if (contactFormPrestador) {
    contactFormPrestador.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = contactFormPrestador.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        const formData = {
            tipo_usuario: 'prestador',
            nome: document.getElementById('nome_prestador').value,
            email: document.getElementById('email_prestador').value,
            mensagem: document.getElementById('mensagem_prestador').value
        };

        try {
            const response = await fetch('/suporte/enviar', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.status === 'success') {
                alert('✅ ' + result.message);
                contactFormPrestador.reset();
            } else {
                alert('❌ ' + result.message);
            }

        } catch (error) {
            console.error('Erro:', error);
            alert('❌ Erro de rede. Verifique sua conexão e tente novamente.');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

// ==========================================
// ACESSIBILIDADE - ZOOM E DESCRIÇÃO
// ==========================================
const acessibilityBox = document.getElementById('acessibilityBox');
const acessibilityToggleBtn = document.querySelector('.acessibility-toggle-btn');
const zoomInBtn = document.getElementById('zoomInBtn');
const zoomOutBtn = document.getElementById('zoomOutBtn');

let currentZoom = 100;

acessibilityToggleBtn.addEventListener('click', () => {
    acessibilityBox.classList.toggle('active');
    const isExpanded = acessibilityBox.classList.contains('active');
    acessibilityToggleBtn.setAttribute('aria-expanded', isExpanded);
});

zoomInBtn.addEventListener('click', () => {
    if (currentZoom < 150) {
        currentZoom += 10;
        document.body.style.zoom = `${currentZoom}%`;
    }
});

zoomOutBtn.addEventListener('click', () => {
    if (currentZoom > 50) {
        currentZoom -= 10;
        document.body.style.zoom = `${currentZoom}%`;
    }
});
})