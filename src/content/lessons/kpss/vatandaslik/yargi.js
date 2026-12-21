import { createKpssKnowledgeLesson as create, kpssExample as e } from '../factory.js'
export default create({
 slug:'kpss-vatandaslik-yargi',subject:'Vatandaşlık',topic:'Yargı',order:7,minutes:70,
 prerequisites:[{topic:'Yürütme (Cumhurbaşkanı)',why:'Yargının yürütme işlem ve kararlarından bağımsızlığını anlamak gerekir.'}],
 outcomes:['Bağımsızlık ve tarafsızlık güvencelerini açıklarım.','Adli, idari ve anayasal denetim işlevlerini ayırırım.','Yargıtay, Danıştay, AYM, Uyuşmazlık Mahkemesi ve Sayıştay görevlerini karıştırmam.'],
 lead:'Önce uyuşmazlığın türünü bul; sonra ilgili yargı kolu ve kurumu seç.',
 introduction:'Anayasa madde 9 yargı yetkisinin Türk Milleti adına bağımsız ve tarafsız mahkemelerce kullanılacağını söyler. Bağımsızlık, hâkime dışarıdan emir ve talimat verilememesi; tarafsızlık, uyuşmazlığın taraflarına eşit mesafe ve ön yargısız değerlendirme gerektirir. Anayasa 138 hâkimlerin Anayasa, kanun ve hukuka uygun vicdani kanaatleriyle hüküm verdiğini; yasama, yürütme ve idarenin mahkeme kararlarına uymak zorunda olduğunu düzenler. Yargı kararı, yönetimin uygun gördüğü ölçüde uygulanacak bir öneri değildir.\n\nYargı kollarını uyuşmazlığın niteliğiyle ayır. Adli yargı özel hukuk ve ceza uyuşmazlıklarının temel yoludur; Yargıtay adliye mahkemelerinin belirli kararları için son inceleme merciidir. İdari yargı idarenin kamu gücüyle yaptığı işlem ve eylemlerin hukuk denetiminde öne çıkar; Danıştay idari mahkemelerin belirli kararları için son inceleme merciidir. Anayasa Mahkemesi kanun, olağan Cumhurbaşkanlığı kararnamesi ve TBMM İçtüzüğü gibi normların Anayasa’ya uygunluğunu denetler; belirli koşullarda bireysel başvuruları da karara bağlar. Uyuşmazlık Mahkemesi adli ve idari yargı mercileri arasındaki görev ve hüküm uyuşmazlıklarını çözer. Sayıştay TBMM adına kamu hesaplarını denetler ve hesap işlemlerini hükme bağlar; onu her özel hukuk uyuşmazlığının temyiz yeri sanma.',
 why:{question:'Hâkim kararı yürütme organınca değiştirilebilir mi?',body:'Anayasa 138 yasama, yürütme ve idarenin mahkeme kararlarına uymasını zorunlu kılar; bu organlar kararları değiştiremez veya yerine getirilmesini geciktiremez. Bağımsız yargı, kararın başka güç tarafından keyfî biçimde yeniden yazılmamasını gerektirir.'},
 concepts:[
 {term:'Bağımsız ve tarafsız mahkeme',body:'Karar dış talimata değil hukuka ve dosyaya dayanır. Tarafsızlık tarafların kimliğine göre yön değiştirmemeyi gerektirir.'},
 {term:'Adli ve idari yargı',body:'Adli yargıda özel hukuk/ceza; idari yargıda kamu gücü kaynaklı idari uyuşmazlıklar öne çıkar. Son inceleme mercileri sırasıyla Yargıtay ve Danıştaydır.'},
 {term:'Anayasa Mahkemesi',body:'Normların Anayasa’ya uygunluğunu denetler ve bireysel başvuruları anayasal koşullarla karara bağlar. Her dava için olağan temyiz mercii değildir.'},
 {term:'Uyuşmazlık Mahkemesi ve Sayıştay',body:'İlki adli-idari görev/hüküm uyuşmazlığı; ikincisi kamu hesabı ve mali denetim göreviyle ilişkilidir.'},
 ],
 quickFacts:['Yargı bağımsız ve tarafsız mahkemelerdedir.','Hâkime emir/talimat verilemez.','Yargıtay adli, Danıştay idari son inceleme.','AYM norm denetimi ve bireysel başvuru.','Uyuşmazlık Mahkemesi adli-idari görev/hüküm çatışması.','Sayıştay kamu hesabı denetimi.'],
 table:{title:'Kurumu sorunun türüyle eşleştir',columns:['İpucu','Kurum / yol','Karıştırma'],rows:[
 ['Adliye mahkemesi kararı','Yargıtay son inceleme','Her dava doğrudan Yargıtaydan başlamaz.'],
 ['İdari mahkeme kararı','Danıştay son inceleme','Yargıtayla karıştırma.'],
 ['Kanun/CBK anayasa denetimi','Anayasa Mahkemesi','Olağan temyiz değil.'],
 ['Adli-idari görev uyuşmazlığı','Uyuşmazlık Mahkemesi','Davanın esasını her durumda çözmez.'],
 ['Kamu gelir-gider hesabı','Sayıştay','Özel hukuk temyizi değildir.']],caption:'“Hangi kurum?” sorusunu uyuşmazlığın türü belirler.'},
 method:{title:'Yargı yolunu seç',intro:'Metindeki işlemi ve mahkemeyi sırayla tanı.',steps:[
 {title:'Uyuşmazlığın kaynağını bul',body:'Özel hukuk/ceza mı, idari kamu gücü mü, norm denetimi mi?'},
 {title:'İlk ilgili alanı belirle',body:'Adli, idari veya anayasal denetim.'},
 {title:'Son inceleme kurumunu eşleştir',body:'Yargıtay, Danıştay veya AYM görevi.'},
 {title:'Görev çatışması varsa ayır',body:'Adli-idari görev/hüküm uyuşmazlığı için Uyuşmazlık Mahkemesi.'}],takeaway:'İsim ezberi yerine uyuşmazlık türünden kuruma git.'},
 examples:[
 e(1,'Adli son inceleme','Adliye mahkemelerinin kanunun bıraktığı kararları için son inceleme mercii?',[[ 'Yargı kolu','Adli yargı.' ],['Kurumu eşle','Yargıtay.']],'Yargıtay.','Danıştay idari yargıdadır.'),
 e(2,'İdari son inceleme','Bir idare mahkemesi kararının kanuni son inceleme mercii?',[[ 'Yargı kolu','İdari yargı.' ],['Kurumu eşle','Danıştay.']],'Danıştay.','Her idari işlem otomatik Danıştayda ilk derece görülmez.'),
 e(3,'Norm denetimi','Bir kanunun Anayasaya uygunluğu hangi kurumun denetim alanındadır?',[['İşlemi tanı','Kanun normunun anayasal denetimi.'],['Kurumu seç','Anayasa Mahkemesi.']],'AYM.','Bu sıradan bir sözleşme davası değildir.'),
 e(4,'Görev uyuşmazlığı','Adli ve idari yargı mercileri görev konusunda çatışıyor. Hangi kurum?',[['Çatışmayı adlandır','İki yargı kolu arasında görev uyuşmazlığı.'],['Kurumu seç','Uyuşmazlık Mahkemesi.']],'Uyuşmazlık Mahkemesi.','Yargıtay-Danıştay ayrımını aşan görev sorusudur.'),
 e(5,'Mali denetim','Kamu idaresinin gelir ve gider hesaplarını TBMM adına denetleyen kurum?',[['Görevi tanı','Kamu hesaplarının mali denetimi.'],['Kurumu seç','Sayıştay.']],'Sayıştay.','Özel hukuk temyiz mahkemesi değildir.'),
 e(5,'Mahkeme kararına uyma','Bir idari organ kesinleşmiş mahkeme kararını kendi tercihiyle değiştiriyor. Hangi anayasal ilke ihlal edilir?',[['Maddeyi anımsa','Anayasa 138 mahkeme kararlarına uyma yükümlülüğü koyar.'],['Sonuç','İdare kararı değiştiremez veya uygulamayı geciktiremez.']],'Yargı bağımsızlığı ve karara uyma.','İdari uygunluk yargı kararını ortadan kaldırmaz.'),
 ],
 traps:[{title:'AYM’yi her davanın temyizi sanma',wrong:'Her mahkeme kararına doğrudan AYM’ye temyiz edilir.',right:'AYM’nin bireysel başvuru ve norm denetimi ayrı anayasal koşullara bağlıdır.',body:'Olağan kanun yolu ile bireysel başvuruyu ayır.'},{title:'Yargıtay ve Danıştayı karıştırma',wrong:'İdari mahkemenin son incelemesi Yargıtaydadır.',right:'İdari yargı için Danıştay, adli yargı için Yargıtay öne çıkar.',body:'Uyuşmazlığın kaynağını ilk satırda yaz.'}],
 checkpoints:[
 {prompt:'Adli ve idari yargının son inceleme mercilerini ayrı yaz.',hint:'Yargıtay-Danıştay.',answer:'Adli: Yargıtay; idari: Danıştay.'},
 {prompt:'Bir kanunun Anayasaya uygunluğunu hangi kurum denetler?',hint:'Norm denetimi.',answer:'Anayasa Mahkemesi.'},
 {prompt:'Adli ile idari mahkeme arasında görev çatışması varsa hangi kurum karar verir?',hint:'İki yargı kolunun adı.',answer:'Uyuşmazlık Mahkemesi.'},
 {prompt:'Yürütme organı mahkeme kararını değiştirebilir veya uygulanmasını geciktirebilir mi?',hint:'Anayasa 138.',answer:'Hayır; mahkeme kararına uymak zorundadır.'},
 {prompt:'Bir kamu kurumunun gelir ve gider hesaplarını TBMM adına denetleyen kurum hangisidir? Bu kurumu adli yargı temyiz merciiyle karıştırma.',hint:'Mali hesap denetimi ve Anayasa 160.',answer:'Sayıştay. Adli yargıda son inceleme mercii Yargıtaydır; iki kurumun görevi farklıdır.'},
 ],
 simulations:[
 {title:'Görev uyuşmazlığı',passage:'Adli ve idari yargı mercileri aynı uyuşmazlıkta görevli yargı kolu konusunda farklı karar vermiştir.',question:'Bu çatışmayı çözme görevi hangi kurumdadır?',options:[
 {text:'Uyuşmazlık Mahkemesi',explanation:'Adli-idari görev/hüküm uyuşmazlıklarını çözer.'},{text:'Sayıştay',explanation:'Kamu hesap denetimi ve mali hüküm görevi vardır.'},{text:'TBMM',explanation:'Yasama organıdır.'},{text:'Yargıtay tek başına',explanation:'Adli yargı son inceleme; kollar arası çatışma ayrı.'},{text:'Valilik',explanation:'Yargı organı değildir.'}],answer_index:0,stem_analysis:'İki yargı kolu arasında görev çatışması var.',critical_point:'Kollar arası uyuşmazlık özel mahkemede.',takeaway:'Uyuşmazlık Mahkemesi.'},
 {title:'Mahkeme kararına uyma',passage:'Bir kamu kurumu, verilen mahkeme kararını uygun bulmadığı için hükmü değiştirerek uygulamayı planlamaktadır.',question:'Anayasa 138’e göre hangi değerlendirme doğrudur?',options:[
 {text:'İdare kararı serbestçe değiştirir.',explanation:'Anayasa 138 buna izin vermez.'},{text:'İdare mahkeme kararına uymalıdır.',explanation:'Yasama/yürütme/idare kararı değiştiremez, geciktiremez.'},{text:'Mahkeme kararı yalnız tavsiyedir.',explanation:'Bağlayıcıdır.'},{text:'TBMM her somut hükmü yeniden yazar.',explanation:'Yargı yetkisine müdahale olur.'},{text:'Hâkime bakan talimat verir.',explanation:'Yargı bağımsızlığına aykırıdır.'}],answer_index:1,stem_analysis:'Kurum mahkeme hükmünü değiştirmek istiyor.',critical_point:'Karara uyma zorunluluğu.',takeaway:'Karar değiştirilemez veya uygulaması geciktirilemez.'},
 ],
 quizzes:[
 {question:'Yargı yetkisini kim kullanır?',options:['Bağımsız ve tarafsız mahkemeler','Bakanlar Kurulu','Valiler','TBMM komisyonu'],answer_index:0,explanation:'Anayasa 9.',purpose:'concept'},
 {question:'Adli yargı son inceleme mercii?',options:['Danıştay','Yargıtay','Sayıştay','TBMM'],answer_index:1,explanation:'Anayasa 154.',purpose:'apply'},
 {question:'İdari yargı son inceleme mercii?',options:['Yargıtay','Danıştay','Valilik','Belediye'],answer_index:1,explanation:'Anayasa 155.',purpose:'apply'},
 {question:'Kanunların anayasa denetimi?',options:['AYM','Sayıştay','Belediye','Valilik'],answer_index:0,explanation:'Anayasa 148.',purpose:'concept'},
 {question:'Adli-idari görev çatışması?',options:['Yargıtay','Danıştay','Uyuşmazlık Mahkemesi','TBMM'],answer_index:2,explanation:'Anayasa 158.',purpose:'reason'},
 ],
 finalFacts:['Yargı bağımsız ve tarafsız mahkemelerde.','Hâkime emir ve talimat verilemez.','Yargıtay adli, Danıştay idari son inceleme.','AYM norm denetimi ve bireysel başvuru.','Uyuşmazlık Mahkemesi adli-idari görev/hüküm çatışması.','Sayıştay kamu hesabı denetler.'],
 next:{body:'Yargı denetiminin konusu olan idari işlem ve örgütlenmeyi incele.',topics:['İdare Hukukuna Giriş ve Türk İdari Teşkilatı']},
})
