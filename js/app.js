import { db } from './db.js';
import * as Dashboard from './modules/dashboard.js';
import * as Journal from './modules/journal.js';
import * as Tracker from './modules/tracker.js';
import * as Finance from './modules/finance.js';
import * as Archive from './modules/archive.js';
import * as Analytics from './modules/analytics.js';

const modules = {
    dashboard: Dashboard,
    journal: Journal,
    tracker: Tracker,
    finance: Finance,
    archive: Archive,
    analytics: Analytics
};

class App {
    constructor() {
        this.contentArea = document.getElementById('app-content');
        this.pageTitle = document.getElementById('page-title');
        this.currentModule = null;
    }

    async init() {
        try {
            await db.connect();
            this.setupNavigation();
            this.setupSidebar();

            // Load default module
            this.loadModule('dashboard');
        } catch (error) {
            console.error('Initialization failed:', error);
            this.contentArea.innerHTML = `<div class="text-red-500 p-4">Failed to load application: ${error.message}</div>`;
        }
    }

    setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const moduleName = btn.dataset.module;
                if (moduleName) {
                    this.loadModule(moduleName);

                    // Update active state
                    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active', 'bg-nexus-border', 'text-white'));
                    btn.classList.add('active', 'bg-nexus-border', 'text-white');
                    btn.classList.remove('text-nexus-muted');
                }
            });
        });
    }

    setupSidebar() {
        const toggle = document.getElementById('sidebar-toggle');
        const sidebar = document.getElementById('sidebar');

        if (toggle && sidebar) {
            toggle.addEventListener('click', () => {
                sidebar.classList.toggle('-translate-x-full');
                sidebar.classList.toggle('absolute');
                sidebar.classList.toggle('z-50');
                sidebar.classList.toggle('h-full');
            });
        }
    }

    async loadModule(moduleName) {
        if (!modules[moduleName]) return;

        // Show loading state
        this.contentArea.innerHTML = `
            <div class="flex items-center justify-center h-full">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-nexus-primary"></div>
            </div>
        `;

        // Update Title
        this.pageTitle.textContent = moduleName.charAt(0).toUpperCase() + moduleName.slice(1);

        try {
            // Render module
            await modules[moduleName].render(this.contentArea);
        } catch (error) {
            console.error(`Error loading module ${moduleName}:`, error);
            this.contentArea.innerHTML = `
                <div class="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500">
                    Error loading module: ${error.message}
                </div>
            `;
        }
    }
}

const app = new App();
document.addEventListener('DOMContentLoaded', () => app.init());
