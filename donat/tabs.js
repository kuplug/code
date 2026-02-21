document.addEventListener('DOMContentLoaded', function() {
    const tabs = document.querySelectorAll('.tabs li');
    const contents = document.querySelectorAll('.tabs-content > li');

    // Fungsi Aktivasi Tab
    function activateTab(index) {
        // 1. Reset semua tab & konten
        tabs.forEach(tab => tab.classList.remove('active-tab'));
        contents.forEach(content => content.classList.remove('active-content'));

        // 2. Aktifkan yang dipilih
        tabs[index].classList.add('active-tab');
        contents[index].classList.add('active-content');

        // 3. Logika khusus "Help" mengacu pada tabs.js
        const label = tabs[index].textContent.toLowerCase();
        if (label === 'help') {
            console.log("Memicu pemuatan JSON petunjuk teknis...");
            // loadTechnicalHelp(); // Fungsi ini bisa dipanggil jika ada fetch
        }
    }

    // Event Listener Klik
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            activateTab(index);
        });
    });

    /**
     * Fungsi Global setTabs agar bisa dipanggil modul lain
     * Contoh: window.setTabs(["User", "Help"])
     */
    window.setTabs = function(newTabsArray) {
        const tabsBar = document.getElementById('tabsBar');
        tabsBar.innerHTML = '';

        newTabsArray.forEach((text, i) => {
            const li = document.createElement('li');
            li.textContent = text;
            if(i === 0) li.className = 'active-tab';
            li.onclick = () => activateTab(i);
            tabsBar.appendChild(li);
        });

        console.log("Tabs diperbarui menjadi:", newTabsArray);
    };
});
