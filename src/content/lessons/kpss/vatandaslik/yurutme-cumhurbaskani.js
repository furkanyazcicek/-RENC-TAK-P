import { createKpssKnowledgeLesson as create, kpssExample as e } from '../factory.js'
export default create({
 slug:'kpss-vatandaslik-yurutme-cumhurbaskani',subject:'Vatandaşlık',topic:'Yürütme (Cumhurbaşkanı)',order:6,minutes:75,
 prerequisites:[{topic:'Yasama',why:'Kanun yapma ile yürütmenin uygulama ve yayımlama yetkileri ayrılmalıdır.'}],
 outcomes:['Cumhurbaşkanının güncel anayasal konumunu açıklarım.','Olağan dönem CBK’sının konu ve kanun karşısındaki sınırını uygularım.','Cumhurbaşkanı yardımcısı, bakan ve TBMM ilişkilerini doğru eşleştiririm.'],
 lead:'Güncel yürütmenin öznesi Cumhurbaşkanıdır; yetkisi Anayasa ile sınırlıdır.',
 introduction:'Anayasa madde 8’e göre yürütme yetkisi ve görevi Cumhurbaşkanı tarafından, Anayasa ve kanunlara uygun olarak yerine getirilir. Madde 104 Cumhurbaşkanını devletin başı olarak tanımlar ve yürütme yetkisinin ona ait olduğunu söyler. Güncel sistemde “Cumhurbaşkanı ve Bakanlar Kurulu” yürütme organı diye anlatılmaz; Bakanlar Kurulu eski anayasal düzene ait bir kurumdur. Cumhurbaşkanı doğrudan halk tarafından seçilir; görev süresi beş yıl ve genel kural olarak bir kişi en fazla iki defa seçilebilir. Adaylık için Anayasa 101’deki yaş, yükseköğrenim ve milletvekili seçilme yeterliliği koşulları aranır.\n\nCumhurbaşkanı kanunları yayımlar veya geri gönderir; Cumhurbaşkanı yardımcıları ve bakanları atar/görevden alır; üst kademe kamu yöneticilerini atar; milletlerarası andlaşmaları onaylar ve yayımlar. Bunlar kanun yapma yetkisiyle aynı değildir. Olağan dönem Cumhurbaşkanlığı kararnamesi yürütme yetkisine ilişkin konularda çıkarılabilir. Temel haklar, kişi hakları ve siyasi haklar CBK ile düzenlenemez; Anayasa’nın münhasıran kanuna bıraktığı ve kanunda açıkça düzenlenen konuda da CBK çıkarılamaz. CBK ile kanun çatışırsa kanun uygulanır; TBMM aynı konuda kanun çıkarırsa CBK hükümsüz hâle gelir. Olağanüstü hâl kararnameleri ayrı anayasal rejime bağlıdır. Cumhurbaşkanı yardımcısı ve bakanlar Cumhurbaşkanına karşı sorumludur; vekâlet ve boşalma halleri Anayasa 106’ya göre ayrı değerlendirilir.',
 why:{question:'Cumhurbaşkanının kanunu yayımlaması neden yasama yetkisi değildir?',body:'Kanunu TBMM kabul eder; yayımlama, kabul edilmiş metnin yürürlüğe giden süreçteki anayasal aşamasıdır. Aynı kişinin başka düzenleyici işlemler çıkarabilmesi de kanun yetkisinin TBMM’den devredildiği anlamına gelmez. Her işlem kendi kaynak, konu ve sınırıyla incelenir.'},
 concepts:[
 {term:'Cumhurbaşkanının konumu',body:'Devletin başıdır; yürütme yetkisi ona aittir. Yetki Anayasa ve kanunlara uygun kullanılmalıdır.'},
 {term:'Cumhurbaşkanlığı kararnamesi',body:'Olağan dönemde yürütmeye ilişkin alanı düzenler. Kişi ve siyasi haklar, münhasıran kanun alanı ve kanunda açık düzenlenen konu sınırdır.'},
 {term:'Kanunla ilişki',body:'Kanun-CBK farklı hükümde kanun uygulanır; TBMM aynı konuda kanun çıkarırsa CBK hükümsüz olur.'},
 {term:'Yardımcı ve bakanlar',body:'Cumhurbaşkanınca atanır ve görevden alınır. Bakanlar Kurulu adı altında kolektif güncel yürütme organı oluşturmazlar.'},
 ],
 quickFacts:['Yürütme Cumhurbaşkanındadır.','Cumhurbaşkanı devletin başıdır.','Görev süresi 5 yıl; genel kural en fazla iki seçim.','CBK yürütme alanıyla sınırlıdır.','Kanun-CBK çatışmasında kanun uygulanır.','Bakanlar Kurulu güncel yürütme organı değildir.'],
 table:{title:'İşlemi ve sınırı eşleştir',columns:['İşlem','Cumhurbaşkanının rolü','Sınır'],rows:[
 ['Kanun','Yayımlar veya geri gönderir','Kanunu TBMM kabul eder.'],
 ['CBK','Yürütmeye ilişkin konularda çıkarır','Anayasa 104 konu sınırları.'],
 ['Atama','Yardımcı ve bakanları atar','Anayasal yeterlilik/usul.'],
 ['Bütçe','Bütçe kanun teklifini TBMM’ye sunar','TBMM görüşür ve kabul eder.'],
 ['Olağanüstü hâl','Anayasa 119 kapsamında ilan edebilir','TBMM onayı ve özel usul.']],caption:'Yetkinin varlığı sınırsızlık demek değildir.'},
 method:{title:'Yürütme yetkisini denetle',intro:'Bir senaryoda işlem türünü ilk satırda adlandır.',steps:[
 {title:'İşlem kanun mu?',body:'Kanun teklif/kabul/yayımlama aktörlerini ayır.'},
 {title:'CBK mı?',body:'Yürütme alanı ve yasak konu sınırlarını kontrol et.'},
 {title:'Kanun var mı?',body:'Aynı konuda kanun varsa CBK’nın sınırını uygula.'},
 {title:'Olağanüstü hâl mi?',body:'Anayasa 119 özel usulünü olağan CBK ile karıştırma.'}],takeaway:'Güncel anayasal maddeyi kullan; eski Bakanlar Kurulu bilgisini ele.'},
 examples:[
 e(1,'Yürütme öznesi','Anayasa 8’e göre yürütme yetkisini kim kullanır?',[['Maddeyi oku','Yürütme yetkisi ve görevi.'],['Organı seç','Cumhurbaşkanı.']],'Cumhurbaşkanı.','Bakanlar Kurulu güncel metinde yoktur.'),
 e(2,'Atama yetkisi','Cumhurbaşkanı yardımcıları ve bakanları kim atar?',[['Yetkiyi belirle','Atama yürütme örgütlenmesidir.'],['Makamı seç','Cumhurbaşkanı.']],'Cumhurbaşkanı.','Atanan bakan milletvekiliyse üyeliği sona erer.'),
 e(3,'CBK konu sınırı','Olağan dönemde kişi hakları CBK ile düzenlenebilir mi?',[['Alanı seç','Kişi hakları Anayasa ikinci kısım ikinci bölüm.'],['104 sınırı','CBK ile düzenlenemez.']],'Hayır.','Olağanüstü hâl kararnamesini bu soruya taşıma.'),
 e(4,'Kanunla çatışma','Kanun ile CBK aynı konuda farklı hüküm içeriyor. Hangisi uygulanır?',[['Çatışmayı gör','Farklı hükümler aynı konuda.'],['Kural','Kanun hükmü uygulanır.']],'Kanun.','CBK kanunun üzerinde değildir.'),
 e(5,'Sonraki kanun','Önce CBK ile düzenlenen bir konuda TBMM sonradan kanun çıkarırsa ne olur?',[['Sırayı oku','Önce CBK, sonra aynı konuda kanun.'],['Anayasal sonuç','CBK hükümsüz hâle gelir.']],'CBK hükümsüz olur.','Kanun üstünlüğü zaman çizgisinde de geçerlidir.'),
 e(5,'Bütçe rolü','Merkezî yönetim bütçe kanun teklifini TBMM’ye kim sunar; kim kabul eder?',[['Özel teklif','Cumhurbaşkanı sunar.'],['Yasama sonucu','TBMM görüşüp kabul eder.']],'Cumhurbaşkanı sunar; TBMM kabul eder.','Bütçe genel kanun teklifinden özel usullüdür.'),
 ],
 traps:[{title:'Eski organ adını sürdürme',wrong:'Yürütme Cumhurbaşkanı ve Bakanlar Kurulundadır.',right:'Güncel Anayasa 8 yürütmeyi Cumhurbaşkanına verir.',body:'2017 değişikliklerini işlenmiş metinle çalış.'},{title:'CBK’yı sınırsız kanun sanma',wrong:'CBK her konuda kanunun yerine geçer.',right:'Yürütme alanı ve Anayasa 104 sınırları vardır; kanun çatışmada uygulanır.',body:'Konu ve norm çatışması ayrı denetlenir.'}],
 checkpoints:[
 {prompt:'Güncel Anayasa 8 ve 104 yürütme yetkisini kime verir?',hint:'Eski Bakanlar Kurulu ifadesini kullanma.',answer:'Cumhurbaşkanına.'},
 {prompt:'Olağan CBK ile siyasi haklar düzenlenebilir mi? Hangi madde sınırı?',hint:'Anayasa 104.',answer:'Hayır; Anayasa 104 siyasi hak ve ödevlerin CBK ile düzenlenmesini yasaklar.'},
 {prompt:'Aynı konuda kanun ile CBK farklıysa hangisi uygulanır?',hint:'Norm çatışması.',answer:'Kanun hükmü uygulanır.'},
 {prompt:'Cumhurbaşkanı bütçe teklifini sununca bütçeyi tek başına kabul etmiş olur mu?',hint:'TBMM’nin bütçe görevi.',answer:'Hayır; Cumhurbaşkanı sunar, TBMM görüşüp kabul eder.'},
 ],
 simulations:[
 {title:'CBK’nın konu sınırı',passage:'Olağan dönemde çıkarılan bir Cumhurbaşkanlığı kararnamesi, siyasi hakları genel olarak düzenlemeyi amaçlamaktadır.',question:'Bu tasarıda hangi anayasal sorun vardır?',options:[
 {text:'CBK siyasi hakları olağan dönemde düzenleyemez.',explanation:'Anayasa 104 açık konu sınırı koyar.'},{text:'Siyasi haklar yalnız belediyece düzenlenir.',explanation:'Yanlıştır.'},{text:'CBK kanunla her durumda eşittir.',explanation:'Kanun karşısında sınır vardır.'},{text:'Bütün temel haklar yalnız mahkemece yapılır.',explanation:'Yargı norm koyma organı değildir.'},{text:'Sorun yoktur; yürütme sınırsızdır.',explanation:'Anayasal sınırlar vardır.'}],answer_index:0,stem_analysis:'Olağan CBK ve siyasi hak birlikte verilmiş.',critical_point:'Anayasa 104 konu yasağı.',takeaway:'CBK ile düzenlenemez.'},
 {title:'Bütçe sürecindeki organlar',passage:'Merkezî yönetim bütçesi hazırlanmış ve kanun teklifi olarak TBMM’ye sunulmuştur.',question:'Hangisi doğru eşleştirmedir?',options:[
 {text:'Teklifi belediye sunar; mahkeme kabul eder.',explanation:'İki aktör de yanlış.'},{text:'Cumhurbaşkanı sunar; TBMM görüşür ve kabul eder.',explanation:'Anayasa 161 ve 87 ile uyumludur.'},{text:'Bakanlar Kurulu sunar; Cumhurbaşkanı tek başına kabul eder.',explanation:'Eski sistem ve yanlış kabul organı.'},{text:'TBMM sunar; vali yayımlar.',explanation:'Usul yanlış.'},{text:'Yargıtay sunar; Danıştay kabul eder.',explanation:'Yargı organları bütçe kanunu yapmaz.'}],answer_index:1,stem_analysis:'Bütçe teklifi genel kanun teklifinden özel usul taşır.',critical_point:'Sunma ile kabul ayrı aşama.',takeaway:'Cumhurbaşkanı→TBMM.'},
 ],
 quizzes:[
 {question:'Güncel yürütme yetkisi kimdedir?',options:['TBMM','Cumhurbaşkanı','Bakanlar Kurulu','Mahkemeler'],answer_index:1,explanation:'Anayasa 8 ve 104.',purpose:'concept'},
 {question:'Cumhurbaşkanı görev süresi kaç yıldır?',options:['4','5','6','7'],answer_index:1,explanation:'Anayasa 101: 5 yıl.',purpose:'apply'},
 {question:'Olağan CBK siyasi hakları düzenler mi?',options:['Evet','Hayır','Yalnız ilde','Yalnız bütçede'],answer_index:1,explanation:'Anayasa 104 konu sınırı.',purpose:'reason'},
 {question:'Kanun ile CBK farklı hükümdeyse hangisi uygulanır?',options:['CBK','Kanun','Yönetmelik','Hiçbiri'],answer_index:1,explanation:'Anayasa 104.',purpose:'apply'},
 {question:'Bütçe teklifini kim TBMM’ye sunar?',options:['Cumhurbaşkanı','Vali','Danıştay','Sayıştay'],answer_index:0,explanation:'Anayasa 161.',purpose:'concept'},
 ],
 finalFacts:['Yürütme Cumhurbaşkanındadır; Bakanlar Kurulu güncel organ değildir.','Cumhurbaşkanı 5 yıl için doğrudan halkça seçilir.','Yardımcı ve bakanları Cumhurbaşkanı atar.','Olağan CBK yürütme alanında ve Anayasa 104 sınırları içinde çıkar.','Kanunla çatışmada kanun uygulanır; sonradan aynı konuda kanun CBK’yı hükümsüz kılar.'],
 next:{body:'Yürütme işlemlerini denetleyen ve uyuşmazlıkları çözen yargıyı öğren.',topics:['Yargı']},
})
