async function loadLayouts() {

    const isInsidePages =
        window.location.pathname.includes("/pages/");

    const basePath = isInsidePages ? "../" : "";

    try {

        const navbar = await fetch(`${basePath}layouts/navbar.html`);
        document.getElementById("navbar-container")
            .innerHTML = await navbar.text();

        const sidebar = await fetch(`${basePath}layouts/sidebar.html`);
        document.getElementById("sidebar-container")
            .innerHTML = await sidebar.text();

        initSidebar();

    } catch (err) {

        console.error("Gagal load layout:", err);

    }

}

function initSidebar() {
    const menuBtn = document.getElementById("menuBtn");
    const closeBtn = document.getElementById('closeBtn');
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlay");

    // Pastikan elemen penting ada sebelum lanjut (termasuk closeBtn yang baru)
    if (!menuBtn || !sidebar || !overlay || !closeBtn) return;

    // Fungsi buka sidebar
    function openSidebar() {
        sidebar.classList.remove("right-[-100%]");
        sidebar.classList.add("right-0");
        overlay.classList.remove("hidden");
        document.body.style.overflow = "hidden"; // Biar background gak ikut ke-scroll di HP
    }

    // Fungsi tutup sidebar
    function closeSidebar() {
        sidebar.classList.remove("right-0");
        sidebar.classList.add("right-[-100%]");
        overlay.classList.add("hidden");
        document.body.style.overflow = ""; // Balikin scroll halaman utama
    }

    // Pasang Event Listener ke masing-masing tombol
    menuBtn.addEventListener("click", openSidebar);
    closeBtn.addEventListener("click", closeSidebar);
    overlay.addEventListener("click", closeSidebar);
}

// Panggil fungsinya di dalam loadLayouts atau DOMContentLoaded kamu
document.addEventListener("DOMContentLoaded", () => {
    // Jika loadLayouts itu fungsi buatanmu untuk nge-load komponen header/sidebar
    // Pastikan initSidebar() dipanggil SETELAH HTML navbar & sidebar selesai di-inject/di-load.
    loadLayouts();
    initSidebar();
});

/* =========================
   HALAMAN SALDO
========================= */

if (document.getElementById("transactionForm")) {

    const STORAGE_KEY = "wallet_transactions";

    const modalOverlay = document.getElementById("modalOverlay");
    const openModal = document.getElementById("openModal");
    const closeModal = document.getElementById("closeModal");

    const transactionForm = document.getElementById("transactionForm");

    const totalSaldo = document.getElementById("totalSaldo");
    const saldoMasuk = document.getElementById("saldoMasuk");
    const saldoKeluar = document.getElementById("saldoKeluar");

    const transactionList = document.getElementById("transactionList");

    const resetData = document.getElementById("resetData");

    /* =========================
       MODAL
    ========================= */

    openModal.addEventListener("click", () => {
        modalOverlay.classList.remove("hidden");
    });

    closeModal.addEventListener("click", () => {
        modalOverlay.classList.add("hidden");
    });

    modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.add("hidden");
        }
    });

    /* =========================
       UTIL
    ========================= */

    function formatRupiah(number) {
        return "Rp " + Number(number).toLocaleString("id-ID");
    }

    function getTransactions() {
        return JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        ) || [];
    }

    function saveTransactions(data) {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(data)
        );
    }

    /* =========================
       RENDER CARD
    ========================= */

    function updateSummary() {

        const transactions = getTransactions();

        let masuk = 0;
        let keluar = 0;

        transactions.forEach(item => {

            if (item.kategori === "pemasukan") {
                masuk += Number(item.nominal);
            } else {
                keluar += Number(item.nominal);
            }

        });

        totalSaldo.textContent =
            formatRupiah(masuk - keluar);

        saldoMasuk.textContent =
            formatRupiah(masuk);

        saldoKeluar.textContent =
            formatRupiah(keluar);
    }

    /* =========================
       RENDER TRANSAKSI
    ========================= */

    function renderTransactions() {

        const transactions = getTransactions();

        if (transactions.length === 0) {

            transactionList.innerHTML = `
                <div class="text-center py-10 font-semibold text-gray-500">
                    Belum ada transaksi
                </div>
            `;

            updateSummary();
            return;
        }

        transactionList.innerHTML = "";

        transactions
            .sort((a, b) =>
                new Date(b.tanggal) -
                new Date(a.tanggal)
            )
            .forEach(item => {

                const card = document.createElement("div");

                card.className =
                    "bg-yellow-50 border-4 border-black rounded-2xl p-4 flex justify-between items-center";

                const warna =
                    item.kategori === "pemasukan"
                        ? "text-green-600"
                        : "text-red-600";

                const simbol =
                    item.kategori === "pemasukan"
                        ? "+"
                        : "-";

                card.innerHTML = `
                    <div>

                        <h3 class="font-black text-lg">
                            ${item.nama}
                        </h3>

                        <p class="text-sm text-gray-600">
                            ${new Date(item.tanggal)
                        .toLocaleString("id-ID")}
                        </p>

                        <p class="${warna} font-bold mt-1">
                            ${simbol} ${formatRupiah(item.nominal)}
                        </p>

                    </div>

                    <button class="hapusBtn bg-red-100 text-red-700 border-2 border-black px-4 py-2 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[0.5px] hover:translate-y-[0.5px] hover:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 font-black text-xs md:text-sm cursor-pointer"
                     data-id="${item.id}">
                          ❌ Hapus
                    </button>
                `;

                transactionList.appendChild(card);
            });

        updateSummary();

        document
            .querySelectorAll(".hapusBtn")
            .forEach(btn => {

                btn.addEventListener("click", () => {

                    const id =
                        Number(btn.dataset.id);

                    let data =
                        getTransactions();

                    data = data.filter(
                        item => item.id !== id
                    );

                    saveTransactions(data);

                    renderTransactions();
                });

            });
    }

    /* =========================
       TAMBAH TRANSAKSI
    ========================= */

    transactionForm.addEventListener(
        "submit",
        (e) => {

            e.preventDefault();

            const transaksi = {

                id: Date.now(),

                kategori:
                    document.getElementById("kategori").value,

                nama:
                    document.getElementById("nama").value,

                nominal:
                    Number(
                        document.getElementById("nominal").value
                    ),

                tanggal:
                    document.getElementById("tanggal").value
            };

            const data =
                getTransactions();

            data.push(transaksi);

            saveTransactions(data);

            transactionForm.reset();

            modalOverlay.classList.add("hidden");

            renderTransactions();
        }
    );

    /* =========================
       RESET DATA
    ========================= */

    resetData.addEventListener("click", () => {

        const yakin = confirm(
            "Reset seluruh transaksi dan saldo?"
        );

        if (!yakin) return;

        localStorage.removeItem(STORAGE_KEY);

        renderTransactions();
    });

    /* =========================
       INIT
    ========================= */

    renderTransactions();
}

/* =========================
   HALAMAN TABUNGAN
========================= */

if (document.getElementById("targetForm")) {

    const SAVING_KEY = "wallet_savings";
    const TRANSACTION_KEY = "wallet_transactions";

    const targetModal = document.getElementById("targetModal");
    const setorModal = document.getElementById("setorModal");

    const openTargetModal =
        document.getElementById("openTargetModal");

    const closeTargetModal =
        document.getElementById("closeTargetModal");

    const closeSetorModal =
        document.getElementById("closeSetorModal");

    const targetForm =
        document.getElementById("targetForm");

    const setorForm =
        document.getElementById("setorForm");

    const savingContainer =
        document.getElementById("savingContainer");

    /* =========================
       UTIL
    ========================= */

    function formatRupiah(number) {
        return "Rp " +
            Number(number).toLocaleString("id-ID");
    }

    function getSavings() {
        return JSON.parse(
            localStorage.getItem(SAVING_KEY)
        ) || [];
    }

    function saveSavings(data) {
        localStorage.setItem(
            SAVING_KEY,
            JSON.stringify(data)
        );
    }

    function getTransactions() {
        return JSON.parse(
            localStorage.getItem(TRANSACTION_KEY)
        ) || [];
    }

    function getCurrentBalance() {

        const transactions =
            getTransactions();

        let masuk = 0;
        let keluar = 0;

        transactions.forEach(item => {

            if (item.kategori === "pemasukan") {
                masuk += Number(item.nominal);
            } else {
                keluar += Number(item.nominal);
            }

        });

        return masuk - keluar;
    }

    /* =========================
       MODAL
    ========================= */

    openTargetModal.addEventListener(
        "click",
        () => {
            targetModal.classList.remove("hidden");
        }
    );

    closeTargetModal.addEventListener(
        "click",
        () => {
            targetModal.classList.add("hidden");
        }
    );

    closeSetorModal.addEventListener(
        "click",
        () => {
            setorModal.classList.add("hidden");
        }
    );

    targetModal.addEventListener(
        "click",
        (e) => {
            if (e.target === targetModal) {
                targetModal.classList.add("hidden");
            }
        }
    );

    setorModal.addEventListener(
        "click",
        (e) => {
            if (e.target === setorModal) {
                setorModal.classList.add("hidden");
            }
        }
    );

    /* =========================
       TAMBAH TARGET
    ========================= */

    targetForm.addEventListener(
        "submit",
        (e) => {

            e.preventDefault();

            const data =
                getSavings();

            data.push({

                id: Date.now(),

                nama:
                    document.getElementById("targetNama").value,

                target:
                    Number(
                        document.getElementById("targetNominal").value
                    ),

                deadline:
                    document.getElementById("targetDeadline").value,

                terkumpul: 0,

                riwayat: []

            });

            saveSavings(data);

            targetForm.reset();

            targetModal.classList.add("hidden");

            renderSavings();

        }
    );

    /* =========================
       RENDER
    ========================= */

    function renderSavings() {

        const savings =
            getSavings();

        if (savings.length === 0) {

            savingContainer.innerHTML = `
                <div class="bg-white rounded-3xl neo p-10 text-center">
                    <h2 class="font-black text-xl">
                        Belum ada target tabungan
                    </h2>
                </div>
            `;

            return;
        }

        savingContainer.innerHTML = "";

        savings.forEach(item => {

            const persen =
                Math.min(
                    (item.terkumpul / item.target) * 100,
                    100
                );

            const card =
                document.createElement("div");

            card.className =
                "bg-white rounded-3xl neo p-6";

            card.innerHTML = `

                <div class="flex flex-col md:flex-row md:justify-between gap-4">

                    <div>

                        <h2 class="text-2xl font-black">
                            ${item.nama}
                        </h2>

                        <p class="font-medium mt-1">
                            Deadline:
                            ${new Date(item.deadline)
                    .toLocaleDateString("id-ID")}
                        </p>

                    </div>

                    <div class="flex gap-2.5 sm:gap-3 w-full mt-4">

                  <button class="setorBtn flex-1 bg-cyan-100 text-cyan-900 border-2 border-black px-4 py-2.5 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[0.5px] hover:translate-y-[0.5px] hover:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 font-black text-xs md:text-sm cursor-pointer flex items-center justify-center gap-1"
            data-id="${item.id}">
        💰 Setor
                 </button>

              <button class="hapusTarget flex-1 bg-red-100 text-red-700 border-2 border-black px-4 py-2.5 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[0.5px] hover:translate-y-[0.5px] hover:shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all duration-100 font-black text-xs md:text-sm cursor-pointer flex items-center justify-center gap-1"
            data-id="${item.id}">
        ❌ Hapus
               </button>

</div>

                </div>

                <div class="mt-5">

                    <div class="flex justify-between font-bold mb-2">

                        <span>
                            ${formatRupiah(item.terkumpul)}
                        </span>

                        <span>
                            ${formatRupiah(item.target)}
                        </span>

                    </div>

                    <div class="w-full h-6 bg-gray-200 border-2 border-black rounded-full overflow-hidden">

                        <div
                            style="width:${persen}%"
                            class="h-full bg-green-400">
                        </div>

                    </div>

                    <p class="font-black mt-2">
                        ${persen.toFixed(0)}%
                    </p>

                </div>

                <div class="mt-5">

                    <h3 class="font-black text-lg mb-3">
                        Riwayat Setoran
                    </h3>

                    ${item.riwayat.length === 0
                    ? `
                            <p class="text-gray-500">
                                Belum ada setoran
                            </p>
                        `
                    :
                    item.riwayat.map(r => `
                            <div class="border-2 border-black rounded-xl p-3 mb-2">

                                <div class="font-bold">
                                    ${formatRupiah(r.nominal)}
                                </div>

                                <div class="text-sm text-gray-600">
                                    ${new Date(r.tanggal)
                            .toLocaleString("id-ID")}
                                </div>

                            </div>
                        `).join("")
                }

                </div>
            `;

            savingContainer.appendChild(card);
        });

        attachEvents();
    }

    /* =========================
       EVENTS
    ========================= */

    function attachEvents() {

        document
            .querySelectorAll(".setorBtn")
            .forEach(btn => {

                btn.addEventListener(
                    "click",
                    () => {

                        document
                            .getElementById("savingId")
                            .value = btn.dataset.id;

                        setorModal.classList.remove("hidden");

                    }
                );

            });

        document
            .querySelectorAll(".hapusTarget")
            .forEach(btn => {

                btn.addEventListener(
                    "click",
                    () => {

                        if (
                            !confirm(
                                "Hapus target tabungan?"
                            )
                        ) return;

                        const id =
                            Number(btn.dataset.id);

                        const data =
                            getSavings()
                                .filter(
                                    item => item.id !== id
                                );

                        saveSavings(data);

                        renderSavings();

                    }
                );

            });

    }

    /* =========================
       SETOR TABUNGAN
    ========================= */

    setorForm.addEventListener(
        "submit",
        (e) => {

            e.preventDefault();

            const nominal =
                Number(
                    document.getElementById("setorNominal").value
                );

            const saldo =
                getCurrentBalance();

            if (nominal > saldo) {

                alert(
                    "Saldo tidak mencukupi!"
                );

                return;
            }

            const savingId =
                Number(
                    document.getElementById("savingId").value
                );

            const savings =
                getSavings();

            const target =
                savings.find(
                    item => item.id === savingId
                );

            target.terkumpul += nominal;

            target.riwayat.push({
                nominal,
                tanggal:
                    new Date().toISOString()
            });

            saveSavings(savings);

            /* kurangi saldo */

            const transaksi =
                getTransactions();

            transaksi.push({

                id: Date.now(),

                kategori: "pengeluaran",

                nama: "Setor Tabungan",

                nominal: nominal,

                tanggal:
                    new Date().toISOString()

            });

            localStorage.setItem(
                TRANSACTION_KEY,
                JSON.stringify(transaksi)
            );

            setorForm.reset();

            setorModal.classList.add("hidden");

            renderSavings();

            alert(
                "Setoran berhasil!"
            );

        }
    );

    /* =========================
       INIT
    ========================= */

    renderSavings();
}

/* =========================
   DASHBOARD
========================= */

if (
    document.getElementById("activeTargets") &&
    document.getElementById("financialInsight")
) {

    const SAVING_KEY = "wallet_savings";
    const TRANSACTION_KEY = "wallet_transactions";

    function formatRupiah(number) {
        return "Rp " +
            Number(number).toLocaleString("id-ID");
    }

    /* =========================
       TARGET AKTIF
    ========================= */

    function renderActiveTargets() {

        const container =
            document.getElementById("activeTargets");

        const savings =
            JSON.parse(
                localStorage.getItem(SAVING_KEY)
            ) || [];

        if (savings.length === 0) {

            container.innerHTML = `
                <p class="text-gray-500">
                    Belum ada target tabungan.
                </p>
            `;

            return;
        }

        container.innerHTML = "";

        savings.forEach(item => {

            const persen =
                Math.min(
                    (item.terkumpul / item.target) * 100,
                    100
                );

            container.innerHTML += `
                <div>

                    <div class="flex justify-between mb-2">

                        <span class="font-black">
                            ${item.nama}
                        </span>

                        <span class="font-bold">
                            ${persen.toFixed(0)}%
                        </span>

                    </div>

                    <div class="w-full h-5 bg-gray-200 border-2 border-black rounded-full overflow-hidden">

                        <div
                            class="h-full bg-green-400"
                            style="width:${persen}%">
                        </div>

                    </div>

                </div>
            `;
        });
    }

    /* =========================
       INSIGHT
    ========================= */

    function renderInsight() {

        const insight =
            document.getElementById("financialInsight");

        const transactions =
            JSON.parse(
                localStorage.getItem(TRANSACTION_KEY)
            ) || [];

        let masuk = 0;
        let keluar = 0;

        transactions.forEach(item => {

            if (item.kategori === "pemasukan") {

                masuk += Number(item.nominal);

            } else {

                keluar += Number(item.nominal);

            }

        });

        if (masuk === 0 && keluar === 0) {

            insight.textContent =
                "Belum ada aktivitas keuangan.";

            return;
        }

        if (keluar > masuk) {

            const persen =
                ((keluar - masuk) / masuk) * 100;

            insight.innerHTML = `
                Pengeluaran lebih besar
                <strong>${persen.toFixed(0)}%</strong>
                dibanding pemasukan.
            `;

            return;
        }

        if (masuk > keluar) {

            const persen =
                ((masuk - keluar) / masuk) * 100;

            insight.innerHTML = `
                Keuanganmu sehat.
                Pengeluaran lebih rendah
                <strong>${persen.toFixed(0)}%</strong>
                dari pemasukan.
            `;

            return;
        }

        insight.textContent =
            "Pemasukan dan pengeluaran saat ini seimbang.";
    }

    renderActiveTargets();
    renderInsight();
}