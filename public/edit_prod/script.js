document.addEventListener('DOMContentLoaded', function() {
    const firstInput = document.getElementById('produto_servico');
    if (firstInput) {
        firstInput.focus();
    }

    const valorInput = document.getElementById('valor');
    valorInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/[^\d,.-]/g, '');
        e.target.value = value;
    });

    const descricaoTextarea = document.getElementById('descricao');
    const charCount = document.createElement('div');
    charCount.className = 'field-help';
    charCount.style.textAlign = 'right';
    charCount.style.marginTop = '5px';
    
    if (descricaoTextarea) {
        descricaoTextarea.parentNode.appendChild(charCount);
        
        function updateCharCount() {
            const remaining = 500 - descricaoTextarea.value.length;
            charCount.textContent = `${remaining} caracteres restantes`;
            if (remaining < 50) {
                charCount.style.color = '#dc3545';
            } else {
                charCount.style.color = '#6c757d';
            }
        }
        
        updateCharCount();
        descricaoTextarea.addEventListener('input', updateCharCount);
    }

    const deleteBtn = document.getElementById('deleteBtn');
    const deleteModal = document.getElementById('deleteModal');
    const cancelBtn = document.getElementById('cancelBtn');

    deleteBtn.addEventListener('click', function() {
        deleteModal.classList.add('active');
    });

    cancelBtn.addEventListener('click', function() {
        deleteModal.classList.remove('active');
    });

    deleteModal.addEventListener('click', function(e) {
        if (e.target === deleteModal) {
            deleteModal.classList.remove('active');
        }
    });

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