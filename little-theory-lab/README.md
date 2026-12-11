# Little Theory Lab

Website edukasi tiga halaman tentang Context Free Grammar serta pemanfaatan teori bahasa formal dan automata.

## Menjalankan website

Cara paling sederhana:
1. Ekstrak folder proyek.
2. Buka folder `little-theory-lab` di VS Code.
3. Jalankan `index.html` menggunakan ekstensi Live Server.

Atau jalankan server lokal dari folder proyek:

```bash
python3 -m http.server 8000
```

Kemudian buka `http://localhost:8000`.

## Teknologi
- HTML, CSS, JavaScript
- GSAP 3 dan ScrollTrigger
- Lenis smooth scrolling
- Google Fonts: Manrope dan DM Mono

Library GSAP, ScrollTrigger, Lenis, dan Google Fonts dimuat melalui CDN. Koneksi internet diperlukan agar library dan font tersebut tersedia.

## Halaman
- `index.html`: Home dan navigasi materi
- `cfg.html`: materi lengkap (What, Why, How, PDA, Examples) dari PDF: CFG/CFL, Chomsky, derivasi, parse tree, ambiguitas, CNF/CYK, pumping lemma, decidability, PDA, latihan + kunci. Ada Derivation Lab dan PDA Lab (simulator)
- `applications.html`: penerapan pada compiler, text processing, finite state machine, protocol design, NLP, dan sistem kontrol
