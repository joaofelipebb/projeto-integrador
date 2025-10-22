// JavaScript para melhorar a acessibilidade
document.addEventListener('DOMContentLoaded', function() {
    // Foco automático no primeiro campo após carregamento
    const firstInput = document.getElementById('prestador_id');
    if (firstInput) {
        firstInput.focus();
    }

    // Validação em tempo real com feedback acessível
    const form = document.querySelector('form');
    const feedbackArea = document.getElementById('feedback-area');

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validação básica
        const prestador = document.getElementById('prestador_id').value;
        const dataInicio = document.getElementById('data_inicio').value;
        const dataFim = document.getElementById('data_fim').value;
        const nota = document.querySelector('input[name="nota"]:checked');

        let errors = [];

        if (!prestador) errors.push('Prestador deve ser selecionado');
        if (!dataInicio) errors.push('Data de início é obrigatória');
        if (!dataFim) errors.push('Data de término é obrigatória');
        if (!nota) errors.push('Nota de avaliação é obrigatória');

        if (dataInicio && dataFim && new Date(dataInicio) > new Date(dataFim)) {
            errors.push('Data de início não pode ser posterior à data de término');
        }

        if (errors.length > 0) {
            feedbackArea.innerHTML = `
                <div class="error-message" role="alert">
                    <strong>Erros encontrados:</strong>
                    <ul style="text-align: left; margin: 10px 0;">
                        ${errors.map(error => `<li>${error}</li>`).join('')}
                    </ul>
                </div>
            `;
            
            // Foca no primeiro campo com erro
            const firstErrorField = document.getElementById('prestador_id');
            if (firstErrorField) {
                firstErrorField.focus();
                firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } else {
            form.submit();
            feedbackArea.innerHTML = `
                <div class="success-message" role="status">
                    <strong>Avaliação enviada com sucesso!</strong>
                    <p>Obrigado por compartilhar sua experiência.</p>
                </div>
            `;
        }
    });

    // Navegação por teclado melhorada para radio buttons
    const radioButtons = document.querySelectorAll('input[name="nota"]');
    radioButtons.forEach((radio, index) => {
        radio.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                const nextIndex = (index + 1) % radioButtons.length;
                radioButtons[nextIndex].focus();
                radioButtons[nextIndex].checked = true;
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                const prevIndex = (index - 1 + radioButtons.length) % radioButtons.length;
                radioButtons[prevIndex].focus();
                radioButtons[prevIndex].checked = true;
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