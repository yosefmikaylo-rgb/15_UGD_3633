class ServerTimeoutError extends Error {
  constructor(message) {
    super(message);
    this.name = "ServerTimeoutError";
  }
}

function kirimNilaiKePusat(npm, kelas, dataNilai, statusServer) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (statusServer === "OK") {
        resolve({
          pesan: "Sinkronisasi nilai sukses",
          mahasiswa: npm,
          kelas: kelas,
          data: dataNilai,
        });
      } else if (statusServer === "TIMEOUT") {
        reject(new ServerTimeoutError("Server pusat tidak merespons (Timeout)!"));
      } else {
        reject(new Error("Koneksi database pusat terputus!"));
      }
    }, 500);
  });
}

async function eksekusiSinkronisasi(npm, kelas, dataNilai, statusServer) {
  try {
    const hasil = await kirimNilaiKePusat(npm, kelas, dataNilai, statusServer);
    console.log(JSON.stringify(hasil));
  } catch (error) {
    if (error instanceof ServerTimeoutError) {
      console.log(
        `[Kelas ${kelas} - ${npm}] [PERINGATAN LOKAL] ${error.message} (Silakan coba lagi nanti)`
      );
    } else {
      console.log(
        `[Kelas ${kelas} - ${npm}] [CRITICAL LOG] Error diteruskan ke Global Handler...`
      );
      throw error;
    }
  } finally {
    console.log(
      `[Kelas ${kelas} - ${npm}] [FINALLY] Menutup sesi koneksi database & membersihkan cache...`
    );
  }
}

async function main() {

  await eksekusiSinkronisasi("3633", "C", { matkul: "PBO", nilai: "A" }, "TIMEOUT");

  try {
    await eksekusiSinkronisasi("3633", "C", { matkul: "PBO", nilai: "A" }, "DB_DOWN");
  } catch (err) {
    console.log(
      `[Kelas C - 3633] [GLOBAL HANDLER] Menangkap fatal error: ${err.message}`
    );
  }

  await eksekusiSinkronisasi("3633", "C", { matkul: "PBO", nilai: "A" }, "OK");
}

main();