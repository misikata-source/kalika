// ==========================================
// 1. KONFIGURASI GLOBAL, AUDIO & MUSIK
// ==========================================
let suaraAktif = true;
const tombolSuaraGlobal = document.getElementById("tombolSuara"); 
const tombolSuaraPengaturan = document.getElementById("tombolSuaraPengaturan"); 
const ikonSuara = document.getElementById("ikonSuara");
const musikLatar = document.getElementById("musikLatar");

function updateTampilanSuara() {
    const pathGambar = suaraAktif ? "img/suara-bunyi.png" : "img/suara-mati.png";
    
    if (tombolSuaraGlobal) {
        tombolSuaraGlobal.innerHTML = `<img src="${pathGambar}" style="width: 30px; height: 30px; object-fit: contain;">`;
    }
    
    if (ikonSuara) {
        ikonSuara.src = pathGambar;
    }
}

function putarMusik() {
    if (musikLatar && suaraAktif) {
        musikLatar.volume = 0.3; 
        musikLatar.play().catch(function(error) {
            console.log("Musik menunggu interaksi pengguna.");
        });
    }
}

function hentikanMusik() {
    if (musikLatar) {
        musikLatar.pause();
    }
}

let statusSuaraTersimpan = localStorage.getItem("suara_aktif");
if (statusSuaraTersimpan === "false") {
    suaraAktif = false;
}
updateTampilanSuara();

if (tombolSuaraGlobal) {
    tombolSuaraGlobal.addEventListener("click", function() {
        suaraAktif = !suaraAktif;
        localStorage.setItem("suara_aktif", suaraAktif);
        updateTampilanSuara();
        mainkanSuara("klik");
        
        if (suaraAktif) { putarMusik(); } else { hentikanMusik(); }
    });
}

if (tombolSuaraPengaturan) {
    tombolSuaraPengaturan.addEventListener("click", function() {
        suaraAktif = !suaraAktif;
        localStorage.setItem("suara_aktif", suaraAktif);
        updateTampilanSuara();
        mainkanSuara("klik");
        
        if (suaraAktif) { putarMusik(); } else { hentikanMusik(); }
    });
}

function mainkanSuara(tipe) {
    if (!suaraAktif) return;
    try {
        let audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        let osc = audioCtx.createOscillator();
        let gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        if (tipe === "benar") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(600, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1000, audioCtx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
            osc.start(audioCtx.currentTime); osc.stop(audioCtx.currentTime + 0.3);
        } else if (tipe === "salah") {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(300, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
            osc.start(audioCtx.currentTime); osc.stop(audioCtx.currentTime + 0.3);
        } else if (tipe === "klik") {
            osc.type = "square";
            osc.frequency.setValueAtTime(800, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
            osc.start(audioCtx.currentTime); osc.stop(audioCtx.currentTime + 0.1);
        }
    } catch (e) { console.log("Audio tidak didukung browser ini"); }
}

// ==========================================
// 2. LOGIKA SKOR BINTANG DI HALAMAN PILIH GAME
// ==========================================
const skorTotalElement = document.getElementById('skorTotal');
if (skorTotalElement) {
    let rekorTebak = parseInt(localStorage.getItem("rekor_tebakKata") || "0");
    let rekorAnagram = parseInt(localStorage.getItem("rekor_anagram") || "0");
    let rekorPasangan = parseInt(localStorage.getItem("rekor_pasanganKata") || "0");
    let totalSkor = rekorTebak + rekorAnagram + rekorPasangan; 
    skorTotalElement.innerText = totalSkor;
}

// ==========================================
// 3. LOGIKA RESET SKOR DI HALAMAN PENGATURAN (CUSTOM MODAL)
// ==========================================
const tombolReset = document.getElementById("tombolReset");
const overlayKonfirmasi = document.getElementById("overlayKonfirmasiHapus");
const overlayBerhasil = document.getElementById("overlayBerhasilHapus");

if (tombolReset) {
    tombolReset.addEventListener("click", function() {
        overlayKonfirmasi.style.display = "flex"; 
        mainkanSuara("klik");
    });

    document.getElementById("btnBatalHapus").addEventListener("click", function() {
        overlayKonfirmasi.style.display = "none"; 
        mainkanSuara("klik");
    });

    document.getElementById("btnYaHapus").addEventListener("click", function() {
        localStorage.removeItem("rekor_tebakKata");
        localStorage.removeItem("rekor_anagram");
        localStorage.removeItem("rekor_pasanganKata");
        
        overlayKonfirmasi.style.display = "none";
        overlayBerhasil.style.display = "flex";
        mainkanSuara("benar");
    });

    document.getElementById("btnTutupBerhasil").addEventListener("click", function() {
        overlayBerhasil.style.display = "none";
        mainkanSuara("klik");
    });
}

// ==========================================
// FUNGSI PENDUKUNG (SIMPAN REKOR)
// ==========================================
function simpanRekor(namaGame, skor) {
    let key = "rekor_" + namaGame;
    let rekorLama = parseInt(localStorage.getItem(key) || "0");
    if (skor > rekorLama) {
        localStorage.setItem(key, skor);
    }
}

// ==========================================
// 4. LOGIKA GAME: TEBAK KATA
// ==========================================
if (document.getElementById("teksPetunjuk")) {
    let skorTebak = 0;
    let sisaSoalTebak = [];
    let soalTebakSaatIni = null;
    let jawabanUserArray = []; 

    const bankSoalTebak = [
        {petunjuk: "Aku binatang berkaki 4, aku suka menggonggong, siapakah aku?", jawaban: "ANJING", gambar: "anjing.png"},
        {petunjuk: "Aku suka memanjat dan sangat suka buah pisang, hewan apakah aku?", jawaban: "MONYET", gambar: "monyet.png"},
        {petunjuk: "Binatang ini berkaki dua, dan suka berkokok di pagi hari, hewan apakah itu?", jawaban: "AYAM", gambar: "ayam.png"},
        {petunjuk: "Aku binatang yang besar, memiliki belalai dan gading. Siapakah aku?", jawaban: "GAJAH", gambar: "gajah.png"},
        {petunjuk: "Hewan ini hidup di dalam air dan bernapas menggunakan insang. Siapakah dia?", jawaban: "IKAN", gambar: "ikan.png"},
        {petunjuk: "Aku punya sayap dan bisa terbang tinggi di langit. Siapakah aku?", jawaban: "BURUNG", gambar: "burung.png"},
        {petunjuk: "Aku jalannya sangat lambat dan terdapat tempurung di punggungku. Siapakah aku?", jawaban: "KURA-KURA", gambar: "kura.png"},
        {petunjuk: "Aku binatang yang melompat-lompat dan sangat suka makan wortel. Siapakah aku?", jawaban: "KELINCI", gambar: "kelinci.png"},
        {petunjuk: "Aku punya leher yang sangat panjang untuk menjangkau daun di pohon tinggi. Siapakah aku?", jawaban: "JERAPAH", gambar: "jerapah.png"},
        {petunjuk: "Hewan ini suka mengeong dan sangat takut dengan anjing. Siapakah aku?", jawaban: "KUCING", gambar: "kucing.png"},
        {petunjuk: "Tubuhku sangat kecil, tapi aku suka bekerja sama membawa makanan bersama teman-temanku. Siapakah aku?", jawaban: "SEMUT", gambar: "semut.png"},
        {petunjuk: "Aku adalah serangga yang suka hinggap di bunga dan menghasilkan madu. Siapakah aku?", jawaban: "LEBAH", gambar: "lebah.png"},
        {petunjuk: "Aku bisa hidup di darat dan di air, dan aku suka melompat. Siapakah aku?", jawaban: "KATAK", gambar: "katak.png"},
        {petunjuk: "Aku berkaki empat, suka meringkik, dan sering ditunggangi manusia. Siapakah aku?", jawaban: "KUDA", gambar: "kuda.png"},
        {petunjuk: "Aku buah berwarna merah, rasanya manis sedikit asam. Buah apakah aku?", jawaban: "APEL", gambar: "apel.png"},
        {petunjuk: "Buah ini kaya akan vitamin C, rasanya manis sedikit asam, dan kulitnya berwarna oranye. Buah apakah aku?", jawaban: "JERUK", gambar: "jeruk.png"},
        {petunjuk: "Aku buah berwarna kuning, bentukku panjang dan melengkung, monyet sangat menyukaiku. Buah apakah aku?", jawaban: "PISANG", gambar: "pisang.png"},
        {petunjuk: "Aku buah yang kecil-kecil, warnanya hijau atau ungu, dan aku tumbuh bergerombol. Buah apakah aku?", jawaban: "ANGGUR", gambar: "anggur.png"},
        {petunjuk: "Buah ini sangat besar, kulitnya hijau bergaris, dan mempunyai daging berwarna merah / kuning. Buah apakah aku?", jawaban: "SEMANGKA", gambar: "semangka.png"},
        {petunjuk: "Aku berwarna oranye, rasanya manis, dan ada biji berwarna hitam di dalamnya. Buah apakah aku?", jawaban: "PEPAYA", gambar: "pepaya.png"},
        {petunjuk: "Aku buah yang kecil, warnanya merah, dan bijiku ada di bagian luar. Buah apakah aku?", jawaban: "STROBERI", gambar: "stroberi.png"},
        {petunjuk: "Kulitku bersisik dan mahkotaku berduri tajam. Buah apakah aku?", jawaban: "NANAS", gambar: "nanas.png"},
        {petunjuk: "Kulitku berwarna hijau, dalamnya berwarna kuning rasanya manis, dan sering sekali dibuat menjadi jus. Buah apakah aku?", jawaban: "MANGGA", gambar: "mangga.png"},
        {petunjuk: "Kulitku sangat berduri tajam dan baunya sangat menyengat. Buah apakah aku?", jawaban: "DURIAN", gambar: "durian.png"},
        {petunjuk: "Kulitku bersisik berwarna coklat, dagingku putih, dan rasanya manis. Buah apakah aku?", jawaban: "SALAK", gambar: "salak.png"},
        {petunjuk: "Aku berwarna merah, kulitku berbulu halus, dan rasanya manis. Buah apakah aku?", jawaban: "RAMBUTAN", gambar: "rambutan.png"},
        {petunjuk: "Bentukku seperti bintang, rasanya manis sedikit asam. Buah apakah aku?", jawaban: "BELIMBING", gambar: "belimbing.png"},
        {petunjuk: "Aku benda yang dipakai untuk menulis di buku. Benda apakah aku?", jawaban: "PENSIL", gambar: "pensil.png"},
        {petunjuk: "Benda ini dipakai untuk membawa barang-barang saat pergi ke sekolah. Benda apakah itu?", jawaban: "TAS", gambar: "tas.png"},
        {petunjuk: "Aku dipakai untuk melihat waktu agar kamu tidak terlambat. Benda apakah aku?", jawaban: "JAM", gambar: "jam.png"},
        {petunjuk: "Aku dipakai untuk memotong kertas. Benda apakah aku?", jawaban: "GUNTING", gambar: "gunting.png"},
        {petunjuk: "Aku dipakai untuk menghapus tulisan pensil yang salah. Benda apakah aku?", jawaban: "PENGHAPUS", gambar: "penghapus.png"},
        {petunjuk: "Aku dipakai untuk merapikan rambut yang kusut. Benda apakah aku?", jawaban: "SISIR", gambar: "sisir.png"},
        {petunjuk: "Aku sering dipakai di atas kepala untuk melindungi dari teriknya matahari. Apakah aku?", jawaban: "TOPI", gambar: "topi.png"},
        {petunjuk: "Aku dipakai di kakimu agar aman saat berjalan di jalan yang kasar. Siapakah aku?", jawaban: "SEPATU", gambar: "sepatu.png"},
        {petunjuk: "Aku melengkung saat dibuka dan dipakai untuk melindungi tubuhmu saat hujan turun. Benda apakah aku?", jawaban: "PAYUNG", gambar: "payung.png"},
        {petunjuk: "Aku kendaraan beroda empat dan dipakai untuk perjalanan jauh di jalan raya. Kendaraan apakah aku?", jawaban: "MOBIL", gambar: "mobil.png"},
        {petunjuk: "Bentukku bulat dan dibuat bermain dengan anak laki-laki dengan cara ditendang. Benda apakah aku?", jawaban: "BOLA", gambar: "bola.png"},
        {petunjuk: "Aku memiliki banyak halaman dan berisi banyak tulisan di dalamnya. Benda apakah aku?", jawaban: "BUKU", gambar: "buku.png"},
        {petunjuk: "Aku bisa menghasilkan cahaya yang terang di malam hari. Benda apakah aku?", jawaban: "LAMPU", gambar: "lampu.png"}
    ];

    function acakArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            let j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function renderKotakJawaban() {
        let container = document.getElementById("kotakJawaban");
        container.innerHTML = "";
        let panjangKata = soalTebakSaatIni.jawaban.length;
        
        for (let i = 0; i < panjangKata; i++) {
            let kotak = document.createElement("div");
            kotak.className = "kotakHurufJawaban";
            kotak.innerText = jawabanUserArray[i] || "";
            kotak.addEventListener("click", () => {
                if (jawabanUserArray[i]) {
                    jawabanUserArray.splice(i, 1);
                    renderKotakJawaban();
                    mainkanSuara("klik");
                }
            });
            container.appendChild(kotak);
        }
    }

    function muatSoal() {
        if (sisaSoalTebak.length === 0) {
            sisaSoalTebak = acakArray([...bankSoalTebak]); 
        }
        
        soalTebakSaatIni = sisaSoalTebak.shift();
        jawabanUserArray = [];
        
        document.getElementById("teksPetunjuk").innerText = soalTebakSaatIni.petunjuk;
        document.getElementById("gambarSoal").src = "img/" + soalTebakSaatIni.gambar;
        
        renderKotakJawaban();
        document.getElementById("overlayBenar").style.display = "none";
        document.getElementById("overlaySalah").style.display = "none";
    }

    function buatKeyboardVirtual() {
        const container = document.getElementById("keyboardVirtualTebak");
        container.innerHTML = "";
        
        const baris1 = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"];
        const baris2 = ["A", "S", "D", "F", "G", "H", "J", "K", "L"];
        const baris3 = ["Z", "X", "C", "V", "B", "N", "M"];
        
        const buatBaris = (hurufArray, namaClassBaris) => {
            let baris = document.createElement("div");
            baris.className = "barisKeyboard " + namaClassBaris; 
            
            hurufArray.forEach(huruf => {
                let tombol = document.createElement("button");
                tombol.className = "tombolHurufTebak";
                tombol.innerText = huruf;
                tombol.addEventListener("click", () => {
                    let panjangKata = soalTebakSaatIni.jawaban.length;
                    if (jawabanUserArray.length < panjangKata) {
                        jawabanUserArray.push(huruf);
                        renderKotakJawaban();
                        mainkanSuara("klik");
                    }
                });
                baris.appendChild(tombol);
            });
            container.appendChild(baris);
        };

        buatBaris(baris1, "barisKuning");
        buatBaris(baris2, "barisHijau");
        buatBaris(baris3, "barisBiru");
    }

    document.getElementById("btnHapus").addEventListener("click", () => {
        if (jawabanUserArray.length > 0) {
            jawabanUserArray.pop();
            renderKotakJawaban();
            mainkanSuara("klik");
        }
    });

    document.getElementById("btnKirim").addEventListener("click", () => {
        let jawabanUserString = jawabanUserArray.join("");
        
        if (jawabanUserString === soalTebakSaatIni.jawaban) {
            mainkanSuara("benar");
            document.getElementById("overlayBenar").style.display = "flex";
            skorTebak += 10;
            document.getElementById("skorTebak").innerText = skorTebak;
            simpanRekor("tebakKata", skorTebak);
        } else {
            mainkanSuara("salah");
            document.getElementById("overlaySalah").style.display = "flex";
        }
    });

    document.getElementById("btnSoalSelanjutnya").addEventListener("click", () => {
        muatSoal();
    });

    document.getElementById("btnCobaLagi").addEventListener("click", () => {
        document.getElementById("overlaySalah").style.display = "none";
        jawabanUserArray = [];
        renderKotakJawaban();
    });

    sisaSoalTebak = acakArray([...bankSoalTebak]);
    buatKeyboardVirtual();
    muatSoal();
}

// ==========================================
// 5. LOGIKA GAME: ANAGRAM
// ==========================================
if (document.getElementById("teksPetunjukAnagram")) {
    let skorAnagram = 0;
    let sisaSoalAnagram = [];
    let soalAnagramSaatIni = null;
    let jawabanUserArray = [];
    let hurufAcakArray = []; 

    const bankSoalAnagram = [
        {petunjuk: "Aku memiliki daun yang lebar dan sering dijadikan tempat berteduh. Apakah aku?", jawaban: "POHON"},
        {petunjuk: "Aku adalah hamparan rumput yang luas, biasanya untuk menggembala hewan. Apakah aku?", jawaban: "PADANG"},
        {petunjuk: "Aku adalah tempat berkumpulnya air di daratan. Apakah aku?", jawaban: "DANAU"},
        {petunjuk: "Aku adalah aliran air yang panjang menuju laut. Apakah aku?", jawaban: "SUNGAI"},
        {petunjuk: "Aku adalah daratan yang dikelilingi oleh air. Apakah aku?", jawaban: "PULAU"},
        {petunjuk: "Aku adalah tanah yang menjulang tinggi dan besar. Apakah aku?", jawaban: "GUNUNG"},
        {petunjuk: "Aku adalah hutan yang lebat dan banyak pepohonan. Apakah aku?", jawaban: "RIMBA"},
        {petunjuk: "Aku adalah butiran kecil di pantai. Apakah aku?", jawaban: "PASIR"},
        {petunjuk: "Tempat untuk menuntut ilmu. Apakah itu?", jawaban: "SEKOLAH"},
        {petunjuk: "Tempat untuk membeli obat. Apakah tempat itu?", jawaban: "APOTEK"},
        {petunjuk: "Tempat untuk beribadah umat Islam. Tempat apakah aku?", jawaban: "MASJID"},
        {petunjuk: "Tempat untuk menonton film di layar lebar. Apakah aku?", jawaban: "BIOSKOP"},
        {petunjuk: "Tempat untuk berolahraga dan berlari di lintasan. Apakah aku?", jawaban: "STADION"},
        {petunjuk: "Tempat untuk naik pesawat terbang. Apakah itu?", jawaban: "BANDARA"},
        {petunjuk: "Aku adalah Tempat untuk berobat dan dirawat saat sakit. Apakah aku?", jawaban: "RUMAHSAKIT"},
        {petunjuk: "Tempat untuk membeli sayur dan buah. Tempat apa itu?", jawaban: "PASAR"},
        {petunjuk: "Orang yang bertugas memadamkan api. Siapakah itu?", jawaban: "PEMADAM"},
        {petunjuk: "Aku orang yang menerbangkan pesawat. Siapakah aku?", jawaban: "PILOT"},
        {petunjuk: "Orang yang mengobati pasien di rumah sakit. Apakah itu?", jawaban: "DOKTER"},
        {petunjuk: "Aku adalah orang yang mengantar paket. Siapakah aku?", jawaban: "KURIR"},
        {petunjuk: "Orang yang menanam padi di sawah. Disebut?", jawaban: "PETANI"},
        {petunjuk: "Orang yang menjaga keamanan dan ketertiban. Disebut?", jawaban: "POLISI"},
        {petunjuk: "Orang yang menangkap ikan di laut. Apakah itu?", jawaban: "NELAYAN"},
        {petunjuk: "Orang yang membuat masakan di restoran. Profesi apakah itu?", jawaban: "KOKI"},
        {petunjuk: "Benda langit yang terbit di pagi hari.", jawaban: "MATAHARI"},
        {petunjuk: "Aku adalah benda langit yang bersinar di malam hari. Apakah aku?", jawaban: "BULAN"},
        {petunjuk: "Titik air yang jatuh dari langit dan membuat basah permukaan tanah. Apakah itu?", jawaban: "HUJAN"},
        {petunjuk: "Udara yang bergerak terasa di wajah. Apakah aku?", jawaban: "ANGIN"},
        {petunjuk: "Awan gelap yang disertai kilat dan petir. Apakah aku?", jawaban: "BADAI"},
        {petunjuk: "Lapisan udara yang menyelimuti bumi. Apakah aku?", jawaban: "ATMOSFER"},
        {petunjuk: "Bencana alam yang mengguncang bumi. Siapakah aku?", jawaban: "GEMPA"},
        {petunjuk: "Air yang mengalir dari tempat tinggi. Apakah aku?", jawaban: "AIRTERJUN"},
        {petunjuk: "Keadaan tubuh saat butuh istirahat.", jawaban: "LELAH"},
        {petunjuk: "Keadaan hati yang merasa senang.", jawaban: "BAHAGIA"},
        {petunjuk: "Keadaan tubuh yang sehat dan kuat.", jawaban: "BUGAR"},
        {petunjuk: "Keadaan saat tidak ada suara sama sekali.", jawaban: "SUNYI"},
        {petunjuk: "Keadaan cuaca yang sangat dingin.", jawaban: "BEKU"},
        {petunjuk: "Keadaan benda yang tidak berat.", jawaban: "RINGAN"},
        {petunjuk: "Keadaan ruangan yang tidak terang.", jawaban: "GELAP"},
        {petunjuk: "Keadaan benda yang permukaannya tidak halus.", jawaban: "KASAR"}
    ];

    function acakArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            let j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function renderHurufAcak() {
        let container = document.getElementById("hurufAcakAnagram");
        container.innerHTML = "";
        
        hurufAcakArray.forEach((huruf, index) => {
            let kotak = document.createElement("div");
            kotak.className = "hurufAcakItem";
            kotak.innerText = huruf;
            
            if (jawabanUserArray.includes(index)) {
                kotak.classList.add("sembunyi");
            } else {
                kotak.addEventListener("click", () => {
                    if (jawabanUserArray.length < soalAnagramSaatIni.jawaban.length) {
                        jawabanUserArray.push(index); 
                        renderHurufAcak();
                        renderKotakJawaban();
                        mainkanSuara("klik");
                    }
                });
            }
            container.appendChild(kotak);
        });
    }

    function renderKotakJawaban() {
        let container = document.getElementById("kotakJawabanAnagram");
        container.innerHTML = "";
        let panjangKata = soalAnagramSaatIni.jawaban.length;
        
        for (let i = 0; i < panjangKata; i++) {
            let kotak = document.createElement("div");
            kotak.className = "kotakJawabanAnagramItem";
            
            if (jawabanUserArray[i] !== undefined) {
                kotak.innerText = hurufAcakArray[jawabanUserArray[i]];
                kotak.addEventListener("click", () => {
                    jawabanUserArray.splice(i, 1);
                    renderHurufAcak();
                    renderKotakJawaban();
                    mainkanSuara("klik");
                });
            }
            container.appendChild(kotak);
        }
    }

    function muatSoalAnagram() {
        if (sisaSoalAnagram.length === 0) {
            sisaSoalAnagram = acakArray([...bankSoalAnagram]); 
        }
        
        soalAnagramSaatIni = sisaSoalAnagram.shift();
        jawabanUserArray = [];
        
        let huruf = soalAnagramSaatIni.jawaban.split("");
        hurufAcakArray = acakArray(huruf);
        
        document.getElementById("teksPetunjukAnagram").innerText = soalAnagramSaatIni.petunjuk;
        
        renderHurufAcak();
        renderKotakJawaban();
        document.getElementById("overlayBenarAnagram").style.display = "none";
        document.getElementById("overlaySalahAnagram").style.display = "none";
    }

    document.getElementById("btnHapusAnagram").addEventListener("click", () => {
        if (jawabanUserArray.length > 0) {
            jawabanUserArray.pop();
            renderHurufAcak();
            renderKotakJawaban();
            mainkanSuara("klik");
        }
    });

    document.getElementById("btnKirimAnagram").addEventListener("click", () => {
        let jawabanUserString = jawabanUserArray.map(index => hurufAcakArray[index]).join("");
        
        if (jawabanUserString === soalAnagramSaatIni.jawaban) {
            mainkanSuara("benar");
            document.getElementById("overlayBenarAnagram").style.display = "flex";
            skorAnagram += 10;
            document.getElementById("skorAnagram").innerText = skorAnagram;
            simpanRekor("anagram", skorAnagram);
        } else {
            mainkanSuara("salah");
            document.getElementById("overlaySalahAnagram").style.display = "flex";
        }
    });

    document.getElementById("btnSoalSelanjutnyaAnagram").addEventListener("click", () => {
        muatSoalAnagram();
    });

    document.getElementById("btnCobaLagiAnagram").addEventListener("click", () => {
        document.getElementById("overlaySalahAnagram").style.display = "none";
        jawabanUserArray = [];
        renderHurufAcak();
        renderKotakJawaban();
    });

    sisaSoalAnagram = acakArray([...bankSoalAnagram]);
    muatSoalAnagram();
}

// ==========================================
// 6. LOGIKA GAME: PASANGAN KATA
// ==========================================
if (document.getElementById("daftarKataPasangan")) {
    let skorPasangan = 0;
    let bankSoalPasangan = [
        { kata: "KIPAS", gambar: "kipas.png" }, { kata: "LEMARI", gambar: "lemari.png" },
        { kata: "KURSI", gambar: "kursi.png" }, { kata: "MEJA", gambar: "meja.png" },
        { kata: "PINTU", gambar: "pintu.png" }, { kata: "JENDELA", gambar: "jendela.png" },
        { kata: "SAPU", gambar: "sapu.png" }, { kata: "GELAS", gambar: "gelas.png" },
        { kata: "PIRING", gambar: "piring.png" }, { kata: "SENDOK", gambar: "sendok.png" },
        { kata: "BUKU", gambar: "buku.png" }, { kata: "PENSIL", gambar: "pensil.png" },
        { kata: "PENGHAPUS", gambar: "penghapus.png" }, { kata: "TAS", gambar: "tas.png" },
        { kata: "PAPAN TULIS", gambar: "papan-tulis.png" },
        { kata: "MOBIL", gambar: "mobil.png" }, { kata: "SEPEDA", gambar: "sepeda.png" },
        { kata: "KAPAL", gambar: "kapal.png" }, { kata: "PESAWAT", gambar: "pesawat.png" },
        { kata: "KERETA", gambar: "kereta.png" }, { kata: "HELIKOPTER", gambar: "helikopter.png" },
        { kata: "BECAK", gambar: "becak.png" }, { kata: "MOTOR", gambar: "motor.png" },
        { kata: "TRUK", gambar: "truk.png" }, { kata: "BUS", gambar: "bus.png" },
        { kata: "MATAHARI", gambar: "matahari.png" }, { kata: "BULAN", gambar: "bulan.png" },
        { kata: "BINTANG", gambar: "bintang.png" }, { kata: "AWAN", gambar: "awan.png" },
        { kata: "GUNUNG", gambar: "gunung.jpg" }, { kata: "PANTAI", gambar: "pantai.jpg" },
        { kata: "POHON", gambar: "pohon.png" }, { kata: "BUNGA", gambar: "bunga.png" },
        { kata: "HUJAN", gambar: "hujan.png" }, { kata: "PELANGI", gambar: "pelangi.png" },
        { kata: "DOKTER", gambar: "dokter.png" }, { kata: "POLISI", gambar: "polisi.png" },
        { kata: "PETANI", gambar: "petani.png" }, { kata: "GURU", gambar: "guru.png" },
        { kata: "PILOT", gambar: "pilot.png" }, { kata: "KOKI", gambar: "koki.png" },
        { kata: "NELAYAN", gambar: "nelayan.png" }, { kata: "PEMADAM", gambar: "pemadam.png" },
        { kata: "TENTARA", gambar: "tentara.png" }, { kata: "ASTRONOT", gambar: "astronot.png" },
        { kata: "BAJU", gambar: "baju.png" }, { kata: "CELANA", gambar: "celana.png" },
        { kata: "SEPATU", gambar: "sepatu.png" }, { kata: "TOPI", gambar: "topi.png" },
        { kata: "KACAMATA", gambar: "kacamata.png" }, { kata: "JAM", gambar: "jam.png" },
        { kata: "TALI PINGGANG", gambar: "tali-pinggang.png" }, { kata: "KAUS KAKI", gambar: "kaus-kaki.png" },
        { kata: "KUCING", gambar: "kucing.png" }, { kata: "ANJING", gambar: "anjing.png" },
        { kata: "IKAN", gambar: "ikan.png" }, { kata: "BURUNG", gambar: "burung.png" },
        { kata: "SAPI", gambar: "sapi.png" }, { kata: "AYAM", gambar: "ayam.png" },
        { kata: "GAJAH", gambar: "gajah.png" }
    ];

    let sisaSoalPasangan = [];
    let soalAktif = []; 
    let kartuKataTerpilihId = null; 
    let pasanganSelesai = 0;

    function acakArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            let j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function renderPasangan() {
        let containerKata = document.getElementById("daftarKataPasangan");
        let containerGambar = document.getElementById("daftarGambarPasangan");
        containerKata.innerHTML = "";
        containerGambar.innerHTML = "";

        soalAktif.forEach((soal) => {
            let kartu = document.createElement("div");
            kartu.className = "kartuKata";
            kartu.innerText = soal.kata;
            
            if (soal.status === "selesai") {
                kartu.classList.add("kartuSelesai");
            } else {
                kartu.addEventListener("click", () => {
                    document.querySelectorAll(".kartuKata").forEach(k => k.classList.remove("terpilih"));
                    document.querySelectorAll(".kartuGambar").forEach(k => k.classList.remove("terpilih"));
                    
                    kartu.classList.add("terpilih");
                    kartuKataTerpilihId = soal.id; 
                    mainkanSuara("klik");
                });
            }
            containerKata.appendChild(kartu);
        });

        soalAktifGambar.forEach((soal) => {
            let kartu = document.createElement("div");
            kartu.className = "kartuGambar";
            
            let img = document.createElement("img");
            img.src = "img/" + soal.gambar;
            kartu.appendChild(img);

            if (soal.status === "selesai") {
                kartu.classList.add("kartuSelesai");
            } else {
                kartu.addEventListener("click", () => {
                    if (kartuKataTerpilihId === null) return; 
                    
                    let kataDipilih = soalAktif.find(s => s.id === kartuKataTerpilihId);
                    kartu.classList.add("terpilih");

                    if (kataDipilih.kata === soal.kata) {
                        mainkanSuara("benar");
                        skorPasangan += 10;
                        document.getElementById("skorPasangan").innerText = skorPasangan;
                        simpanRekor("pasanganKata", skorPasangan);

                        kartu.classList.add("animasiBenar");
                        
                        setTimeout(() => {
                            kartu.classList.add("kartuSelesai");
                            
                            let semuaKartuKata = document.querySelectorAll(".kartuKata");
                            semuaKartuKata.forEach(k => {
                                if (k.innerText === kataDipilih.kata) {
                                    k.classList.remove("terpilih");
                                    k.classList.add("kartuSelesai");
                                }
                            });

                            kataDipilih.status = "selesai";
                            soal.status = "selesai";
                            pasanganSelesai++;
                            kartuKataTerpilihId = null;

                            document.getElementById("overlaySatuBenar").style.display = "flex";
                            
                        }, 400); 
                    } else {
                        mainkanSuara("salah");
                        document.getElementById("overlaySalahPasangan").style.display = "flex";
                        
                        kartuKataTerpilihId = null;
                        setTimeout(() => {
                            document.querySelectorAll(".kartuKata").forEach(k => k.classList.remove("terpilih"));
                            document.querySelectorAll(".kartuGambar").forEach(k => k.classList.remove("terpilih"));
                        }, 300);
                    }
                });
            }
            containerGambar.appendChild(kartu);
        });
    }

    let soalAktifGambar = []; 

    function muatSoalPasangan() {
        if (sisaSoalPasangan.length < 3) {
            sisaSoalPasangan = acakArray([...bankSoalPasangan]); 
        }
        
        soalAktif = [];
        for (let i = 0; i < 3; i++) {
            let soal = sisaSoalPasangan.shift();
            soalAktif.push({ id: i, kata: soal.kata, gambar: soal.gambar, status: "belum" });
        }

        // --- LOGIKA ANTI-SEJAAJAR ---
        soalAktifGambar = acakArray([...soalAktif]); 

        for (let i = 0; i < 3; i++) {
            if (soalAktifGambar[i].kata === soalAktif[i].kata) {
                let tukarDengan = (i === 2) ? 1 : i + 1;
                let temp = soalAktifGambar[i];
                soalAktifGambar[i] = soalAktifGambar[tukarDengan];
                soalAktifGambar[tukarDengan] = temp;
            }
        }
        // ----------------------------

        pasanganSelesai = 0;
        kartuKataTerpilihId = null;
        
        renderPasangan();
        document.getElementById("overlayBenarPasangan").style.display = "none";
        document.getElementById("overlaySalahPasangan").style.display = "none";
        document.getElementById("overlaySatuBenar").style.display = "none";
    }

    document.getElementById("btnLanjutPasangan").addEventListener("click", () => {
        document.getElementById("overlaySatuBenar").style.display = "none";
        
        if (pasanganSelesai === 3) {
            setTimeout(() => {
                document.getElementById("overlayBenarPasangan").style.display = "flex";
            }, 300);
        }
    });

    document.getElementById("btnSoalSelanjutnyaPasangan").addEventListener("click", () => {
        muatSoalPasangan();
    });

    document.getElementById("btnCobaLagiPasangan").addEventListener("click", () => {
        document.getElementById("overlaySalahPasangan").style.display = "none";
        kartuKataTerpilihId = null;
        document.querySelectorAll(".kartuKata").forEach(k => k.classList.remove("terpilih"));
        document.querySelectorAll(".kartuGambar").forEach(k => k.classList.remove("terpilih"));
    });

    sisaSoalPasangan = acakArray([...bankSoalPasangan]);
    muatSoalPasangan();
}