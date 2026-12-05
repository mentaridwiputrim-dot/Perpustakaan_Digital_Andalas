// Data koleksi contoh (silakan ganti dengan koleksi pilihanmu)
const koleksi = [
  { id: 1, judul: "Laskar Pelangi", penulis: "Andrea Hirata", kategori: "Novel", tahun: 2005 },
  { id: 2, judul: "Negeri 5 Menara", penulis: "Ahmad Fuadi", kategori: "Novel", tahun: 2009 },
  { id: 3, judul: "Pulang", penulis: "Leila S. Chudori", kategori: "Novel", tahun: 2012 },
  { id: 4, judul: "Laut Bercerita", penulis: "Leila S. Chudori", kategori: "Novel", tahun: 2017 },
  { id: 5, judul: "Bumi Manusia", penulis: "Pramoedya Ananta Toer", kategori: "Sastra Klasik", tahun: 1980 },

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

function daftarKategori() {
  const daftar = [];
  koleksi.forEach(function (b) {
    if (daftar.indexOf(b.kategori) === -1) daftar.push(b.kategori);
  });
  return daftar;
}

// Dua huruf awal judul untuk sampul buku
function ambilInisial(judul) {
  const kata = judul.replace(/^(The|A)\s+/i, "").split(" ");
  const awal = kata[0].charAt(0) + (kata[1] ? kata[1].charAt(0) : "");
  return awal.toUpperCase();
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
  daftarKategori().forEach(function (k) {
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
  const semuaKategori = daftarKategori();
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

    const sampul = document.createElement("div");
    sampul.className = "sampul warna" + (semuaKategori.indexOf(b.kategori) % 6);
    sampul.textContent = ambilInisial(b.judul);

    const judul = document.createElement("h3");
    judul.textContent = b.judul;

    const info = document.createElement("p");
    info.textContent = b.penulis + " (" + b.tahun + ")";

    const kat = document.createElement("p");
    kat.textContent = b.kategori;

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

    kartu.appendChild(sampul);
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
      tombol.className = "tombol kecil";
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
  segarkanModal();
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

/* ==========================================================
   FITUR LAYANAN: SIRKULASI DAN KATALOG ONLINE
   ========================================================== */

let kategoriAktif = "Semua";

function bukaModal(id) {
  const modal = document.getElementById(id);
  modal.hidden = false;
  document.body.classList.add("modal-terbuka");
  if (id === "modalKatalog") buatChipKategori();
  segarkanModal();
  modal.querySelector(".modal-tutup").focus();
}

function tutupModal(modal) {
  modal.hidden = true;
  document.body.classList.remove("modal-terbuka");
}

function tutupSemuaModal() {
  document.querySelectorAll(".modal").forEach(tutupModal);
}

function segarkanModal() {
  if (!document.getElementById("modalKatalog").hidden) tampilkanHasilKatalog();
  if (!document.getElementById("modalSirkulasi").hidden) tampilkanCekPinjam();
}

// ----- Katalog Online -----
function buatChipKategori() {
  const wadah = document.getElementById("chipKategori");
  wadah.innerHTML = "";
  ["Semua"].concat(daftarKategori()).forEach(function (k) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (k === kategoriAktif ? " aktif" : "");
    chip.textContent = k;
    chip.addEventListener("click", function () {
      kategoriAktif = k;
      buatChipKategori();
      tampilkanHasilKatalog();
    });
    wadah.appendChild(chip);
  });
}

function tampilkanHasilKatalog() {
  const kata = document.getElementById("katalogCari").value.toLowerCase();
  const wadah = document.getElementById("hasilKatalog");
  wadah.innerHTML = "";

  const hasil = koleksi.filter(function (b) {
    const cocokKata = b.judul.toLowerCase().indexOf(kata) !== -1 ||
                      b.penulis.toLowerCase().indexOf(kata) !== -1;
    const cocokKategori = kategoriAktif === "Semua" || b.kategori === kategoriAktif;
    return cocokKata && cocokKategori;
  });

  document.getElementById("jumlahHasil").textContent = hasil.length + " buku ditemukan";

  hasil.forEach(function (b) {
    const dipinjam = sedangDipinjam(b.id);
    const baris = document.createElement("div");
    baris.className = "baris-hasil";

    const teks = document.createElement("div");
    const judul = document.createElement("strong");
    judul.textContent = b.judul;
    const info = document.createElement("span");
    info.textContent = b.penulis + " (" + b.tahun + ") | " + b.kategori;
    teks.appendChild(judul);
    teks.appendChild(info);

    const kanan = document.createElement("div");
    kanan.className = "kanan-hasil";
    const status = document.createElement("span");
    status.className = "badge " + (dipinjam ? "dipinjam" : "tersedia");
    status.textContent = dipinjam ? "Dipinjam" : "Tersedia";
    kanan.appendChild(status);

    if (!dipinjam) {
      const tombol = document.createElement("button");
      tombol.type = "button";
      tombol.className = "tombol kecil";
      tombol.textContent = "Pinjam";
      tombol.addEventListener("click", function () {
        document.getElementById("pilihBuku").value = String(b.id);
        tutupSemuaModal();
        document.getElementById("peminjaman").scrollIntoView({ behavior: "smooth" });
      });
      kanan.appendChild(tombol);
    }

    baris.appendChild(teks);
    baris.appendChild(kanan);
    wadah.appendChild(baris);
  });
}

// ----- Layanan Sirkulasi -----
function tampilkanCekPinjam() {
  const kata = document.getElementById("cekKata").value.trim().toLowerCase();
  const wadah = document.getElementById("hasilCek");
  wadah.innerHTML = "";

  if (kata === "") {
    const p = document.createElement("p");
    p.className = "catatan";
    p.textContent = "Masukkan nama atau NIM, lalu klik Cek.";
    wadah.appendChild(p);
    return;
  }

  const semua = ambilPinjaman();
  const cocok = [];
  semua.forEach(function (p, urutan) {
    if (p.nama.toLowerCase().indexOf(kata) !== -1 || p.nim.toLowerCase() === kata) {
      cocok.push({ data: p, urutan: urutan });
    }
  });

  if (cocok.length === 0) {
    const p = document.createElement("p");
    p.textContent = "Tidak ada data peminjaman untuk \"" + document.getElementById("cekKata").value.trim() + "\".";
    wadah.appendChild(p);
    return;
  }

  cocok.forEach(function (item) {
    const p = item.data;
    const buku = cariBuku(p.idBuku);
    const baris = document.createElement("div");
    baris.className = "baris-hasil";

    const teks = document.createElement("div");
    const judul = document.createElement("strong");
    judul.textContent = buku ? buku.judul : "-";
    const info = document.createElement("span");
    info.textContent = p.nama + " | Tanggal pinjam: " + p.tanggal;
    teks.appendChild(judul);
    teks.appendChild(info);

    const kanan = document.createElement("div");
    kanan.className = "kanan-hasil";
    const status = document.createElement("span");
    status.className = "badge " + (p.kembali ? "tersedia" : "dipinjam");
    status.textContent = p.kembali ? "Dikembalikan" : "Dipinjam";
    kanan.appendChild(status);

    if (!p.kembali) {
      const tombol = document.createElement("button");
      tombol.type = "button";
      tombol.className = "tombol kecil";
      tombol.textContent = "Kembalikan";
      tombol.addEventListener("click", function () {
        const data = ambilPinjaman();
        data[item.urutan].kembali = true;
        simpanPinjaman(data);
        segarkan();
      });
      kanan.appendChild(tombol);
    }

    baris.appendChild(teks);
    baris.appendChild(kanan);
    wadah.appendChild(baris);
  });
}

// ----- Pasang semua kejadian -----
document.querySelectorAll("[data-buka]").forEach(function (tombol) {
  tombol.addEventListener("click", function () {
    bukaModal(tombol.getAttribute("data-buka"));
  });
});

document.querySelectorAll(".modal").forEach(function (modal) {
  modal.addEventListener("click", function (e) {
    if (e.target === modal || e.target.hasAttribute("data-tutup")) tutupModal(modal);
  });
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") tutupSemuaModal();
});

document.getElementById("katalogCari").addEventListener("input", tampilkanHasilKatalog);
document.getElementById("cekTombol").addEventListener("click", tampilkanCekPinjam);
document.getElementById("cekKata").addEventListener("keydown", function (e) {
  if (e.key === "Enter") tampilkanCekPinjam();
});

document.getElementById("keFormPinjam").addEventListener("click", function () {
  tutupSemuaModal();
  document.getElementById("peminjaman").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("keDaftarPinjam").addEventListener("click", function () {
  tutupSemuaModal();
  document.getElementById("isiPinjam").scrollIntoView({ behavior: "smooth", block: "center" });
});

// Jalankan saat halaman dibuka
isiKategori();
segarkan();