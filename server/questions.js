/**
 * TUFA — Arkadaş Modu Hazır Türkçe Soru Havuzu
 * Her soru hedef oyuncunun adıyla otomatik çekimlenir.
 * botAnswers, yalnızca isteğe bağlı test botları oyundayken kullanılır.
 */
const QUESTIONS = [
  {
    id: 'q01',
    template: '{NAME_IN} en sevdiği yemek nedir?',
    placeholder: 'Örn: İskender kebap',
    botAnswers: ['Mantı', 'İskender kebap', 'Lahmacun', 'Kokoreç', 'Karnıyarık', 'Adana dürüm', 'Pizza'],
  },
  {
    id: 'q02',
    template: '{NAME} ıssız bir adaya düşse yanına alacağı ilk şey ne olurdu?',
    placeholder: 'Örn: Şarj aleti',
    botAnswers: ['Telefon ve powerbank', 'Çakmak', 'Kahve makinesi', 'Yastık', 'Olta', 'Güneş kremi'],
  },
  {
    id: 'q03',
    template: '{NAME_IN} çocukken olmak istediği meslek neydi?',
    placeholder: 'Örn: Astronot',
    botAnswers: ['Pilot', 'Astronot', 'Futbolcu', 'Veteriner', 'Doktor', 'Oyuncu', 'Mimar'],
  },
  {
    id: 'q04',
    template: '{NAME_I} 3 saniyede sinirlendirecek şey nedir?',
    placeholder: 'Örn: Ağzını şapırdatmak',
    botAnswers: ['Geç kalınması', 'Ağız şapırdatmak', 'Mesaja görüldü atmak', 'Yavaş yürüyen insanlar', 'Sabah erken uyanmak', 'İnternetin kopması'],
  },
  {
    id: 'q05',
    template: '{NAME_IN} asla yemem dediği yemek hangisidir?',
    placeholder: 'Örn: Kereviz',
    botAnswers: ['Kereviz', 'Bamya', 'İşkembe çorbası', 'Pırasa', 'Kelle paça', 'Brokoli', 'Enginar'],
  },
  {
    id: 'q06',
    template: '{NAME} sabah uyanır uyanmaz ilk ne yapar?',
    placeholder: 'Örn: Alarmı 5 kere erteler',
    botAnswers: ['Alarmı 10 dakika erteler', 'Telefona bakar', 'Su içer', 'Kahve koyar', 'Tavana boş boş bakar', 'Yüzünü yıkar'],
  },
  {
    id: 'q07',
    template: '{NAME_IN} gizli süper gücü olsa ne olmasını isterdi?',
    placeholder: 'Örn: Işınlanmak',
    botAnswers: ['Işınlanmak', 'Görünmez olmak', 'Zihin okumak', 'Zamanı durdurmak', 'Uçmak', 'Geleceği görmek'],
  },
  {
    id: 'q08',
    template: '{NAME} piyangodan büyük ikramiye kazansa ilk ne satın alır?',
    placeholder: 'Örn: Deniz kenarında ev',
    botAnswers: ['Spor araba', 'Deniz manzaralı ev', 'Dünya turu bileti', 'Kendi kafesini açar', 'Ada alır', 'Borçları kapatır'],
  },
  {
    id: 'q09',
    template: '{NAME_IN} telefonda en çok vakit geçirdiği uygulama hangisidir?',
    placeholder: 'Örn: Instagram',
    botAnswers: ['Instagram', 'YouTube', 'TikTok', 'WhatsApp', 'Spotify', 'X (Twitter)'],
  },
  {
    id: 'q10',
    template: '{NAME_IN} en saçma ya da garip korkusu nedir?',
    placeholder: 'Örn: Palyaçolar',
    botAnswers: ['Böcekler', 'Yükseklik', 'Karanlık', 'Dişçi koltuğu', 'Derin su', 'Asansörde kalmak'],
  },
  {
    id: 'q11',
    template: '{NAME} karaoke gecesinde mikrofonu eline alsa hangi şarkıyı söyler?',
    placeholder: 'Örn: Tarkan - Şımarık',
    botAnswers: ['Tarkan - Kuzu Kuzu', 'Serdar Ortaç - Karabiberim', 'Sezen Aksu - Gidiyorum', 'Duman - Senden Daha Güzel', 'Barış Manço - Dağlar Dağlar', 'Teoman - Paramparça'],
  },
  {
    id: 'q12',
    template: '{NAME_IN} dünyanın en çok görmek istediği ülke veya şehir neresidir?',
    placeholder: 'Örn: Japonya / Tokyo',
    botAnswers: ['Japonya', 'İtalya', 'İzlanda', 'New York', 'İsviçre', 'Bali', 'Paris'],
  },
  {
    id: 'q13',
    template: '{NAME} bir dizi veya film karakteri olsa kim olurdu?',
    placeholder: 'Örn: Behzat Ç.',
    botAnswers: ['Iron Man', 'Sherlock Holmes', 'Chandler Bing', 'Harry Potter', 'Batman', 'Spider-Man'],
  },
  {
    id: 'q14',
    template: '{NAME_IN} gece 02:00\'de buzdolabını açınca ilk aradığı şey nedir?',
    placeholder: 'Örn: Soğuk su ve çikolata',
    botAnswers: ['Çikolata', 'Peynir ekmek', 'Soğuk su', 'Dünden kalan pizza', 'Yoğurt', 'Dondurma'],
  },
  {
    id: 'q15',
    template: '{NAME} bir kafe açsa kafenin adını ne koyardı?',
    placeholder: 'Örn: Keyif Durağı',
    botAnswers: ['Tufa Coffee', 'Bi Kahve', 'Uykusuzlar', 'Köşe Başı', 'Mola', 'Sakin Kafa'],
  },
  {
    id: 'q16',
    template: '{NAME_IN} en çok kullandığı ağız alışkanlığı veya kelimesi nedir?',
    placeholder: 'Örn: Aynen kanka',
    botAnswers: ['Aynen', 'Harbi mi', 'Boş ver', 'Olay bu', 'Ciddiyim', 'Halledeceğiz'],
  },
  {
    id: 'q17',
    template: '{NAME} bir hayvan olarak dünyaya gelse hangi hayvan olurdu?',
    placeholder: 'Örn: Tembel hayvan',
    botAnswers: ['Kedi', 'Kartal', 'Tembel hayvan', 'Golden Retriever', 'Yunus', 'Aslan', 'Panda'],
  },
  {
    id: 'q18',
    template: '{NAME_IN} en sevdiği tatlı hangisidir?',
    placeholder: 'Örn: Künefe',
    botAnswers: ['Künefe', 'Baklava', 'Tiramisu', 'Sütlaç', 'Cheesecake', 'Profiterol', 'Waffle'],
  },
  {
    id: 'q19',
    template: '{NAME} stresliyken sakinleşmek için ne yapar?',
    placeholder: 'Örn: Kulaklık takıp yürür',
    botAnswers: ['Müzik dinler', 'Yürüyüşe çıkar', 'Uyur', 'Kahve içer', 'Oyun oynar', 'Duş alır'],
  },
  {
    id: 'q20',
    template: '{NAME_IN} bir daha asla izlemek istemediği ya da aşırı abartıldığını düşündüğü şey nedir?',
    placeholder: 'Örn: Çok uzun düğünler',
    botAnswers: ['Pahalı kahveciler', 'Uzun toplantılar', 'Korku filmleri', 'Sabah sporu', 'Kalabalık konserler', 'Sosyal medya akımları'],
  },
  {
    id: 'q21',
    template: '{NAME} zaman makinesine binse hangi döneme veya yıla giderdi?',
    placeholder: 'Örn: 90\'lar',
    botAnswers: ['90\'lar', 'Antik Roma', '2050 yılı', 'Osmanlı dönemi', 'Çocukluğuna', '2010 yılı'],
  },
  {
    id: 'q22',
    template: '{NAME_IN} en sevdiği mevsim ve sebebi nedir?',
    placeholder: 'Örn: Sonbahar, serin hava',
    botAnswers: ['Yaz, deniz tatili', 'Sonbahar, serin hava', 'Kış, kar ve kahve', 'İlkbahar, güneşli günler'],
  },
  {
    id: 'q23',
    template: '{NAME} hayatı boyunca tek bir içecek içebilse hangisini seçerdi?',
    placeholder: 'Örn: Çay',
    botAnswers: ['Çay', 'Soğuk kahve', 'Su', 'Ayran', 'Limonata', 'Kola', 'Türk kahvesi'],
  },
  {
    id: 'q24',
    template: '{NAME_IN} gizli yeteneği nedir?',
    placeholder: 'Örn: Her ortamda uyuyabilmek',
    botAnswers: ['Çok hızlı uyumak', 'Taklit yapmak', 'Harika yemek yapmak', 'Yönünü hiç kaybetmemek', 'İnsanları hemen güldürmek', 'Tek kaşını kaldırmak'],
  },
  {
    id: 'q25',
    template: '{NAME} bir hafta boyunca internetsiz kalsa ne yaparak vakit geçirir?',
    placeholder: 'Örn: Kitap okur ve uyur',
    botAnswers: ['Bol bol uyur', 'Kitap okur', 'Doğada kamp yapar', 'Resim çizer', 'Yemek dener', 'Masa oyunu oynar'],
  },
  {
    id: 'q26',
    template: '{NAME_IN} vazgeçemediği kötü alışkanlığı nedir?',
    placeholder: 'Örn: Gece geç yatmak',
    botAnswers: ['Gece geç yatmak', 'Her şeyi son dakikaya bırakmak', 'Çok kahve içmek', 'Telefonu elinden bırakmamak', 'Abur cubur yemek', 'Geç kalmak'],
  },
  {
    id: 'q27',
    template: '{NAME} zombi istilası başlasa ilk nereye gider?',
    placeholder: 'Örn: Süpermarkete',
    botAnswers: ['Süpermarkete', 'Köye kaçar', 'Tekneyle denize açılır', 'Dağ evine', 'AVM\'ye kapanır', 'Arkadaşlarını toplar'],
  },
  {
    id: 'q28',
    template: '{NAME_IN} en sevdiği film veya dizi hangisidir?',
    placeholder: 'Örn: Interstellar',
    botAnswers: ['Interstellar', 'Breaking Bad', 'Yüzüklerin Efendisi', 'Friends', 'Inception', 'Kurtlar Vadisi', 'The Office'],
  },
  {
    id: 'q29',
    template: '{NAME} bir kitap yazsa kitabın adı ne olurdu?',
    placeholder: 'Örn: Son Dakikada Yetişenler',
    botAnswers: ['Yarın Başlıyorum', 'Bi Dakika Düşüneyim', 'Uykusuz Günler', 'Plansız Yaşam', 'Her Şey Kontrol Altında'],
  },
  {
    id: 'q30',
    template: '{NAME_A} göre mükemmel bir pazar günü nasıl geçer?',
    placeholder: 'Örn: Geç kahvaltı + dizi',
    botAnswers: ['Geç kahvaltı ve dizi', 'Deniz kenarında yürüyüş', 'Bütün gün pijamayla yatmak', 'Arkadaşlarla mangal', 'Kahve + kitap', 'Oyun maratonu'],
  },
  {
    id: 'q31',
    template: '{NAME_IN} en çok para harcadığı şey nedir?',
    placeholder: 'Örn: Yemek ve kahve',
    botAnswers: ['Yemek ve kahve', 'Kıyafet ve ayakkabı', 'Teknoloji', 'Tatil', 'Oyunlar', 'Konser ve etkinlikler'],
  },
  {
    id: 'q32',
    template: '{NAME} lisedeyken derste en çok ne yapardı?',
    placeholder: 'Örn: Arka sırada uyurdu',
    botAnswers: ['Arka sırada uyurdu', 'Defterin kenarına resim çizerdi', 'Arkadaşlarıyla fısıldaşırdı', 'Pencereden dışarı bakardı', 'Dersin bitmesini sayardı', 'Gizlice atıştırırdı'],
  },
  {
    id: 'q33',
    template: '{NAME_IN} bir buluşmada kırmızı çizgisi (asla affetmeyeceği şey) nedir?',
    placeholder: 'Örn: Garsona kaba davranmak',
    botAnswers: ['Garsona kaba davranmak', 'Sürekli telefona bakmak', 'Haber vermeden geç kalmak', 'Sadece kendinden bahsetmek', 'Yalan söylemek'],
  },
  {
    id: 'q34',
    template: '{NAME} şu an aniden 1000 TL bulsa nereye harcar?',
    placeholder: 'Örn: Güzel bir akşam yemeğine',
    botAnswers: ['Arkadaşlara yemek ısmarlar', 'Güzel bir kahve ve tatlı', 'Kulaklık veya aksesuar alır', 'Kenara atar', 'Tişört alır', 'Konser bileti'],
  },
  {
    id: 'q35',
    template: '{NAME_IN} en sevdiği spor ya da aktivite nedir?',
    placeholder: 'Örn: Yüzmek',
    botAnswers: ['Yüzmek', 'Futbol', 'Basketbol', 'Bisiklet sürmek', 'Doğa yürüyüşü', 'Fitness', 'Masa tenisi'],
  },
  {
    id: 'q36',
    template: '{NAME} dünyada bir kural koyabilse ne kuralı koyardı?',
    placeholder: 'Örn: Hafta sonu 3 gün olsun',
    botAnswers: ['Hafta sonu 3 gün olsun', 'Pazartesi tatil olsun', 'Toplu taşımada yüksek ses yasak', 'Öğlen uyku saati zorunlu', 'Trafikte korna yasak'],
  },
  {
    id: 'q37',
    template: '{NAME_IN} telefon galerisinde en çok neyin fotoğrafı vardır?',
    placeholder: 'Örn: Ekran görüntüleri',
    botAnswers: ['Ekran görüntüleri', 'Yemek fotoğrafları', 'Kedi/köpek fotoğrafları', 'Manzara', 'Komik capsler', 'Selfie'],
  },
  {
    id: 'q38',
    template: '{NAME} bir restoran menüsünde ne görse düşünmeden sipariş eder?',
    placeholder: 'Örn: Trüflü patates',
    botAnswers: ['Hamburger', 'Sufle', 'İskender', 'Suşi', 'Çıtır tavuk', 'Tiramisu', 'Taco'],
  },
  {
    id: 'q39',
    template: '{NAME_IN} en iyi yaptığı yemek hangisidir?',
    placeholder: 'Örn: Menemen',
    botAnswers: ['Menemen', 'Makarna', 'Tost', 'Omlet', 'Köfte', 'Pilav', 'Sadece su kaynatabilir'],
  },
  {
    id: 'q40',
    template: '{NAME} ünlü biriyle akşam yemeği yiyebilse kimi seçerdi?',
    placeholder: 'Örn: Cem Yılmaz',
    botAnswers: ['Cem Yılmaz', 'Keanu Reeves', 'Barış Manço', 'Elon Musk', 'Tarkan', 'Haluk Bilginer', 'Messi'],
  },
  {
    id: 'q41',
    template: '{NAME_IN} çocukluğundan unutamadığı oyuncağı veya oyunu nedir?',
    placeholder: 'Örn: Taso ve bilye',
    botAnswers: ['Lego', 'PlayStation', 'Bisiklet', 'Taso', 'Saklambaç', 'Uzaktan kumandalı araba', 'Monopoly'],
  },
  {
    id: 'q42',
    template: '{NAME} bir yarışma programına katılsa hangisinde birinci olurdu?',
    placeholder: 'Örn: Kim Milyoner Olmak İster',
    botAnswers: ['Kim Milyoner Olmak İster', 'Survivor', 'MasterChef', 'Kelime Oyunu', 'O Ses Türkiye', 'Ben Bilmem Eşim Bilir'],
  },
  {
    id: 'q43',
    template: '{NAME_IN} en hızlı uyuyabildiği yer neresidir?',
    placeholder: 'Örn: Otobüs yolculuğu',
    botAnswers: ['Otobüs veya araba yolculuğu', 'Salondaki koltuk', 'Kendi yatağı', 'Sinema salonu', 'Ders veya toplantı', 'Sahilde şezlong'],
  },
  {
    id: 'q44',
    template: '{NAME_DA} herkesin bildiği ama kendisinin kabul etmediği özellik nedir?',
    placeholder: 'Örn: İnatçılık',
    botAnswers: ['İnatçı olması', 'Çok alıngan olması', 'Her yere geç kalması', 'Dedikoduyu sevmesi', 'Uykucu olması', 'Kararsız olması'],
  },
  {
    id: 'q45',
    template: '{NAME} bir günlüğüne görünmez olsa ilk ne yapardı?',
    placeholder: 'Örn: Uçağa biletsiz binerdi',
    botAnswers: ['Bedava uçağa binerdi', 'Arkadaşlarını korkuturdu', 'Ünlü konserine girerdi', 'Gizli toplantıları dinlerdi', 'Sinemaya bedava girerdi'],
  },
  {
    id: 'q46',
    template: '{NAME_IN} en sevdiği koku nedir?',
    placeholder: 'Örn: Yağmur sonrası toprak',
    botAnswers: ['Taze kahve kokusu', 'Yağmur sonrası toprak', 'Yeni pişmiş ekmek', 'Deniz kokusu', 'Vanilya', 'Yeni kitap kokusu'],
  },
  {
    id: 'q47',
    template: '{NAME} sabahçı mıdır gececi midir, saat kaçta verimli olur?',
    placeholder: 'Örn: Tam bir gece kuşu (01:00)',
    botAnswers: ['Tam bir gece kuşu', 'Sabahın köründe uyanır', 'Öğleden sonra açılır', 'Hiçbir saatte verimli değil'],
  },
  {
    id: 'q48',
    template: '{NAME_IN} gardırobunda en çok hangi renk kıyafet vardır?',
    placeholder: 'Örn: Siyah',
    botAnswers: ['Siyah', 'Lacivert', 'Beyaz', 'Gri', 'Yeşil', 'Bej'],
  },
  {
    id: 'q49',
    template: '{NAME} bir müzik aleti çalmayı tek günde öğrenebilse hangisini seçerdi?',
    placeholder: 'Örn: Piyano',
    botAnswers: ['Piyano', 'Elektro gitar', 'Bateri', 'Keman', 'Bağlama', 'Saksafon'],
  },
  {
    id: 'q50',
    template: '{NAME_IN} tatil anlayışı hangisidir: şezlong mu, gezmek mi?',
    placeholder: 'Örn: Sabaha kadar gezmek',
    botAnswers: ['Şezlongda tam yatış', 'Şehir şehir gezmek', 'Doğa kampı', 'Yemek turu yapmak', 'Evde kalıp dinlenmek'],
  },
  {
    id: 'q51',
    template: '{NAME} bir video oyununun içinde yaşayacak olsa hangi oyunu seçerdi?',
    placeholder: 'Örn: GTA V',
    botAnswers: ['GTA', 'Minecraft', 'Red Dead Redemption', 'The Sims', 'FIFA', 'Zelda', 'Stardew Valley'],
  },
  {
    id: 'q52',
    template: '{NAME_IN} asla hayır diyemeyeceği atıştırmalık nedir?',
    placeholder: 'Örn: Baharatlı cips',
    botAnswers: ['Cips', 'Çekirdek', 'Çikolata', 'Patlamış mısır', 'Fıstık', 'Gofret', 'Bisküvi'],
  },
  {
    id: 'q53',
    template: '{NAME} yaşlanınca nasıl bir dede/nine olacak?',
    placeholder: 'Örn: Mahallenin en tonton ve esprili büyüğü',
    botAnswers: ['Her şeye söylenecek', 'Dünya turuna çıkacak', 'Torunlara sürekli harçlık verecek', 'Kahvede okey ustası olacak', 'Bahçede domates yetiştirecek'],
  },
  {
    id: 'q54',
    template: '{NAME_IN} en çok utandığı ama şimdi gülerek anlattığı olay neyle ilgilidir?',
    placeholder: 'Örn: Yanlış kişiye el sallamak',
    botAnswers: ['Yanlış kişiye mesaj atmak', 'Kalabalıkta düşmek', 'Tanımadığı birine el sallamak', 'Mikrofonu açık unutmak', 'İsmini yanlış söylemek'],
  },
  {
    id: 'q55',
    template: '{NAME} telefonunu evde unutsa nasıl tepki verir?',
    placeholder: 'Örn: Eve dönmek için her şeyi iptal eder',
    botAnswers: ['Koşarak eve geri döner', 'Bütün gün panik olur', 'Oh be kafa dinlerim der', 'Başkasının telefonundan arar'],
  },
  {
    id: 'q56',
    template: '{NAME_IN} en sevdiği kahvaltı ikilisi nedir?',
    placeholder: 'Örn: Simit ve çay',
    botAnswers: ['Simit ve çay', 'Menemen ve taze ekmek', 'Pankek ve kahve', 'Börek ve ayran', 'Sucuklu yumurta', 'Peynir zeytin'],
  },
  {
    id: 'q57',
    template: '{NAME} bu gruptan biriyle ıssız adada kalsa ilk kime güvenirdi (veya ne yapardı)?',
    placeholder: 'Örn: Ateş yakmayı bilen kişiye',
    botAnswers: ['En sakin olana', 'Yemek yapabilene', 'En komik olana', 'Tek başına takılır'],
  },
  {
    id: 'q58',
    template: '{NAME_IN} bir hobiyi bırakmadan ömür boyu yapması gerekse ne seçerdi?',
    placeholder: 'Örn: Fotoğrafçılık',
    botAnswers: ['Fotoğraf çekmek', 'Müzik dinlemek', 'Yemek yapmak', 'Seyahat etmek', 'Film izlemek', 'Oyun oynamak'],
  },
  {
    id: 'q59',
    template: '{NAME} bir günlüğüne başka bir meslek denese neyi denerdi?',
    placeholder: 'Örn: Barista',
    botAnswers: ['Pilot', 'Şef aşçı', 'Barista', 'Dedektif', 'DJ', 'Film yönetmeni'],
  },
  {
    id: 'q60',
    template: '{NAME_IN} hayat mottosu tek cümleyle nedir?',
    placeholder: 'Örn: Bir şekilde hallolur',
    botAnswers: ['Bir şekilde hallolur', 'Anı yaşa', 'Yarın bakarız', 'Sakin ol, çözülür', 'Önce kahve sonra hayat'],
  },
  {
    id: 'q61',
    template: '{NAME} yağmurlu bir günde evde tek başınayken ne yapar?',
    placeholder: 'Örn: Battaniye altında film izler',
    botAnswers: ['Battaniye altında film izler', 'Sıcak kahveyle camdan bakar', 'Oyun oynar', 'Mışıl mışıl uyur', 'Müzik açıp temizlik yapar'],
  },
  {
    id: 'q62',
    template: '{NAME_IN} en sevdiği çocukluk çizgi filmi hangisidir?',
    placeholder: 'Örn: Tom ve Jerry',
    botAnswers: ['Tom ve Jerry', 'Sünger Bob', 'Avatar', 'Scooby-Doo', 'Tsubasa', 'Bugs Bunny', 'Cedric'],
  },
  {
    id: 'q63',
    template: '{NAME} bir arkadaşına hediye alırken genelde ne alır?',
    placeholder: 'Örn: Kupa veya parfüm',
    botAnswers: ['Kupa bardak', 'Parfüm', 'Kitap', 'Komik çorap', 'Hediye kartı', 'Sevdiği bir yemek'],
  },
  {
    id: 'q64',
    template: '{NAME_IN} asla beceremediği ama yapabilmeyi çok istediği şey nedir?',
    placeholder: 'Örn: Erken uyanmak',
    botAnswers: ['Erken uyanmak', 'Islık çalmak', 'Dans etmek', 'Çizim yapmak', 'Yabancı dil öğrenmek', 'Hayır demek'],
  },
  {
    id: 'q65',
    template: '{NAME_LA} uzun araba yolculuğuna çıksan arabada ne olur?',
    placeholder: 'Örn: DJ olur ve hiç susmaz',
    botAnswers: ['İlk 10 dakikada uyur', 'DJ olur şarkı açar', 'Sürekli atıştırır', 'Yol tarifini karıştırır', 'Durmadan sohbet eder'],
  },
  {
    id: 'q66',
    template: '{NAME_IN} evcil hayvanı olsa adını ne koyardı?',
    placeholder: 'Örn: Tarçın',
    botAnswers: ['Tarçın', 'Paşa', 'Badem', 'Lokum', 'Şans', 'Zeytin', 'Mıstık'],
  },
  {
    id: 'q67',
    template: '{NAME} yeni tanıştığı insanlarda ilk neye dikkat eder?',
    placeholder: 'Örn: Mizah anlayışına',
    botAnswers: ['Mizah anlayışına', 'Samimiyetine', 'Ses tonuna', 'Gülüşüne', 'Ayakkabılarına', 'Göz temasına'],
  },
  {
    id: 'q68',
    template: '{NAME_IN} en hızlı mutlu olma yöntemi nedir?',
    placeholder: 'Örn: Güzel bir yemek yemek',
    botAnswers: ['Güzel bir yemek yemek', 'Sevdiği şarkıyı açmak', 'Kargo gelmesi', 'Plan iptal olması', 'Tatile çıkmak', 'Arkadaşlarla buluşmak'],
  },
  {
    id: 'q69',
    template: '{NAME} bir marka kuracak olsa ne satardı?',
    placeholder: 'Örn: Sokak giyim kıyafetleri',
    botAnswers: ['Kahve markası', 'Tişört / sokak giyim', 'Teknoloji aksesuarı', 'Tatlıcı', 'Oyun stüdyosu', 'Parfüm'],
  },
  {
    id: 'q70',
    template: '{NAME_IN} son zamanlarda en çok dinlediği müzik türü nedir?',
    placeholder: 'Örn: Türkçe Rock',
    botAnswers: ['Türkçe Rock', 'Rap / Hip-Hop', '90\'lar Pop', 'Indie', 'Elektronik', 'Arabesk'],
  },
  {
    id: 'q71',
    template: '{NAME} bir süper kahraman kostümü giyse ana rengi ne olurdu?',
    placeholder: 'Örn: Gece mavisi ve sarı',
    botAnswers: ['Siyah', 'Kırmızı', 'Gece mavisi', 'Mor', 'Zümrüt yeşili', 'Altın sarısı'],
  },
  {
    id: 'q72',
    template: '{NAME_IN} her izlediğinde güldüğü komedyen veya komedi yapımı nedir?',
    placeholder: 'Örn: Gibi',
    botAnswers: ['Gibi', 'G.O.R.A.', 'Leyla ile Mecnun', 'Cem Yılmaz', 'Kolpaçino', 'Brooklyn Nine-Nine'],
  },
  {
    id: 'q73',
    template: '{NAME} bir akşam tüm arkadaşlarını eve çağırsa ne ikram eder?',
    placeholder: 'Örn: Ev yapımı pizza ve kola',
    botAnswers: ['Dışarıdan pizza söyler', 'Çay ve börek', 'Kendi yaptığı makarna', 'Cips ve kola', 'Çiğ köfte partisi'],
  },
  {
    id: 'q74',
    template: '{NAME_IN} hayatındaki en büyük "keşke daha önce yapsaydım" dediği şey nedir?',
    placeholder: 'Örn: Spora başlamak',
    botAnswers: ['Spora başlamak', 'Yurt dışına çıkmak', 'İngilizce öğrenmek', 'Ehliyet almak', 'Müzik aleti çalmak'],
  },
  {
    id: 'q75',
    template: '{NAME} bir adaya tek bir müzik albümü götürebilse kimin albümünü götürürdü?',
    placeholder: 'Örn: Duman',
    botAnswers: ['Duman', 'Sezen Aksu', 'Tarkan', 'Coldplay', 'Arctic Monkeys', 'Barış Manço'],
  },
];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

module.exports = {
  QUESTIONS,
  shuffle,
};
