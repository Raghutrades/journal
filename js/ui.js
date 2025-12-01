export function showModal(title, contentHTML, onSave) {
    const container = document.getElementById('modal-container');
    const modalId = 'modal-' + Date.now();

    const modalHTML = `
        <div id="${modalId}" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 fade-in">
            <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" onclick="document.getElementById('${modalId}').remove()"></div>
            <div class="relative bg-nexus-card border border-nexus-border rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div class="flex items-center justify-between p-6 border-b border-nexus-border">
                    <h3 class="text-xl font-semibold text-white">${title}</h3>
                    <button onclick="document.getElementById('${modalId}').remove()" class="text-nexus-muted hover:text-white transition-colors">
                        <i class="fa-solid fa-xmark text-xl"></i>
                    </button>
                </div>
                <div class="flex-1 overflow-y-auto p-6 scroll-smooth">
                    ${contentHTML}
                </div>
                <div class="p-6 border-t border-nexus-border flex justify-end gap-3">
                    <button onclick="document.getElementById('${modalId}').remove()" class="px-4 py-2 rounded-lg border border-nexus-border text-nexus-muted hover:text-white hover:bg-nexus-border transition-colors">Cancel</button>
                    <button id="${modalId}-save" class="px-4 py-2 rounded-lg bg-nexus-primary text-white hover:bg-blue-600 transition-colors font-medium">Save</button>
                </div>
            </div>
        </div>
    `;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = modalHTML;
    container.appendChild(wrapper.firstElementChild);
    container.classList.remove('hidden');

    document.getElementById(`${modalId}-save`).addEventListener('click', async () => {
        if (onSave) {
            const success = await onSave();
            if (success !== false) {
                document.getElementById(modalId).remove();
                if (container.children.length === 0) container.classList.add('hidden');
            }
        }
    });
}

export function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}
