/* ============================================================
   Sistem Input Data Layanan — script.js
   Menangani: validasi form, penyimpanan data (localStorage),
   dan render data ke tabel.
   ============================================================ */

(function () {
  "use strict";

  const STORAGE_KEY = "dataLayanan";

  /* ---------- Util ---------- */
  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function ambilData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function simpanData(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function formatWaktu(iso) {
    const d = new Date(iso);
    const tgl = d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
    const jam = d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    return `${tgl}, ${jam}`;
  }

  /* ---------- Validasi ---------- */
  function tampilkanError(input, pesan) {
    const group = input.closest(".form-group");
    if (!group) return;
    group.classList.add("field-error");
    const msgEl = $("#error-" + input.id);
    if (msgEl) msgEl.textContent = pesan;
  }

  function hapusError(input) {
    const group = input.closest(".form-group");
    if (!group) return;
    group.classList.remove("field-error");
  }

  function validasiForm(form) {
    let valid = true;

    const nama = $("#nama", form);
    const nim = $("#nim", form);
    const layanan = $("#layanan", form);

    if (nama.value.trim() === "") {
      tampilkanError(nama, "Nama wajib diisi");
      valid = false;
    } else {
      hapusError(nama);
    }

    if (nim.value.trim() === "") {
      tampilkanError(nim, "NIM wajib diisi");
      valid = false;
    } else if (!/^[0-9A-Za-z]+$/.test(nim.value.trim())) {
      tampilkanError(nim, "NIM hanya boleh berisi huruf/angka");
      valid = false;
    } else {
      hapusError(nim);
    }

    if (layanan.value.trim() === "") {
      tampilkanError(layanan, "Jenis layanan wajib dipilih");
      valid = false;
    } else {
      hapusError(layanan);
    }

    return valid;
  }

  /* ---------- Notifikasi ---------- */
  function tampilkanNotif(pesan, tipe) {
    const box = $("#notifBox");
    if (!box) return;
    box.textContent = pesan;
    box.className = "notif " + tipe;
    box.hidden = false;
    setTimeout(() => {
      box.hidden = true;
    }, 3000);
  }

  /* ---------- Halaman Form (index.html) ---------- */
  function setupFormInput() {
    const form = $("#formInput");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!validasiForm(form)) {
        tampilkanNotif("Cek lagi, ada field wajib yang belum diisi dengan benar.", "error");
        return;
      }

      const dataBaru = {
        id: Date.now(),
        nama: $("#nama", form).value.trim(),
        nim: $("#nim", form).value.trim(),
        layanan: $("#layanan", form).value,
        keterangan: $("#keterangan", form).value.trim(),
        waktu: new Date().toISOString(),
      };

      const semua = ambilData();
      semua.push(dataBaru);
      simpanData(semua);

      form.reset();
      tampilkanNotif("Data berhasil disimpan! Cek di halaman Tabel Data.", "success");
    });

    // hapus tanda error saat user mulai mengetik ulang
    ["nama", "nim", "layanan"].forEach((id) => {
      const el = $("#" + id, form);
      if (!el) return;
      el.addEventListener("input", () => hapusError(el));
      el.addEventListener("change", () => hapusError(el));
    });
  }

  /* ---------- Halaman Tabel (tabel.html) ---------- */
  function renderTabel(daftar) {
    const tbody = $("#tbodyData");
    const emptyState = $("#emptyState");
    const jumlahEl = $("#jumlahData");
    if (!tbody) return;

    if (jumlahEl) jumlahEl.textContent = `(${daftar.length} data)`;

    if (daftar.length === 0) {
      tbody.innerHTML = "";
      if (emptyState) emptyState.hidden = false;
      return;
    }

    if (emptyState) emptyState.hidden = true;

    tbody.innerHTML = daftar
      .map(
        (d, i) => `
      <tr data-id="${d.id}">
        <td>${i + 1}</td>
        <td>${escapeHtml(d.nama)}</td>
        <td>${escapeHtml(d.nim)}</td>
        <td>${escapeHtml(d.layanan)}</td>
        <td>${escapeHtml(d.keterangan) || "-"}</td>
        <td>${formatWaktu(d.waktu)}</td>
        <td><button type="button" class="btn btn-hapus" data-hapus="${d.id}">Hapus</button></td>
      </tr>
    `
      )
      .join("");
  }

  function escapeHtml(str) {
    if (!str) return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setupHalamanTabel() {
    const tbody = $("#tbodyData");
    if (!tbody) return;

    let semuaData = ambilData();
    renderTabel(semuaData);

    // hapus 1 data
    tbody.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-hapus]");
      if (!btn) return;
      const id = Number(btn.dataset.hapus);
      semuaData = semuaData.filter((d) => d.id !== id);
      simpanData(semuaData);
      renderTabel(semuaData);
    });

    // hapus semua
    const btnHapusSemua = $("#btnHapusSemua");
    if (btnHapusSemua) {
      btnHapusSemua.addEventListener("click", function () {
        if (semuaData.length === 0) return;
        const yakin = confirm("Yakin ingin menghapus semua data?");
        if (!yakin) return;
        semuaData = [];
        simpanData(semuaData);
        renderTabel(semuaData);
      });
    }

    // pencarian
    const inputCari = $("#cariData");
    if (inputCari) {
      inputCari.addEventListener("input", function () {
        const kata = inputCari.value.trim().toLowerCase();
        const hasil = semuaData.filter(
          (d) =>
            d.nama.toLowerCase().includes(kata) ||
            d.nim.toLowerCase().includes(kata)
        );
        renderTabel(hasil);
      });
    }
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    setupFormInput();
    setupHalamanTabel();
  });
})();
