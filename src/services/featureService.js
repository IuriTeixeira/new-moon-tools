import _ from 'lodash';

const TARGET_FAMILY = 'Demonic Feature';

let cachedFeatures = null;
let cachedMap = null;
let loadPromise = null;

function isDemonicFeature(item) {
    return item && item.family === TARGET_FAMILY;
}

async function loadFeatures() {
    if (cachedFeatures) return cachedFeatures;

    // Deduplicate concurrent requests so fetch only happens ONCE
    if (!loadPromise) {
        loadPromise = fetch('/data/skills.json')
            .then(res => res.json())
            .then(data => {
                const filtered = Array.isArray(data) ? data.filter(isDemonicFeature) : [];
                cachedFeatures = filtered;
                cachedMap = new Map(filtered.map(f => [Number(f.id), f]));
                return filtered;
            });
    }
    return loadPromise;
}

export default {
    async get(id = 0) {
        if (id != 0) {
            await loadFeatures();
            return cachedMap.get(Number(id)) || null;
        }
        return null;
    },

    async getByName(name = '') {
        const storage = await loadFeatures();
        return storage.find((item) => {
            return (
                (item.name && item.name.toLowerCase() == name.toLowerCase()) ||
                (item.nameNO && item.nameNO.toLowerCase() == name.toLowerCase())
            );
        }) || null;
    },

    async all() {
        const storage = await loadFeatures();
        return storage.filter(function (item) {
            return item.name && !item.name.includes('Debug');
        });
    },

    async searchByName(name = '') {
        if (name != '') {
            const storage = await loadFeatures();
            return storage.filter(function (feat) {
                return feat.name != null
                    && feat.name.length > 0
                    && (
                        feat.name.toLowerCase().includes(name.toLowerCase())
                        || (feat.nameNO && feat.nameNO.toLowerCase().includes(name.toLowerCase()))
                    );
            });
        }
        return [];
    },
};