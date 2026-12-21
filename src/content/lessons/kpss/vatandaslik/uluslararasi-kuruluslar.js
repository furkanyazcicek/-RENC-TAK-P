import { createKpssKnowledgeLesson as create, kpssExample as e } from '../factory.js'
export default create({
 slug:'kpss-vatandaslik-uluslararasi-kuruluslar',subject:'Vatandaşlık',topic:'Uluslararası Kuruluşlar',order:9,minutes:70,
 prerequisites:[{topic:'Devlet Şekilleri ve Yönetim Biçimleri',why:'Devlet egemenliği ve uluslararası iş birliğinin farklı düzeyleri ayırt edilir.'}],
 outcomes:['BM, NATO, Avrupa Konseyi, AB, AGİT, OECD ve DTÖ’nün temel alanını ayırırım.','Türkiye’nin üyelik ve adaylık durumunu karıştırmam.','Örgüt, mahkeme, antlaşma ve ekonomik birlik kavramlarını doğru eşleştiririm.'],
 lead:'Örgütün adından önce amacını, sonra Türkiye’nin statüsünü oku.',
 introduction:'Uluslararası kuruluş sorularında tek bir kısaltma listesi ezberlemek yetersizdir. Önce amaç alanını belirle: barış ve küresel iş birliği, kolektif savunma, insan hakları, bölgesel güvenlik, ekonomik politika veya ticaret kuralları. Birleşmiş Milletler (BM) barış, güvenlik, kalkınma ve insan hakları için küresel çerçevedir; Türkiye kurucu üyelerindendir. NATO kolektif savunma ittifakıdır; Türkiye 1952’den beri üyedir. Avrupa Konseyi insan hakları, demokrasi ve hukuk devletiyle ilişkilidir; Avrupa İnsan Hakları Mahkemesi bu sistem içindedir. Avrupa Konseyi ile Avrupa Birliği ayrı kurumlardır.\n\nAvrupa Birliği siyasi-ekonomik bütünleşme yapısıdır. Türkiye AB üyesi değildir; aday ülkedir. Adaylık, üyelikle veya Gümrük Birliği ilişkisinin tüm haklarla eşitliğiyle karıştırılmaz. AGİT güvenlik ve iş birliği alanında faaliyet gösterir; Türkiye katılımcı devlettir. OECD ekonomik politika, veri ve iş birliği; Dünya Ticaret Örgütü (DTÖ/WTO) çok taraflı ticaret kurallarıyla ilişkilidir; Türkiye her ikisinde üyedir. Bir kurumun “uluslararası” olması tüm üyelerinin aynı haklara veya aynı yükümlülüklere sahip olduğu anlamına gelmez. Güncel üye sayıları ve başkan isimleri değişebilir; sınavda sağlam refleks görev alanı ile Türkiye statüsünü resmî kaynaktan doğrulamaktır.',
 why:{question:'Avrupa Konseyi ile Avrupa Birliği neden karıştırılmamalı?',body:'İkisi Avrupa coğrafyasıyla ilişkili olsa da farklı kurumsal amaç ve üyelik yapılarına sahiptir. Avrupa Konseyi insan hakları, demokrasi ve hukuk devleti ekseninde; AB ekonomik ve siyasi bütünleşme ekseninde çalışır. Türkiye Avrupa Konseyi üyesi, AB aday ülkesidir; AB üyesi değildir.'},
 concepts:[
 {term:'BM ve NATO',body:'BM küresel barış ve çok alanlı iş birliğidir. NATO üye devletlerin kolektif savunma ittifakıdır. NATO’yu BM’nin alt organı gibi gösterme.'},
 {term:'Avrupa Konseyi ve AB',body:'Avrupa Konseyi insan hakları-demokrasi-hukuk devleti çerçevesidir; AB ayrı siyasi-ekonomik birliktir. AİHM Avrupa Konseyi sistemiyle ilişkilidir.'},
 {term:'AGİT',body:'Avrupa Güvenlik ve İşbirliği Teşkilatı geniş bölgesel güvenlik, diyalog ve iş birliği çerçevesidir. Türkiye katılımcı devlettir.'},
 {term:'OECD ve DTÖ',body:'OECD ekonomik politika araştırması/iş birliği; DTÖ çok taraflı ticaret kuralları ile ilişkilidir. İkisini para basan merkez bankası veya askerî ittifak sanma.'},
 ],
 quickFacts:['BM: küresel barış ve iş birliği.','NATO: kolektif savunma; Türkiye 1952 üyesi.','Avrupa Konseyi ≠ AB.','AİHM, Avrupa Konseyi sistemiyle ilişkilidir.','Türkiye AB aday ülkesidir; üye değildir.','OECD ekonomi, DTÖ ticaret kuralları.'],
 table:{title:'Amaç ve Türkiye statüsü',columns:['Kuruluş','Ana alan','Türkiye için temel statü'],rows:[
 ['BM','Barış, güvenlik, kalkınma','Kurucu üye.'],
 ['NATO','Kolektif savunma','1952’den beri üye.'],
 ['Avrupa Konseyi','İnsan hakları, demokrasi, hukuk devleti','Üye.'],
 ['AB','Siyasi-ekonomik bütünleşme','Aday ülke; üye değil.'],
 ['AGİT','Güvenlik ve iş birliği','Katılımcı devlet.'],
 ['OECD','Ekonomik politika ve veri','Üye.'],
 ['DTÖ/WTO','Çok taraflı ticaret kuralları','Üye.']],caption:'Statüler zamanla değişebilir; güncel sayı ve unvanı resmî sayfadan kontrol et.'},
 method:{title:'Örgüt sorusunu üç soruyla çöz',intro:'Kısaltmadan önce anlatılan işlevi oku.',steps:[
 {title:'Amacı seç',body:'Savunma mı, insan hakları mı, ticaret mi, küresel barış mı?'},
 {title:'Kurumu eşleştir',body:'Benzer adları ayır: Avrupa Konseyi ve AB.'},
 {title:'Türkiye statüsünü denetle',body:'Üye, aday veya katılımcı kavramını doğru kullan.'},
 {title:'Dinamik bilgiyi ayır',body:'Üye sayısı ve güncel görevli sorulursa tarihli resmî kaynağa bak.'}],takeaway:'Amaç ve üyelik iki ayrı bilgi sütunudur.'},
 examples:[
 e(1,'Kolektif savunma','Üye devletlerin kolektif savunması hangi kuruluşun temel görevidir?',[['İşlev','Askerî savunma ittifakı.'],['Kuruluş','NATO.']],'NATO.','BM tümüyle NATO’nun yerine geçmez.'),
 e(2,'AİHM sistemini bul','Avrupa İnsan Hakları Mahkemesi hangi kurumsal sistemle ilişkilidir?',[['Alan','İnsan hakları hukuku.'],['Sistem','Avrupa Konseyi.']],'Avrupa Konseyi.','AB Adalet Divanı ile karıştırma.'),
 e(3,'Adaylık-üyelik','Türkiye’nin AB ilişkisi için “üye ülkedir” demek doğru mu?',[['Statüyü oku','AB aday ülke statüsü.'],['Sonuç','Adaylık üyelik değildir.']],'Hayır.','Gümrük ilişkisi de tek başına üyelik vermez.'),
 e(4,'Ticaret kuralları','Çok taraflı ticaret kurallarını hangi kuruluşla eşleştirirsin?',[['İşlev','Uluslararası ticaret sistemi.'],['Kuruluş','DTÖ/WTO.']],'DTÖ.','OECD ekonomik politika çalışır ama aynı kurum değildir.'),
 e(5,'Ekonomik politika','Ekonomik göstergeler ve politika karşılaştırmalarıyla bilinen kuruluş?',[['İşlev','Araştırma, veri ve politika iş birliği.'],['Kuruluş','OECD.']],'OECD.','Ticaret uyuşmazlığı kurumu diye daraltma.'),
 e(5,'İki Avrupa kurumunu ayır','Türkiye Avrupa Konseyinde üye, AB’de adaydır. Bu cümle niçin çelişki değildir?',[['Kurumları ayır','Avrupa Konseyi ve AB iki ayrı örgüttür.'],['Statüyü eşle','Birinde üyelik, diğerinde adaylık mümkündür.']],'Farklı örgütlerdir.','Benzer coğrafi ad eş kurum demek değildir.'),
 ],
 traps:[{title:'Avrupa kurumlarını birleştirme',wrong:'Avrupa Konseyine üye olan ülke otomatik AB üyesidir.',right:'İki kurumun üyeliği ayrı statüdür.',body:'Türkiye örneği ayrımı gösterir.'},{title:'Adaylığı üyelik sayma',wrong:'Türkiye AB aday ülkesi olduğu için AB üyesidir.',right:'Adaylık üyelik değildir.',body:'Statünün sözcüğünü aynen oku.'}],
 checkpoints:[
 {prompt:'NATO ile BM’nin temel amaçlarını bir cümleyle ayır.',hint:'Savunma ittifakı ve küresel iş birliği.',answer:'NATO kolektif savunma; BM küresel barış, güvenlik ve çok alanlı iş birliği çerçevesidir.'},
 {prompt:'AİHM hangi örgüt sistemiyle ilişkilidir? AB ile aynı mı?',hint:'Avrupa Konseyi.',answer:'Avrupa Konseyi sistemiyle; AB’den ayrı kurumsal yapıdadır.'},
 {prompt:'Türkiye’nin AB statüsü nedir; üye midir?',hint:'Aday ile üyeyi ayır.',answer:'Aday ülkedir; AB üyesi değildir.'},
 {prompt:'OECD ile DTÖ’yü işlev bakımından ayır.',hint:'Ekonomik politika ve ticaret kuralları.',answer:'OECD ekonomik politika/veri iş birliği; DTÖ çok taraflı ticaret kurallarıdır.'},
 ],
 simulations:[
 {title:'Avrupa kurumları',passage:'Bir soruda Avrupa İnsan Hakları Mahkemesi ve Türkiye’nin AB adaylığı birlikte anılmaktadır.',question:'Hangisi doğru eşleştirmedir?',options:[
 {text:'AİHM AB organıdır; Türkiye AB üyesidir.',explanation:'İki statü de yanlış.'},{text:'AİHM Avrupa Konseyi sistemindedir; Türkiye AB aday ülkesidir.',explanation:'Kurum ve statü doğru ayrılmıştır.'},{text:'NATO AİHM’nin üst mahkemesidir.',explanation:'Savunma ittifakı ile insan hakları mahkemesi farklı.'},{text:'Avrupa Konseyi ve AB aynı kuruluştur.',explanation:'Ayrı kuruluşlardır.'},{text:'Türkiye Avrupa Konseyi üyesi değildir.',explanation:'Türkiye bu kuruluşun üyesidir.'}],answer_index:1,stem_analysis:'Benzer Avrupa adları farklı kurumlara aittir.',critical_point:'AİHM/Avrupa Konseyi; AB/adaylık.',takeaway:'Kurum ve statüyü ayır.'},
 {title:'İşlevden örgüte',passage:'Bir uluslararası kuruluşun temel işi üye ülkeler arasında kolektif savunmayı sağlamaktır.',question:'Hangi kuruluş anlatılır?',options:[
 {text:'OECD',explanation:'Ekonomik politika iş birliği.'},{text:'DTÖ',explanation:'Ticaret kuralları.'},{text:'NATO',explanation:'Kolektif savunma ittifakı.'},{text:'Avrupa Konseyi',explanation:'İnsan hakları ve demokrasi.'},{text:'AGİT',explanation:'Güvenlik iş birliği ama kolektif savunma ittifakı değil.'}],answer_index:2,stem_analysis:'Anahtar ifade kolektif savunmadır.',critical_point:'Güvenlik diyen her örgüt NATO değildir; kolektif savunma ayırır.',takeaway:'NATO.'},
 ],
 quizzes:[
 {question:'NATO’nun ana görevi?',options:['Kolektif savunma','Ticaret tarifesi','Para basma','İç hukuk temyizi'],answer_index:0,explanation:'NATO savunma ittifakıdır.',purpose:'concept'},
 {question:'AİHM hangi sistemle bağlantılı?',options:['Avrupa Konseyi','NATO','DTÖ','OECD'],answer_index:0,explanation:'AİHM Avrupa Konseyi sistemindedir.',purpose:'apply'},
 {question:'Türkiye AB üyesi mi?',options:['Evet','Hayır, aday ülke','NATO üyesi değil','BM üyesi değil'],answer_index:1,explanation:'AB aday ülkesidir, üye değildir.',purpose:'reason'},
 {question:'DTÖ’nün alanı?',options:['Ticaret','Savunma','İç seçim','Ceza temyizi'],answer_index:0,explanation:'Çok taraflı ticaret kuralları.',purpose:'concept'},
 {question:'OECD hangi alanla öne çıkar?',options:['Ekonomik politika ve veri','Askerî ittifak','Mahkeme temyizi','Yerel seçim'],answer_index:0,explanation:'Ekonomik araştırma ve politika iş birliği.',purpose:'apply'},
 ],
 finalFacts:['BM barış ve çok alanlı iş birliği; NATO kolektif savunma.','Avrupa Konseyi insan hakları; AB ayrı siyasi-ekonomik birlik.','AİHM Avrupa Konseyi sistemiyle ilişkilidir.','Türkiye AB aday ülkesidir, üye değildir.','AGİT güvenlik iş birliği; OECD ekonomik politika; DTÖ ticaret kuralları.','Üye sayısı ve görevli isimleri değişebilir; statüyü resmî sayfadan doğrula.'],
 next:{body:'Vatandaşlık başlıklarını bitirdin; denemelerde kurum-işlev ve güncel statü ayrımını tekrar et.',topics:['Vatandaşlık tekrar']},
})
