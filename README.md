# Don Mihai · mihaicr.ro

## Publicare pe GitHub Pages
1. Fă un repository public (de exemplu `donmihai`) și urcă **tot conținutul** acestui folder, direct în rădăcină, nu într-un subfolder.
2. Settings → Pages → Source: „Deploy from a branch” → `main` / `(root)` → Save.
3. Tot în Pages, la Custom domain, scrie `mihaicr.ro` → Save.
4. La firma unde e înregistrat domeniul, șterge înregistrările DNS vechi de la Shopify și pune:

   | Tip | Nume | Valoare |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | mihaicr2003.github.io |

   Înregistrările MX (e-mail) rămân neatinse.
5. După ce merge domeniul (poate dura până la 24 de ore), bifează „Enforce HTTPS”.

## Pagina de admin (mihaicr.ro/admin.html)
Aici adaugi numele și linkul Revolut. Te conectezi cu o cheie GitHub, nu cu parola contului.

1. GitHub → poza ta → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
2. Repository access: **Only select repositories** → alege doar repository-ul site-ului.
3. Permissions → Repository permissions → **Contents: Read and write**. Nimic altceva.
4. Alege o dată de expirare, generează cheia și copiaz-o. GitHub o arată o singură dată.
5. Deschide mihaicr.ro/admin.html și lipește cheia.

Cheia nu se trimite nimănui și nu se pune în fișierele site-ului. Dacă o pierzi sau crezi că a văzut-o cineva, șterge-o din aceeași pagină GitHub și fă alta.

Datele stau în `donatii.js`: pentru fiecare săptămână, `{ "nume": …, "suma": … }`. Sumele aceluiași nume se adună singure. Săptămânile vechi rămân acolo, altfel dispar numele din `sustinatori.html`.

## Cartea (carte.html)
Fiecare episod are o pagină în `carte.html` și o imagine în folderul `carte`. Din admin alegi până la ce episod se vede, ca să nu strici surpriza, și scrii indiciul săptămânii.
