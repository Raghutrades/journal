import { db } from '../db.js';
import { formatCurrency } from '../ui.js';

export async function render(container) {
    const trades = await db.getAll('trades');
    const goals = await db.getAll('goals');
    const habits = await db.getAll('habits');

    container.innerHTML = `
        <div class="space-y-6">
            <!-- Equity Curve -->
            <div class="bg-nexus-card border border-nexus-border rounded-xl p-4">
                <h3 class="text-lg font-bold text-white mb-4">Equity Curve</h3>
                <div class="h-64 relative w-full">
                    <canvas id="equityChart"></canvas>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- P&L by Tag/Emotion -->
                <div class="bg-nexus-card border border-nexus-border rounded-xl p-4">
                    <h3 class="text-lg font-bold text-white mb-4">Performance by Tag</h3>
                    <div class="h-64 relative w-full">
                        <canvas id="tagsChart"></canvas>
                    </div>
                </div>

                <!-- Win Rate by Day -->
                <div class="bg-nexus-card border border-nexus-border rounded-xl p-4">
                    <h3 class="text-lg font-bold text-white mb-4">Win Rate by Day</h3>
                    <div class="h-64 relative w-full">
                        <canvas id="dayChart"></canvas>
                    </div>
                </div>
            </div>
        </div>
    `;

    renderEquityCurve(trades);
    renderTagsChart(trades);
    renderDayChart(trades);
}

function renderEquityCurve(trades) {
    const ctx = document.getElementById('equityChart').getContext('2d');

    // Sort by date
    const sortedTrades = [...trades].sort((a, b) => new Date(a.date) - new Date(b.date));

    let runningTotal = 0;
    const dataPoints = sortedTrades.map(t => {
        runningTotal += (parseFloat(t.pnl) || 0);
        return runningTotal;
    });
    const labels = sortedTrades.map(t => new Date(t.date).toLocaleDateString());

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Cumulative P&L',
                data: dataPoints,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    grid: { color: '#2a2e37' },
                    ticks: { color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { display: false } // Hide dates if too many
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function renderTagsChart(trades) {
    const ctx = document.getElementById('tagsChart').getContext('2d');

    const tagStats = {};
    trades.forEach(t => {
        if (t.tags && t.tags.length) {
            t.tags.forEach(tag => {
                if (!tagStats[tag]) tagStats[tag] = { pnl: 0, count: 0 };
                tagStats[tag].pnl += (parseFloat(t.pnl) || 0);
                tagStats[tag].count++;
            });
        }
    });

    const labels = Object.keys(tagStats);
    const data = labels.map(l => tagStats[l].pnl);
    const colors = data.map(v => v >= 0 ? '#10b981' : '#ef4444');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Net P&L',
                data: data,
                backgroundColor: colors,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    grid: { color: '#2a2e37' },
                    ticks: { color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function renderDayChart(trades) {
    const ctx = document.getElementById('dayChart').getContext('2d');

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayStats = days.map(() => ({ wins: 0, total: 0 }));

    trades.forEach(t => {
        const day = new Date(t.date).getDay();
        dayStats[day].total++;
        if ((parseFloat(t.pnl) || 0) > 0) dayStats[day].wins++;
    });

    const winRates = dayStats.map(d => d.total > 0 ? (d.wins / d.total) * 100 : 0);

    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: days,
            datasets: [{
                label: 'Win Rate %',
                data: winRates,
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                pointBackgroundColor: '#8b5cf6'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    grid: { color: '#2a2e37' },
                    angleLines: { color: '#2a2e37' },
                    pointLabels: { color: '#94a3b8' },
                    suggestedMin: 0,
                    suggestedMax: 100
                }
            }
        }
    });
}
