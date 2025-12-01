import { db } from '../db.js';
import { showModal, formatDate, formatCurrency } from '../ui.js';

export async function render(container) {
    const trades = await db.getAll('trades');

    // Sort trades by date desc
    trades.sort((a, b) => new Date(b.date) - new Date(a.date));

    container.innerHTML = `
        <div class="space-y-6">
            <!-- Stats Row -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div class="bg-nexus-card p-4 rounded-xl border border-nexus-border">
                    <div class="text-nexus-muted text-sm">Total Trades</div>
                    <div class="text-2xl font-bold text-white mt-1">${trades.length}</div>
                </div>
                <div class="bg-nexus-card p-4 rounded-xl border border-nexus-border">
                    <div class="text-nexus-muted text-sm">Net P&L</div>
                    <div class="text-2xl font-bold mt-1 ${calculateTotalPnL(trades) >= 0 ? 'text-nexus-success' : 'text-nexus-danger'}">
                        ${formatCurrency(calculateTotalPnL(trades))}
                    </div>
                </div>
                <div class="bg-nexus-card p-4 rounded-xl border border-nexus-border">
                    <div class="text-nexus-muted text-sm">Win Rate</div>
                    <div class="text-2xl font-bold text-nexus-primary mt-1">${calculateWinRate(trades)}%</div>
                </div>
                <div class="bg-nexus-card p-4 rounded-xl border border-nexus-border flex items-center justify-center">
                    <button id="add-trade-btn" class="w-full h-full bg-nexus-primary/10 border border-nexus-primary/50 text-nexus-primary hover:bg-nexus-primary hover:text-white rounded-lg transition-all flex items-center justify-center gap-2 font-medium">
                        <i class="fa-solid fa-plus"></i> New Trade
                    </button>
                </div>
            </div>

            <!-- Trades Table -->
            <div class="bg-nexus-card border border-nexus-border rounded-xl overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-nexus-bg/50 text-nexus-muted font-medium border-b border-nexus-border">
                            <tr>
                                <th class="px-6 py-4">Date</th>
                                <th class="px-6 py-4">Instrument</th>
                                <th class="px-6 py-4">Strategy</th>
                                <th class="px-6 py-4">Direction</th>
                                <th class="px-6 py-4 text-right">R:R</th>
                                <th class="px-6 py-4 text-right">P&L</th>
                                <th class="px-6 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-nexus-border">
                            ${trades.map(trade => `
                                <tr class="hover:bg-white/5 transition-colors group">
                                    <td class="px-6 py-4 text-white">${formatDate(trade.date)}</td>
                                    <td class="px-6 py-4 font-mono text-nexus-primary">${trade.instrument}</td>
                                    <td class="px-6 py-4 text-nexus-muted">${trade.strategy}</td>
                                    <td class="px-6 py-4">
                                        <span class="px-2 py-1 rounded text-xs font-medium ${trade.direction === 'Long' ? 'bg-nexus-success/10 text-nexus-success' : 'bg-nexus-danger/10 text-nexus-danger'}">
                                            ${trade.direction}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 text-right text-nexus-muted">${trade.rr || '-'}</td>
                                    <td class="px-6 py-4 text-right font-bold ${trade.pnl >= 0 ? 'text-nexus-success' : 'text-nexus-danger'}">
                                        ${formatCurrency(trade.pnl)}
                                    </td>
                                    <td class="px-6 py-4 text-center">
                                        <button class="text-nexus-muted hover:text-white p-2" onclick="window.editTrade(${trade.id})">
                                            <i class="fa-solid fa-pen-to-square"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                            ${trades.length === 0 ? '<tr><td colspan="7" class="px-6 py-8 text-center text-nexus-muted">No trades logged yet. Start your journey!</td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    document.getElementById('add-trade-btn').addEventListener('click', () => openTradeModal());

    // Expose edit function globally for the inline onclick
    window.editTrade = (id) => {
        const trade = trades.find(t => t.id === id);
        if (trade) openTradeModal(trade);
    };
}

function calculateTotalPnL(trades) {
    return trades.reduce((sum, t) => sum + (parseFloat(t.pnl) || 0), 0);
}

function calculateWinRate(trades) {
    if (trades.length === 0) return 0;
    const wins = trades.filter(t => parseFloat(t.pnl) > 0).length;
    return ((wins / trades.length) * 100).toFixed(1);
}

function openTradeModal(trade = null) {
    const isEdit = !!trade;
    const formHTML = `
        <form id="trade-form" class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Basic Info -->
                <div class="space-y-4">
                    <h4 class="text-sm font-bold text-nexus-muted uppercase tracking-wider border-b border-nexus-border pb-2">Trade Details</h4>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm text-nexus-muted mb-1">Date</label>
                            <input type="datetime-local" name="date" required class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none" value="${trade ? trade.date : new Date().toISOString().slice(0, 16)}">
                        </div>
                        <div>
                            <label class="block text-sm text-nexus-muted mb-1">Instrument</label>
                            <input type="text" name="instrument" required placeholder="e.g. EURUSD" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none" value="${trade?.instrument || ''}">
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm text-nexus-muted mb-1">Strategy</label>
                            <input type="text" name="strategy" list="strategies" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none" value="${trade?.strategy || ''}">
                            <datalist id="strategies">
                                <option value="Trend Following">
                                <option value="Breakout">
                                <option value="Reversal">
                            </datalist>
                        </div>
                        <div>
                            <label class="block text-sm text-nexus-muted mb-1">Direction</label>
                            <select name="direction" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                                <option value="Long" ${trade?.direction === 'Long' ? 'selected' : ''}>Long</option>
                                <option value="Short" ${trade?.direction === 'Short' ? 'selected' : ''}>Short</option>
                            </select>
                        </div>
                    </div>

                    <div class="grid grid-cols-3 gap-4">
                        <div>
                            <label class="block text-sm text-nexus-muted mb-1">Entry</label>
                            <input type="number" step="any" name="entryPrice" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none" value="${trade?.entryPrice || ''}">
                        </div>
                        <div>
                            <label class="block text-sm text-nexus-muted mb-1">Exit</label>
                            <input type="number" step="any" name="exitPrice" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none" value="${trade?.exitPrice || ''}">
                        </div>
                        <div>
                            <label class="block text-sm text-nexus-muted mb-1">Size</label>
                            <input type="number" step="any" name="size" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none" value="${trade?.size || ''}">
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm text-nexus-muted mb-1">P&L ($)</label>
                            <input type="number" step="any" name="pnl" required class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none" value="${trade?.pnl || ''}">
                        </div>
                        <div>
                            <label class="block text-sm text-nexus-muted mb-1">Commission</label>
                            <input type="number" step="any" name="commission" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none" value="${trade?.commission || ''}">
                        </div>
                    </div>
                </div>

                <!-- Analysis & Tags -->
                <div class="space-y-4">
                    <h4 class="text-sm font-bold text-nexus-muted uppercase tracking-wider border-b border-nexus-border pb-2">Analysis & Psychology</h4>

                    <div>
                        <label class="block text-sm text-nexus-muted mb-1">Tags (Comma separated)</label>
                        <input type="text" name="tags" placeholder="e.g. FOMO, Late_Entry, A_Setup" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none" value="${trade?.tags?.join(', ') || ''}">
                        <div class="flex flex-wrap gap-2 mt-2 text-xs">
                            <span class="px-2 py-1 rounded bg-nexus-border text-nexus-muted cursor-pointer hover:text-white" onclick="document.querySelector('[name=tags]').value += (document.querySelector('[name=tags]').value ? ', ' : '') + 'FOMO'">+ FOMO</span>
                            <span class="px-2 py-1 rounded bg-nexus-border text-nexus-muted cursor-pointer hover:text-white" onclick="document.querySelector('[name=tags]').value += (document.querySelector('[name=tags]').value ? ', ' : '') + 'Plan_Followed'">+ Plan_Followed</span>
                            <span class="px-2 py-1 rounded bg-nexus-border text-nexus-muted cursor-pointer hover:text-white" onclick="document.querySelector('[name=tags]').value += (document.querySelector('[name=tags]').value ? ', ' : '') + 'Rule_Broken'">+ Rule_Broken</span>
                        </div>
                    </div>

                    <div>
                        <label class="block text-sm text-nexus-muted mb-1">Pre-Trade Hypothesis</label>
                        <textarea name="hypothesis" rows="2" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">${trade?.hypothesis || ''}</textarea>
                    </div>

                    <div>
                        <label class="block text-sm text-nexus-muted mb-1">Post-Trade Review</label>
                        <textarea name="review" rows="2" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">${trade?.review || ''}</textarea>
                    </div>

                    <div>
                        <label class="block text-sm text-nexus-muted mb-1">Screenshot (Paste or URL)</label>
                        <input type="text" name="image" placeholder="Image URL or Base64" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none" value="${trade?.image || ''}">
                    </div>
                </div>
            </div>
        </form>
    `;

    showModal(isEdit ? 'Edit Trade' : 'New Trade', formHTML, async () => {
        const form = document.getElementById('trade-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return false;
        }

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Process tags
        data.tags = data.tags.split(',').map(t => t.trim()).filter(t => t);

        // Process numbers
        ['entryPrice', 'exitPrice', 'size', 'pnl', 'commission'].forEach(k => {
            if (data[k]) data[k] = parseFloat(data[k]);
        });

        // Calculate R:R if possible
        if (data.entryPrice && data.exitPrice) {
            const risk = Math.abs(data.entryPrice - (data.stopLoss || data.entryPrice)); // Simplified
            // For now just manual or simple calc. Let's leave R:R as derived or manual input if we had SL.
            // Since SL isn't in the form explicitly, we'll skip auto R:R for now or add SL field.
        }

        if (isEdit) {
            data.id = trade.id;
            await db.update('trades', data);
        } else {
            await db.add('trades', data);
        }

        // Refresh view
        const container = document.getElementById('app-content');
        render(container);
        return true;
    });
}
