import { db } from '../db.js';
import { formatCurrency, formatDate } from '../ui.js';

export async function render(container) {
    const trades = await db.getAll('trades');
    const goals = await db.getAll('goals');

    // Calculate stats
    const totalPnL = trades.reduce((sum, t) => sum + (parseFloat(t.pnl) || 0), 0);
    const winRate = trades.length > 0 ? ((trades.filter(t => t.pnl > 0).length / trades.length) * 100).toFixed(1) : 0;
    const activeGoals = goals.filter(g => g.current < g.target).length;

    container.innerHTML = `
        <div class="space-y-6">
            <!-- Welcome Section -->
            <div class="flex justify-between items-end">
                <div>
                    <h2 class="text-3xl font-bold text-white">Welcome back, Trader</h2>
                    <p class="text-nexus-muted">Here's what's happening today.</p>
                </div>
                <div class="text-right">
                    <div class="text-sm text-nexus-muted">Current Balance P&L</div>
                    <div class="text-2xl font-bold ${totalPnL >= 0 ? 'text-nexus-success' : 'text-nexus-danger'}">${formatCurrency(totalPnL)}</div>
                </div>
            </div>

            <!-- Quick Stats -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="bg-gradient-to-br from-nexus-card to-nexus-bg border border-nexus-border p-5 rounded-xl">
                    <div class="flex items-center gap-3 mb-2">
                        <div class="w-8 h-8 rounded bg-nexus-primary/20 text-nexus-primary flex items-center justify-center"><i class="fa-solid fa-crosshairs"></i></div>
                        <span class="text-nexus-muted text-sm">Win Rate</span>
                    </div>
                    <div class="text-2xl font-bold text-white">${winRate}%</div>
                </div>
                <div class="bg-gradient-to-br from-nexus-card to-nexus-bg border border-nexus-border p-5 rounded-xl">
                    <div class="flex items-center gap-3 mb-2">
                        <div class="w-8 h-8 rounded bg-nexus-accent/20 text-nexus-accent flex items-center justify-center"><i class="fa-solid fa-bullseye"></i></div>
                        <span class="text-nexus-muted text-sm">Active Goals</span>
                    </div>
                    <div class="text-2xl font-bold text-white">${activeGoals}</div>
                </div>
                <div class="bg-gradient-to-br from-nexus-card to-nexus-bg border border-nexus-border p-5 rounded-xl">
                    <div class="flex items-center gap-3 mb-2">
                        <div class="w-8 h-8 rounded bg-nexus-success/20 text-nexus-success flex items-center justify-center"><i class="fa-solid fa-calendar-check"></i></div>
                        <span class="text-nexus-muted text-sm">Trading Days</span>
                    </div>
                    <div class="text-2xl font-bold text-white">${new Set(trades.map(t => t.date.split('T')[0])).size}</div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Recent Trades -->
                <div class="lg:col-span-2 bg-nexus-card border border-nexus-border rounded-xl p-5">
                    <h3 class="font-bold text-white mb-4">Recent Trades</h3>
                    <div class="space-y-3">
                        ${trades.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5).map(trade => `
                            <div class="flex items-center justify-between p-3 rounded-lg bg-nexus-bg border border-nexus-border">
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded flex items-center justify-center font-bold text-xs ${trade.direction === 'Long' ? 'bg-nexus-success/10 text-nexus-success' : 'bg-nexus-danger/10 text-nexus-danger'}">
                                        ${trade.direction}
                                    </div>
                                    <div>
                                        <div class="font-bold text-white">${trade.instrument}</div>
                                        <div class="text-xs text-nexus-muted">${formatDate(trade.date)}</div>
                                    </div>
                                </div>
                                <div class="text-right">
                                    <div class="font-bold ${trade.pnl >= 0 ? 'text-nexus-success' : 'text-nexus-danger'}">${formatCurrency(trade.pnl)}</div>
                                    <div class="text-xs text-nexus-muted">${trade.strategy}</div>
                                </div>
                            </div>
                        `).join('')}
                        ${trades.length === 0 ? '<div class="text-nexus-muted text-center py-4">No recent activity.</div>' : ''}
                    </div>
                </div>

                <!-- Calendar / Activity Hub (Simplified) -->
                <div class="bg-nexus-card border border-nexus-border rounded-xl p-5">
                    <h3 class="font-bold text-white mb-4">Activity Hub</h3>
                    <div class="grid grid-cols-7 gap-1 text-center text-xs text-nexus-muted mb-2">
                        <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
                    </div>
                    <div class="grid grid-cols-7 gap-1" id="mini-calendar">
                        ${renderMiniCalendar(trades)}
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderMiniCalendar(trades) {
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();

    let html = '';

    // Empty slots
    for (let i = 0; i < firstDay; i++) {
        html += `<div class="aspect-square"></div>`;
    }

    // Days
    for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const dayTrades = trades.filter(t => t.date.startsWith(dateStr));
        const dailyPnL = dayTrades.reduce((sum, t) => sum + (parseFloat(t.pnl) || 0), 0);

        let bgClass = 'bg-nexus-bg hover:bg-nexus-border';
        if (dayTrades.length > 0) {
            bgClass = dailyPnL >= 0 ? 'bg-nexus-success/20 text-nexus-success border border-nexus-success/50' : 'bg-nexus-danger/20 text-nexus-danger border border-nexus-danger/50';
        }

        const isToday = i === today.getDate();

        html += `
            <div class="aspect-square rounded flex items-center justify-center text-xs cursor-pointer transition-colors ${bgClass} ${isToday ? 'ring-1 ring-white' : ''}" title="${dateStr}: ${formatCurrency(dailyPnL)}">
                ${i}
            </div>
        `;
    }

    return html;
}
