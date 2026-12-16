// ============================================================
// Västerheim - planritningar (egen modul)
//
// Hämtas av index-filen först när någon klickar "Visa planritning", och
// anropas via window.planritningOppna(byggnad, data). Allt som rör hur husen
// ritas (rum, dörrar, fönster, möbler, sängar) bor här, så att det kan ändras
// utan att röra resten av appen.
//
// Använder globalt från huvudsidan: kategoriForTyp().
// ============================================================
    // Enkel seedad slumpgenerator (mulberry32) - Math.random() går inte att seeda.
    function skapaSeedadRNG(sträng) {
        let h = 1779033703 ^ sträng.length;
        for (let i = 0; i < sträng.length; i++) {
            h = Math.imul(h ^ sträng.charCodeAt(i), 3432918353);
            h = (h << 13) | (h >>> 19);
        }
        return function () {
            h = Math.imul(h ^ (h >>> 16), 2246822519);
            h = Math.imul(h ^ (h >>> 13), 3266489917);
            h = (h ^ (h >>> 16)) >>> 0;
            return h / 4294967296;
        };
    }


    // Rumsmallar per byggnadstyp: hur många rum, vad de heter, och vilka möbler.
    // Rumsmallar per byggnadskategori. Varje kategori har en eller flera "tiers"
    // (efter golvyta i kvm) och varje tier anger BÅDE rumslistan OCH exakt vilket
    // rum som är entrérummet - inget mer gissande utifrån en delad "publika rum"-
    // lista, som annars kan krocka mellan kategorier (t.ex. "Kök" är naturligt
    // publikt i en bostad, men ska ALDRIG vara entrérum i ett värdshus).
    const RUMSMALLAR = {
        "Bostad": { tiers: [
            { max: 45, rum: ["Allrum"], entre: "Allrum" },
            { max: 90, rum: ["Kök/Allrum", "Sovrum"], entre: "Kök/Allrum" },
            { max: Infinity, rum: ["Kök", "Allrum", "Sovrum"], entre: "Allrum" }
        ]},
        "Taverna": { tiers: [
            { max: 70, rum: ["Krogsal", "Krogkök"], entre: "Krogsal", kallare: true },
            { max: Infinity, rum: ["Krogsal", "Krogkök", "Matsal"], entre: "Krogsal", kallare: true }
        ]},
        "Värdshus": { tiers: [
            { max: 55, rum: ["Skänkrum", "Kök", "Gästrum"], entre: "Skänkrum" },
            { max: 100, rum: ["Skänkrum", "Kök", "Gästrum", "Gästrum"], entre: "Skänkrum" },
            { max: Infinity, rum: ["Skänkrum", "Kök", "Förråd", "Gästrum", "Gästrum", "Gästrum"], entre: "Skänkrum" }
        ]},
        "Handel": { tiers: [
            { max: 30, rum: ["Butik"], entre: "Butik" },
            { max: 60, rum: ["Butik", "Förråd"], entre: "Butik" },
            { max: Infinity, rum: ["Butik", "Förråd", "Kontor"], entre: "Butik" }
        ]},
        "Hantverk": { tiers: [{ max: Infinity, rum: ["Verkstad", "Bostad"], entre: "Verkstad" }] },
        "Religiös": { tiers: [{ max: Infinity, rum: ["Sal", "Sakristia"], entre: "Sal" }] },
        "Vakt": { tiers: [{ max: Infinity, rum: ["Vaktrum", "Cell"], entre: "Vaktrum" }] },
        "Stadshus": { tiers: [{ max: Infinity, rum: ["Sal", "Kontor"], entre: "Sal" }] },
        "Borg": { tiers: [
            { max: 150, rum: ["Sal", "Sovkammare", "Skattkammare"], entre: "Sal" },
            { max: Infinity, rum: ["Sal", "Sovkammare", "Skattkammare", "Vaktrum", "Kontor"], entre: "Sal" }
        ]},
        "Skola": { tiers: [{ max: Infinity, rum: ["Klassrum", "Klassrum"], entre: "Klassrum" }] },
        "Nöje": { tiers: [{ max: Infinity, rum: ["Sal", "Kontor"], entre: "Sal" }] },
        "Sjukvård": { tiers: [{ max: Infinity, rum: ["Mottagning", "Sjuksal"], entre: "Mottagning" }] },
        "Övrigt": { tiers: [{ max: Infinity, rum: ["Rum", "Förråd"], entre: "Rum" }] }
    };
    // Grundmöblering per rumstyp. Sängar för BOENDE ligger medvetet inte här:
    // de planeras utifrån vilka som faktiskt bor i huset (se planeraSangar och
    // fordelaSangar). Gästrum, sjuksalar och celler får sina egna anstaltssängar
    // i genereraPlanritning.
    const MOBLER_PER_RUM = {
        "Allrum": ["Bord", "Stolar", "Skåp", "Bänk"], "Kök/Allrum": ["Bord", "Spis", "Skåp", "Diskbänk"],
        "Sovrum": ["Skåp", "Kista", "Nattduksbord"],
        "Kök": ["Spis", "Bord", "Skåp", "Diskbänk"], "Skänkrum": ["Disk", "Bord", "Stolar", "Hyllor"],
        "Förråd": ["Hyllor", "Tunnor", "Tunnor", "Lådor"],
        "Gästrum": ["Skåp", "Kista"], "Butik": ["Disk", "Hyllor", "Hyllor", "Lådor"], "Verkstad": ["Arbetsbänk", "Hyllor", "Lådor"],
        "Bostad": ["Bord", "Spis", "Skåp", "Kista"], "Sal": ["Bord", "Stolar", "Bänkar"], "Sakristia": ["Skåp", "Kista"],
        "Vaktrum": ["Bord", "Vapenställ", "Stolar"], "Cell": ["Hink"], "Kontor": ["Skrivbord", "Skåp", "Hyllor"],
        "Sovkammare": ["Skåp", "Kista"], "Skattkammare": ["Kista", "Kista", "Hyllor"],
        "Klassrum": ["Bänkar", "Bänkar", "Kateder"],
        "Mottagning": ["Skrivbord", "Skåp", "Hyllor"], "Sjuksal": ["Skåp", "Kista"],
        "Krogsal": ["Bardisk", "Bord", "Stolar"], "Krogkök": ["Spis", "Skåp", "Trappa"], "Matsal": ["Bord", "Stolar"],
        "Källare": ["Hyllor", "Tunnor", "Tunnor", "Hyllor"]
    };
    // Ungefärliga verkliga mått [längd längs väggen, djup] i meter för varje möbeltyp.
    const FURNITURE_STORLEK = {
        "Bord": [1.2, 0.8], "Stolar": [0.9, 0.5], "Skåp": [1.1, 0.55], "Bänk": [1.4, 0.45],
        "Spis": [1.0, 0.7], "Disk": [1.8, 0.6], "Hyllor": [1.6, 0.4], "Tunnor": [0.8, 0.8], "Lådor": [0.9, 0.6],
        "Arbetsbänk": [1.6, 0.7], "Nattduksbord": [0.7, 0.6], "Kista": [0.9, 0.55], "Diskbänk": [1.2, 0.6],
        "Vapenställ": [1.2, 0.4], "Skrivbord": [1.3, 0.7], "Bänkar": [1.6, 0.5], "Kateder": [1.1, 0.7],
        "Bardisk": [2.0, 0.6], "Trappa": [1.0, 1.0], "Hink": [0.6, 0.6],
        "Säng": [2.0, 1.0], "Dubbelsäng": [2.0, 1.5], "Våningssäng": [2.0, 1.0], "Halmbädd": [1.9, 1.1],
        // Yrkes- och byggnadsspecifika
        "Städ": [0.7, 0.6], "Ässja": [1.0, 0.8], "Släckkar": [0.8, 0.6], "Bälg": [0.8, 0.5], "Smältugn": [1.0, 0.9],
        "Ugn": [1.4, 1.0], "Degtråg": [1.3, 0.7], "Mjölsäckar": [0.9, 0.6],
        "Vävstol": [1.5, 1.2], "Sybord": [1.4, 0.7], "Tygrullar": [1.2, 0.5],
        "Läderbänk": [1.4, 0.7], "Lästställ": [0.9, 0.5], "Garvkar": [1.2, 1.0], "Torkställ": [1.3, 0.5],
        "Bryggkar": [1.2, 1.0], "Ölfat": [0.8, 0.7], "Hackblock": [0.8, 0.8], "Krokar": [1.4, 0.3],
        "Hyvelbänk": [1.8, 0.7], "Sågbock": [1.2, 0.6], "Kvarnsten": [1.4, 1.4], "Drejskiva": [0.9, 0.9], "Glasugn": [1.2, 1.0],
        "Stenblock": [1.2, 1.0], "Örtbänk": [1.8, 0.7], "Burkhyllor": [1.6, 0.4], "Läsbord": [1.6, 0.8], "Bokhyllor": [1.6, 0.4],
        "Rustningsställ": [0.8, 0.6], "Karta": [1.2, 0.3], "Fiskkar": [1.3, 0.9], "Kassaskåp": [0.8, 0.6], "Smyckesdisk": [1.8, 0.6],
        "Altare": [1.4, 0.8], "Predikstol": [0.9, 0.9], "Ritualbord": [1.2, 0.9], "Podium": [1.6, 1.0],
        "Badkar": [1.6, 0.8], "Barberarstol": [0.8, 0.8], "Scen": [3.0, 1.5], "Spelbord": [1.4, 1.0], "Divan": [1.8, 0.8],
        "Behandlingsbänk": [1.9, 0.8], "Spilt": [2.2, 1.2], "Höhög": [1.5, 1.2]
    };
    // Rum som inte ska få fönster (bakre/mörka utrymmen, eller källaren som redan
    // saknar väggkontakt med ytterväggen och hanteras separat).
    const INGA_FONSTER = ["Förråd", "Cell", "Skattkammare", "Sakristia", "Krogkök"];

    const SANGTYPER = ["Säng", "Dubbelsäng", "Våningssäng"];
    // Rum där folk sover (vanliga sovrum först), och reservrum om de inte räcker.
    const SOVRUMSNAMN = ["Sovrum", "Sovkammare", "Bostad"];
    const SOVRUM_RESERV = ["Allrum", "Kök/Allrum"];
    // Rum som aldrig får boendesängar.
    const INGA_BOENDESANGAR = ["Butik", "Förråd", "Cell", "Skattkammare", "Gästrum", "Sjuksal", "Källare", "Krogkök", "Verkstad", "Mottagning"];
    // Saker som rimligen finns i flera exemplar i ett rum (max 3 av varje). Bord, spis,
    // disk osv. dupliceras inte: tre bord i ett kök ser ut som en slumpmässig upprepning.
    const DUBBLERBARA = ["Skåp", "Hyllor", "Tunnor", "Stolar", "Bänkar", "Kista", "Lådor", "Burkhyllor"];
    // Hit läggs yrkesmöblerna om byggnadstypen inte själv pekar ut ett rum.
    const ARBETSRUM = ["Verkstad", "Butik", "Krogsal", "Skänkrum", "Sal", "Mottagning", "Vaktrum", "Kontor", "Klassrum", "Matsal", "Rum"];

    // Byggnadsspecifika möbler utifrån den DETALJERADE byggnadstypen (Apotek, Skrädderi,
    // Bageri ...), eller i andra hand byggnadens namn och yrke. Ordningen är viktig: det
    // mest specifika står först (guldsmed före smed). Nya typer = en rad här, ingen ritning.
    const TYP_MOBLER = [
        { match: /guldsmed|juvel/i, rum: ["Butik", "Verkstad"], mobler: ["Smyckesdisk", "Kassaskåp", "Smältugn"] },
        { match: /smed|hovslag/i, rum: ["Verkstad"], mobler: ["Städ", "Ässja", "Släckkar", "Bälg"] },
        { match: /bageri|bagar|konditor/i, rum: ["Verkstad"], mobler: ["Ugn", "Degtråg", "Mjölsäckar"] },
        { match: /skrädd|sömm|vävar/i, rum: ["Verkstad"], mobler: ["Vävstol", "Sybord", "Tygrullar"] },
        { match: /skomak|sadel|läderarb/i, rum: ["Verkstad"], mobler: ["Läderbänk", "Lästställ"] },
        { match: /garver/i, rum: ["Verkstad"], mobler: ["Garvkar", "Torkställ"] },
        { match: /bryggeri|destiller|vinfat|tunnbind|bryggare/i, rum: ["Verkstad"], mobler: ["Bryggkar", "Ölfat"] },
        { match: /slakter|köttmarknad|charkut/i, rum: ["Verkstad", "Butik"], mobler: ["Hackblock", "Krokar"] },
        { match: /snickeri|vagnmak|timmer|varv|skeppsbygg/i, rum: ["Verkstad"], mobler: ["Hyvelbänk", "Sågbock"] },
        { match: /kvarn|mölla|mjölnare/i, rum: ["Verkstad"], mobler: ["Kvarnsten", "Mjölsäckar"] },
        { match: /krukmak/i, rum: ["Verkstad"], mobler: ["Drejskiva", "Ugn"] },
        { match: /glasblås/i, rum: ["Verkstad"], mobler: ["Glasugn", "Arbetsbänk"] },
        { match: /stenhugg|tegel|kalkbrän/i, rum: ["Verkstad"], mobler: ["Stenblock"] },
        { match: /häststall|stall/i, rum: ["Verkstad"], mobler: ["Spilt", "Spilt", "Höhög"] },
        { match: /apotek|örta|healer|örtkun/i, rum: ["Butik", "Verkstad"], mobler: ["Örtbänk", "Burkhyllor"] },
        { match: /bokhandel|bibliotek|akademi|universitet|skriftlärd/i, rum: ["Butik", "Klassrum"], mobler: ["Läsbord", "Bokhyllor"] },
        { match: /vapenaff|vapenförråd/i, rum: ["Butik", "Förråd"], mobler: ["Vapenställ", "Rustningsställ"] },
        { match: /fiskbod|fiskmarknad/i, rum: ["Butik"], mobler: ["Fiskkar", "Torkställ"] },
        { match: /pantbank|växel|bankpalats/i, rum: ["Butik", "Kontor"], mobler: ["Kassaskåp"] },
        { match: /magibutik/i, rum: ["Butik"], mobler: ["Burkhyllor", "Ritualbord"] },
        { match: /auktionshus/i, rum: ["Butik", "Sal"], mobler: ["Podium"] },
        { match: /kyrka|tempel|katedral|kloster/i, rum: ["Sal"], mobler: ["Altare", "Predikstol"] },
        { match: /kasern|vakt|tull|fängelse/i, rum: ["Vaktrum", "Sal"], mobler: ["Rustningsställ", "Karta"] },
        { match: /badhus/i, rum: ["Sal"], mobler: ["Badkar", "Badkar"] },
        { match: /friser/i, rum: ["Sal"], mobler: ["Barberarstol", "Barberarstol"] },
        { match: /teater|arena/i, rum: ["Sal"], mobler: ["Scen"] },
        { match: /spelhus/i, rum: ["Sal"], mobler: ["Spelbord", "Spelbord"] },
        { match: /bordell/i, rum: ["Sal"], mobler: ["Divan", "Divan"] },
        { match: /sjukstuga|tandläk/i, rum: ["Mottagning", "Sjuksal"], mobler: ["Behandlingsbänk"] }
    ];
    function hittaTypMobler(b) {
        const forsok = [String(b.typ || ""), `${b.namn || ""} ${b.yrke || ""}`];
        for (const s of forsok) {
            const t = TYP_MOBLER.find(e => e.match.test(s));
            if (t) return t;
        }
        return null;
    }

    // Var varje möbeltyp rimligen hör hemma i förhållande till rummets dörrar. Det är
    // möbeltypen, inte byggnadstypen, som styr: en Disk hamnar vid entrén och en Säng
    // långt från dörren i vilket hus som helst, utan handritade mallar.
    //   vid-dorr: nära dörren, mot en sidovägg (möter besökaren)
    //   horn:     långt in i rummet, i ett hörn (värme, tungt arbete)
    //   bort-fran-dorr: på väggen mitt emot dörren
    //   mitten:   fristående mitt i rummet
    // Allt annat läggs på lediga väggar.
    const MOBEL_PLACERING = {
        "Disk": "vid-dorr", "Bardisk": "vid-dorr", "Skrivbord": "vid-dorr", "Smyckesdisk": "vid-dorr", "Kateder": "vid-dorr",
        "Spis": "horn", "Ässja": "horn", "Ugn": "horn", "Smältugn": "horn", "Glasugn": "horn", "Arbetsbänk": "horn",
        "Städ": "mitten", "Bord": "mitten", "Läsbord": "mitten", "Sybord": "mitten", "Hyvelbänk": "mitten", "Hackblock": "mitten",
        "Ritualbord": "mitten", "Spelbord": "mitten", "Kvarnsten": "mitten", "Drejskiva": "mitten", "Podium": "mitten",
        "Altare": "bort-fran-dorr", "Predikstol": "bort-fran-dorr", "Kista": "bort-fran-dorr", "Scen": "bort-fran-dorr",
        "Behandlingsbänk": "bort-fran-dorr", "Halmbädd": "bort-fran-dorr"
    };
    const ETIKETT = { "Våningssäng": "Vån.säng", "Nattduksbord": "Nattbord", "Rustningsställ": "Rustning",
                      "Behandlingsbänk": "Behandl.", "Verktygsställ": "Verktyg" };

    // Hämtar rätt tier (rumslista + namngivet entrérum) för en kategori utifrån
    // byggnadens golvyta.
    function hamtaRumskonfiguration(kategori, bredd, djup) {
        const mall = RUMSMALLAR[kategori] || RUMSMALLAR["Övrigt"];
        const yta = bredd * djup;
        for (const tier of mall.tiers) { if (yta < tier.max) return tier; }
        return mall.tiers[mall.tiers.length - 1];
    }

    // Delar upp byggnadens rektangel i N rum via rekursiv delning (BSP): halverar
    // rumslistan om och om igen längs den längsta sidan, tills varje rum har fått
    // sin egen rektangel. Fungerar för valfritt antal rum och ger naturligt
    // varierade proportioner. Ingen "publikt rum"-styrning behövs här längre -
    // eftersom varje kategori nu pekar ut sitt entrérum explicit (se RUMSMALLAR),
    // spelar det ingen roll geometriskt var i huset det rummet hamnar; vi hittar
    // bara vilken av dess väggar som råkar vara en yttervägg (se hittaEntresida).
    function delaUppIRum(bredd, djup, namn, rng) {
        function delaRek(x, y, w, h, lista) {
            if (lista.length === 1) return [{ namn: lista[0], x, y, bredd: w, djup: h }];
            const mitt = Math.ceil(lista.length / 2);
            const forsta = lista.slice(0, mitt), andra = lista.slice(mitt);
            const langsBredd = w >= h;
            const andel = 0.38 + rng() * 0.24; // 38-62%
            if (langsBredd) {
                const w1 = w * andel;
                return [...delaRek(x, y, w1, h, forsta), ...delaRek(x + w1, y, w - w1, h, andra)];
            } else {
                const h1 = h * andel;
                return [...delaRek(x, y, w, h1, forsta), ...delaRek(x, y + h1, w, h - h1, andra)];
            }
        }
        return delaRek(0, 0, bredd, djup, namn);
    }

    // Hittar alla par av rum som faktiskt delar en vägg (med tillräckligt lång
    // gemensam sträcka för att en dörr ska vara rimlig där) - det här är vad som
    // gör att dörrarna nedan hamnar på RÄTT vägg, mellan RÄTT rum, istället för
    // att bara gissa "mot mitten" som förut.
    function hittaGranser(rum) {
        const EPS = 0.05, MIN_OVERLAP = 1.0;
        const granser = [];
        for (let i = 0; i < rum.length; i++) {
            for (let j = i + 1; j < rum.length; j++) {
                const a = rum[i], b = rum[j];
                if (Math.abs((a.x + a.bredd) - b.x) < EPS || Math.abs((b.x + b.bredd) - a.x) < EPS) {
                    const overlap = Math.min(a.y + a.djup, b.y + b.djup) - Math.max(a.y, b.y);
                    if (overlap > MIN_OVERLAP) {
                        const delatX = Math.abs((a.x + a.bredd) - b.x) < EPS ? a.x + a.bredd : b.x + b.bredd;
                        granser.push({ i, j, axel: 'v', pos: delatX, start: Math.max(a.y, b.y), slut: Math.min(a.y + a.djup, b.y + b.djup) });
                    }
                }
                if (Math.abs((a.y + a.djup) - b.y) < EPS || Math.abs((b.y + b.djup) - a.y) < EPS) {
                    const overlap = Math.min(a.x + a.bredd, b.x + b.bredd) - Math.max(a.x, b.x);
                    if (overlap > MIN_OVERLAP) {
                        const delatY = Math.abs((a.y + a.djup) - b.y) < EPS ? a.y + a.djup : b.y + b.djup;
                        granser.push({ i, j, axel: 'h', pos: delatY, start: Math.max(a.x, b.x), slut: Math.min(a.x + a.bredd, b.x + b.bredd) });
                    }
                }
            }
        }
        return granser;
    }

    // Hittar vilken/vilka av byggnadens fyra ytterväggar ett givet rum gränsar
    // till (ett rum kan gränsa till flera, t.ex. ett hörnrum). Används för att
    // placera entrédörren på RÄTT sida av det NAMNGIVNA entrérummet, oavsett var
    // BSP-uppdelningen råkade lägga det (söder föredras om möjligt, som en gatufasad).
    function hittaYtterVaggar(r, totalBredd, totalDjup) {
        const EPS = 0.05;
        const sidor = [];
        if (Math.abs(r.y + r.djup - totalDjup) < EPS) sidor.push('syd');
        if (Math.abs(r.x) < EPS) sidor.push('vast');
        if (Math.abs(r.x + r.bredd - totalBredd) < EPS) sidor.push('ost');
        if (Math.abs(r.y) < EPS) sidor.push('nord');
        return sidor;
    }

    // Väljer vilka väggöppningar som blir dörrar: bygger ett spann-träd från
    // entrérummet över rumsgränserna (garanterar att man kan gå till alla rum),
    // och slänger in enstaka extra dörrar för lite realism i större hus.
    function valjDorrar(rum, granser, entreIdx, rng) {
        const grannar = rum.map(() => []);
        granser.forEach((g, gi) => { grannar[g.i].push(gi); grannar[g.j].push(gi); });
        const besokt = new Set([entreIdx]);
        const dorrar = [];
        const ko = [entreIdx];
        while (ko.length) {
            const cur = ko.shift();
            grannar[cur].forEach(gi => {
                const g = granser[gi];
                const other = g.i === cur ? g.j : g.i;
                if (!besokt.has(other)) { besokt.add(other); dorrar.push(g); ko.push(other); }
            });
        }
        granser.forEach(g => { if (!dorrar.includes(g) && rng() < 0.15) dorrar.push(g); });
        return dorrar;
    }

    // ---- Sängar utifrån de som bor i huset --------------------------------------
    // Par (relationsfältet: "Partner till X", "Gift med X" ...) får dubbelsäng, barn delar
    // våningssäng, och i vaktstugor/kaserner bor alla i våningssängar. Resten får varsin säng.
    // Ingen bor här = inga boendesängar (gästrum, sjuksalar och celler har egna, se nedan).
    const BARNGRANS = 12; // upp till denna ålder delar barn säng
    function planeraSangar(invanare, bunkAlla) {
        const namnSet = new Set(invanare.map(n => n.name));
        const partnerRe = /^(?:partner|gift|make|maka|sambo|fästman|fästmö)(?![a-zåäö])[^:]*?(?:\btill\b|\bmed\b|:)\s*(.+)$/i;
        const partnerAv = {};
        invanare.forEach(n => {
            String(n.relations || "").split(/;|\n/).map(t => t.trim()).forEach(t => {
                const m = t.match(partnerRe);
                if (!m) return;
                const p = m[1].trim();
                if (namnSet.has(p) && p !== n.name && !partnerAv[n.name]) partnerAv[n.name] = p;
            });
        });
        const anvanda = new Set();
        const enheter = [];
        invanare.forEach(n => {
            const p = partnerAv[n.name];
            if (p && !anvanda.has(n.name) && !anvanda.has(p)) {
                anvanda.add(n.name); anvanda.add(p);
                enheter.push({ typ: "Dubbelsäng", personer: 2 });
            }
        });
        const rest = invanare.filter(n => !anvanda.has(n.name));
        const arBarn = n => {
            const a = parseInt(n.age);
            return !isNaN(a) && (a <= BARNGRANS || (a < 16 && /barn till/i.test(n.relations || "")));
        };
        const barn = rest.filter(arBarn), vuxna = rest.filter(n => !arBarn(n));
        const parUpp = (antal, bunk) => {
            let kvar = antal;
            while (bunk && kvar >= 2) { enheter.push({ typ: "Våningssäng", personer: 2 }); kvar -= 2; }
            while (kvar > 0) { enheter.push({ typ: "Säng", personer: 1 }); kvar--; }
        };
        parUpp(barn.length, true);
        parUpp(vuxna.length, bunkAlla);
        return enheter;
    }

    // Hur många sängar ryms längs rummets väggar? Bara en uppskattning (dörrar och annan
    // möblering tar plats): det verkliga utfallet avgörs när planen ritas, och
    // skapaPlanritning slår ihop enkelsängar till våningssängar om det inte räckte.
    function sangKapacitet(r) {
        const omkrets = 2 * (r.bredd + r.djup) - 8;
        return Math.max(1, Math.floor(omkrets / 2.4));
    }
    function provaFordelning(layout, enheter) {
        const tilldelat = new Map();
        const kvar = enheter.slice().sort((x, y) => y.personer - x.personer);
        const ge = (r, tak) => {
            const redan = (tilldelat.get(r) || []).length;
            const n = Math.min(kvar.length, Math.max(0, tak - redan));
            if (n > 0) tilldelat.set(r, (tilldelat.get(r) || []).concat(kvar.splice(0, n)));
        };
        SOVRUMSNAMN.forEach(n => layout.rum.filter(r => r.namn === n).forEach(r => ge(r, sangKapacitet(r))));
        SOVRUM_RESERV.forEach(n => layout.rum.filter(r => r.namn === n).forEach(r => ge(r, Math.floor(sangKapacitet(r) * 0.6))));
        layout.rum.filter(r => !INGA_BOENDESANGAR.includes(r.namn))
            .sort((a, b) => sangKapacitet(b) - sangKapacitet(a)).forEach(r => ge(r, sangKapacitet(r)));
        return { tilldelat, kvar };
    }
    function fordelaSangar(layout) {
        const enheter = (layout.sangEnheter || []).map(e => Object.assign({}, e));
        if (!enheter.length) return;
        let res = provaFordelning(layout, enheter);
        while (res.kvar.length > 0) {
            const singlar = enheter.filter(e => e.typ === "Säng");
            if (singlar.length < 2) break;
            enheter.splice(enheter.indexOf(singlar[0]), 1);
            enheter.splice(enheter.indexOf(singlar[1]), 1);
            enheter.push({ typ: "Våningssäng", personer: 2 });
            res = provaFordelning(layout, enheter);
        }
        res.tilldelat.forEach((lista, r) => lista.forEach(e => r.mobler.push(e.typ)));
    }

    // boende = { lista: [invånare som bor här], fallbackAntal: planerat antal om invånarna
    // inte finns än }. Båda tomma = ingen bor här.
    function genereraPlanritning(byggnad, boende) {
        boende = boende || { lista: [], fallbackAntal: 0 };
        const rng = skapaSeedadRNG(byggnad.namn + "|" + byggnad.stad);
        const bredd = byggnad.bredd || 8, djup = byggnad.djup || 10;
        const kategori = kategoriForTyp(byggnad.typ);
        const konfig = hamtaRumskonfiguration(kategori, bredd, djup);

        const lista = boende.lista || [];
        const bunkAlla = kategori === "Vakt" || /kasern/i.test(byggnad.typ || "");
        const sangEnheter = planeraSangar(lista, bunkAlla);
        for (let i = 0; i < (boende.fallbackAntal || 0); i++) sangEnheter.push({ typ: "Säng", personer: 1 });
        const antalBoende = lista.length + (boende.fallbackAntal || 0);

        // Bor någon här men huset saknar sovrum (butik, krog, verkstad ...) får det ett.
        const rumsnamn = konfig.rum.slice();
        if (antalBoende > 0 && !rumsnamn.some(n => SOVRUMSNAMN.includes(n))) rumsnamn.push("Sovrum");
        const rum = delaUppIRum(bredd, djup, rumsnamn, rng);

        // Grundmöblering + fyllnad efter golvyta (en pjäs per ~7 kvm över 12 kvm), men bara
        // sådant som rimligen finns i flera exemplar, max 3 av varje.
        rum.forEach(r => {
            const bas = (MOBLER_PER_RUM[r.namn] || []).slice();
            const yta = r.bredd * r.djup;
            const extra = Math.max(0, Math.floor((yta - 12) / 7));
            const pool = bas.filter(m => DUBBLERBARA.includes(m));
            const mobler = bas.slice();
            const antalAv = n => mobler.filter(m => m === n).length;
            for (let i = 0; i < extra && mobler.length < 12 && pool.length; i++) {
                const kand = pool[i % pool.length];
                if (antalAv(kand) < (kand === "Kista" ? 2 : 3)) mobler.push(kand);
            }
            // Publika rum med servering får fler bord efter golvytan
            if (["Krogsal", "Matsal", "Skänkrum"].includes(r.namn)) {
                const extraBord = Math.min(3, Math.floor(yta / 18));
                for (let i = 0; i < extraBord; i++) mobler.push("Bord");
            }
            r.mobler = mobler;
        });

        // Anstaltssängar som inte hör till de boende: gästrum (efter storlek), sjuksalar, celler.
        rum.forEach(r => {
            const yta = r.bredd * r.djup;
            if (r.namn === "Gästrum") {
                const n = Math.max(1, Math.min(4, Math.round(yta / 7)));
                for (let i = 0; i < n; i++) r.mobler.unshift(i === 0 && n >= 3 ? "Dubbelsäng" : "Säng");
            } else if (r.namn === "Sjuksal") {
                const n = Math.max(2, Math.min(6, Math.round(yta / 5)));
                for (let i = 0; i < n; i++) r.mobler.unshift("Säng");
            } else if (r.namn === "Cell") {
                const n = yta >= 10 ? 2 : 1;
                for (let i = 0; i < n; i++) r.mobler.unshift("Halmbädd");
            }
        });

        // Byggnadsspecifika möbler (Apotek, Skrädderi, Bageri ...). Inte i bostäder: en
        // smedsmästares hem behöver inget städ i vardagsrummet.
        const typMatch = kategori === "Bostad" ? null : hittaTypMobler(byggnad);
        if (typMatch) {
            let mal = null;
            for (const n of (typMatch.rum || ARBETSRUM)) { mal = rum.find(r => r.namn === n); if (mal) break; }
            if (!mal) { for (const n of ARBETSRUM) { mal = rum.find(r => r.namn === n); if (mal) break; } }
            if (!mal) mal = rum.slice().sort((a, b) => b.bredd * b.djup - a.bredd * a.djup)[0];
            if (mal) mal.mobler = typMatch.mobler.concat(mal.mobler);
        }
        rum.forEach(r => { r._grund = r.mobler.slice(); });

        const granser = hittaGranser(rum);
        let entreIdx = rum.findIndex(r => r.namn === konfig.entre);
        if (entreIdx === -1) entreIdx = 0;
        const dorrar = rum.length > 1 ? valjDorrar(rum, granser, entreIdx, rng) : [];

        let kallare = null;
        if (konfig.kallare) {
            const kBredd = Math.max(3, Math.min(bredd * 0.7, 7));
            const kDjup = Math.max(3, Math.min(djup * 0.45, 5));
            kallare = { namn: "Källare", bredd: kBredd, djup: kDjup, mobler: (MOBLER_PER_RUM["Källare"] || []).slice() };
        }

        return { bredd, djup, rum, dorrar, entreIdx, kallare, boende: antalBoende, sangEnheter, sangarBoende: 0, sangTyper: {} };
    }

    // Ritar ett enskilt möbel-rektangel med etikett. Texten anpassas efter rutans storlek
    // (förkortas om det behövs) så att nästan alla möbler går att läsa av.
    function ritaMobel(x, y, w, h, namn) {
        let svg;
        const f1 = v => Number(v).toFixed(1);
        if (namn === "Trappa") {
            // Trappa ritas som steg i grått, så den syns tydligt som en nedgång.
            svg = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#8a8a8a" stroke="#3e2c1c" stroke-width="1.3" rx="1"/>`;
            const vertikal = h >= w;
            const antalSteg = 5;
            for (let i = 1; i < antalSteg; i++) {
                if (vertikal) {
                    const ly = y + (h * i / antalSteg);
                    svg += `<line x1="${f1(x + 2)}" y1="${f1(ly)}" x2="${f1(x + w - 2)}" y2="${f1(ly)}" stroke="#5a5a5a" stroke-width="1"/>`;
                } else {
                    const lx = x + (w * i / antalSteg);
                    svg += `<line x1="${f1(lx)}" y1="${f1(y + 2)}" x2="${f1(lx)}" y2="${f1(y + h - 2)}" stroke="#5a5a5a" stroke-width="1"/>`;
                }
            }
            return svg;
        }
        const fyll = namn === "Våningssäng" ? "#8a5a38" : namn === "Dubbelsäng" ? "#b88458" : namn === "Halmbädd" ? "#c9a95e" : "#a9784f";
        svg = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${fyll}" stroke="#3e2c1c" stroke-width="1.3" rx="2"/>`;
        if (!namn) return svg;
        const full = ETIKETT[namn] || namn;
        const langd = Math.max(w, h) - 4;
        let text = full, fs = Math.min(7.5, langd / (text.length * 0.52));
        if (fs < 4.4) { text = full.slice(0, 4) + "."; fs = Math.min(7.5, langd / (text.length * 0.52)); }
        if (fs < 4.2) { text = full.slice(0, 3); fs = Math.min(7.5, langd / (text.length * 0.52)); }
        if (fs < 4.2) return svg;
        const midx = x + w / 2, midy = y + h / 2;
        if (h > w * 1.3) svg += `<text x="${f1(midx)}" y="${f1(midy + 2.5)}" text-anchor="middle" font-size="${f1(fs)}" fill="#fdf6e3" transform="rotate(-90 ${f1(midx)} ${f1(midy)})">${text}</text>`;
        else svg += `<text x="${f1(midx)}" y="${f1(midy + 2.5)}" text-anchor="middle" font-size="${f1(fs)}" fill="#fdf6e3">${text}</text>`;
        return svg;
    }

    const MOTSATT = { syd: "nord", nord: "syd", vast: "ost", ost: "vast" };

    // Möblerar ett rum utifrån vad varje möbel ÄR och var rummets dörrar sitter:
    // sängar först (längst från dörren), disk nära entrén, spis och ässja inåt hörnen,
    // bord fritt i mitten, resten på lediga väggar. Dörrzonerna hålls fria så att ingen
    // möbel blockerar en dörröppning. Möbler som inte får plats utan att krocka hoppas
    // över hellre än ritas ovanpå en annan.
    // ctx = { dorrSidor: ['syd',...] (första = huvudingång), forbjudet: [rektanglar],
    //         stats: räknare för sängtyper, raknaSang: räkna sängarna i detta rum }
    function ritaMobler(r, x, y, w, h, SKALA, ctx) {
        ctx = ctx || {};
        let svg = '';
        const margin = 8, labelPlats = 24, HORN = 4;
        const dorrSidor = ctx.dorrSidor || [];
        const placerade = (ctx.forbjudet || []).map(f => Object.assign({}, f));
        function krockar(a) {
            return placerade.some(b => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y);
        }
        function ritaOchSpara(px, py, pw, ph, namn) {
            if (px < x + 2 || py < y + 2 || px + pw > x + w - 2 || py + ph > y + h - 2) return false;
            const rekt = { x: px, y: py, w: pw, h: ph };
            if (krockar(rekt)) return false;
            placerade.push(rekt);
            svg += ritaMobel(px, py, pw, ph, namn);
            if (ctx.raknaSang && ctx.stats && SANGTYPER.includes(namn)) ctx.stats[namn]++;
            return true;
        }

        // Prioritetsordning: sängar, hörn, dörr, bortre vägg, mitten, övrigt
        const PRIO = { "horn": 1, "vid-dorr": 2, "bort-fran-dorr": 3, "mitten": 4 };
        const prio = n => SANGTYPER.includes(n) ? 0 : (PRIO[MOBEL_PLACERING[n]] || 5);
        const items = (r.mobler || []).map((n, i) => ({ n, i }))
            .sort((a, b) => prio(a.n) - prio(b.n) || a.i - b.i).map(o => o.n);

        const ytaKvm = (w / SKALA) * (h / SKALA);

        // Bord + Stolar mitt i rummet som ett litet sittbord, om rummet är stort nog
        const bordIdx = items.indexOf("Bord"), stolIdx = items.indexOf("Stolar");
        if (bordIdx > -1 && stolIdx > -1 && ytaKvm > 10 && w > 70 && h > 70) {
            const bs = FURNITURE_STORLEK["Bord"];
            const bw = Math.min(bs[0] * SKALA, w * 0.3), bh = Math.min(bs[1] * SKALA, h * 0.22);
            const bx = x + w / 2 - bw / 2, by = y + h / 2 - bh / 2 + 6;
            if (ritaOchSpara(bx, by, bw, bh, "Bord")) {
                const ss = FURNITURE_STORLEK["Stolar"];
                const sw = Math.min(ss[0] * SKALA, 15), sh = Math.min(ss[1] * SKALA, 11);
                ritaOchSpara(bx - sw - 3, by + bh / 2 - sh / 2, sw, sh, "");
                ritaOchSpara(bx + bw + 3, by + bh / 2 - sh / 2, sw, sh, "");
                items.splice(items.indexOf("Bord"), 1);
                items.splice(items.indexOf("Stolar"), 1);
            }
        }

        // Kö längs varje vägg: [start, slut] i pixlar. Rumsnamnet högst upp lämnas fritt.
        const kö = {
            syd:  { start: x + margin, slut: x + w - margin },
            nord: { start: x + margin, slut: x + w - margin },
            vast: { start: y + labelPlats + HORN, slut: y + h - margin - HORN },
            ost:  { start: y + labelPlats + HORN, slut: y + h - margin - HORN }
        };
        function storlekFor(namn, horis) {
            const s = FURNITURE_STORLEK[namn] || [0.8, 0.5];
            const stor = SANGTYPER.includes(namn) || namn === "Halmbädd";
            const maxD = stor ? 34 : 24;
            if (horis) return [Math.min(s[0] * SKALA, w * 0.45), Math.min(s[1] * SKALA, h * 0.3, maxD)];
            return [Math.min(s[1] * SKALA, w * 0.3, maxD), Math.min(s[0] * SKALA, h * 0.45)];
        }
        // Lägger en pjäs mot en vägg, från start- eller slutänden av väggen. Är platsen
        // upptagen (dörrzon, annan möbel) skjuts den framåt längs väggen tills den får plats.
        function provaVagg(vagg, namn, fran) {
            const horis = vagg === 'syd' || vagg === 'nord';
            const [mw, mh] = storlekFor(namn, horis);
            if (mw < 8 || mh < 6) return false;
            const k = kö[vagg], span = horis ? mw : mh;
            if (k.slut - k.start < span) return false;
            const pos = [], steg = 4;
            if (fran === 'slut') for (let p = k.slut - span; p >= k.start; p -= steg) pos.push(p);
            else for (let p = k.start; p <= k.slut - span; p += steg) pos.push(p);
            for (const p of pos) {
                let px, py;
                if (vagg === 'syd') { px = p; py = y + h - mh - margin; }
                else if (vagg === 'nord') { px = p; py = y + labelPlats; }
                else if (vagg === 'vast') { px = x + margin; py = p; }
                else { px = x + w - mw - margin; py = p; }
                if (ritaOchSpara(px, py, mw, mh, namn)) {
                    if (fran === 'slut') k.slut = p - 6; else k.start = p + span + 6;
                    return true;
                }
            }
            return false;
        }
        // Fristående pjäs mitt i rummet, med närliggande lägen om mitten är upptagen
        function placeraMitten(namn) {
            const s = FURNITURE_STORLEK[namn] || [1.2, 0.8];
            const bw = Math.min(s[0] * SKALA, w * 0.5), bh = Math.min(s[1] * SKALA, h * 0.35);
            const cx = x + w / 2 - bw / 2, cy = y + h / 2 - bh / 2 + 6;
            const offs = [[0, 0], [1.15, 0], [-1.15, 0], [0, 1.5], [0, -1.5], [1.15, 1.5], [-1.15, 1.5], [1.15, -1.5], [-1.15, -1.5]];
            for (const [ox, oy] of offs) {
                const px = cx + ox * bw, py = cy + oy * bh;
                if (py < y + labelPlats) continue;
                if (ritaOchSpara(px, py, bw, bh, namn)) return true;
            }
            return false;
        }

        const alla = ['syd', 'vast', 'nord', 'ost'];
        const huvudDorr = dorrSidor[0] || null;
        const motVagg = huvudDorr ? MOTSATT[huvudDorr] : 'nord';
        const sido = (huvudDorr === 'syd' || huvudDorr === 'nord' || !huvudDorr) ? ['vast', 'ost'] : ['syd', 'nord'];
        // Vilken ände av en vägg ligger närmast huvuddörren?
        const nara = v => {
            const horis = v === 'syd' || v === 'nord';
            if (huvudDorr === 'syd' && !horis) return 'slut';
            if (huvudDorr === 'ost' && horis) return 'slut';
            return 'start';
        };
        const fjarr = v => nara(v) === 'start' ? 'slut' : 'start';
        const unika = (...v) => [...new Set(v)];
        const fria = alla.filter(s => !dorrSidor.includes(s));
        const ordningFria = [...fria, ...alla.filter(s => !fria.includes(s))];
        let rot = 0;

        items.forEach(namn => {
            const typ = SANGTYPER.includes(namn) ? 'sang' : (MOBEL_PLACERING[namn] || 'vagg');
            let ok = false;
            if (typ === 'mitten') {
                ok = placeraMitten(namn);
                if (!ok) for (const v of ordningFria) { if (provaVagg(v, namn, 'start')) { ok = true; break; } }
            } else if (typ === 'sang' || typ === 'bort-fran-dorr' || typ === 'horn') {
                for (const v of unika(motVagg, ...sido, ...alla)) { if (provaVagg(v, namn, fjarr(v))) { ok = true; break; } }
            } else if (typ === 'vid-dorr') {
                for (const v of unika(...sido, motVagg, ...alla)) { if (provaVagg(v, namn, nara(v))) { ok = true; break; } }
            } else {
                for (let t = 0; t < ordningFria.length && !ok; t++) {
                    const v = ordningFria[(rot + t) % ordningFria.length];
                    if (provaVagg(v, namn, 'start')) { ok = true; rot = rot + t + 1; }
                }
            }
        });
        return svg;
    }

    // Ritar upp en genererad planritning som SVG: rumsgolv, väggar, dörrar som
    // faktiskt sitter mellan angränsande rum, fönster på yttervägg, och en tydlig
    // gatuentré, plus möbler längs väggarna i varje rum.
    function renderPlanritningSVG(byggnad, layout) {
        const SKALA = 20; // pixlar per meter
        const bredd = layout.bredd * SKALA, djup = layout.djup * SKALA;
        const marginal = 34;
        const DORR_BREDD = 18;
        // Källaren ritas som en egen liten panel UNDER huvudplanen, med ett
        // mellanrum och en egen rubrik - den delar inte koordinatsystem med
        // ovanjordsrummen, den är trots allt ett helt annat plan i huset.
        const kallareGap = layout.kallare ? 34 : 0;
        const kallareH = layout.kallare ? layout.kallare.djup * SKALA + 26 : 0;
        const svgBredd = bredd + marginal * 2, svgDjup = djup + marginal * 2 + kallareGap + kallareH;

        let svg = `<svg viewBox="0 0 ${svgBredd} ${svgDjup}" xmlns="http://www.w3.org/2000/svg" style="background:#f4ecd8; width:100%; height:auto;">`;
        svg += `<defs><pattern id="golv" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#fdf6e3"/><path d="M0 18 L18 0" stroke="#e8dcc0" stroke-width="1"/></pattern></defs>`;

        // ---- Förberäkningar: sängar, ingångssida och dörrzoner (hålls fria från möbler) ----
        layout.rum.forEach(r => { if (!r._grund) r._grund = r.mobler.slice(); r.mobler = r._grund.slice(); });
        fordelaSangar(layout);
        layout.rum.forEach(r => {
            if (!r.mobler.some(m => SANGTYPER.includes(m))) r.mobler = r.mobler.filter(m => m !== "Nattduksbord");
        });
        layout.sangTyper = { "Säng": 0, "Dubbelsäng": 0, "Våningssäng": 0 };
        layout.sangarBoende = 0;
        const entreRumF = layout.rum[layout.entreIdx];
        const entreSidorF = entreRumF ? hittaYtterVaggar(entreRumF, layout.bredd, layout.djup) : [];
        const entreSidaF = entreSidorF.length ? (['syd', 'vast', 'ost', 'nord'].find(s => entreSidorF.includes(s)) || entreSidorF[0]) : null;
        const dorrZoner = [];
        (layout.dorrar || []).forEach(d => {
            const mitt = (d.start + d.slut) / 2;
            if (d.axel === 'v') {
                const px = marginal + d.pos * SKALA, py = marginal + mitt * SKALA;
                dorrZoner.push({ x: px - 16, y: py - DORR_BREDD / 2 - 4, w: 32, h: DORR_BREDD + 8 });
            } else {
                const px = marginal + mitt * SKALA, py = marginal + d.pos * SKALA;
                dorrZoner.push({ x: px - DORR_BREDD / 2 - 4, y: py - 16, w: DORR_BREDD + 8, h: 32 });
            }
        });
        if (entreRumF && entreSidaF) {
            const ex = marginal + entreRumF.x * SKALA, ey = marginal + entreRumF.y * SKALA;
            const ew = entreRumF.bredd * SKALA, eh = entreRumF.djup * SKALA;
            if (entreSidaF === 'syd') dorrZoner.push({ x: ex + ew / 2 - 15, y: marginal + djup - 22, w: 30, h: 24 });
            else if (entreSidaF === 'nord') dorrZoner.push({ x: ex + ew / 2 - 15, y: marginal - 2, w: 30, h: 24 });
            else if (entreSidaF === 'vast') dorrZoner.push({ x: marginal - 2, y: ey + eh / 2 - 15, w: 24, h: 30 });
            else dorrZoner.push({ x: marginal + bredd - 22, y: ey + eh / 2 - 15, w: 24, h: 30 });
        }
        const dorrSidorFor = (i) => {
            const rr = layout.rum[i], sidor = [];
            (layout.dorrar || []).forEach(d => {
                if (d.i !== i && d.j !== i) return;
                if (d.axel === 'v') sidor.push(Math.abs(rr.x + rr.bredd - d.pos) < 0.06 ? 'ost' : 'vast');
                else sidor.push(Math.abs(rr.y + rr.djup - d.pos) < 0.06 ? 'syd' : 'nord');
            });
            if (i === layout.entreIdx && entreSidaF) sidor.unshift(entreSidaF);
            return sidor;
        };

        // Golv (separat pass, INNAN rutnätet, så rutnätet hamnar ovanpå golvet
        // men fortfarande under möbler/etiketter som ritas i nästa pass)
        layout.rum.forEach(r => {
            const x = marginal + r.x * SKALA, y = marginal + r.y * SKALA;
            const w = r.bredd * SKALA, h = r.djup * SKALA;
            svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#golv)"/>`;
        });

        // Meterrutnät över hela huset - gör det lätt att bedöma skalan på rum och
        // möbler. Tunna linjer var meter, en tydligare linje var 5:e meter.
        for (let gx = 0; gx <= layout.bredd + 0.01; gx += 1) {
            const px = marginal + gx * SKALA;
            const stor = Math.round(gx) % 5 === 0;
            svg += `<line x1="${px}" y1="${marginal}" x2="${px}" y2="${marginal + djup}" stroke="${stor ? '#b08968' : '#c9b48f'}" stroke-width="${stor ? 1 : 0.6}" opacity="${stor ? 0.55 : 0.35}"/>`;
        }
        for (let gy = 0; gy <= layout.djup + 0.01; gy += 1) {
            const py = marginal + gy * SKALA;
            const stor = Math.round(gy) % 5 === 0;
            svg += `<line x1="${marginal}" y1="${py}" x2="${marginal + bredd}" y2="${py}" stroke="${stor ? '#b08968' : '#c9b48f'}" stroke-width="${stor ? 1 : 0.6}" opacity="${stor ? 0.55 : 0.35}"/>`;
        }
        svg += `<text x="${marginal}" y="${marginal - 10}" font-size="9" fill="#8a6d4a">Rutnät: 1 ruta = 1 m</text>`;

        // Rumsetiketter och möbler (ovanpå golv + rutnät)
        layout.rum.forEach((r, ri) => {
            const x = marginal + r.x * SKALA, y = marginal + r.y * SKALA;
            const w = r.bredd * SKALA, h = r.djup * SKALA;
            const namnStorlek = Math.max(8, Math.min(13, (w - 8) / (r.namn.length * 0.62)));
            svg += `<text x="${x + w/2}" y="${y + 18}" text-anchor="middle" font-size="${namnStorlek.toFixed(1)}" font-weight="bold" fill="#3e2c1c">${r.namn}</text>`;
            svg += ritaMobler(r, x, y, w, h, SKALA, {
                dorrSidor: dorrSidorFor(ri), forbjudet: dorrZoner,
                stats: layout.sangTyper, raknaSang: !INGA_BOENDESANGAR.includes(r.namn)
            });
        });
        layout.sangarBoende = layout.sangTyper["Säng"] + 2 * layout.sangTyper["Dubbelsäng"] + 2 * layout.sangTyper["Våningssäng"];

        // Innerväggar (varje rums kontur)
        layout.rum.forEach(r => {
            const x = marginal + r.x * SKALA, y = marginal + r.y * SKALA;
            const w = r.bredd * SKALA, h = r.djup * SKALA;
            svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#3e2c1c" stroke-width="2.5"/>`;
        });

        // Ytterväggen, tjock - ritas HÄR (inte sist), så att fönster och entrédörr
        // nedan faktiskt syns som öppningar istället för att målas över av den.
        svg += `<rect x="${marginal}" y="${marginal}" width="${bredd}" height="${djup}" fill="none" stroke="#221708" stroke-width="5"/>`;

        // Dörröppningar mellan angränsande rum - exakt på den delade väggen
        (layout.dorrar || []).forEach(d => {
            const mittPos = (d.start + d.slut) / 2;
            if (d.axel === 'v') {
                const px = marginal + d.pos * SKALA, py = marginal + mittPos * SKALA;
                svg += `<rect x="${px - 1.5}" y="${py - DORR_BREDD/2}" width="3" height="${DORR_BREDD}" fill="#fdf6e3"/>`;
            } else {
                const px = marginal + mittPos * SKALA, py = marginal + d.pos * SKALA;
                svg += `<rect x="${px - DORR_BREDD/2}" y="${py - 1.5}" width="${DORR_BREDD}" height="3" fill="#fdf6e3"/>`;
            }
        });

        // Fönster på ytterväggar, utom i förråd/celler och på entrédörrens egen
        // sida av entrérummet. Kollar nu alla fyra väggar (inte bara norr/väster)
        // så ett rum som råkar hamna öster- eller söderut också kan få fönster.
        const entreSidor = layout.rum[layout.entreIdx] ? hittaYtterVaggar(layout.rum[layout.entreIdx], layout.bredd, layout.djup) : [];
        layout.rum.forEach((r, i) => {
            if (INGA_FONSTER.includes(r.namn)) return;
            const x = marginal + r.x * SKALA, y = marginal + r.y * SKALA;
            const w = r.bredd * SKALA, h = r.djup * SKALA;
            const FBREDD = 14;
            const sidor = hittaYtterVaggar(r, layout.bredd, layout.djup);
            const ärEntrerum = i === layout.entreIdx;
            sidor.forEach(sida => {
                if (ärEntrerum && entreSidor.length === 1 && sida === entreSidor[0]) return; // hoppa bara den vägg entrén faktiskt sitter på
                if (sida === 'nord' && w > 40) svg += `<rect x="${x + w/2 - FBREDD/2}" y="${y - 2.5}" width="${FBREDD}" height="5" fill="#7ec8e3"/>`;
                else if (sida === 'syd' && w > 40) svg += `<rect x="${x + w/2 - FBREDD/2}" y="${y + h - 2.5}" width="${FBREDD}" height="5" fill="#7ec8e3"/>`;
                else if (sida === 'vast' && h > 40) svg += `<rect x="${x - 2.5}" y="${y + h/2 - FBREDD/2}" width="5" height="${FBREDD}" fill="#7ec8e3"/>`;
                else if (sida === 'ost' && h > 40) svg += `<rect x="${x + w - 2.5}" y="${y + h/2 - FBREDD/2}" width="5" height="${FBREDD}" fill="#7ec8e3"/>`;
            });
        });

        // Gatuentré: dörr i ytterväggen på det NAMNGIVNA entrérummet, på vilken av
        // dess väggar som faktiskt är en yttervägg (söder föredras, som en gatufasad,
        // men huset må ha lagt entrérummet mot en annan sida).
        const entreRum = layout.rum[layout.entreIdx];
        if (entreRum && entreSidor.length) {
            const PRIORITET = ['syd', 'vast', 'ost', 'nord'];
            const entreSida = PRIORITET.find(s => entreSidor.includes(s)) || entreSidor[0];
            const ex = marginal + entreRum.x * SKALA, ey = marginal + entreRum.y * SKALA;
            const ew = entreRum.bredd * SKALA, eh = entreRum.djup * SKALA;
            if (entreSida === 'syd') {
                const cx = ex + ew/2, cy = marginal + djup;
                svg += `<rect x="${cx - 11}" y="${cy - 2.5}" width="22" height="5" fill="#f4ecd8"/>`;
                svg += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="9" fill="#8a6d4a">Entré</text>`;
            } else if (entreSida === 'nord') {
                const cx = ex + ew/2, cy = marginal;
                svg += `<rect x="${cx - 11}" y="${cy - 2.5}" width="22" height="5" fill="#f4ecd8"/>`;
                svg += `<text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="9" fill="#8a6d4a">Entré</text>`;
            } else if (entreSida === 'vast') {
                const cx = marginal, cy = ey + eh/2;
                svg += `<rect x="${cx - 2.5}" y="${cy - 11}" width="5" height="22" fill="#f4ecd8"/>`;
                svg += `<text x="${cx - 6}" y="${cy + 3}" text-anchor="end" font-size="9" fill="#8a6d4a">Entré</text>`;
            } else {
                const cx = marginal + bredd, cy = ey + eh/2;
                svg += `<rect x="${cx - 2.5}" y="${cy - 11}" width="5" height="22" fill="#f4ecd8"/>`;
                svg += `<text x="${cx + 6}" y="${cy + 3}" text-anchor="start" font-size="9" fill="#8a6d4a">Entré</text>`;
            }
        }

        // Källarpanel under huvudplanen - streckad kontur (markerar "annat plan"),
        // egen etikett och sin egen lilla möblering.
        if (layout.kallare) {
            const ky = marginal + djup + kallareGap;
            const kw = layout.kallare.bredd * SKALA, kh = layout.kallare.djup * SKALA;
            const kx = marginal + (bredd - kw) / 2;
            svg += `<text x="${marginal}" y="${ky - 8}" font-size="9" fill="#8a6d4a" font-style="italic">— Källarplan (nås via trappan) —</text>`;
            svg += `<rect x="${kx}" y="${ky}" width="${kw}" height="${kh}" fill="#e7ded0"/>`;
            svg += `<text x="${kx + kw/2}" y="${ky + 18}" text-anchor="middle" font-size="12" font-weight="bold" fill="#3e2c1c">${layout.kallare.namn}</text>`;
            svg += ritaMobler({ mobler: layout.kallare.mobler, bredd: layout.kallare.bredd, djup: layout.kallare.djup }, kx, ky, kw, kh, SKALA);
            svg += `<rect x="${kx}" y="${ky}" width="${kw}" height="${kh}" fill="none" stroke="#3e2c1c" stroke-width="2.5" stroke-dasharray="5,3"/>`;
        }

        svg += `</svg>`;
        return svg;
    }


    // Bygger planritningen och slår, om inte alla boende fick plats, ihop två enkelsängar i
    // taget till våningssäng och försöker igen. Kapacitetsberäkningen är en uppskattning,
    // så det verkliga utfallet när planen ritas avgör.
    function skapaPlanritning(b, boende) {
        const layout = genereraPlanritning(b, boende);
        let svg = renderPlanritningSVG(b, layout);
        let skydd = 0;
        while (layout.boende - layout.sangarBoende > 0 && skydd++ < 30) {
            const singlar = layout.sangEnheter.filter(e => e.typ === "Säng");
            if (singlar.length < 2) break;
            layout.sangEnheter.splice(layout.sangEnheter.indexOf(singlar[0]), 1);
            layout.sangEnheter.splice(layout.sangEnheter.indexOf(singlar[1]), 1);
            layout.sangEnheter.push({ typ: "Våningssäng", personer: 2 });
            svg = renderPlanritningSVG(b, layout);
        }
        return { layout, svg };
    }

    // Anropas av huvudsidan: data = { invanare: [...], npcKlara: bool, stadHarInvanare: bool }
    window.planritningOppna = function (b, data) {
        data = data || {};
        const kategori = kategoriForTyp(b.typ);
        const invanare = data.invanare || [];
        const kanBoende = data.npcKlara && data.stadHarInvanare;
        // Finns inga invånare hämtade/genererade för staden visas ett planerat antal i
        // bostäder (byggnadens "antal"), annars skulle varje hem se ut att sakna sängar.
        const planerat = (!kanBoende && kategori === "Bostad") ? Math.max(1, b.antal || 1) : 0;
        const boende = { lista: kanBoende ? invanare : [], fallbackAntal: planerat };
        const { layout, svg } = skapaPlanritning(b, boende);

        const notStil = 'color:#c9c2a8; font-size:13px; margin-bottom:8px;';
        let sammanfattning = "";
        if (kanBoende) {
            if (invanare.length > 0) {
                const saknas = invanare.length - layout.sangarBoende;
                const t = layout.sangTyper;
                const delar = [];
                if (t["Säng"]) delar.push(`${t["Säng"]} säng${t["Säng"] > 1 ? "ar" : ""}`);
                if (t["Dubbelsäng"]) delar.push(`${t["Dubbelsäng"]} dubbelsäng${t["Dubbelsäng"] > 1 ? "ar" : ""}`);
                if (t["Våningssäng"]) delar.push(`${t["Våningssäng"]} våningssäng${t["Våningssäng"] > 1 ? "ar" : ""}`);
                sammanfattning = `<div style="${notStil}">Boende: ${invanare.length} · Sovplatser: ${layout.sangarBoende}${delar.length ? " (" + delar.join(", ") + ")" : ""}` +
                    (saknas > 0 ? ` · <span style="color:#e6b800;">${saknas} får sova på golvet (huset är för litet för fler sängar)</span>` : "") + `</div>`;
            } else {
                sammanfattning = `<div style="${notStil}">Ingen bor här.</div>`;
            }
        } else if (planerat > 0) {
            sammanfattning = `<div style="${notStil}">Invånarna är inte hämtade än (eller har inte genererats för staden). Sängarna visar planerat antal boende: ${planerat}.</div>`;
        }
        document.getElementById('planritning-titel').innerText = `${b.namn} (${b.typ})`;
        document.getElementById('planritning-innehall').innerHTML = sammanfattning + svg;
        document.getElementById('planritning-modal').style.display = 'flex';
    };
