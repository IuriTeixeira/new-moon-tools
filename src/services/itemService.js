import _ from 'lodash'

let cachedItems = null;
let cachedMap = null;
let loadPromise = null;

async function loadItems() {
    if (cachedItems) return cachedItems;

    // Deduplicate concurrent requests so fetch only happens ONCE
    if (!loadPromise) {
        loadPromise = fetch('/data/items.json')
            .then(res => res.json())
            .then(data => {
                cachedItems = data;
                cachedMap = new Map(data.map(d => [Number(d.id), d]));
                return data;
            });
    }
    return loadPromise;
}

export default {
    async get(id = 0) {
        if (id != 0) {
            await loadItems();
            return cachedMap.get(Number(id)) || null;
        }
        return null;
    },

    async getByName(name = '') {
        const items = await loadItems();
        return items.find((i) => {
            return i.name?.toLowerCase() == name.toLowerCase();
        }) || null;
    },

    async all() {
        return await loadItems();
    },

    async searchByName(name = '') {
        if (name !== '') {
            const items = await loadItems();
            return items.filter(
                (i) =>
                    i.name !== null &&
                    i.name.length > 0 &&
                    i.name.toLowerCase().includes(name.toLowerCase())
            );
        }
        return [];
    }
}