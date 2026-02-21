(function() {
    let cachedData = {};
    let isFetching = false;

    // Fungsi ini hanya sebagai pengaman jika variabel tidak ditemukan
    const getCSSVarValue = (varName) => {
        if (!varName || typeof varName !== 'string') return varName;
        if (varName.includes('var(')) {
            try {
                const match = varName.match(/\(([^)]+)\)/);
                if (match && match[1]) {
                    const cleanVarName = match[1].trim();
                    const value = getComputedStyle(document.body).getPropertyValue(cleanVarName).trim();
                    return value || (cleanVarName === '--pColor' ? '#0C5175' : '#47B4ED');
                }
            } catch (e) { return '#0C5175'; }
        }
        return varName;
    };

    const generateSVGElement = (id, config, size = "24x24", colorParam = "", opacityParam = "", animation = null) => {
        const gradId = `g-${id}-${Math.random().toString(36).substr(2, 4)}`;
        // Gunakan var() secara default agar reaktif
        const activeColor = colorParam || 'var(--pColor)';

        // Split warna untuk gradien
        let parts = [];
        if (activeColor.includes('var(')) {
            parts = activeColor.split(/\)-(?=var|#|[a-zA-Z])/).map(p => p.includes('var(') && !p.endsWith(')') ? p + ')' : p);
        } else {
            parts = activeColor.split('-');
        }

        const isGradient = parts.length >= 2;
        let fillValue;
        let defs = "";

        if (isGradient) {
            fillValue = `url('#${gradId}')`;
            // KUNCI: Masukkan var() mentah ke stop-color agar gradien ikut berubah otomatis
            const c1 = parts[0].trim();
            const c2 = parts[1].trim();

            defs = `<defs><linearGradient id="${gradId}" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stop-color="${c1}"/>
                <stop offset="100%" stop-color="${c2}"/>
            </linearGradient></defs>`;
        } else {
            // KUNCI: Jangan dikonversi ke HEX, biarkan tetap string "var(--pColor)"
            fillValue = activeColor;
        }

        const [width, height] = String(size).includes('x') ? size.split('x') : [size, size];
        let svgContent = '';
        let viewBox = config.viewBox || "0 0 24 24";

        if (typeof config === 'string') {
            svgContent = `<path class="svg-p layer-main" d="${config}" fill="${fillValue}" opacity="${opacityParam || "1"}" />`;
        } else if (config.layers) {
            const layers = Array.isArray(config.layers) ? config.layers : Object.values(config.layers);
            layers.forEach((l, index) => {
                const d = l.ref ? (typeof cachedData[l.ref] === 'string' ? cachedData[l.ref] : l.path) : l.path;
                const tr = `translate(${l.pos || '0 0'}) scale(${l.scale || 1})`;
                const isMain = l.main === true || (index === 0 && !config.layers.some(lay => lay.main));
                const layerClass = isMain ? 'svg-p layer-main' : 'svg-p';

                const finalFill = isMain ? fillValue : (l.fill || "#ccc");
                const finalOpacity = (isMain && opacityParam) ? opacityParam : (l.opacity || "1");

                if (d) svgContent += `<g transform="${tr}" opacity="${finalOpacity}"><path class="${layerClass}" d="${d}" fill="${finalFill}" /></g>`;
            });
        }

        const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}" class="di-svg">${defs}<g class="${animation || ''}">${svgContent}</g></svg>`;
        return new DOMParser().parseFromString(svgStr, 'image/svg+xml').documentElement;
    };

    const processImage = (img) => {
        if (!img || img.getAttribute('data-loaded')) return;
        const raw = img.getAttribute('data-src');
        if (!raw) return;
        const p = raw.split('/');
        const id = p[0], sz = p[1] || "24x24", col = p[2] || "", opa = p[3] || "", anim = p[4] || "";

        if (cachedData[id]) {
            const svg = generateSVGElement(id, cachedData[id], sz, col, opa, anim);
            if (img.id) svg.id = img.id;
            // Tambahkan class khusus agar kita bisa kontrol via CSS jika perlu
            svg.setAttribute('class', (img.className ? img.className + ' ' : '') + `di-svg loaded svg-${id}`);
            img.setAttribute('data-loaded', 'true');
            img.replaceWith(svg);
        }
    };

    const refreshIcons = () => {
        document.querySelectorAll('img[data-src]:not([data-loaded])').forEach(img => processImage(img));
    };

    window.addIcon = (id, config) => { cachedData[id] = config; refreshIcons(); };
    window.loadSVGLibraries = async (urls) => {
        for (const url of urls) {
            try {
                const res = await fetch(url);
                const data = await res.json();
                Object.keys(data).forEach(k => { if (typeof data[k] === 'object' && k !== 'versi') Object.assign(cachedData, data[k]); });
            } catch (e) { console.error("Load fail:", url); }
        }
        refreshIcons();
    };

    const init = () => {
        refreshIcons();
        // Observer hanya untuk mendeteksi elemen baru, bukan perubahan warna
        new MutationObserver(() => refreshIcons()).observe(document.body, { childList: true, subtree: true });
    };

    document.readyState === 'loading' ? window.addEventListener('DOMContentLoaded', init) : init();
})();
