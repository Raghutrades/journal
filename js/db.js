const DB_NAME = 'NexusJournalDB';
const DB_VERSION = 1;

export class DB {
    constructor() {
        this.db = null;
    }

    async connect() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = (event) => {
                console.error("Database error: " + event.target.errorCode);
                reject(event.target.error);
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log("Database connected");
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Trades Store
                if (!db.objectStoreNames.contains('trades')) {
                    const tradeStore = db.createObjectStore('trades', { keyPath: 'id', autoIncrement: true });
                    tradeStore.createIndex('date', 'date', { unique: false });
                    tradeStore.createIndex('strategy', 'strategy', { unique: false });
                }

                // Goals Store
                if (!db.objectStoreNames.contains('goals')) {
                    db.createObjectStore('goals', { keyPath: 'id', autoIncrement: true });
                }

                // Habits Store
                if (!db.objectStoreNames.contains('habits')) {
                    db.createObjectStore('habits', { keyPath: 'id', autoIncrement: true });
                }

                // Finance Store
                if (!db.objectStoreNames.contains('finance')) {
                    const financeStore = db.createObjectStore('finance', { keyPath: 'id', autoIncrement: true });
                    financeStore.createIndex('month_year', ['month', 'year'], { unique: true });
                }

                // Archive Store
                if (!db.objectStoreNames.contains('archive')) {
                    const archiveStore = db.createObjectStore('archive', { keyPath: 'id', autoIncrement: true });
                    archiveStore.createIndex('type', 'type', { unique: false });
                }
            };
        });
    }

    async getAll(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async add(storeName, item) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(item);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async update(storeName, item) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(item);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async delete(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(id);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
}

export const db = new DB();
