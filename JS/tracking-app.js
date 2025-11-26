const TRACK_KEY = "tugas_vue_tracking_v2";
const trackingApp = Vue.createApp({
  data() {
    return {
      nomorDO: "",
      status: "",
      history: []
    };
  },
  computed: {
    historyCount() {
      return this.history.length;
    }
  },
  methods: {
    load() {
      const raw = localStorage.getItem(TRACK_KEY);
      if (raw) {
        try { this.history = JSON.parse(raw); } catch(e){ this.history = []; }
      }
    },
    saveHistory() {
      localStorage.setItem(TRACK_KEY, JSON.stringify(this.history));
    },
    cekStatus() {
      if (!this.nomorDO.trim()) { this.status = "Masukkan nomor DO terlebih dahulu!"; return; }
      const n = this.nomorDO.trim().toUpperCase();
      if (n.startsWith("DO")) {
        if (n === "DO123") this.status = "Pesanan sedang dikirim";
        else if (n === "DO999") this.status = "Pesanan telah selesai";
        else this.status = "Dalam antrian - menunggu pemrosesan";
      } else {
        this.status = "Nomor DO tidak valid";
      }
      // simpan ke riwayat
      this.history.unshift({ nomor: n, status: this.status, time: new Date().toISOString() });
      if (this.history.length > 50) this.history.pop();
      this.saveHistory();
    },
    resetForm() { this.nomorDO = ""; this.status = ""; },
    clearHistory() {
      if (!confirm("Hapus riwayat?")) return;
      this.history = [];
      this.saveHistory();
    },
    useHistory(nomor) {
      this.nomorDO = nomor;
      this.cekStatus();
    },
    formatTime(iso) {
      const d = new Date(iso);
      return d.toLocaleString();
    }
  },
  mounted() { this.load(); },
  watch: {
    nomorDO(newVal) {
      // simple watcher to uppercase input automatically
      if (!newVal) return;
      this.nomorDO = newVal.toUpperCase();
    }
  }
});
trackingApp.mount("#trackingApp");
