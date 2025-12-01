import { db } from '../db.js';
import { showModal, formatDate } from '../ui.js';

export async function render(container) {
    const goals = await db.getAll('goals');
    const habits = await db.getAll('habits');

    container.innerHTML = `
        <div class="space-y-8">
            <!-- Goals Section -->
            <section>
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-xl font-bold text-white">Active Goals</h3>
                    <button id="add-goal-btn" class="px-3 py-1.5 rounded bg-nexus-primary/10 text-nexus-primary hover:bg-nexus-primary hover:text-white transition-colors text-sm font-medium">
                        <i class="fa-solid fa-plus"></i> Add Goal
                    </button>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    ${goals.map(goal => renderGoalCard(goal)).join('')}
                    ${goals.length === 0 ? '<div class="col-span-full text-nexus-muted text-center py-8 bg-nexus-card rounded-xl border border-nexus-border">No goals set. Define your vision!</div>' : ''}
                </div>
            </section>

            <!-- Habits Section -->
            <section>
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-xl font-bold text-white">Daily Habits</h3>
                    <button id="add-habit-btn" class="px-3 py-1.5 rounded bg-nexus-accent/10 text-nexus-accent hover:bg-nexus-accent hover:text-white transition-colors text-sm font-medium">
                        <i class="fa-solid fa-plus"></i> Add Habit
                    </button>
                </div>
                <div class="bg-nexus-card border border-nexus-border rounded-xl overflow-hidden">
                    <div class="divide-y divide-nexus-border">
                        ${habits.map(habit => renderHabitRow(habit)).join('')}
                        ${habits.length === 0 ? '<div class="p-8 text-center text-nexus-muted">No habits tracked. Build consistency!</div>' : ''}
                    </div>
                </div>
            </section>
        </div>
    `;

    document.getElementById('add-goal-btn').addEventListener('click', () => openGoalModal());
    document.getElementById('add-habit-btn').addEventListener('click', () => openHabitModal());

    // Event delegation for habit toggles
    container.querySelectorAll('.habit-check').forEach(btn => {
        btn.addEventListener('click', (e) => toggleHabit(e.target.closest('button').dataset.id));
    });
}

function renderGoalCard(goal) {
    const progress = Math.min(100, Math.max(0, (goal.current / goal.target) * 100));
    return `
        <div class="bg-nexus-card border border-nexus-border rounded-xl p-5 relative overflow-hidden group">
            <div class="absolute top-0 left-0 w-1 h-full ${goal.type === 'Trading' ? 'bg-nexus-primary' : 'bg-nexus-accent'}"></div>
            <div class="flex justify-between items-start mb-2">
                <span class="text-xs font-bold uppercase tracking-wider ${goal.type === 'Trading' ? 'text-nexus-primary' : 'text-nexus-accent'}">${goal.type}</span>
                <span class="text-xs text-nexus-muted">${formatDate(goal.deadline)}</span>
            </div>
            <h4 class="font-bold text-lg text-white mb-1">${goal.title}</h4>
            <p class="text-sm text-nexus-muted mb-4">${goal.metric}</p>
            
            <div class="relative h-2 bg-nexus-bg rounded-full overflow-hidden mb-2">
                <div class="absolute top-0 left-0 h-full ${goal.type === 'Trading' ? 'bg-nexus-primary' : 'bg-nexus-accent'}" style="width: ${progress}%"></div>
            </div>
            <div class="flex justify-between text-xs font-medium">
                <span class="text-white">${goal.current}</span>
                <span class="text-nexus-muted">Target: ${goal.target}</span>
            </div>
            
            <button onclick="window.updateGoalProgress(${goal.id})" class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-nexus-muted hover:text-white">
                <i class="fa-solid fa-pen-to-square"></i>
            </button>
        </div>
    `;
}

function renderHabitRow(habit) {
    const today = new Date().toISOString().slice(0, 10);
    const isCompleted = habit.history && habit.history.includes(today);

    return `
        <div class="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
            <div class="flex items-center gap-4">
                <button data-id="${habit.id}" class="habit-check w-6 h-6 rounded border ${isCompleted ? 'bg-nexus-success border-nexus-success text-nexus-bg' : 'border-nexus-muted text-transparent hover:border-nexus-success'} flex items-center justify-center transition-all">
                    <i class="fa-solid fa-check text-xs"></i>
                </button>
                <div>
                    <h5 class="font-medium text-white">${habit.title}</h5>
                    <p class="text-xs text-nexus-muted">Streak: <span class="text-nexus-success font-bold">${calculateStreak(habit)} days</span></p>
                </div>
            </div>
            <button onclick="window.deleteHabit(${habit.id})" class="text-nexus-muted hover:text-nexus-danger transition-colors text-sm">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `;
}

function calculateStreak(habit) {
    if (!habit.history || habit.history.length === 0) return 0;
    // Simple streak calc (consecutive days backwards from today/yesterday)
    // For now, just return history length as a placeholder for "days completed"
    return habit.history.length;
}

async function toggleHabit(id) {
    const habit = (await db.getAll('habits')).find(h => h.id == id); // loose equality for string/int id
    if (!habit) return;

    const today = new Date().toISOString().slice(0, 10);
    if (!habit.history) habit.history = [];

    if (habit.history.includes(today)) {
        habit.history = habit.history.filter(d => d !== today);
    } else {
        habit.history.push(today);
    }

    await db.update('habits', habit);
    const container = document.getElementById('app-content');
    render(container);
}

function openGoalModal() {
    const formHTML = `
        <form id="goal-form" class="space-y-4">
            <div>
                <label class="block text-sm text-nexus-muted mb-1">Goal Title</label>
                <input type="text" name="title" required class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Type</label>
                    <select name="type" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                        <option value="Trading">Trading</option>
                        <option value="Personal">Personal</option>
                    </select>
                </div>
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Deadline</label>
                    <input type="date" name="deadline" required class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                </div>
            </div>
            <div>
                <label class="block text-sm text-nexus-muted mb-1">Metric Description</label>
                <input type="text" name="metric" placeholder="e.g. Books Read, Account Balance" required class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Current Value</label>
                    <input type="number" name="current" value="0" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                </div>
                <div>
                    <label class="block text-sm text-nexus-muted mb-1">Target Value</label>
                    <input type="number" name="target" required class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
                </div>
            </div>
        </form>
    `;

    showModal('Set New Goal', formHTML, async () => {
        const form = document.getElementById('goal-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return false;
        }
        const data = Object.fromEntries(new FormData(form).entries());
        data.current = parseFloat(data.current);
        data.target = parseFloat(data.target);

        await db.add('goals', data);
        render(document.getElementById('app-content'));
        return true;
    });
}

function openHabitModal() {
    const formHTML = `
        <form id="habit-form" class="space-y-4">
            <div>
                <label class="block text-sm text-nexus-muted mb-1">Habit Title</label>
                <input type="text" name="title" required placeholder="e.g. Meditate 10m" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
            </div>
        </form>
    `;

    showModal('Add New Habit', formHTML, async () => {
        const form = document.getElementById('habit-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return false;
        }
        const data = Object.fromEntries(new FormData(form).entries());
        data.history = [];

        await db.add('habits', data);
        render(document.getElementById('app-content'));
        return true;
    });
}

// Global helpers
window.updateGoalProgress = async (id) => {
    const goals = await db.getAll('goals');
    const goal = goals.find(g => g.id === id);
    if (!goal) return;

    const formHTML = `
        <form id="update-goal-form">
            <label class="block text-sm text-nexus-muted mb-1">New Current Value</label>
            <input type="number" name="current" value="${goal.current}" class="w-full bg-nexus-bg border border-nexus-border rounded-lg px-3 py-2 text-white focus:border-nexus-primary focus:outline-none">
        </form>
    `;

    showModal('Update Progress', formHTML, async () => {
        const val = parseFloat(document.querySelector('#update-goal-form [name=current]').value);
        goal.current = val;
        await db.update('goals', goal);
        render(document.getElementById('app-content'));
        return true;
    });
};

window.deleteHabit = async (id) => {
    if (confirm('Delete this habit?')) {
        await db.delete('habits', id);
        render(document.getElementById('app-content'));
    }
};
