// Data koleksi contoh (silakan ganti dengan koleksi pilihanmu)
const koleksi = [
  { id: 1, judul: "The Five Laws of Library Science", penulis: "S. R. Ranganathan", kategori: "Ilmu Perpustakaan", tahun: 1931 },
  { id: 2, judul: "Pengantar Ilmu Perpustakaan", penulis: "Sulistyo-Basuki", kategori: "Ilmu Perpustakaan", tahun: 1991 },
  { id: 3, judul: "Negeri 5 Menara", penulis: "Ahmad Fuadi", kategori: "Novel", tahun: 2009 },
  { id: 4, judul: "Atomic Habits", penulis: "James Clear", kategori: "Pengembangan Diri", tahun: 2018 },
  { id: 5, judul: "Filosofi Teras", penulis: "Henry Manampiring", kategori: "Pengembangan Diri", tahun: 2018 }
];

const KUNCI = "pinjamanUnand";

// Mengambil dan menyimpan data peminjaman di browser (localStorage)
function ambilPinjaman() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI)) || [];
  } catch (e) {
    return [];
  }
}

function simpanPinjaman(data) {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(data));
  } catch (e) {
    alert("Data tidak dapat disimpan di browser ini.");
  }
}

function sedangDipinjam(idBuku) {
  return ambilPinjaman().some(function (p) {
    return p.idBuku === idBuku && !p.kembali;
  });
}

function cariBuku(id) {
  return koleksi.find(function (b) { return b.id === id; });
}

// Statistik
function tampilkanStatistik() {
  const dipinjam = koleksi.filter(function (b) { return sedangDipinjam(b.id); }).length;
  document.getElementById("statTotal").textContent = koleksi.length;
  document.getElementById("statDipinjam").textContent = dipinjam;
  document.getElementById("statTersedia").textContent = koleksi.length - dipinjam;
}

// Isi pilihan kategori
function isiKategori() {
  const pilihan = document.getElementById("filterKategori");
  const daftar = [];
  koleksi.forEach(function (b) {
    if (daftar.indexOf(b.kategori) === -1) daftar.push(b.kategori);
  });
  daftar.forEach(function (k) {
    const opt = document.createElement("option");
    opt.value = k;
    opt.textContent = k;
    pilihan.appendChild(opt);
  });
}

// Tampilkan koleksi (dengan pencarian dan filter)
function tampilkanKoleksi() {
  const kata = document.getElementById("cari").value.toLowerCase();
  const kategori = document.getElementById("filterKategori").value;
  const wadah = document.getElementById("daftarBuku");
  wadah.innerHTML = "";

  const hasil = koleksi.filter(function (b) {
    const cocokKata = b.judul.toLowerCase().indexOf(kata) !== -1 ||
                      b.penulis.toLowerCase().indexOf(kata) !== -1;
    const cocokKategori = kategori === "Semua" || b.kategori === kategori;
    return cocokKata && cocokKategori;
  });

  if (hasil.length === 0) {
    const p = document.createElement("p");
    p.textContent = "Buku tidak ditemukan.";
    wadah.appendChild(p);
    return;
  }

  hasil.forEach(function (b) {
    const dipinjam = sedangDipinjam(b.id);
    const kartu = document.createElement("div");
    kartu.className = "kartu-buku";

    const judul = document.createElement("h3");
    judul.textContent = b.judul;

    const info = document.createElement("p");
    info.textContent = b.penulis + " (" + b.tahun + ")";

    const kat = document.createElement("p");
    kat.textContent = "Kategori: " + b.kategori;

    const status = document.createElement("span");
    status.className = "badge " + (dipinjam ? "dipinjam" : "tersedia");
    status.textContent = dipinjam ? "Dipinjam" : "Tersedia";

    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = "tombol";
    tombol.textContent = "Pinjam";
    tombol.disabled = dipinjam;
    tombol.addEventListener("click", function () {
      document.getElementById("pilihBuku").value = String(b.id);
      document.getElementById("peminjaman").scrollIntoView({ behavior: "smooth" });
    });

    kartu.appendChild(judul);
    kartu.appendChild(info);
    kartu.appendChild(kat);
    kartu.appendChild(status);
    kartu.appendChild(tombol);
    wadah.appendChild(kartu);
  });
}

// Pilihan buku di formulir (hanya yang tersedia)
function isiPilihanBuku() {
  const pilihan = document.getElementById("pilihBuku");
  pilihan.innerHTML = "";
  const tersedia = koleksi.filter(function (b) { return !sedangDipinjam(b.id); });

  if (tersedia.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Semua buku sedang dipinjam";
    pilihan.appendChild(opt);
    return;
  }

  tersedia.forEach(function (b) {
    const opt = document.createElement("option");
    opt.value = String(b.id);
    opt.textContent = b.judul + " - " + b.penulis;
    pilihan.appendChild(opt);
  });
}

// Tabel daftar peminjaman
function tampilkanDaftarPinjam() {
  const isi = document.getElementById("isiPinjam");
  isi.innerHTML = "";
  const data = ambilPinjaman();

  if (data.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "Belum ada peminjaman.";
    tr.appendChild(td);
    isi.appendChild(tr);
    return;
  }

  data.forEach(function (p, urutan) {
    const buku = cariBuku(p.idBuku);
    const tr = document.createElement("tr");

    [buku ? buku.judul : "-", p.nama, p.tanggal, p.kembali ? "Dikembalikan" : "Dipinjam"].forEach(function (teks) {
      const td = document.createElement("td");
      td.textContent = teks;
      tr.appendChild(td);
    });

    const tdAksi = document.createElement("td");
    if (!p.kembali) {
      const tombol = document.createElement("button");
      tombol.type = "button";
      tombol.className = "tombol";
      tombol.textContent = "Kembalikan";
      tombol.addEventListener("click", function () {
        const semua = ambilPinjaman();
        semua[urutan].kembali = true;
        simpanPinjaman(semua);
        segarkan();
      });
      tdAksi.appendChild(tombol);
    } else {
      tdAksi.textContent = "-";
    }
    tr.appendChild(tdAksi);
    isi.appendChild(tr);
  });
}

function segarkan() {
  tampilkanStatistik();
  tampilkanKoleksi();
  isiPilihanBuku();
  tampilkanDaftarPinjam();
}

// Kirim formulir peminjaman
document.getElementById("formPinjam").addEventListener("submit", function (e) {
  e.preventDefault();
  const idBuku = parseInt(document.getElementById("pilihBuku").value, 10);
  const pesan = document.getElementById("pesan");

  if (!idBuku || sedangDipinjam(idBuku)) {
    pesan.textContent = "Buku tidak tersedia, silakan pilih buku lain.";
    return;
  }

  const data = ambilPinjaman();
  data.push({
    idBuku: idBuku,
    nama: document.getElementById("nama").value.trim(),
    nim: document.getElementById("nim").value.trim(),
    tanggal: document.getElementById("tanggal").value,
    kembali: false
  });
  simpanPinjaman(data);

  pesan.textContent = "Peminjaman berhasil dicatat: " + cariBuku(idBuku).judul;
  document.getElementById("nama").value = "";
  document.getElementById("nim").value = "";
  segarkan();
});

document.getElementById("hapusSemua").addEventListener("click", function () {
  if (confirm("Hapus semua data peminjaman?")) {
    simpanPinjaman([]);
    document.getElementById("pesan").textContent = "";
    segarkan();
  }
});

document.getElementById("cari").addEventListener("input", tampilkanKoleksi);
document.getElementById("filterKategori").addEventListener("change", tampilkanKoleksi);

// Tanggal hari ini sebagai nilai awal
document.getElementById("tanggal").value = new Date().toISOString().slice(0, 10);

isiKategori();
segarkan();