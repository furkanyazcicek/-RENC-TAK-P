import { createKpssKnowledgeLesson as create, kpssExample as e } from '../factory.js'
export default create({
 slug:'kpss-vatandaslik-yasama',subject:'Vatandaşlık',topic:'Yasama',order:5,minutes:75,
 prerequisites:[{topic:'Temel Hak ve Ödevler',why:'Kanunun haklarla ilişkisi ve siyasi katılım bilgisi gerekir.'}],
 outcomes:['TBMM’nin kanun yapma ve diğer görevlerini ayırırım.','Kanun teklifi, kabul, Cumhurbaşkanınca yayımlama ve geri gönderme aşamalarını sıralarım.','Güncel bilgi edinme ve denetim yollarını eski sistem araçlarıyla karıştırmam.'],
 lead:'Kanunu kimin teklif ettiğini, kimin kabul ettiğini ve kimin yayımladığını ayır.',
 introduction:'Anayasa madde 7 yasama yetkisini Türk Milleti adına TBMM’ye verir ve devredilemeyeceğini söyler. TBMM genel oyla seçilen 600 milletvekilinden oluşur; TBMM ve Cumhurbaşkanlığı seçimleri beş yılda bir aynı gün yapılır. Bu sayısal bilgiler güncel Anayasa 75 ve 77’ye dayanır. Kanun koyma, değiştirme ve kaldırma TBMM’nin temel görevlerindendir; bütçe ve kesinhesap kanun tekliflerini görüşüp kabul etme, para basılması ve savaş ilanına karar verme, uluslararası andlaşmaların onaylanmasını uygun bulma da Anayasa 87’de düzenlenir.\n\nKanun teklif etmeye milletvekilleri yetkilidir. TBMM’de kabul edilen kanunu Cumhurbaşkanı 15 gün içinde yayımlar veya uygun bulmadığı kanunu gerekçesiyle yeniden görüşülmek üzere TBMM’ye geri gönderir. “Cumhurbaşkanı kanun yapar” ifadesi bu adımları karıştırır; kabul yasama işlemidir, yayımlama farklı aşamadır. TBMM bilgi edinme ve denetimde Meclis araştırması, genel görüşme, Meclis soruşturması ve yazılı soru yollarını kullanır. Eski sistemdeki gensoruyu güncel anayasal yöntem diye anlatma. Yazılı soru Cumhurbaşkanı yardımcıları ve bakanlara yöneltilir. Bütçe teklifi süreci genel kanun teklifinden ayrı anayasal kurallara bağlıdır; “bütün teklifler aynı makamdan gelir” diye genelleme yapma.',
 why:{question:'Bir kanunu Cumhurbaşkanının yayımlaması onu kanunun yapıcısı yapar mı?',body:'Hayır. Kanun teklifi milletvekillerinden gelir, TBMM tarafından görüşülüp kabul edilir. Cumhurbaşkanı kabul edilen kanunu yayımlar veya gerekçesiyle geri gönderir. Yasama yetkisinin sahibi ile yayımlama aşamasını ayırmak güçler ayrılığını doğru okutur.'},
 concepts:[
 {term:'Yasama yetkisi',body:'TBMM’ye aittir ve devredilemez. Kanun koyma, değiştirme ve kaldırma en temel işlevidir.'},
 {term:'Kanun teklifi ve kabul',body:'Güncel Anayasa 88’e göre milletvekilleri kanun teklif eder; TBMM görüşüp kabul eder. Yayımlama Cumhurbaşkanının sonraki anayasal aşamasıdır.'},
 {term:'TBMM’nin diğer görevleri',body:'Bütçe ve kesinhesap kanun tekliflerini görüşüp kabul etmek; savaş ilanı, para basılması ve andlaşma onayını uygun bulmak gibi yetkiler Anayasa 87’dedir.'},
 {term:'Bilgi edinme ve denetim',body:'Meclis araştırması, genel görüşme, Meclis soruşturması ve yazılı soru güncel Anayasa 98’de sayılır. Gensoru güncel listede değildir.'},
 ],
 quickFacts:['TBMM 600 milletvekilinden oluşur.','TBMM ve Cumhurbaşkanlığı seçimleri 5 yılda bir aynı gün.','Kanun teklifini milletvekilleri verir.','Kanunu TBMM kabul eder.','Cumhurbaşkanı 15 gün içinde yayımlar veya geri gönderir.','Gensoru güncel denetim yolu değildir.'],
 table:{title:'Kanun sürecinde görevi eşleştir',columns:['Adım / yetki','Organ / kişi','Karıştırılan nokta'],rows:[
 ['Kanun teklifi','Milletvekilleri','Eski “Bakanlar Kurulu tasarısı”nı güncel sanma.'],
 ['Görüşme ve kabul','TBMM','Yayımlamayla aynı işlem değil.'],
 ['Yayımlama / geri gönderme','Cumhurbaşkanı','Kanun yapma yetkisi anlamına gelmez.'],
 ['Meclis araştırması','TBMM','Bilgi edinme ve denetim yolu.'],
 ['Yazılı soru','Milletvekili → CB yardımcıları/bakanlar','Gensoruyla karıştırma.']],caption:'Her işlemde özneyi açık yaz; sınav çeldiricisi genellikle organ değiştirir.'},
 method:{title:'Yasama sorusunu organ sırasıyla çöz',intro:'Soru bir normun oluşturulmasını anlatıyorsa fiili bul.',steps:[
 {title:'Teklif fiilini bul',body:'Güncel düzende kanun teklifini milletvekilleri verir.'},
 {title:'Kabul fiilini bul',body:'TBMM görüşür ve kabul eder.'},
 {title:'Yayımlama fiilini bul',body:'Cumhurbaşkanı 15 gün içinde yayımlar veya geri gönderir.'},
 {title:'Denetim mi diye kontrol et',body:'Anayasa 98’de sayılan dört yöntemi gözden geçir.'}],takeaway:'Fiil değişirse yetkili aktör de değişebilir.'},
 examples:[
 e(1,'Yasama organı','Türkiye’de kanun koyma yetkisi kime aittir?',[['Maddeyi tanı','Anayasa 7 yasama yetkisini düzenler.'],['Organı söyle','TBMM.']],'TBMM.','Yetki devredilemez.'),
 e(2,'Teklif yetkisi','Güncel düzende kanun teklifini kim verir?',[['Süreci ayır','Teklif kabulden önce gelir.'],['Yetkiliyi seç','Milletvekilleri.']],'Milletvekilleri.','Eski Bakanlar Kurulu tasarısını güncel bilgi sanma.'),
 e(3,'Yayımlama süresi','TBMM’nin kabul ettiği kanunu Cumhurbaşkanı kaç gün içinde yayımlar veya geri gönderir?',[['Aşamayı belirle','Yayımlama/geri gönderme.'],['Süreyi anımsa','Anayasa 89: 15 gün.']],'15 gün.','Bu süre kanun teklif etme süresi değildir.'),
 e(4,'Denetim yolu','Meclis araştırması ve yazılı soru hangi işlev altında değerlendirilir?',[['Amaç','Bilgi edinme ve denetim.'],['Madde','Anayasa 98’de sayılır.']],'TBMM bilgi edinme ve denetimi.','Kanun yapma ile aynı işlem değildir.'),
 e(5,'Gensoru yanıltıcısı','Bir soru gensoruyu bugünkü TBMM denetim yolu sayıyor. Doğru mu?',[['Güncel liste','Araştırma, genel görüşme, soruşturma, yazılı soru.'],['Sonuç','Gensoru bu listede yok.']],'Hayır.','Eski hükümet sisteminin aracını bugüne taşıma.'),
 e(5,'Bütçeyi ayır','TBMM bütçe ve kesinhesap kanun teklifleri için ne yapar?',[['Görevi bul','Anayasa 87 görevi düzenler.'],['Fiili oku','Görüşür ve kabul eder.']],'Görüşür ve kabul eder.','Teklif kaynağını genel kanun usulüyle karıştırma.'),
 ],
 traps:[{title:'Kabul ile yayımlamayı karıştırma',wrong:'Cumhurbaşkanı kanunu yayımladığı için kanun koyar.',right:'Kanunu TBMM kabul eder; Cumhurbaşkanı yayımlar veya geri gönderir.',body:'Fiile karşılık gelen organı seç.'},{title:'Eski denetim aracını kullanma',wrong:'Gensoru güncel Anayasa 98’de sayılır.',right:'Güncel listede gensoru yoktur.',body:'Eski sistem notlarını güncelle.'}],
 checkpoints:[
 {prompt:'Kanun teklifini kim verir, kanunu kim kabul eder, kim yayımlar?',hint:'Üç ayrı fiil.',answer:'Milletvekilleri teklif eder; TBMM kabul eder; Cumhurbaşkanı yayımlar veya geri gönderir.'},
 {prompt:'TBMM kaç milletvekilinden oluşur ve genel seçim dönemi kaç yıldır?',hint:'Anayasa 75 ve 77.',answer:'600 milletvekili; seçimler beş yılda bir.'},
 {prompt:'Güncel dört bilgi edinme/denetim yolundan ikisini söyle; gensoru listede mi?',hint:'Anayasa 98.',answer:'Örneğin Meclis araştırması ve yazılı soru; gensoru güncel listede değildir.'},
 {prompt:'Para basılmasına ve savaş ilanına kim karar verir?',hint:'TBMM görevleri.',answer:'TBMM; Anayasa 87’de sayılır.'},
 ],
 simulations:[
 {title:'Teklif-kabul-yayımlama',passage:'Bir kanun önerisi hazırlanmış, Mecliste kabul edilmiş ve yayımlama aşamasına gelmiştir.',question:'Güncel anayasal sırada hangi eşleştirme doğrudur?',options:[
 {text:'Bakanlar Kurulu teklif eder, mahkeme kabul eder.',explanation:'Eski kurum ve yanlış işlev.'},{text:'Milletvekilleri teklif eder, TBMM kabul eder, Cumhurbaşkanı yayımlar.',explanation:'Anayasa 88, 87 ve 89 sırasına uygundur.'},{text:'Cumhurbaşkanı teklif eder ve tek başına kabul eder.',explanation:'Genel kanun teklifinde yetkili milletvekilleridir.'},{text:'Belediye kabul eder, TBMM yayımlar.',explanation:'Organlar ters.'},{text:'Mahkeme teklif eder, vali kabul eder.',explanation:'Yasama süreci değildir.'}],answer_index:1,stem_analysis:'Üç fiili ayrı organa bağla.',critical_point:'Teklif→kabul→yayımlama.',takeaway:'Milletvekili→TBMM→Cumhurbaşkanı.'},
 {title:'Güncel denetim aracı',passage:'Bir kaynak TBMM’nin güncel bilgi edinme ve denetim yollarını saymaktadır.',question:'Aşağıdakilerden hangisi güncel Anayasa 98’de yer almaz?',options:[
 {text:'Meclis araştırması',explanation:'Güncel listede vardır.'},{text:'Genel görüşme',explanation:'Güncel listede vardır.'},{text:'Meclis soruşturması',explanation:'Güncel listede vardır.'},{text:'Yazılı soru',explanation:'Güncel listede vardır.'},{text:'Gensoru',explanation:'2017 sonrası güncel listede yoktur.'}],answer_index:4,stem_analysis:'Dört güncel yöntemi tanı.',critical_point:'Eski sistem gensorusunu ele.',takeaway:'Gensoru güncel denetim aracı değildir.'},
 ],
 quizzes:[
 {question:'TBMM kaç milletvekilinden oluşur?',options:['400','550','600','650'],answer_index:2,explanation:'Anayasa 75: 600.',purpose:'concept'},
 {question:'Kanun teklif etme yetkisi kimdedir?',options:['Milletvekilleri','Valiler','Mahkemeler','Belediyeler'],answer_index:0,explanation:'Anayasa 88.',purpose:'apply'},
 {question:'Kanunu kim kabul eder?',options:['TBMM','Yargıtay','Danıştay','Valilik'],answer_index:0,explanation:'TBMM yasama organıdır.',purpose:'concept'},
 {question:'Cumhurbaşkanı kabul edilen kanunu kaç günde yayımlar/geri gönderir?',options:['5','10','15','30'],answer_index:2,explanation:'Anayasa 89: 15 gün.',purpose:'apply'},
 {question:'Hangisi güncel denetim yolu değildir?',options:['Yazılı soru','Meclis araştırması','Gensoru','Genel görüşme'],answer_index:2,explanation:'Anayasa 98 güncel listesinde gensoru yoktur.',purpose:'reason'},
 ],
 finalFacts:['Yasama TBMM’dedir ve devredilemez.','TBMM 600 üyeli; seçim dönemi 5 yıl.','Kanun teklifini milletvekilleri verir; TBMM kabul eder.','Cumhurbaşkanı 15 günde yayımlar veya geri gönderir.','Güncel denetim: araştırma, genel görüşme, soruşturma, yazılı soru.','Gensoru eski sistem aracıdır.'],
 next:{body:'Kanunu uygulayan güncel yürütme düzenini öğren.',topics:['Yürütme (Cumhurbaşkanı)']},
})
