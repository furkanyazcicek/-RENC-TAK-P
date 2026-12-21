import { createKpssKnowledgeLesson as create, kpssExample as e } from '../factory.js'
export default create({
 slug:'kpss-vatandaslik-devlet-sekilleri-yonetim-bicimleri',subject:'Vatandaşlık',topic:'Devlet Şekilleri ve Yönetim Biçimleri',order:2,minutes:60,
 prerequisites:[{topic:'Hukukun Temel Kavramları',why:'Egemenlik, hukuk kuralı ve kamu gücü temel kavramları gerekir.'}],
 outcomes:['Devletin unsurlarını ve egemenliği ayırırım.','Üniter-federal yapı ile cumhuriyet-demokrasi kavramlarını karıştırmam.','Yasama, yürütme ve yargıyı Türkiye’nin güncel anayasal düzeniyle eşleştiririm.'],
 lead:'Devletin yapısı, başın belirlenmesi ve gücün kullanımı ayrı sorulardır.',
 introduction:'Devlet, belirli bir ülke üzerinde yaşayan insan topluluğunu egemen kamu gücüyle örgütleyen siyasi yapıdır. İnsan topluluğu, ülke ve egemenlik kurucu üç unsurdur. Devlet şekli sorularında önce “egemenlik ülke içinde nasıl örgütleniyor?” sorusunu sor. Üniter devlette tek bir devlet egemenliği ve tek anayasal merkez vardır; yerel yönetimler bulunması bunu federasyona dönüştürmez. Federal devlette federal ve federe düzeylerin yetkileri anayasal olarak paylaşılır.\n\nHükûmet biçimi ve siyasal rejim ayrı eksenlerdir. Cumhuriyet, devlet başkanlığının soya dayalı monarşik geçişine karşı seçim/temsil ilkesini anlatır; demokratik olma düzeyi için özgür seçim, haklar, çoğulculuk ve hukuk devleti de incelenir. Güçler ayrılığında yasama genel kuralları koyar, yürütme uygulamayı yürütür, yargı uyuşmazlıkları bağımsız ve tarafsız mahkemelerle çözer. Türkiye Anayasası yasamayı TBMM’ye, yürütmeyi Cumhurbaşkanına, yargıyı bağımsız ve tarafsız mahkemelere verir. Bakanlar Kurulu güncel yürütme organı olarak anlatılamaz. Bir ülkenin “federal” olması doğrudan demokratik olduğu, “üniter” olması yerel yönetimsiz olduğu anlamına gelmez. Her etiketin hangi soruya cevap verdiğini öğren.',
 why:{question:'Yerel yönetim bulunması neden federal devlet kanıtı değildir?',body:'Üniter devlette de belediyeler ve il özel idareleri gibi yerel yönetimler olabilir. Ayırıcı fark, egemenlik ve yasama yetkisinin anayasal paylaşımıdır. Yerel hizmet için özerk karar alanı olması tek başına ayrı federe devlet kurmaz.'},
 concepts:[
 {term:'Devletin unsurları',body:'İnsan topluluğu, belirli ülke ve egemen siyasi güç birlikte düşünülür. Nüfus sayısının büyüklüğü tek başına devlet biçimini belirlemez.'},
 {term:'Üniter ve federal',body:'Üniter yapıda tek devlet egemenliği; federal yapıda anayasal yetki paylaşımı ve federe birimler söz konusudur. Yerinden yönetim federasyonla eş anlamlı değildir.'},
 {term:'Cumhuriyet ve monarşi',body:'Devlet başının belirlenme biçimiyle ilgilidir. Cumhuriyet sözcüğü tek başına bütün demokratik güvencelerin mevcut olduğunu kanıtlamaz.'},
 {term:'Güçler ayrılığı',body:'Yasama, yürütme ve yargının farklı işlev ve organlarla düzenlenmesidir. Türkiye’de güncel anayasal dayanaklar sırasıyla 7, 8 ve 9. maddelerdir.'},
 ],
 quickFacts:['Devlet=insan topluluğu+ülke+egemenlik.','Üniter yapı yerel yönetimi dışlamaz.','Federal yapı anayasal yetki paylaşımıdır.','Cumhuriyet ve demokrasi farklı sorulara cevap verir.','Yasama TBMM, yürütme Cumhurbaşkanı, yargı bağımsız ve tarafsız mahkemeler.'],
 table:{title:'Üç ayrı sınıflama ekseni',columns:['Soru','Kavram çifti','Ayırıcı nokta'],rows:[
 ['Egemenlik nasıl örgütlenir?','Üniter / federal','Tek merkezli egemenlik / anayasal federal paylaşım.'],
 ['Devlet başı nasıl belirlenir?','Cumhuriyet / monarşi','Seçim-temsil / hanedan geçişi.'],
 ['Siyasal güç nasıl sınırlandırılır?','Demokratik / otoriter','Haklar, seçim, çoğulculuk, hukuk devleti.'],
 ['İşlevi hangi organ yürütür?','Yasama / yürütme / yargı','Kural koyma / uygulama / uyuşmazlık çözme.']],caption:'Bir ülke her eksende ayrı özellik taşır; bir etiketten ötekini çıkarma.'},
 method:{title:'Devlet biçimi sorusunu ayır',intro:'Soru kökündeki ölçütü ilk satırda belirt.',steps:[
 {title:'Egemenlik mi soruluyor?',body:'Üniter-federal ayrımına git.'},
 {title:'Devlet başı mı soruluyor?',body:'Cumhuriyet-monarşi ayrımına git.'},
 {title:'Hak ve katılım mı soruluyor?',body:'Demokratik rejimin kanıtlarını ara.'},
 {title:'Organ mı soruluyor?',body:'Anayasa 7-8-9 işlevlerini eşleştir.'}],takeaway:'Tek bir sınıflama bütün siyasal düzeni anlatmaz.'},
 examples:[
 e(1,'Üç unsuru say','Devletin kurucu üç unsuru nedir?',[['Topluluğu bul','Ülkede yaşayan insan topluluğu.'],['Alan ve gücü ekle','Belirli ülke ve egemenlik.']],'İnsan topluluğu, ülke, egemenlik.','Nüfus büyüklüğü bir unsurun niteliğidir, ayrı unsur değildir.'),
 e(2,'Üniterde yerel yönetim','Bir ülkede tek anayasa ve tek merkezî yasama var; belediyeler de hizmet sunuyor. Yapı otomatik federal midir?',[['Egemenliği oku','Tek anayasal merkez ve tek yasama vardır.'],['Yerel hizmeti ayır','Belediye varlığı federasyon kurmaz.']],'Hayır.','Üniter devlet yerel yönetim barındırabilir.'),
 e(3,'Cumhuriyet-demokrasi ayrımı','Devlet başının seçimle belirlenmesi özgür basın ve bağımsız yargıyı tek başına kanıtlar mı?',[['Kavramı belirle','Seçim baş belirleme usulüne kanıttır.'],['Sınırı koy','Diğer demokratik güvenceler ayrıca incelenir.']],'Hayır.','Tek özellik bütün rejimi kanıtlamaz.'),
 e(4,'Türkiye’de organları eşle','Anayasa 7, 8, 9. maddeler hangi üç devlet işlevini düzenler?',[['7’yi oku','Yasama TBMM’de.'],['8 ve 9’u ayır','Yürütme Cumhurbaşkanında; yargı bağımsız ve tarafsız mahkemelerde.']],'Yasama, yürütme, yargı.','Güncel yürütmeyi Bakanlar Kurulu diye yazma.'),
 e(5,'Federal kanıtı seç','Bir ülkede federe birimlerin yetkileri anayasa ile güvenceye alınmış. Bu hangi devlet yapısına kanıttır?',[['Paylaşımı tanı','Yetki federal-federe düzeyler arasında anayasal olarak bölünmüş.'],['Sonuç','Federal yapıya kanıttır.']],'Federal devlet.','Yalnız belediye yetkisi ile karıştırma.'),
 e(5,'İşlev ayrımı','TBMM bir kanun kabul ediyor, bir mahkeme uyuşmazlığı çözüyor. Hangi işlevler görülür?',[['TBMM işlemi','Genel kural koyma: yasama.'],['Mahkeme işlemi','Somut uyuşmazlık çözme: yargı.']],'Yasama ve yargı.','Aynı kurumun adından değil işlevinden hareket et.'),
 ],
 traps:[{title:'Cumhuriyeti demokrasiyle eşitleme',wrong:'Devlet başı seçiliyorsa bütün haklar mutlaka güvence altındadır.',right:'Hak ve güç sınırlama düzeni ayrıca incelenir.',body:'Siyasal rejim birden fazla kanıt gerektirir.'},{title:'Güncel yürütme organını eski yazma',wrong:'Türkiye’de yürütme Cumhurbaşkanı ve Bakanlar Kurulundadır.',right:'Anayasa 8’e göre yürütme Cumhurbaşkanı tarafından kullanılır.',body:'Eski Anayasa metniyle güncel metni ayır.'}],
 checkpoints:[
 {prompt:'Yerel yönetimler bulunan tek anayasal merkezli devlet neden federal sayılmayabilir?',hint:'Egemenlik paylaşımını ara.',answer:'Yerel hizmet yetkisi federal anayasal egemenlik paylaşımı değildir; yapı üniter olabilir.'},
 {prompt:'Cumhuriyet ile demokratik rejimin sorduğu iki farklı soruyu yaz.',hint:'Başın belirlenmesi ve gücün sınırı.',answer:'Cumhuriyet devlet başının belirlenmesini, demokrasi katılım-hak-güç sınırlamasını sorgular.'},
 {prompt:'Türkiye’de yasama, yürütme, yargı hangi organlardadır?',hint:'Anayasa 7-8-9.',answer:'TBMM; Cumhurbaşkanı; bağımsız ve tarafsız mahkemeler.'},
 {prompt:'Federe birimin anayasal yetkisi hangi devlet yapısına işaret eder?',hint:'Federal-üniter ayrımı.',answer:'Federal yapıya; yetkiler federal ve federe düzeyler arasında anayasal paylaşılır.'},
 ],
 simulations:[
 {title:'Yerel yönetim yanıltıcısı',passage:'Bir devlette tek anayasa ve merkezî yasama organı vardır. Belediyeler mahallî hizmetleri yürütür.',question:'Bu bilgilerden hangisi kesin çıkar?',options:[
 {text:'Devlet zorunlu federal yapılıdır.',explanation:'Belediye varlığı federal yapı kanıtı değil.'},{text:'Yerel yönetim üniter yapıyla bağdaşabilir.',explanation:'Tek anayasal merkez ile yerel hizmet birlikte olabilir.'},{text:'Federe devletler ayrı anayasal yetki taşır.',explanation:'Metinde federe birim yok.'},{text:'Mahkemeler yürütme organıdır.',explanation:'Yargı ayrı işlevdir.'},{text:'Belediyeler kanun yapar.',explanation:'Kanun yasama organınca yapılır.'}],answer_index:1,stem_analysis:'Tek anayasal merkez ve belediye birlikte verilmiş.',critical_point:'Yerinden yönetim federasyon demek değildir.',takeaway:'Üniter yapı yerel yönetimle bağdaşır.'},
 {title:'Güncel anayasal işlev',passage:'Türkiye Cumhuriyeti Anayasası yasama, yürütme ve yargıyı ayrı maddelerde düzenler.',question:'Güncel düzende yürütme yetkisi hangi organa aittir?',options:[
 {text:'TBMM',explanation:'TBMM yasama organıdır.'},{text:'Bakanlar Kurulu',explanation:'Eski sistem terimidir; güncel Anayasa 8 böyle değildir.'},{text:'Cumhurbaşkanı',explanation:'Anayasa 8 yürütme yetkisini Cumhurbaşkanına verir.'},{text:'Yargıtay',explanation:'Yargı organıdır.'},{text:'Belediye meclisi',explanation:'Yerel karar organıdır, merkezi yürütme değildir.'}],answer_index:2,stem_analysis:'Güncel anayasa metnine göre organ soruluyor.',critical_point:'2017 değişiklikleri sonrası Anayasa 8.',takeaway:'Yürütme Cumhurbaşkanındadır.'},
 ],
 quizzes:[
 {question:'Devletin kurucu unsuru hangisidir?',options:['Egemenlik','Parti','Vergi oranı','Kabine'],answer_index:0,explanation:'İnsan topluluğu, ülke ve egemenlik kurucu unsurlardır.',purpose:'concept'},
 {question:'Belediye bulunması federal yapı kanıtı mı?',options:['Evet','Hayır','Her zaman','Yalnız başkentte'],answer_index:1,explanation:'Üniter devlette de yerel yönetim bulunur.',purpose:'reason'},
 {question:'Türkiye’de yasama yetkisi kime ait?',options:['TBMM','Cumhurbaşkanı','Belediye','Mahkeme'],answer_index:0,explanation:'Anayasa 7.',purpose:'apply'},
 {question:'Türkiye’de yürütme yetkisi kime ait?',options:['TBMM','Cumhurbaşkanı','Yargıtay','Danıştay'],answer_index:1,explanation:'Anayasa 8.',purpose:'apply'},
 {question:'Türkiye’de yargı yetkisi kimce kullanılır?',options:['Bakanlar Kurulu','Valiler','Bağımsız ve tarafsız mahkemeler','Milletvekilleri'],answer_index:2,explanation:'Anayasa 9.',purpose:'concept'},
 ],
 finalFacts:['Devletin unsurları insan topluluğu, ülke, egemenlik.','Üniter devlet yerel yönetim içerebilir.','Federal yapı anayasal yetki paylaşımıdır.','Cumhuriyet ve demokratiklik ayrı eksenlerdir.','Türkiye’de yasama TBMM, yürütme Cumhurbaşkanı, yargı bağımsız ve tarafsız mahkemelerdedir.'],
 next:{body:'Bu devlet yapısının tarih içinde nasıl anayasalaştığını öğren.',topics:['Anayasa Hukukuna Giriş ve Türk Anayasa Tarihi']},
})
