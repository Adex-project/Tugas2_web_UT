const STORAGE_KEY = "tugas_vue_stok_v2";

const app = Vue.createApp({
  data() {
    return {
      bahanAjar: [],
      cari: "",
      filterStok: "all",
      showModal: false,
      editMode: false,
      form: { kode: "", nama: "", stok: 0 },
      validationMessage: "",
      modalHintHtml: "<em>Tip:</em> Masukkan kode unik (mis. BA005). Stok harus angka >= 0."
    };
  },
  computed: {
    // filtered list based on search and filter
    filtered() {
      const q = this.cari.trim().toLowerCase();
      return this.bahanAjar
        .filter(item => {
          if (this.filterStok === "aman") return item.stok > 10;
          if (this.filterStok === "menipis") return item.stok > 0 && item.stok <= 10;
          if (this.filterStok === "habis") return item.stok === 0;
          return true;
        })
        .filter(item => {
          if (!q) return true;
          return item.nama.toLowerCase().includes(q) || item.kode.toLowerCase().includes(q);
        });
    },
    // computed total stok
    totalStok() {
      return this.bahanAjar.reduce((s, i) => s + Number(i.stok), 0);
    },
    // example of computed HTML summary (v-html usage)
    stokSummaryHtml() {
      const aman = this.bahanAjar.filter(i => i.stok > 10).length;
      const menipis = this.bahanAjar.filter(i => i.stok > 0 && i.stok <= 10).length;
      const habis = this.bahanAjar.filter(i => i.stok === 0).length;
      return `<strong>Ringkasan:</strong> Aman: ${aman} · Menipis: ${menipis} · Habis: ${habis}`;
    }
  },
  methods: {
    load() {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try { this.bahanAjar = JSON.parse(raw); return; } catch(e){ /* ignore */ }
      }
      this.bahanAjar = dataBahanAjar.slice();
      this.saveToStorage();
    },
    saveToStorage() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.bahanAjar));
    },
    openAdd() {
      this.editMode = false;
      this.validationMessage = "";
      this.form = { kode: this.generateKode(), nama: "", stok: 0 };
      this.showModal = true;
    },
    openEdit(item) {
      this.editMode = true;
      this.validationMessage = "";
      this.form = { kode: item.kode, nama: item.nama, stok: item.stok };
      this.showModal = true;
    },
    closeModal() {
      this.showModal = false;
      this.validationMessage = "";
    },
    save() {
      // Simple validation
      if (!this.form.kode || !this.form.nama) {
        this.validationMessage = "Kode dan Nama wajib diisi.";
        return;
      }
      if (isNaN(this.form.stok) || Number(this.form.stok) < 0) {
        this.validationMessage = "Stok harus angka >= 0.";
        return;
      }
      if (!this.editMode) {
        // check duplicate kode
        if (this.bahanAjar.some(x => x.kode.toLowerCase() === this.form.kode.toLowerCase())) {
          this.validationMessage = "Kode sudah ada. Gunakan kode lain.";
          return;
        }
        this.bahanAjar.push({ kode: this.form.kode, nama: this.form.nama, stok: Number(this.form.stok) });
      } else {
        const idx = this.bahanAjar.findIndex(x => x.kode === this.form.kode);
        if (idx !== -1) {
          this.bahanAjar[idx].nama = this.form.nama;
          this.bahanAjar[idx].stok = Number(this.form.stok);
        }
      }
      this.saveToStorage();
      this.closeModal();
    },
    hapus(kode) {
      if (!confirm("Hapus item ini?")) return;
      this.bahanAjar = this.bahanAjar.filter(x => x.kode !== kode);
      this.saveToStorage();
    },
    resetCari() {
      this.cari = "";
      this.filterStok = "all";
    },
    // reset all data back to initial sample (clear localStorage)
    resetAll() {
      if (!confirm("Reset semua data ke kondisi awal?")) return;
      localStorage.removeItem(STORAGE_KEY);
      this.load();
    },
    generateKode() {
      // Find max numeric suffix and increment
      const nums = this.bahanAjar
        .map(b => (b.kode.match(/\d+$/) || ["0"])[0])
        .map(n => parseInt(n, 10) || 0);
      const max = nums.length ? Math.max(...nums) : 0;
      const next = (max + 1).toString().padStart(3, "0");
      return "BA" + next;
    }
  },
  mounted() {
    this.load();
  },
  watch: {
    // watcher 1: search query (satu watcher)
    cari(newVal, oldVal) {
      console.log("Watcher cari:", oldVal, "→", newVal);
      // demonstrasi: bisa simpan riwayat pencarian jika perlu
    },
    // watcher 2: form.kode (validasi atau auto-suggest)
    'form.kode'(newVal) {
      if (!newVal) return;
      // jika kode sudah ada saat akan menambahkan, beri peringatan ringan
      if (!this.editMode && this.bahanAjar.some(x => x.kode.toLowerCase() === newVal.toLowerCase())) {
        this.validationMessage = "Kode sudah ada (watcher mendeteksi).";
      } else {
        // clear message only if it was kode-duplicate
        if (this.validationMessage && this.validationMessage.includes("Kode sudah ada")) {
          this.validationMessage = "";
        }
      }
    },
    // deep watcher untuk perubahan bahanAjar — otomatis simpan
    bahanAjar: {
      handler() {
        this.saveToStorage();
      },
      deep: true
    }
  }
});

app.mount("#app");
