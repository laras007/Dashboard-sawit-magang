// Konfigurasi URL API (Backend Lokal)
const API_URL = 'http://localhost:3000/api/sawit'; 

async function initDashboard() {
    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const jsonResponse = await response.json();
        const dataSawit = jsonResponse.data; // Mengambil array dari key "data"

        // Validasi data
        if (!Array.isArray(dataSawit)) {
            throw new Error("Format data backend bukan array.");
        }

        // 1. Hitung Total & Update Kartu
        hitungTotal(dataSawit);

        // 2. Render Marker Peta
        if (typeof map !== 'undefined' && map) {
            renderMarkers(dataSawit);
        } else {
            document.addEventListener('mapReady', () => renderMarkers(dataSawit));
        }

    } catch (error) {
        console.error("Gagal mengambil data:", error);
        // Alert opsional, bisa dihapus jika mengganggu
        // alert("Gagal memuat data API. Pastikan backend (port 3000) jalan.");
    }
}

function hitungTotal(data) {
    let total = { jk: 0, km: 0, ab: 0, tm: 0, tn: 0, tt: 0 };

    data.forEach(d => {
        total.jk += Number(d.janjang_kosong || 0);
        total.km += Number(d.kurang_masak || 0);
        total.ab += Number(d.tbs_abnormal || 0);
        total.tm += Number(d.tbs_masak || 0);
        total.tn += Number(d.tbs_mentah || 0);
        total.tt += Number(d.terlalu_masak || 0);
    });

    // Masukkan angka ke dalam HTML (Span ID)
    document.getElementById("jk").innerText = total.jk;
    document.getElementById("km").innerText = total.km;
    document.getElementById("ab").innerText = total.ab;
    document.getElementById("tm").innerText = total.tm;
    document.getElementById("tn").innerText = total.tn;
    document.getElementById("tt").innerText = total.tt;

    // Panggil fungsi di index.html untuk update Pie Chart
    if (typeof window.updatePieChart === 'function') {
        window.updatePieChart();
    }
}

function renderMarkers(data) {
    data.forEach(item => {
        let jumlah = 
            (Number(item.janjang_kosong)||0) + 
            (Number(item.kurang_masak)||0) + 
            (Number(item.tbs_abnormal)||0) + 
            (Number(item.tbs_masak)||0) + 
            (Number(item.tbs_mentah)||0) + 
            (Number(item.terlalu_masak)||0);

        const marker = L.marker([item.latitude, item.longitude]).addTo(map);
        
        marker.bindPopup(`
            <div style="text-align:center;">
                <strong>Hasil Deteksi</strong><br>
                Jumlah Tandan: <b>${jumlah}</b>
            </div>
        `);

        marker.on('mouseover', function () { this.openPopup(); });
        marker.on('mouseout', function () { this.closePopup(); });
    });
}

// Jalankan Fungsi Utama
initDashboard();