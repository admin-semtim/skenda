// ================= MODUL DATA GURU (UJI) =================
// Satu modul pertama untuk membuktikan alur: frontend -> api.js -> doPost -> Supabase.

function muatDataGuru() {
  var tbody = document.getElementById('tbodyGuru');

  SKENDA_API.panggil('getDataGuru')
    .then(function (daftar) {
      if (!daftar.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-secondary py-4">Belum ada data guru.</td></tr>';
        return;
      }
      tbody.innerHTML = daftar.map(function (g, i) {
        return '<tr>' +
          '<td>' + (i + 1) + '</td>' +
          '<td>' + escapeHtmlGuru(g.nama) + '</td>' +
          '<td class="font-monospace small">' + escapeHtmlGuru(g.nip || '-') + '</td>' +
          '<td>' + escapeHtmlGuru(g.jabatan || '-') + '</td>' +
          '<td>' + escapeHtmlGuru(g.jenis_tugas || '-') + '</td>' +
          '<td>' + escapeHtmlGuru(g.kelas || '-') + '</td>' +
        '</tr>';
      }).join('');
    })
    .catch(function (err) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-danger text-center py-4">' +
        escapeHtmlGuru(err.pesan || 'Gagal memuat data guru.') + '</td></tr>';
      // Sesi berakhir: kembali ke halaman masuk
      if (err.kode === 'SESI') window.location.replace('login.html');
    });
}

function escapeHtmlGuru(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
