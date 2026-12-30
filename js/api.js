// ================= KLIEN API =================
// Satu fungsi untuk semua pemanggilan ke backend Apps Script.
// Token disimpan di localStorage dan dikirim di setiap permintaan.

(function () {
  var KUNCI_TOKEN = 'skenda_token';
  var KUNCI_USER = 'skenda_user';

  function ambilToken() {
    try { return localStorage.getItem(KUNCI_TOKEN) || ''; } catch (e) { return ''; }
  }

  function simpanSesi(token, user) {
    localStorage.setItem(KUNCI_TOKEN, token);
    localStorage.setItem(KUNCI_USER, JSON.stringify(user));
  }

  function hapusSesi() {
    localStorage.removeItem(KUNCI_TOKEN);
    localStorage.removeItem(KUNCI_USER);
  }

  function ambilUser() {
    try { return JSON.parse(localStorage.getItem(KUNCI_USER) || 'null'); } catch (e) { return null; }
  }

  // Galat dengan format yang sama seperti modal error di Apps Script: kode, pesan
  function galat(kode, pesan) {
    var e = new Error(pesan);
    e.kode = kode;
    e.pesan = pesan;
    return e;
  }

  // Memanggil satu aksi. Mengembalikan Promise dengan hasil, atau menolak dengan galat.
  function panggil(aksi, data) {
    var url = window.SKENDA_CONFIG.API_URL;
    var body = JSON.stringify({ aksi: aksi, token: ambilToken(), data: data || {} });

    return fetch(url, {
      method: 'POST',
      // text/plain menghindari preflight CORS
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: body,
      redirect: 'follow'
    })
      .catch(function () {
        throw galat('JARINGAN', 'Tidak dapat terhubung ke server. Periksa koneksi internet.');
      })
      .then(function (res) {
        if (!res.ok) throw galat('SHEET', 'Server merespons dengan status ' + res.status + '.');
        return res.text();
      })
      .then(function (teks) {
        var json;
        try { json = JSON.parse(teks); }
        catch (e) { throw galat('LAINNYA', 'Respons server tidak valid.'); }

        if (!json.ok) {
          // Sesi berakhir: bersihkan token agar pengguna diarahkan ke login
          if (json.error && json.error.kode === 'SESI') hapusSesi();
          throw galat(json.error.kode, json.error.pesan);
        }
        return json.hasil;
      });
  }

  // Login, lalu simpan token dan data pengguna
  function login(username, password) {
    return panggil('login', { username: username, password: password }).then(function (h) {
      simpanSesi(h.token, h.user);
      return h.user;
    });
  }

  function logout() {
    return panggil('logout').catch(function () {}).then(function () { hapusSesi(); });
  }

  // Menjaga halaman: kalau belum login, arahkan ke login.html
  function wajibLogin() {
    if (!ambilToken()) {
      window.location.replace('login.html');
      return false;
    }
    return true;
  }

  // Menampilkan galat dengan cara sederhana. Diganti modal error saat UI lengkap.
  function tampilkanGalat(e) {
    var pesan = (e && e.pesan) ? e.pesan : String(e);
    alert(pesan);
  }

  window.SKENDA_API = {
    panggil: panggil,
    login: login,
    logout: logout,
    wajibLogin: wajibLogin,
    ambilUser: ambilUser,
    tampilkanGalat: tampilkanGalat
  };
})();
