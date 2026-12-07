/**
 * SCORING ENGINE - Kalkulasi Skor CBT (Dengan Dekoder Kunci 5 Karakter & Skor Parsial)
 */
const Scoring = {
    // Kamus 5 karakter (5 tipe variasi untuk setiap opsi A-E dan Benar/Salah)
    KAMUS_KUNCI: {
        // Jawaban A
        "§9x#k": "A", "@v7!q": "A", "¤4m~z": "A", "¿2p*w": "A", "µ8r^t": "A",
        // Jawaban B
        "¶2m$p": "B", "&z1%n": "B", "¥6k!d": "B", "¡3s#v": "B", "ø9w@h": "B",
        // Jawaban C
        "‡5q*r": "C", "%w6^b": "C", "£1t~g": "C", "¬8c$j": "C", "æ4y&f": "C",
        // Jawaban D
        "†8n~y": "D", "^t5@l": "D", "€3v%x": "D", "±7d*m": "D", "ð2h#p": "D",
        // Jawaban E
        "Ω4z!s": "E", "∆9f&k": "E", "¢6j^r": "E", "÷1b~q": "E", "þ5g$w": "E",
        // Soal Benar / Salah (BS)
        "★1b#x": "B", "♠4k~m": "B", "♣7v@z": "B",
        "☆9s$q": "S", "♦2f!r": "S", "♥6n^w": "S"
    },

    // Menerjemahkan satu kode kunci (mendukung kode 5 karakter maupun huruf biasa)
    decodeSatuKunci: function(nilai) {
        const clean = String(nilai).trim();
        const asli = this.KAMUS_KUNCI[clean] || clean;
        return asli.toUpperCase();
    },

    // Menerjemahkan kunci berdasarkan tipe soal (PG, PGK, atau BS)
    decodeKunci: function(kunci) {
        if (typeof kunci === 'string') {
            return this.decodeSatuKunci(kunci);
        }
        if (Array.isArray(kunci)) {
            return kunci.map(item => this.decodeSatuKunci(item));
        }
        if (typeof kunci === 'object' && kunci !== null) {
            const hasilObj = {};
            Object.keys(kunci).forEach(k => {
                hasilObj[k] = this.decodeSatuKunci(kunci[k]);
            });
            return hasilObj;
        }
        return kunci;
    },

    hitung: function(daftarSoal, rekapJawaban) {
        let totalPoin = 0;
        const totalSoal = daftarSoal.length;

        daftarSoal.forEach((soal, index) => {
            const rawKunci = soal.kunci_jawaban;
            const jwb = rekapJawaban[index];

            if (!jwb || jwb === "-" || rawKunci === undefined || rawKunci === null) return;

            // Terjemahkan kode aneh menjadi huruf asli (A-E / B-S)
            const kunci = this.decodeKunci(rawKunci);

            // 1. Pilihan Ganda (PG) - 1 Poin Utuh
            if (typeof kunci === 'string') {
                if (String(jwb).trim().toUpperCase() === kunci) {
                    totalPoin += 1;
                }
            } 
            // 2. Pilihan Ganda Kompleks (PGK) - Skor Parsial + Penalti Opsi Salah
            else if (Array.isArray(kunci)) {
                const userArr = String(jwb).split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
                const kunciArr = kunci;
                
                if (kunciArr.length > 0) {
                    let opsiBenarDipilih = 0;
                    let opsiSalahDipilih = 0;

                    userArr.forEach(opsi => {
                        if (kunciArr.includes(opsi)) {
                            opsiBenarDipilih++;
                        } else {
                            opsiSalahDipilih++;
                        }
                    });

                    // Hitung poin bersih (mencegah siswa centang semua pilihan)
                    let poinBersih = opsiBenarDipilih - opsiSalahDipilih;
                    if (poinBersih < 0) poinBersih = 0;

                    totalPoin += (poinBersih / kunciArr.length);
                }
            }
            // 3. Benar / Salah (BS) - Skor Parsial Per Sub-Pernyataan
            else if (typeof kunci === 'object' && kunci !== null) {
                const userValues = String(jwb).split(',').map(s => s.trim().toUpperCase());
                const kunciKeys = Object.keys(kunci).sort((a, b) => Number(a) - Number(b));
                const totalSub = kunciKeys.length;

                if (totalSub > 0) {
                    let subBenar = 0;
                    kunciKeys.forEach((k, i) => {
                        const userAns = userValues[i] || "-";
                        const kunciAns = kunci[k];
                        if (userAns === kunciAns) {
                            subBenar++;
                        }
                    });

                    totalPoin += (subBenar / totalSub);
                }
            }
        });

        // Format desimal diubah menggunakan koma (,) untuk regional Indonesia/Spreadsheet
        const skorAktual = totalSoal > 0 
            ? ((totalPoin / totalSoal) * 100).toFixed(2).replace('.', ',') 
            : "0,00";
        const salah = totalSoal - totalPoin;

        return {
            benar: totalPoin.toFixed(2).replace('.', ','),
            salah: salah.toFixed(2).replace('.', ','),
            skor: skorAktual
        };
    }
};
