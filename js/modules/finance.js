import { db } from '../db.js';
import { showModal, formatCurrency } from '../ui.js';

export async function render(container) {
    const records = await db.getAll('finance');

    // Sort by year/month desc
    records.sort((a, b) => (b.year * 12 + b.month) - (a.year * 12 + a.month));

    container.innerHTML = `
        <div class="space-y-6">
            <div class="flex items-center justify-between">
                <h2 class="text-2xl font-bold text-white">Personal Finance</h2>
                <button onclick="window.addFinanceRecord()" class="px-4 py-2 rounded-lg bg-nexus-primary text-white hover:bg-blue-600 transition-colors font-medium">
                    <i class="fa-solid fa-plus"></i> Add Month
                </button>
            </div>

            <div class="bg-nexus-card border border-nexus-border rounded-xl overflow-hidden">
                <table class="w-full text-left text-sm">
                    <thead class="bg-nexus-bg/50 text-nexus-muted font-medium border-b border-nexus-border">
                        <tr>
                            <th class="px-6 py-4">Month</th>
                            <th class="px-6 py-4 text-right">Income</th>
                            <th class="px-6 py-4 text-right">Expenses</th>
                            <th class="px-6 py-4 text-right">Savings</th>
                            <th class="px-6 py-4 text-right">Rate</th>
                            <th class="px-6 py-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-nexus-border">
                        ${records.map(r => {
        const savingsRate = r.income > 0 ? ((r.savings / r.income) * 100).toFixed(1) : 0;
        return `
                                <tr class="hover:bg-white/5 transition-colors">
                                    <td class="px-6 py-4 text-white font-medium">${getMonthName(r.month)} ${r.year}</td>
                                    <td class="px-6 py-4 text-right text-nexus-success">${formatCurrency(r.income)}</td>
                                    <td class="px-6 py-4 text-right text-nexus-danger">${formatCurrency(r.expenses)}</td>
                                    <td class="px-6 py-4 text-right text-nexus-primary font-bold">${formatCurrency(r.savings)}</td>
                                    <td class="px-6 py-4 text-right text-nexus-muted">${savingsRate}%</td>
                                    <td class="px-6 py-4 text-center">
                                        <button onclick="window.deleteFinanceRecord(${r.id})" class="text-nexus-muted hover:text-nexus-danger">
                                            <i class="fa-solid fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `;
    }).join('')}
                        ${records.length === 0 ? '<tr><td colspan="6" class="px-6 py-8 text-center text-nexus-muted">No finance records. Start tracking!</td></tr>' : ''}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    window.addFinanceRecord = () => {
        const date = new Date();
        const formHTML = `
            <form id="finance-form" class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm text-nexus-muted mb-1">Month</label>
                        <select name="month" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                            ${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${i === date.getMonth() ? 'selected' : ''}>${getMonthName(i + 1)}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm text-nexus-muted mb-1">Year</label>
                        <input type="number" name="year" value="${date.getFullYear()}" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                    </div>
                </div>
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Total Income</label>
                    <input type="number" name="income" required class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                </div>
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Fixed Expenses</label>
                    <input type="number" name="expenses" required class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                </div>
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Savings</label>
                    <input type="number" name="savings" required class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                </div>
            </form>
        `;

        showModal('Add Finance Record', formHTML, async () => {
            const form = document.getElementById('finance-form');
            if (!form.checkValidity()) {
                form.reportValidity();
                return false;
            }
            const data = Object.fromEntries(new FormData(form).entries());
            data.month = parseInt(data.month);
            data.year = parseInt(data.year);
            data.income = parseFloat(data.income);
            data.expenses = parseFloat(data.expenses);
            data.savings = parseFloat(data.savings);

            await db.add('finance', data);
            render(document.getElementById('app-content'));
            return true;
        });
    };

    window.deleteFinanceRecord = async (id) => {
        if (confirm('Delete this record?')) {
            await db.delete('finance', id);
            render(document.getElementById('app-content'));
        }
    };
}

function getMonthName(monthIndex) {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months[monthIndex - 1] || '';
}
