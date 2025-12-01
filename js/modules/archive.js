import { db } from '../db.js';
import { showModal, formatDate } from '../ui.js';

export async function render(container) {
    const items = await db.getAll('archive');

    // Split into Books and Learnings
    const books = items.filter(i => i.type === 'Book');
    const learnings = items.filter(i => i.type === 'Learning');

    container.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            <!-- Sidebar / List -->
            <div class="lg:col-span-1 flex flex-col gap-6">
                <!-- Books Section -->
                <div class="bg-nexus-card border border-nexus-border rounded-xl flex flex-col max-h-[50%]">
                    <div class="p-4 border-b border-nexus-border flex justify-between items-center">
                        <h3 class="font-bold text-white">Library</h3>
                        <button onclick="window.addArchiveItem('Book')" class="text-xs bg-nexus-primary/10 text-nexus-primary px-2 py-1 rounded hover:bg-nexus-primary hover:text-white transition-colors">
                            <i class="fa-solid fa-plus"></i> Add
                        </button>
                    </div>
                    <div class="overflow-y-auto p-2 space-y-2 flex-1">
                        ${books.map(book => `
                            <div class="p-3 rounded-lg bg-nexus-bg border border-nexus-border hover:border-nexus-primary transition-colors cursor-pointer group relative">
                                <h4 class="font-medium text-sm text-white">${book.title}</h4>
                                <p class="text-xs text-nexus-muted">${book.author}</p>
                                <span class="absolute top-3 right-3 text-xs text-nexus-success opacity-0 group-hover:opacity-100 transition-opacity">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                            </div>
                        `).join('')}
                        ${books.length === 0 ? '<div class="text-center text-xs text-nexus-muted p-4">No books logged.</div>' : ''}
                    </div>
                </div>

                <!-- Learnings Section -->
                <div class="bg-nexus-card border border-nexus-border rounded-xl flex flex-col flex-1 min-h-0">
                    <div class="p-4 border-b border-nexus-border flex justify-between items-center">
                        <h3 class="font-bold text-white">Knowledge Vault</h3>
                        <button onclick="window.addArchiveItem('Learning')" class="text-xs bg-nexus-accent/10 text-nexus-accent px-2 py-1 rounded hover:bg-nexus-accent hover:text-white transition-colors">
                            <i class="fa-solid fa-plus"></i> Add
                        </button>
                    </div>
                    <div class="overflow-y-auto p-2 space-y-2 flex-1">
                        ${learnings.map(note => `
                            <div onclick="window.viewNote(${note.id})" class="p-3 rounded-lg bg-nexus-bg border border-nexus-border hover:border-nexus-accent transition-colors cursor-pointer">
                                <h4 class="font-medium text-sm text-white truncate">${note.title}</h4>
                                <div class="flex gap-2 mt-2">
                                    ${note.tags ? note.tags.map(t => `<span class="text-[10px] px-1.5 py-0.5 rounded bg-nexus-border text-nexus-muted">${t}</span>`).join('') : ''}
                                </div>
                            </div>
                        `).join('')}
                        ${learnings.length === 0 ? '<div class="text-center text-xs text-nexus-muted p-4">No learnings logged.</div>' : ''}
                    </div>
                </div>
            </div>

            <!-- Content Viewer -->
            <div class="lg:col-span-2 bg-nexus-card border border-nexus-border rounded-xl p-6 overflow-y-auto" id="archive-viewer">
                <div class="h-full flex flex-col items-center justify-center text-nexus-muted">
                    <i class="fa-solid fa-book-open text-4xl mb-4 opacity-50"></i>
                    <p>Select a note to view details</p>
                </div>
            </div>
        </div>
    `;

    window.addArchiveItem = (type) => {
        const isBook = type === 'Book';
        const formHTML = `
            <form id="archive-form" class="space-y-4">
                <input type="hidden" name="type" value="${type}">
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Title</label>
                    <input type="text" name="title" required class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                </div>
                ${isBook ? `
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Author</label>
                    <input type="text" name="author" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                </div>
                ` : `
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Tags (comma separated)</label>
                    <input type="text" name="tags" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                </div>
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Content (Markdown)</label>
                    <textarea name="content" rows="10" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none font-mono text-sm"></textarea>
                </div>
                `}
            </form>
        `;

        showModal(`Add ${type}`, formHTML, async () => {
            const form = document.getElementById('archive-form');
            if (!form.checkValidity()) {
                form.reportValidity();
                return false;
            }
            const data = Object.fromEntries(new FormData(form).entries());
            if (data.tags) data.tags = data.tags.split(',').map(t => t.trim()).filter(t => t);

            await db.add('archive', data);
            render(document.getElementById('app-content'));
            return true;
        });
    };

    window.viewNote = async (id) => {
        const item = (await db.getAll('archive')).find(i => i.id === id);
        if (!item) return;

        const viewer = document.getElementById('archive-viewer');
        viewer.innerHTML = `
            <div class="flex justify-between items-start mb-6 border-b border-nexus-border pb-4">
                <div>
                    <h2 class="text-2xl font-bold text-white mb-2">${item.title}</h2>
                    <div class="flex gap-2">
                        ${item.tags ? item.tags.map(t => `<span class="text-xs px-2 py-1 rounded bg-nexus-primary/10 text-nexus-primary border border-nexus-primary/20">${t}</span>`).join('') : ''}
                    </div>
                </div>
                <button onclick="window.deleteArchiveItem(${item.id})" class="text-nexus-muted hover:text-nexus-danger">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
            <div class="prose prose-invert max-w-none">
                ${marked.parse(item.content || '')}
            </div>
        `;
    };

    window.deleteArchiveItem = async (id) => {
        if (confirm('Delete this item?')) {
            await db.delete('archive', id);
            render(document.getElementById('app-content'));
        }
    };
}
