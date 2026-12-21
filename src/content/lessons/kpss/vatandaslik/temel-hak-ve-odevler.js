import { createKpssKnowledgeLesson as create, kpssExample as e } from '../factory.js'
export default create({
 slug:'kpss-vatandaslik-temel-hak-ve-odevler',subject:'Vatandaşlık',topic:'Temel Hak ve Ödevler',order:4,minutes:70,
 prerequisites:[{topic:'Anayasa Hukukuna Giriş ve Türk Anayasa Tarihi',why:'Anayasanın bağlayıcılığı hakların güvencesini anlamak için gerekir.'}],
 outcomes:['Kişi, sosyal-ekonomik ve siyasi hak örneklerini ayırırım.','Hak sınırlamasında kanunilik, ilgili sebep, öz ve ölçülülük ölçütlerini kullanırım.','Hak ve ödev ilişkisini, olağan dönem ile olağanüstü dönem farkını doğru okurum.'],
 lead:'Hakkı tanı, kimin yararlandığını ve nasıl sınırlanabileceğini ayrı oku.',
 introduction:'Temel hak ve hürriyetler kişiye bağlı, dokunulmaz, devredilmez ve vazgeçilmez niteliktedir. Anayasal sınıflamada kişinin hak ve ödevleri, sosyal ve ekonomik haklar ve ödevler, siyasi haklar ve ödevler ayrılır. Kişinin dokunulmazlığı ve özel hayatın gizliliği bireysel alana; eğitim, çalışma ve sosyal güvenlik sosyal-ekonomik alana; seçme, seçilme, siyasi faaliyette bulunma ve dilekçe gibi haklar siyasi katılıma örnektir. Bir hakkın başlığına değil Anayasa içindeki işlevine bak.\n\nHaklar sınırsız değildir; fakat keyfî biçimde de sınırlanamaz. Anayasa madde 13’e göre temel hak ve hürriyetler özlerine dokunulmaksızın, ilgili maddede belirtilen sebeplere bağlı olarak ve ancak kanunla sınırlanabilir; sınırlama demokratik toplum düzeni, laik Cumhuriyet ve ölçülülük ilkesine aykırı olamaz. Bir idari genelge tek başına temel hakkı sınırlandıran kanun yerine geçmez. Olağanüstü hâl, savaş ve seferberlikte madde 15’in özel düzeni vardır; bu durum “bütün haklar gerekçesiz kaldırılır” anlamına gelmez. Seçme ve seçilme hakkı vatandaşlıkla bağlı siyasi hakken kişi haklarının çoğu “herkes” için tanımlanır. Her maddede özne ve koşulu oku.',
 why:{question:'Bir hakkın var olması neden her kullanımının koşulsuz olduğu anlamına gelmez?',body:'Hak bir anayasal güvencedir; başka kişilerin hakları ve kamu düzeniyle ilişkili somut kullanım çatışmaları olabilir. Anayasa sınırlamaya ancak belirli usul ve ölçülerle izin verir. Soruda yalnız “sınırlanabilir” demek yetmez; kanun, ilgili anayasal sebep ve ölçülülük birlikte aranır.'},
 concepts:[
 {term:'Kişinin hakları',body:'Yaşama, kişi dokunulmazlığı, özel hayat, konut ve ifade özgürlüğü gibi bireyin alanını koruyan güvencelerdir. Her birinin özel sınırları ilgili maddede aranır.'},
 {term:'Sosyal ve ekonomik haklar',body:'Eğitim, çalışma, sosyal güvenlik ve sağlıkla ilişkili hak ve ödevler toplum içinde maddi-sosyal yaşam koşullarına bağlanır.'},
 {term:'Siyasi haklar ve ödevler',body:'Seçme, seçilme, siyasi faaliyete katılma, kamu hizmetine girme, vatan hizmeti ve vergi ödevi gibi katılım ve yükümlülükleri kapsar.'},
 {term:'Sınırlama güvencesi',body:'Anayasa 13: kanun, ilgili maddede sebep, hak özüne dokunmama ve ölçülülük birlikte incelenir. Olağanüstü hâl için ayrıca Anayasa 15 koşulları vardır.'},
 ],
 quickFacts:['Temel haklar kişiye bağlıdır.','Hak grupları kişi, sosyal-ekonomik, siyasi.','Olağan sınırlamada ancak kanun.','Öze dokunma ve ölçüsüzlük yasaktır.','Seçme-seçilme siyasi haktır.','Vergi ödevi siyasi hak ve ödevler bölümündedir.'],
 table:{title:'Hak türü ve soru ipucu',columns:['Grup','Örnek','Ayırıcı nokta'],rows:[
 ['Kişinin hakları','Özel hayatın gizliliği','Bireyin kişisel alanını korur.'],
 ['Kişinin hakları','İfade özgürlüğü','Düşünceyi açıklama ve yayma.'],
 ['Sosyal-ekonomik','Eğitim ve çalışma','Toplumsal/ekonomik yaşama katılım.'],
 ['Sosyal-ekonomik','Sosyal güvenlik','Sosyal risklere karşı güvence.'],
 ['Siyasi','Seçme ve seçilme','Siyasal karar sürecine katılım.'],
 ['Siyasi ödev','Vergi ödevi','Kamusal finansmana anayasal yükümlülük.']],caption:'Yalnız “hak mı ödev mi?” değil, hangi bölüm ve muhatap sorusunu da oku.'},
 method:{title:'Hak sorusunu dört durakta çöz',intro:'Kök bir sınırlama anlatıyorsa usul ve ölçüyü ayrıca denetle.',steps:[
 {title:'Hakkı adlandır',body:'Kişi, sosyal-ekonomik veya siyasi grupta yerini bul.'},
 {title:'Özneyi oku',body:'Metin “herkes” mi “vatandaşlar” mı diyor?'},
 {title:'Sınırlama kaynağını sor',body:'Kanun ve ilgili anayasal sebep var mı?'},
 {title:'Ölçüyü denetle',body:'Öze dokunuluyor mu, sınırlama orantılı mı?'}],takeaway:'Olağanüstü hâl kuralını olağan sınırlamayla karıştırma.'},
 examples:[
 e(1,'Hak grubunu tanı','Seçme ve seçilme hakkı hangi gruptadır?',[['İşlev','Siyasi karara katılım sağlar.'],['Grup','Siyasi hak ve ödevler.']],'Siyasi hak.','Vatandaşlıkla bağını da unutma.'),
 e(2,'Sosyal hakkı ayır','Sosyal güvenlik hakkı hangi grupta incelenir?',[['Amaç','Sosyal riskler karşısında güvence sağlar.'],['Grup','Sosyal-ekonomik haklar.']],'Sosyal-ekonomik.','Siyasi hakla karıştırma.'),
 e(3,'Sınırlama aracını seç','Bir idari duyuru tek başına ifade özgürlüğünü olağan dönemde sınırlayan kanunun yerini tutar mı?',[['Kaynak','Anayasa 13 ancak kanun der.'],['Sonuç','İdari duyuru tek başına yeterli değildir.']],'Hayır.','Kanunilik ilkesi ilk kontrol noktasıdır.'),
 e(4,'Ölçülülüğü uygula','Bir hakkın kullanılmasına getirilen sınırlama amacın gerektirdiğinin çok ötesine geçiyorsa hangi ilke sorgulanır?',[['Amaç-araç bağı','Müdahale aşırı.'],['İlke','Ölçülülük denetlenir.']],'Ölçülülük.','Sınırlama kanunla olsa da ölçü ayrıca gerekir.'),
 e(5,'Hak öznesini oku','Anayasa bir hakkı “herkes”e tanırken soru yalnız vatandaşların yararlanabileceğini iddia ediyor. Ne yaparsın?',[['Metnin öznesi','“Herkes” vatandaşla sınırlı değildir.'],['İddiayı denetle','Ek özel koşul yoksa dar yorum yanlış.']],'Özneyi metne göre okurum.','Anayasa maddesinin sözcüğü belirleyicidir.'),
 e(5,'Ödev ile hakkı ayır','Vergi ödevi ile seçme hakkı aynı anayasal bölümde olsa da aynı tür müdür?',[['Bölüm','İkisi siyasi hak ve ödevler çerçevesindedir.'],['Nitelik','Biri mali yükümlülük, diğeri siyasal katılım hakkı.']],'Hayır.','Bölüm ortaklığı işlev eşitliği değildir.'),
 ],
 traps:[{title:'Hakları sınırsız sanma',wrong:'Temel haklar hiçbir koşulda sınırlanamaz.',right:'Anayasa 13 belirli koşullarla sınırlamaya izin verir.',body:'Kanunilik, sebep ve ölçü birlikte aranır.'},{title:'Olağanüstü hâli sınırsızlık sanma',wrong:'Olağanüstü hâlde bütün haklar gerekçesiz kaldırılır.',right:'Anayasa 15 milletlerarası yükümlülük ve durumun gerektirdiği ölçü gibi sınırlar koyar.',body:'Özel dönemin de anayasal sınırı vardır.'}],
 checkpoints:[
 {prompt:'Özel hayatın gizliliği, sosyal güvenlik ve seçme hakkını üç gruba yerleştir.',hint:'Kişi / sosyal-ekonomik / siyasi.',answer:'Özel hayat kişinin; sosyal güvenlik sosyal-ekonomik; seçme siyasi hak grubundadır.'},
 {prompt:'Olağan dönemde bir hak yalnız idari genelgeyle sınırlanabilir mi?',hint:'Anayasa 13 “ancak kanunla” der.',answer:'Hayır; olağan sınırlamada kanun gerekir ve diğer anayasal koşullar da aranır.'},
 {prompt:'Sınırlama kanunla yapılınca ölçülülük denetimi biter mi?',hint:'Kaynak ve ölçü ayrı şart.',answer:'Hayır; ölçülülük ve hak özüne dokunmama ayrıca denetlenir.'},
 {prompt:'Seçme hakkı ile vergi ödevi hangi bölümde yer alır ve işlevleri neden farklıdır?',hint:'Siyasi hak/ödev; katılım/yükümlülük.',answer:'Siyasi hak ve ödevler bölümündedir; seçme katılım hakkı, vergi mali ödevdir.'},
 ],
 simulations:[
 {title:'Sınırlamanın kaynağı',passage:'Bir idari birim, olağan dönemde temel bir hakka yalnız kurum içi duyuruyla genel ve ağır kısıtlama getirmiştir.',question:'İlk sorgulanacak anayasal koşul hangisidir?',options:[
 {text:'Kanunla sınırlama koşulu',explanation:'Anayasa 13 olağan sınırlamada kanun ister.'},{text:'İl nüfusu',explanation:'Hak sınırlamasının kaynağını belirlemez.'},{text:'Duyurunun uzunluğu',explanation:'Metin uzunluğu kanunilik sağlamaz.'},{text:'Bakan sayısı',explanation:'İlgisizdir.'},{text:'Seçim tarihi',explanation:'Somut hak sınırlaması için ilk koşul değil.'}],answer_index:0,stem_analysis:'Sınırlama aracı idari duyurudur.',critical_point:'Kanunilik ilk kontrol noktası.',takeaway:'Kanunla sınırlama koşulu aranır.'},
 {title:'Hak grubu',passage:'Bir kişiye eğitim olanağı ve sosyal güvenlik güvencesi sağlayan anayasal hükümler inceleniyor.',question:'Bu haklar hangi grupta öne çıkar?',options:[
 {text:'Yalnız siyasi haklar',explanation:'Siyasi katılım anlatılmıyor.'},{text:'Sosyal ve ekonomik haklar',explanation:'Eğitim ve sosyal güvenlik bu gruptadır.'},{text:'Yalnız devletin şekli',explanation:'Devlet biçimi konusu değildir.'},{text:'Yalnız yargı örgütü',explanation:'Kurumsal yargı düzeni anlatılmıyor.'},{text:'Seçim hakları',explanation:'Oy kullanma verilmemiş.'}],answer_index:1,stem_analysis:'Eğitim ve sosyal güvenlik örnekleri verilmiş.',critical_point:'Hakkın işlevini adından bağımsız oku.',takeaway:'Sosyal-ekonomik haklar.'},
 ],
 quizzes:[
 {question:'Seçme hakkı hangi gruptadır?',options:['Kişi','Sosyal-ekonomik','Siyasi','Yargısal'],answer_index:2,explanation:'Siyasi katılım hakkıdır.',purpose:'concept'},
 {question:'Sosyal güvenlik hangi gruptadır?',options:['Sosyal-ekonomik','Siyasi','Yasama','İdari'],answer_index:0,explanation:'Sosyal risklere karşı güvencedir.',purpose:'apply'},
 {question:'Olağan hak sınırlamasında temel araç?',options:['Kanun','Genelge','Sözlü talimat','İlan'],answer_index:0,explanation:'Anayasa 13 ancak kanunla der.',purpose:'concept'},
 {question:'Kanunla sınırlama ölçülülük denetimini kaldırır mı?',options:['Evet','Hayır','Yalnız seçimde','Yalnız ilde'],answer_index:1,explanation:'Kanunilik ve ölçülülük ayrı koşullardır.',purpose:'reason'},
 {question:'Vergi ödevi hangi anayasal bölümde?',options:['Siyasi hak ve ödevler','Yargı','Devlet şekli','Yasama'],answer_index:0,explanation:'Anayasa vergi ödevini siyasi hak ve ödevler bölümünde düzenler.',purpose:'concept'},
 ],
 finalFacts:['Hakları kişi, sosyal-ekonomik ve siyasi grupta ayır.','Anayasa 13 olağan sınırlamada kanun, ilgili sebep ve ölçü ister.','Kanunilik tek başına ölçülülük yerine geçmez.','Seçme-seçilme siyasi katılımdır.','Olağanüstü dönem sınırsız yetki demek değildir.'],
 next:{body:'Hakları düzenleyen kanun yapma sürecini yasama başlığında öğren.',topics:['Yasama']},
})
