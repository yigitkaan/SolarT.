// Turkey Provinces and Districts Data
// All 81 provinces with their major districts

export interface Province {
    city: string;
    districts: string[];
}

export const TURKEY_DATA: Province[] = [
    { city: 'Adana', districts: ['Seyhan', 'Çukurova', 'Yüreğir', 'Sarıçam', 'Ceyhan', 'Kozan', 'İmamoğlu', 'Karaisalı', 'Pozantı', 'Aladağ', 'Feke', 'Karataş', 'Saimbeyli', 'Tufanbeyli', 'Yumurtalık'] },
    { city: 'Adıyaman', districts: ['Merkez', 'Besni', 'Kahta', 'Gölbaşı', 'Gerger', 'Samsat', 'Çelikhan', 'Sincik', 'Tut'] },
    { city: 'Afyonkarahisar', districts: ['Merkez', 'Sandıklı', 'Dinar', 'Bolvadin', 'Emirdağ', 'Çay', 'Sultandağı', 'Şuhut', 'Sinanpaşa', 'İhsaniye', 'Başmakçı', 'Bayat', 'İscehisar', 'Çobanlar', 'Dazkırı', 'Evciler', 'Hocalar', 'Kızılören'] },
    { city: 'Ağrı', districts: ['Merkez', 'Patnos', 'Doğubayazıt', 'Diyadin', 'Eleşkirt', 'Tutak', 'Taşlıçay', 'Hamur'] },
    { city: 'Aksaray', districts: ['Merkez', 'Ortaköy', 'Eskil', 'Gülağaç', 'Güzelyurt', 'Sarıyahşi', 'Ağaçören', 'Sultanhanı'] },
    { city: 'Amasya', districts: ['Merkez', 'Merzifon', 'Suluova', 'Taşova', 'Gümüşhacıköy', 'Göynücek', 'Hamamözü'] },
    { city: 'Ankara', districts: ['Çankaya', 'Keçiören', 'Yenimahalle', 'Mamak', 'Etimesgut', 'Sincan', 'Altındağ', 'Pursaklar', 'Gölbaşı', 'Polatlı', 'Beypazarı', 'Çubuk', 'Kazan', 'Elmadağ', 'Kızılcahamam', 'Akyurt', 'Ayaş', 'Bala', 'Güdül', 'Haymana', 'Kalecik', 'Nallıhan', 'Şereflikoçhisar', 'Evren'] },
    { city: 'Antalya', districts: ['Muratpaşa', 'Kepez', 'Konyaaltı', 'Aksu', 'Döşemealtı', 'Alanya', 'Manavgat', 'Serik', 'Kaş', 'Kumluca', 'Finike', 'Kemer', 'Gazipaşa', 'Demre', 'Elmalı', 'Korkuteli', 'Akseki', 'Gündoğmuş', 'İbradı'] },
    { city: 'Ardahan', districts: ['Merkez', 'Göle', 'Çıldır', 'Hanak', 'Posof', 'Damal'] },
    { city: 'Artvin', districts: ['Merkez', 'Hopa', 'Borçka', 'Arhavi', 'Yusufeli', 'Şavşat', 'Ardanuç', 'Murgul'] },
    { city: 'Aydın', districts: ['Efeler', 'Nazilli', 'Söke', 'Kuşadası', 'Didim', 'İncirliova', 'Germencik', 'Çine', 'Bozdoğan', 'Koçarlı', 'Sultanhisar', 'Yenipazar', 'Buharkent', 'Karacasu', 'Karpuzlu', 'Köşk', 'Kuyucak'] },
    { city: 'Balıkesir', districts: ['Altıeylül', 'Karesi', 'Bandırma', 'Edremit', 'Gönen', 'Burhaniye', 'Susurluk', 'Bigadiç', 'Ayvalık', 'Erdek', 'Manyas', 'Havran', 'Sındırgı', 'Dursunbey', 'İvrindi', 'Kepsut', 'Savaştepe', 'Balya', 'Marmara'] },
    { city: 'Bartın', districts: ['Merkez', 'Ulus', 'Kurucaşile', 'Amasra'] },
    { city: 'Batman', districts: ['Merkez', 'Kozluk', 'Sason', 'Beşiri', 'Gercüş', 'Hasankeyf'] },
    { city: 'Bayburt', districts: ['Merkez', 'Demirözü', 'Aydıntepe'] },
    { city: 'Bilecik', districts: ['Merkez', 'Bozüyük', 'Osmaneli', 'Söğüt', 'Gölpazarı', 'Pazaryeri', 'İnhisar', 'Yenipazar'] },
    { city: 'Bingöl', districts: ['Merkez', 'Genç', 'Solhan', 'Karlıova', 'Adaklı', 'Kiğı', 'Yedisu', 'Yayladere'] },
    { city: 'Bitlis', districts: ['Merkez', 'Tatvan', 'Ahlat', 'Güroymak', 'Mutki', 'Hizan', 'Adilcevaz'] },
    { city: 'Bolu', districts: ['Merkez', 'Gerede', 'Mudurnu', 'Göynük', 'Mengen', 'Yeniçağa', 'Seben', 'Kıbrıscık', 'Dörtdivan'] },
    { city: 'Burdur', districts: ['Merkez', 'Bucak', 'Gölhisar', 'Tefenni', 'Yeşilova', 'Ağlasun', 'Altınyayla', 'Çavdır', 'Çeltikçi', 'Karamanlı', 'Kemer'] },
    { city: 'Bursa', districts: ['Osmangazi', 'Yıldırım', 'Nilüfer', 'Görükle', 'Gemlik', 'İnegöl', 'Mudanya', 'Mustafakemalpaşa', 'Karacabey', 'Orhangazi', 'Kestel', 'Gürsu', 'İznik', 'Yenişehir', 'Keles', 'Orhaneli', 'Büyükorhan', 'Harmancık'] },
    { city: 'Çanakkale', districts: ['Merkez', 'Biga', 'Çan', 'Gelibolu', 'Ezine', 'Ayvacık', 'Bayramiç', 'Lapseki', 'Yenice', 'Gökçeada', 'Bozcaada', 'Eceabat'] },
    { city: 'Çankırı', districts: ['Merkez', 'Çerkeş', 'Ilgaz', 'Şabanözü', 'Kurşunlu', 'Orta', 'Yapraklı', 'Atkaracalar', 'Bayramören', 'Eldivan', 'Kızılırmak', 'Korgun'] },
    { city: 'Çorum', districts: ['Merkez', 'Sungurlu', 'Osmancık', 'Alaca', 'İskilip', 'Kargı', 'Mecitözü', 'Ortaköy', 'Bayat', 'Boğazkale', 'Laçin', 'Oğuzlar', 'Uğurludağ', 'Dodurga'] },
    { city: 'Denizli', districts: ['Merkezefendi', 'Pamukkale', 'Çivril', 'Acıpayam', 'Tavas', 'Sarayköy', 'Buldan', 'Çal', 'Honaz', 'Çardak', 'Kale', 'Güney', 'Baklan', 'Bekilli', 'Beyağaç', 'Bozkurt', 'Serinhisar', 'Babadağ'] },
    { city: 'Diyarbakır', districts: ['Bağlar', 'Kayapınar', 'Sur', 'Yenişehir', 'Bismil', 'Ergani', 'Çınar', 'Silvan', 'Dicle', 'Kulp', 'Lice', 'Hani', 'Eğil', 'Hazro', 'Kocaköy', 'Çermik', 'Çüngüş'] },
    { city: 'Düzce', districts: ['Merkez', 'Akçakoca', 'Gölyaka', 'Cumayeri', 'Çilimli', 'Gümüşova', 'Kaynaşlı', 'Yığılca'] },
    { city: 'Edirne', districts: ['Merkez', 'Keşan', 'Uzunköprü', 'İpsala', 'Havsa', 'Enez', 'Meriç', 'Süloğlu', 'Lalapaşa'] },
    { city: 'Elazığ', districts: ['Merkez', 'Kovancılar', 'Karakoçan', 'Palu', 'Maden', 'Baskil', 'Sivrice', 'Arıcak', 'Keban', 'Ağın', 'Alacakaya'] },
    { city: 'Erzincan', districts: ['Merkez', 'Üzümlü', 'Tercan', 'Refahiye', 'Çayırlı', 'İliç', 'Kemah', 'Kemaliye', 'Otlukbeli'] },
    { city: 'Erzurum', districts: ['Yakutiye', 'Palandöken', 'Aziziye', 'Oltu', 'Horasan', 'Pasinler', 'Aşkale', 'Tekman', 'Tortum', 'İspir', 'Hınıs', 'Karayazı', 'Köprülü', 'Narman', 'Olur', 'Pazaryolu', 'Şenkaya', 'Karaçoban', 'Çat', 'Uzundere'] },
    { city: 'Eskişehir', districts: ['Odunpazarı', 'Tepebaşı', 'Çifteler', 'Sivrihisar', 'Mahmudiye', 'Alpu', 'Seyitgazi', 'Mihalıççık', 'Sarıcakaya', 'Beylikova', 'İnönü', 'Günyüzü', 'Han', 'Mihalgazi'] },
    { city: 'Gaziantep', districts: ['Şahinbey', 'Şehitkamil', 'Oğuzeli', 'Nizip', 'İslahiye', 'Nurdağı', 'Araban', 'Yavuzeli', 'Karkamış'] },
    { city: 'Giresun', districts: ['Merkez', 'Bulancak', 'Espiye', 'Görele', 'Tirebolu', 'Keşap', 'Dereli', 'Yağlıdere', 'Piraziz', 'Eynesil', 'Şebinkarahisar', 'Alucra', 'Güce', 'Çamoluk', 'Doğankent', 'Çanakçı'] },
    { city: 'Gümüşhane', districts: ['Merkez', 'Kelkit', 'Şiran', 'Torul', 'Kürtün', 'Köse'] },
    { city: 'Hakkari', districts: ['Merkez', 'Yüksekova', 'Şemdinli', 'Çukurca'] },
    { city: 'Hatay', districts: ['Antakya', 'İskenderun', 'Defne', 'Arsuz', 'Dörtyol', 'Kırıkhan', 'Reyhanlı', 'Samandağ', 'Belen', 'Erzin', 'Altınözü', 'Hassa', 'Kumlu', 'Payas', 'Yayladağı'] },
    { city: 'Iğdır', districts: ['Merkez', 'Tuzluca', 'Aralık', 'Karakoyunlu'] },
    { city: 'Isparta', districts: ['Merkez', 'Yalvaç', 'Eğirdir', 'Şarkikaraağaç', 'Senirkent', 'Keçiborlu', 'Gelendost', 'Atabey', 'Gönen', 'Uluborlu', 'Sütçüler', 'Aksu', 'Yenişarbademli'] },
    { city: 'İstanbul', districts: ['Kadıköy', 'Beşiktaş', 'Şişli', 'Beyoğlu', 'Fatih', 'Üsküdar', 'Bakırköy', 'Ataşehir', 'Maltepe', 'Kartal', 'Pendik', 'Ümraniye', 'Sarıyer', 'Beykoz', 'Eyüpsultan', 'Küçükçekmece', 'Bahçelievler', 'Bağcılar', 'Zeytinburnu', 'Bayrampaşa', 'Güngören', 'Esenler', 'Gaziosmanpaşa', 'Sultangazi', 'Başakşehir', 'Avcılar', 'Esenyurt', 'Beylikdüzü', 'Büyükçekmece', 'Çatalca', 'Silivri', 'Arnavutköy', 'Sultanbeyli', 'Sancaktepe', 'Çekmeköy', 'Tuzla', 'Şile', 'Adalar'] },
    { city: 'İzmir', districts: ['Konak', 'Karşıyaka', 'Bornova', 'Buca', 'Çiğli', 'Gaziemir', 'Bayraklı', 'Karabağlar', 'Balçova', 'Narlıdere', 'Güzelbahçe', 'Menemen', 'Aliağa', 'Bergama', 'Ödemiş', 'Tire', 'Torbalı', 'Kemalpaşa', 'Seferihisar', 'Urla', 'Çeşme', 'Dikili', 'Foça', 'Selçuk', 'Kiraz', 'Bayındır', 'Beydağ', 'Karaburun', 'Kınık', 'Menderes'] },
    { city: 'Kahramanmaraş', districts: ['Dulkadiroğlu', 'Onikişubat', 'Elbistan', 'Afşin', 'Pazarcık', 'Türkoğlu', 'Göksun', 'Andırın', 'Çağlayancerit', 'Ekinözü', 'Nurhak'] },
    { city: 'Karabük', districts: ['Merkez', 'Safranbolu', 'Yenice', 'Eflani', 'Eskipazar', 'Ovacık'] },
    { city: 'Karaman', districts: ['Merkez', 'Ermenek', 'Sarıveliler', 'Ayrancı', 'Kazımkarabekir', 'Başyayla'] },
    { city: 'Kars', districts: ['Merkez', 'Sarıkamış', 'Kağızman', 'Selim', 'Digor', 'Arpaçay', 'Susuz', 'Akyaka'] },
    { city: 'Kastamonu', districts: ['Merkez', 'Tosya', 'Taşköprü', 'İnebolu', 'Araç', 'Daday', 'Cide', 'Devrekani', 'İhsangazi', 'Azdavay', 'Çatalzeytin', 'Abana', 'Bozkurt', 'Küre', 'Seydiler', 'Şenpazar', 'Ağlı', 'Doğanyurt', 'Hanönü', 'Pınarbaşı'] },
    { city: 'Kayseri', districts: ['Melikgazi', 'Kocasinan', 'Talas', 'Hacılar', 'İncesu', 'Develi', 'Yahyalı', 'Bünyan', 'Tomarza', 'Pınarbaşı', 'Sarıoğlan', 'Sarız', 'Yeşilhisar', 'Özvatan', 'Akkışla', 'Felahiye'] },
    { city: 'Kırıkkale', districts: ['Merkez', 'Yahşihan', 'Delice', 'Keskin', 'Sulakyurt', 'Balışeyh', 'Bahşili', 'Çelebi', 'Karakeçili'] },
    { city: 'Kırklareli', districts: ['Merkez', 'Lüleburgaz', 'Babaeski', 'Vize', 'Pınarhisar', 'Demirköy', 'Pehlivanköy', 'Kofçaz'] },
    { city: 'Kırşehir', districts: ['Merkez', 'Kaman', 'Mucur', 'Çiçekdağı', 'Akpınar', 'Akçakent', 'Boztepe'] },
    { city: 'Kilis', districts: ['Merkez', 'Musabeyli', 'Elbeyli', 'Polateli'] },
    { city: 'Kocaeli', districts: ['İzmit', 'Gebze', 'Darıca', 'Körfez', 'Gölcük', 'Derince', 'Çayırova', 'Dilovası', 'Karamürsel', 'Başiskele', 'Kartepe', 'Kandıra'] },
    { city: 'Konya', districts: ['Selçuklu', 'Meram', 'Karatay', 'Ereğli', 'Akşehir', 'Beyşehir', 'Cihanbeyli', 'Kulu', 'Çumra', 'Karapınar', 'Seydişehir', 'Bozkır', 'Ilgın', 'Hadim', 'Doğanhisar', 'Hüyük', 'Altınekin', 'Sarayönü', 'Yunak', 'Ahırlı', 'Akören', 'Çeltik', 'Derbent', 'Derebucak', 'Emirgazi', 'Güneysınır', 'Halkapınar', 'Taşkent', 'Tuzlukçu', 'Yalıhüyük'] },
    { city: 'Kütahya', districts: ['Merkez', 'Tavşanlı', 'Simav', 'Gediz', 'Emet', 'Domaniç', 'Altıntaş', 'Aslanapa', 'Çavdarhisar', 'Dumlupınar', 'Hisarcık', 'Pazarlar', 'Şaphane'] },
    { city: 'Malatya', districts: ['Battalgazi', 'Yeşilyurt', 'Akçadağ', 'Darende', 'Doğanşehir', 'Hekimhan', 'Arapgir', 'Arguvan', 'Kuluncak', 'Pütürge', 'Yazıhan', 'Doğanyol', 'Kale'] },
    { city: 'Manisa', districts: ['Şehzadeler', 'Yunusemre', 'Akhisar', 'Turgutlu', 'Salihli', 'Soma', 'Alaşehir', 'Saruhanlı', 'Kırkağaç', 'Demirci', 'Sarıgöl', 'Gördes', 'Selendi', 'Gölmarmara', 'Köprübaşı', 'Ahmetli'] },
    { city: 'Mardin', districts: ['Artuklu', 'Kızıltepe', 'Nusaybin', 'Midyat', 'Derik', 'Mazıdağı', 'Ömerli', 'Savur', 'Dargeçit', 'Yeşilli'] },
    { city: 'Mersin', districts: ['Akdeniz', 'Mezitli', 'Toroslar', 'Yenişehir', 'Tarsus', 'Erdemli', 'Silifke', 'Anamur', 'Mut', 'Gülnar', 'Aydıncık', 'Bozyazı', 'Çamlıyayla'] },
    { city: 'Muğla', districts: ['Menteşe', 'Bodrum', 'Fethiye', 'Marmaris', 'Milas', 'Ortaca', 'Dalaman', 'Datça', 'Köyceğiz', 'Ula', 'Yatağan', 'Kavaklıdere', 'Seydikemer'] },
    { city: 'Muş', districts: ['Merkez', 'Bulanık', 'Malazgirt', 'Varto', 'Hasköy', 'Korkut'] },
    { city: 'Nevşehir', districts: ['Merkez', 'Ürgüp', 'Avanos', 'Gülşehir', 'Derinkuyu', 'Kozaklı', 'Hacıbektaş', 'Acıgöl'] },
    { city: 'Niğde', districts: ['Merkez', 'Bor', 'Çiftlik', 'Ulukışla', 'Altunhisar', 'Çamardı'] },
    { city: 'Ordu', districts: ['Altınordu', 'Ünye', 'Fatsa', 'Perşembe', 'Kumru', 'Korgan', 'Gölköy', 'Ulubey', 'Mesudiye', 'Akkuş', 'Aybastı', 'Çamaş', 'Çatalpınar', 'Çaybaşı', 'Gülyalı', 'Gürgentepe', 'İkizce', 'Kabadüz', 'Kabataş'] },
    { city: 'Osmaniye', districts: ['Merkez', 'Kadirli', 'Düziçi', 'Bahçe', 'Toprakkale', 'Hasanbeyli', 'Sumbas'] },
    { city: 'Rize', districts: ['Merkez', 'Çayeli', 'Ardeşen', 'Pazar', 'Fındıklı', 'Güneysu', 'İyidere', 'Derepazarı', 'İkizdere', 'Kalkandere', 'Hemşin'] },
    { city: 'Sakarya', districts: ['Adapazarı', 'Serdivan', 'Erenler', 'Arifiye', 'Hendek', 'Akyazı', 'Karasu', 'Sapanca', 'Geyve', 'Pamukova', 'Söğütlü', 'Ferizli', 'Kocaali', 'Kaynarca', 'Karapürçek', 'Taraklı'] },
    { city: 'Samsun', districts: ['İlkadım', 'Atakum', 'Canik', 'Tekkeköy', 'Bafra', 'Çarşamba', 'Terme', 'Vezirköprü', 'Havza', 'Kavak', 'Alaçam', 'Ladik', 'Salıpazarı', '19 Mayıs', 'Asarcık', 'Ayvacık', 'Yakakent'] },
    { city: 'Siirt', districts: ['Merkez', 'Kurtalan', 'Pervari', 'Şirvan', 'Eruh', 'Baykan', 'Tillo'] },
    { city: 'Sinop', districts: ['Merkez', 'Boyabat', 'Gerze', 'Durağan', 'Ayancık', 'Türkeli', 'Dikmen', 'Erfelek', 'Saraydüzü'] },
    { city: 'Sivas', districts: ['Merkez', 'Şarkışla', 'Gemerek', 'Suşehri', 'Zara', 'Kangal', 'Yıldızeli', 'Divriği', 'Gürün', 'Hafik', 'İmranlı', 'Koyulhisar', 'Akıncılar', 'Altınyayla', 'Doğanşar', 'Gölova', 'Ulaş'] },
    { city: 'Şanlıurfa', districts: ['Eyyübiye', 'Haliliye', 'Karaköprü', 'Siverek', 'Viranşehir', 'Suruç', 'Birecik', 'Akçakale', 'Ceylanpınar', 'Harran', 'Bozova', 'Hilvan', 'Halfeti'] },
    { city: 'Şırnak', districts: ['Merkez', 'Cizre', 'Silopi', 'İdil', 'Uludere', 'Beytüşşebap', 'Güçlükonak'] },
    { city: 'Tekirdağ', districts: ['Süleymanpaşa', 'Çorlu', 'Çerkezköy', 'Kapaklı', 'Ergene', 'Muratlı', 'Malkara', 'Hayrabolu', 'Saray', 'Marmaraereğlisi', 'Şarköy'] },
    { city: 'Tokat', districts: ['Merkez', 'Erbaa', 'Turhal', 'Niksar', 'Zile', 'Reşadiye', 'Almus', 'Pazar', 'Artova', 'Başçiftlik', 'Sulusaray', 'Yeşilyurt'] },
    { city: 'Trabzon', districts: ['Ortahisar', 'Akçaabat', 'Araklı', 'Yomra', 'Of', 'Sürmene', 'Vakfıkebir', 'Çarşıbaşı', 'Beşikdüzü', 'Maçka', 'Tonya', 'Şalpazarı', 'Köprübaşı', 'Çaykara', 'Dernekpazarı', 'Düzköy', 'Hayrat'] },
    { city: 'Tunceli', districts: ['Merkez', 'Pertek', 'Çemişgezek', 'Hozat', 'Ovacık', 'Nazımiye', 'Pülümür', 'Mazgirt'] },
    { city: 'Uşak', districts: ['Merkez', 'Eşme', 'Banaz', 'Sivaslı', 'Ulubey', 'Karahallı'] },
    { city: 'Van', districts: ['İpekyolu', 'Tusba', 'Edremit', 'Erciş', 'Başkale', 'Çaldıran', 'Özalp', 'Gürpınar', 'Gevaş', 'Muradiye', 'Çatak', 'Bahçesaray', 'Saray'] },
    { city: 'Yalova', districts: ['Merkez', 'Çiftlikköy', 'Çınarcık', 'Altınova', 'Armutlu', 'Termal'] },
    { city: 'Yozgat', districts: ['Merkez', 'Sorgun', 'Yerköy', 'Boğazlıyan', 'Akdağmadeni', 'Sarıkaya', 'Çayıralan', 'Şefaatli', 'Aydıncık', 'Kadışehri', 'Çandır', 'Çekerek', 'Saraykent', 'Yenifakılı'] },
    { city: 'Zonguldak', districts: ['Merkez', 'Ereğli', 'Karabük', 'Çaycuma', 'Devrek', 'Gökçebey', 'Alaplı', 'Kilimli'] },
];

// Get all cities (sorted alphabetically)
export const getCities = (): string[] => {
    return TURKEY_DATA.map((p) => p.city).sort((a, b) => a.localeCompare(b, 'tr'));
};

// Get districts for a specific city
export const getDistrictsForCity = (city: string): string[] => {
    const province = TURKEY_DATA.find((p) => p.city === city);
    return province ? province.districts.sort((a, b) => a.localeCompare(b, 'tr')) : [];
};

// Search cities
export const searchCities = (query: string): string[] => {
    const normalizedQuery = query.toLowerCase().trim();
    return getCities().filter((city) => city.toLowerCase().includes(normalizedQuery));
};

// Search districts in a city
export const searchDistricts = (city: string, query: string): string[] => {
    const normalizedQuery = query.toLowerCase().trim();
    return getDistrictsForCity(city).filter((district) =>
        district.toLowerCase().includes(normalizedQuery)
    );
};
