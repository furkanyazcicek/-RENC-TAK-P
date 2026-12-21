import { createKpssKnowledgeLesson as create, kpssExample as e } from '../factory.js'
export default create({
 slug:'kpss-vatandaslik-hukukun-temel-kavramlari',subject:'Vatandaşlık',topic:'Hukukun Temel Kavramları',order:1,minutes:65,
 prerequisites:[{topic:'Ön bilgi zorunlu değil',why:'Temel hukuk dili bu notta sıfırdan kuruluyor.'}],
 outcomes:['Hukuk kuralı, yaptırım, hak ve borç kavramlarını ayırırım.','Kamu hukuku ile özel hukuk ilişkisinin farkını örnekte görürüm.','Anayasa, kanun, Cumhurbaşkanlığı kararnamesi ve yönetmeliğin işlevini karıştırmam.'],
 lead:'Kuralı, kaynağını, muhatabını ve sonucunu ayrı sor.',
 introduction:'Hukuk, toplumsal ilişkileri düzenleyen ve devlet gücüyle desteklenen kurallar bütünüdür. Ahlak, görgü ve din kuralları da davranışa yön verir; fakat hukuk kuralının ayırıcı yanı resmî yaptırım ve yetkili uygulama düzenidir. Bir hukuk sorusunda “bu davranış iyi mi?” ile “hangi norm neyi düzenliyor?” aynı soru değildir. Yaptırım ceza, tazminat, geçersizlik veya zorla yerine getirme gibi farklı biçimlerde olabilir; her hukuk ihlali hapis cezası doğurmaz.\n\nHakkın sahibi ile borcun yükümlüsünü ayırmak gerekir. Kişi bir alacağı talep edebilir; karşı tarafın ifa borcu doğabilir. Kamu hukukunda devletin kamu gücüyle kurduğu ilişkiler, özel hukukta tarafların eşit konumdaki ilişkileri öne çıkar. Devletin taraf olduğu her sözleşme otomatik kamu hukuku sayılmaz; kullanılan yetki ve ilişkinin niteliği önemlidir. Yazılı hukuk normlarında Anayasa temel ve bağlayıcıdır. Kanun TBMM tarafından yapılır. Cumhurbaşkanlığı kararnamesi yürütme alanına ilişkin anayasal sınırlarla çıkarılır; kanunla aynı konuda farklı hüküm varsa kanun uygulanır. Yönetmelikler üst normlara aykırı olamaz. Sınavda normun adını değil onu çıkaran makamı ve sınırını birlikte düşün.',
 why:{question:'Her kurala uymamanın sonucu neden aynı değildir?',body:'Trafik ihlali idari para cezası doğurabilir; sözleşmenin ihlali tazminat veya ifa sorunu yaratabilir; biçim koşulu eksik bir işlem geçersiz olabilir. Hukukun farklı alanları farklı sonuçlar öngörür. “Hukuk yaptırımı = hapis” genellemesi bu nedenle yanlıştır.'},
 concepts:[
 {term:'Hukuk kuralı',body:'Genel olarak toplumsal davranışı düzenleyen ve yetkili kamu gücüyle uygulanabilen normdur. Kaynak, muhatap ve yaptırım birlikte incelenir.'},
 {term:'Hak ve borç',body:'Hak hukuken korunan yetki/menfaat; borç belirli davranışı yerine getirme yükümlülüğüdür. Alacak hakkı ile mülkiyet hakkının etkisi ve muhatabı farklı olabilir.'},
 {term:'Kamu ve özel hukuk',body:'Kamu hukukunda kamu gücü ve kamu yararı ilişkisi; özel hukukta eşit konumdaki kişiler arası ilişki öne çıkar. Somut işlemin niteliği belirleyicidir.'},
 {term:'Normlar',body:'Anayasa bağlayıcı temel normdur; kanunu TBMM yapar. Cumhurbaşkanlığı kararnamesinin alanı ve sınırı Anayasa ile belirlenir; yönetmelik üst normları uygulamaya açar.'},
 ],
 quickFacts:['Hukuk yaptırımı yalnız ceza değildir.','Anayasa bütün organları bağlar.','Kanun yapma yetkisi TBMM’dedir.','CBK ile kanun çatışırsa kanun uygulanır.','Yönetmelik üst norma aykırı olamaz.','Devletin taraf olması tek başına kamu hukuku kanıtı değildir.'],
 table:{title:'Kural ve ilişkiyi ayır',columns:['Durum','Ayırıcı ipucu','Sonuç'],rows:[
 ['Ahlak / görgü','Toplumsal değerlendirme','Hukuki yaptırımla aynı şey değil.'],
 ['Hukuk kuralı','Yetkili düzenleme ve resmî yaptırım','Uygulama kamu gücüyle desteklenir.'],
 ['Kamu hukuku','Kamu gücüyle ilişki','Tek taraflı yetki bulunabilir.'],
 ['Özel hukuk','Eşit kişiler arası ilişki','Sözleşme/borç ilişkisi öne çıkabilir.'],
 ['Kanun','TBMM tarafından yapılır','Anayasaya aykırı olamaz.'],
 ['Yönetmelik','Uygulama ayrıntısı','Üst normlara aykırı olamaz.']],caption:'İlişkiyi kurum adından değil kullanılan yetkiden tanı.'},
 method:{title:'Bir hukuk senaryosunu çöz',intro:'Kısa olay metninde bu dört soruyu sor.',steps:[
 {title:'Kuralı bul',body:'Hangi davranış düzenlenmiş ve kuralın kaynağı ne?'},
 {title:'Tarafları belirle',body:'Kamu gücü mü kullanılıyor, taraflar eşit mi?'},
 {title:'Hak ve yükümlülüğü ayır',body:'Kim neyi isteyebilir, kim neyi yapmak zorunda?'},
 {title:'Yaptırımı sınırla',body:'Metinde olmayan ceza veya kesin sonuç ekleme.'}],takeaway:'Kurum adından tek başına hukuk dalı çıkarma.'},
 examples:[
 e(1,'Hukuk ve görgü','Toplantıda söz kesmek ile trafik ışığında geçmek neden aynı tür kural değildir?',[['Kaynağı ayır','İlki görgü, ikincisi trafik hukukuyla düzenlenir.'],['Yaptırımı ayır','İkincide resmî yaptırım söz konusu olabilir.']],'Hukuk ve görgü farklıdır.','Toplumsal ayıplama hukuki yaptırım değildir.'),
 e(2,'Yaptırım türü','Bir sözleşme borcunu yerine getirmeyen kişiye her zaman hapis cezası mı verilir?',[['Borç ilişkisini tanı','Sözleşme ihlali özel hukuk sonucuna yol açabilir.'],['Genellemeyi ele','Tazminat veya ifa talebi gibi sonuçlar olabilir.']],'Hayır.','Yaptırımın türü ihlale göre belirlenir.'),
 e(3,'Kanun kaynağı','Yeni bir kanun teklifini görüşüp kabul eden organ hangisidir?',[['Normu tanı','Kanun yasama işlemidir.'],['Organı eşle','TBMM kanun koyar, değiştirir ve kaldırır.']],'TBMM.','Yürütmenin düzenleyici işlemi kanun değildir.'),
 e(4,'CBK ve kanun çatışması','Aynı konuda kanun ile Cumhurbaşkanlığı kararnamesi farklı hüküm içerirse hangisi uygulanır?',[['Çatışmayı belirle','Aynı konuda farklı iki düzenleme vardır.'],['Anayasal sınırı uygula','Kanun hükmü uygulanır.']],'Kanun.','CBK kanuna üstün değildir.'),
 e(5,'Kamu gücünü tanı','İdare tek taraflı bir ruhsat kararı veriyor. İlişkide hangi özellik öne çıkar?',[['Yetkiyi gör','Karar kamu gücü kullanılarak tek taraflı veriliyor.'],['Alanı belirle','Kamu hukuku/idare hukuku niteliği öne çıkar.']],'Kamu gücü.','Devletin her faaliyeti otomatik aynı hukuki nitelikte değildir.'),
 e(5,'Hak ve borcu ayır','A, B’ye sattığı kitabı teslim etmekle yükümlü. B’nin teslimi istemesi hangi konumdur?',[['Tarafları ayır','A teslim borçlusu, B teslim alacaklısıdır.'],['Yetkiyi adlandır','B’nin talebi bir alacak hakkıdır.']],'B alacak hakkı sahibidir.','Hakkı ve karşı borcu birlikte oku.'),
 ],
 traps:[{title:'Yaptırımı yalnız ceza sanma',wrong:'Her hukuk ihlalinin sonucu hapis cezasıdır.',right:'Tazminat, geçersizlik ve başka yaptırımlar da olabilir.',body:'İhlalin türünü belirle.'},{title:'Devlet tarafını tek ölçüt yapma',wrong:'Devletin bulunduğu her sözleşme kamu hukukudur.',right:'İlişkide kamu gücü ve tarafların konumu incelenir.',body:'Somut işlemin niteliği belirleyicidir.'}],
 checkpoints:[
 {prompt:'Kanunu hangi organ yapar? Yönetmelik kanuna aykırı olabilir mi?',hint:'Yasama yetkisi ve norm ilişkisi.',answer:'Kanunu TBMM yapar; yönetmelik kanuna aykırı olamaz.'},
 {prompt:'Sözleşme borcunun yerine getirilmemesinde yalnız hapis cezası düşünmek neden yanlış?',hint:'Özel hukuk yaptırımlarını düşün.',answer:'İfa ve tazminat gibi sonuçlar olabilir; her ihlal suç değildir.'},
 {prompt:'Ruhsatı tek taraflı veren idare hangi tür yetki kullanır?',hint:'Eşit tarafların pazarlığı mı?',answer:'Kamu gücü kullanır; idare hukuku niteliği öne çıkar.'},
 {prompt:'Aynı konuda farklı hüküm içeren kanun ile CBK karşılaşırsa ne uygulanır?',hint:'Anayasa madde 104 sınırı.',answer:'Kanun hükmü uygulanır.'},
 ],
 simulations:[
 {title:'Yaptırım türünü seç',passage:'Bir kişi sözleşmeyle üstlendiği teslim borcunu süresinde yerine getirmemiştir. Metinde bir suç tanımı bulunmamaktadır.',question:'Bu olay için hangisi en güvenilir değerlendirmedir?',options:[
 {text:'Mutlaka hapis cezası verilir.',explanation:'Her borç ihlali suç değildir.'},{text:'Hukuki sonuç doğmaz.',explanation:'Sözleşme ihlali sonuç doğurabilir.'},{text:'İfa veya tazminat gibi özel hukuk sonuçları gündeme gelebilir.',explanation:'Borç ilişkisinin niteliği budur.'},{text:'Anayasa otomatik yürürlükten kalkar.',explanation:'Olayla ilgisizdir.'},{text:'Kanun yapma yetkisi borçluya geçer.',explanation:'Yasama yetkisi TBMM’dedir.'}],answer_index:2,stem_analysis:'Metin sözleşme borcunu anlatıyor; suç sonucu verilmemiş.',critical_point:'Yaptırım türünü ilişkiye göre seç.',takeaway:'Özel hukuk sonuçları gündeme gelebilir.'},
 {title:'Norm çatışması',passage:'Aynı konuda bir kanun hükmü ile bir Cumhurbaşkanlığı kararnamesi hükmü farklı düzenleme içeriyor.',question:'Anayasal çerçevede hangisi uygulanır?',options:[
 {text:'CBK, çünkü daha yenidir.',explanation:'Yalnız zaman ölçütü yeterli değildir.'},{text:'Kanun hükmü.',explanation:'Anayasa 104’e göre farklı hüküm hâlinde kanun uygulanır.'},{text:'Yönetmelik hükmü.',explanation:'Yönetmelik bu çatışmada üstün değildir.'},{text:'İkisi de aynı anda çelişik biçimde.',explanation:'Çatışma kuralı vardır.'},{text:'Hiçbiri, hukuk boşluğu oluşur.',explanation:'Kanun hükmü uygulanır.'}],answer_index:1,stem_analysis:'CBK’nın kanun karşısındaki anayasal sınırı soruluyor.',critical_point:'Aynı konuda farklı hükümde kanun geçerlidir.',takeaway:'Kanun uygulanır.'},
 ],
 quizzes:[
 {question:'Kanun yapma yetkisi hangi organdadır?',options:['TBMM','Valilik','Belediye','Bakanlık'],answer_index:0,explanation:'Yasama yetkisi TBMM’dedir.',purpose:'concept'},
 {question:'Her hukuk ihlali hapis cezası doğurur mu?',options:['Evet','Hayır','Yalnız sözleşmede','Yalnız yönetmelikte'],answer_index:1,explanation:'Hukuki yaptırım türleri farklıdır.',purpose:'reason'},
 {question:'Yönetmelik kanuna aykırı olabilir mi?',options:['Evet','Hayır','Yalnız yazın','Yalnız ilde'],answer_index:1,explanation:'Alt düzenleme üst norma aykırı olamaz.',purpose:'concept'},
 {question:'Alacak hakkının karşısında çoğunlukla ne bulunur?',options:['Borç','Seçim','Bölge','Bütçe'],answer_index:0,explanation:'Alacaklının talebine borçlunun yükümlülüğü karşılık gelir.',purpose:'apply'},
 {question:'CBK ile kanun farklıysa aynı konuda hangisi uygulanır?',options:['CBK','Kanun','Yönetmelik','Hiçbiri'],answer_index:1,explanation:'Anayasal çatışma kuralı kanunu uygular.',purpose:'reason'},
 ],
 finalFacts:['Hukuk kuralının resmî yaptırımı vardır.','Yaptırım ceza ile sınırlı değildir.','Hak ve karşı yükümlülüğü birlikte oku.','Kamu gücü kamu hukuku ilişkisinde ayırıcı olabilir.','Kanunu TBMM yapar; Anayasa bağlayıcıdır.','CBK-kanun çatışmasında kanun uygulanır.'],
 next:{body:'Bu temel kavramları devlet biçimleri ve yönetim ilişkisine taşı.',topics:['Devlet Şekilleri ve Yönetim Biçimleri']},
})
