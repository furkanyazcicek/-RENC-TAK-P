import { createKpssKnowledgeLesson as create, kpssExample as e } from '../factory.js'
export default create({
 slug:'kpss-cografya-bolgeler',subject:'Coğrafya',topic:'Bölgeler',order:1,minutes:70,
 prerequisites:[{topic:"Türkiye'nin Yer Şekilleri",why:'Dağ ve kıyı uzanışı bölgesel örüntüleri açıklar.'},{topic:'İklim ve Bitki Örtüsü',why:'Bölge karşılaştırması iklim koşullarıyla anlam kazanır.'}],
 outcomes:['Yedi coğrafi bölgenin ayırt edici genel örüntülerini söylerim.','Bölge sınırının seçilen ölçüte göre değişebileceğini açıklarım.','Bir yer için doğal, ekonomik ve idari bölge sınıflarını karıştırmam.'],
 lead:'Bölge adını ezberlemeden önce hangi ölçüte göre çizildiğini sor.',
 introduction:'Bölge, belirli bir ölçüte göre benzer özellik taşıyan alanları düşünmek için kurulan bir coğrafi sınıflamadır. Türkiye’nin yedi coğrafi bölgesi öğretim ve karşılaştırma için kullanılır; bunlar il sınırları gibi idari birimler değildir. İklim, tarım, sanayi, nüfus veya hizmet alanı ölçütü değişirse çizilen bölge sınırları da değişebilir. Bir il tek coğrafi bölge adıyla anılsa da kendi içinde farklı iklim, yükselti ve ekonomik koşullar bulunabilir.\n\nYedi bölgeyi tek kelimeyle ezberleme. Marmara’da kıtalar arası geçiş, yoğun nüfus ve sanayi bağlantısı; Ege’de dağların denize uzanışı ve kıyı-iç bağ; Akdeniz’de yaz kuraklığı, kıyı turizmi ve Torosların etkisi; İç Anadolu’da plato, karasallık ve bozkır; Karadeniz’de nem, orman ve kıyıya paralel dağlar; Doğu Anadolu’da yükselti, engebe ve sert karasal koşullar; Güneydoğu Anadolu’da yaz sıcaklığı, sulama ve tarım ilişkisi öne çıkar. Bunlar genel örüntüdür. Her bölgenin bütün noktalarında aynı ürün, aynı sıcaklık veya aynı ekonomik etkinlik olduğunu göstermez. Sınav sorusunda harita veya tabloda verilen ölçütü bölge adına üstün tut.',
 why:{question:'“Marmara sanayi bölgesi” ile “Marmara Bölgesi” neden aynı sınır olmak zorunda değil?',body:'İlki sanayi yoğunluğuna, ikincisi çok sayıda doğal ve beşerî ölçütle kurulan coğrafi sınıflamaya dayanır. Sanayi merkezleri başka bölgelere taşabilir; aynı coğrafi bölgenin içinde de sanayi yoğunluğu eşit değildir. Ölçüt değiştiğinde sınır ve yorum değişir.'},
 concepts:[
 {term:'Şekilsel bölge',body:'İklim, yer şekli, bitki örtüsü veya ekonomik özellik gibi benzerlik ölçütüyle çizilir. Ölçüt değişirse sınır değişebilir.'},
 {term:'İşlevsel bölge',body:'Bir merkez ve bu merkezin hizmet/ulaşım/etki ağıyla kurulur. Hastane hizmet alanı, liman hinterlandı veya kalkınma proje alanı örnek olabilir.'},
 {term:'İdari bölge',body:'Yasal yönetsel sınırları olan il ve ilçe gibi birimlerdir. Yedi coğrafi bölge idari yönetim basamağı değildir.'},
 {term:'Bölgesel örüntü',body:'Bölge için öne çıkan eğilimdir; her noktanın birebir aynı olması değildir. Kıyı ile iç kesim ve yükselti farkı, aynı bölge içinde çeşitlilik yaratır.'},
 ],
 quickFacts:['Türkiye yedi coğrafi bölgeyle de incelenir.','Coğrafi bölge idari birim değildir.','Bölge sınırı ölçüte göre değişir.','İşlevsel bölgede etki ağı önemlidir.','Genel örüntü her nokta için kesin kural değildir.','Haritadaki lejant bölge adından önceliklidir.'],
 table:{title:'Yedi bölgede ayırt edici ilişki',columns:['Bölge','Öne çıkan ilişki','Genelleme sınırı'],rows:[
 ['Marmara','Geçiş, pazar ve sanayi yoğunluğu','Her ilçesi sanayi alanı değildir.'],
 ['Ege','Dağların denize uzanışı, kıyı-iç bağlantı','Bütün iç kesim kıyı iklimi taşımaz.'],
 ['Akdeniz','Yaz kuraklığı, ılıman kıyı, Toroslar','Yüksek Toroslar kıyı kadar ılık değildir.'],
 ['İç Anadolu','Plato, karasallık, bozkır','Bütün alan aynı yükselti/yağışta değil.'],
 ['Karadeniz','Nemli kıyı, orman, paralel dağlar','İç kesimde nem ve yükselti değişir.'],
 ['Doğu Anadolu','Yüksek ve engebeli alan, sert kış','Yerel vadiler farklı koşul gösterebilir.'],
 ['Güneydoğu Anadolu','Sıcak yaz, tarım ve sulama bağlantısı','Sulama bütün alanda aynı değildir.']],caption:'Bölge adı bir başlangıçtır; sorunun verdiği yerel kanıt sonucu belirler.'},
 method:{title:'Bölge sorusunda ölçütü bul',intro:'Harita veya cümlede hangi özelliğin sınıflandırıldığını sor.',steps:[
 {title:'Başlığı ve lejantı oku',body:'İklim mi, tarım mı, nüfus mu gösteriliyor?'},
 {title:'Doğal ve beşerî etkileri ayır',body:'Dağ ve yağış ile sanayi ve göç farklı nedenlerdir.'},
 {title:'Bölgesel eğilimi kur',body:'Öne çıkan örüntüyü haritadaki veriye bağla.'},
 {title:'Kesin yargıyı sınırla',body:'“Her yerde”, “yalnızca” gibi ifadeleri yerel farklılıkla denetle.'}],takeaway:'Bölge, veriyi düzenleme aracıdır; değişmez doğa yasası değildir.'},
 examples:[
 e(1,'Yedi bölgeyi ayır','Türkiye’nin yedi coğrafi bölgesi idari yönetim basamağı mıdır?',[['Ölçütü seç','Coğrafi bölge doğal ve beşerî benzerliklerle oluşturulur.'],['Sonucu ver','İl ve ilçe gibi idari basamak değildir.']],'Hayır.','Coğrafi ve idari sınır aynı şey değildir.'),
 e(2,'Karadeniz ipucu','Nemli kıyı, orman ve kıyıya paralel dağlar hangi bölgenin genel örüntüsüdür?',[['İpuçlarını birleştir','Yıl boyu nem, orman ve paralel dağlar birlikte verilmiş.'],['Bölgeyi söyle','Karadeniz Bölgesi.']],'Karadeniz.','Üç ipucunu bir arada kullan.'),
 e(3,'Ege uzanışı','Dağların denize daha dik uzandığı kıyıda iç kesimle bağlantı nasıl olur?',[['Topoğrafyayı oku','Dağlar arası vadiler denize açılır.'],['Sonucu bağla','Kıyı-iç ulaşım görece kolaylaşır.']],'Kıyı-iç bağlantı kolaylaşır.','Bu Ege için genel örüntüdür.'),
 e(4,'İklim farkını sınırla','Akdeniz Bölgesi’nin kıyısı yazın sıcakken yüksek Toros kesimleri aynı sıcaklıkta mıdır?',[['Yükselti etkisi','Yükseldikçe sıcaklık genelde azalır.'],['Sonuç','Aynı bölge içinde belirgin fark olabilir.']],'Hayır.','Bölge etiketi yerel yükseltiyi silmez.'),
 e(5,'İşlevsel bölgeyi tanı','Bir hastanenin çevre illere hizmet verdiği alan hangi bölge fikrini anlatır?',[['Merkezi bul','Hastane hizmet merkezidir.'],['Ağı belirle','Hizmet erişimi merkez çevresinde işlevsel alan kurar.']],'İşlevsel bölge.','Sınır erişim ağıyla değişebilir.'),
 e(5,'Ölçüt değişince sınır','İklim bölgeleri ile sanayi bölgelerinin sınırları neden çakışmak zorunda değildir?',[['Ölçütleri ayır','İlki iklim verisi, ikincisi ekonomik yoğunluk.'],['Sonuç','Farklı veri farklı mekânsal sınır üretir.']],'Ölçütleri farklıdır.','Her bölge haritasını başlığıyla oku.'),
 ],
 traps:[{title:'Yedi bölgeyi idari birim sanma',wrong:'Coğrafi bölgelerin kendi valisi ve ayrı yönetimi vardır.',right:'Yönetim il, ilçe gibi idari birimlerle kurulur.',body:'Coğrafi sınıflama yönetim sınırı değildir.'},{title:'Bölge özelliğini mutlaklaştırma',wrong:'Karadeniz Bölgesi’nin her yeri aynı yağışı alır.',right:'Kıyı-iç ve yükselti farkları yağışı değiştirir.',body:'Genel örüntü yerel değişkenliği dışlamaz.'}],
 checkpoints:[
 {prompt:'Türkiye’nin yedi coğrafi bölgesi ile il sınırları neden aynı türden değildir?',hint:'Biri coğrafi sınıflama, diğeri yönetim birimi.',answer:'Coğrafi bölgeler benzerliğe, iller yasal idari sınıra dayanır.'},
 {prompt:'Yüksek Toroslar ile Akdeniz kıyısını aynı iklim koşulunda saymak neden hatalı?',hint:'Yükselti ve kıyı etkisini ayır.',answer:'Yükselti sıcaklığı ve yağışı değiştirebilir; aynı bölge içinde farklı iklim koşulları vardır.'},
 {prompt:'Liman hinterlandı doğal mı işlevsel bölgeye daha yakındır?',hint:'Merkez ve etki alanı.',answer:'İşlevsel bölge; limanın iç bağlantı ve ticaret ağıyla kurulur.'},
 {prompt:'Bir harita sanayi dağılışını gösterirken sadece coğrafi bölge adından kesin sonuç çıkarabilir misin?',hint:'Lejanttaki göstergeyi oku.',answer:'Hayır; sanayi yoğunluğu bölge içinde eşit değildir. Harita verisi gerekir.'},
 ],
 simulations:[
 {title:'Bölge ölçütünü ayır',passage:'İki haritadan biri Türkiye’de yıllık yağışı, diğeri sanayi kuruluşlarının yoğunluğunu göstermektedir. Bölge sınırları tam olarak örtüşmemektedir.',question:'Bu durumun temel açıklaması nedir?',options:[
 {text:'Haritalardan biri zorunlu olarak yanlıştır.',explanation:'Farklı ölçütler farklı sınır oluşturabilir.'},{text:'Bölge sınırları seçilen ölçüte göre değişir.',explanation:'Yağış ve sanayi farklı dağılış gösterir.'},{text:'Sanayi yalnız yağışa bağlıdır.',explanation:'Sanayi çok etmenlidir.'},{text:'Türkiye’de coğrafi bölge yoktur.',explanation:'Farklı sınıflamalar olması bölge kavramını geçersiz kılmaz.'},{text:'İl sınırları iklimi belirler.',explanation:'İdari sınır doğal iklim sınırı değildir.'}],answer_index:1,stem_analysis:'İki harita farklı değişkenleri gösterir.',critical_point:'Ölçüt değişince bölge sınırı değişebilir.',takeaway:'Bölgeyi haritanın amacına göre yorumla.'},
 {title:'Bölge içindeki farklılık',passage:'Bir bölgede deniz kıyısı ile 2000 metre yüksek bir dağ yerleşimi aynı coğrafi bölge içinde kalmaktadır.',question:'Hangisi güvenilir çıkarımdır?',options:[
 {text:'İki yerin sıcaklığı her gün aynıdır.',explanation:'Yükselti farkı yok sayılmıştır.'},{text:'İki yerin tarım ürünleri kesin aynıdır.',explanation:'Yerel iklim farklı olabilir.'},{text:'Coğrafi bölge içinde farklı doğal koşullar görülebilir.',explanation:'Yükselti ve kıyı etkisi yerel farklılık üretir.'},{text:'Bölgenin idari sınırı değişmiştir.',explanation:'İdari sınır hakkında bilgi yoktur.'},{text:'Dağ yerleşiminde mutlaka sanayi yoktur.',explanation:'Ekonomik işlev hakkında kanıt verilmemiştir.'}],answer_index:2,stem_analysis:'Aynı bölge içinde yükselti ve kıyı konumu farklıdır.',critical_point:'Genel bölge özelliği bütün noktalarda aynı değildir.',takeaway:'Yerel kanıtı bölge etiketinden üstün tut.'},
 ],
 quizzes:[
 {question:'Türkiye’nin coğrafi bölge sayısı kaçtır?',options:['5','6','7','8'],answer_index:2,explanation:'Yaygın coğrafi sınıflamada yedi bölge kullanılır.',purpose:'concept'},
 {question:'Coğrafi bölge idari birim midir?',options:['Evet','Hayır','Yalnız kıyıda','Yalnız şehirde'],answer_index:1,explanation:'İl ve ilçe idari birimdir; coğrafi bölge sınıflamadır.',purpose:'concept'},
 {question:'Dağların kıyıya daha dik uzandığı bölge?',options:['Ege','Karadeniz','Doğu Anadolu','İç Anadolu'],answer_index:0,explanation:'Ege kıyılarında uzanış kıyı-iç bağlantıyı kolaylaştırır.',purpose:'apply'},
 {question:'Hastane hizmet alanı hangi bölge türüdür?',options:['İşlevsel','Sadece iklim','İdari il','Jeolojik'],answer_index:0,explanation:'Bir merkez etrafında hizmet ağı kurulur.',purpose:'reason'},
 {question:'Bölge sınırını hangisi değiştirebilir?',options:['Yalnız isim','Seçilen ölçüt','Harita rengi','Yalnız saat'],answer_index:1,explanation:'Farklı ölçütler farklı bölge sınırları oluşturur.',purpose:'reason'},
 ],
 finalFacts:['Bölge sınırı ölçüte göre değişir.','Yedi coğrafi bölge idari yönetim basamağı değildir.','Marmara geçiş ve sanayi; Ege kıyı-iç bağlantı; Akdeniz yaz kuraklığı.','İç Anadolu plato/bozkır; Karadeniz nem/orman; Doğu Anadolu yükselti; Güneydoğu Anadolu sıcak yaz ve sulama.','Genel örüntüyü her noktaya kesin kural yapma.'],
 next:{body:'Bölgeler arasındaki bağlantının ülkeye kazandırdığı jeopolitik değeri incele.',topics:["Türkiye'nin Jeopolitik Konumu"]},
})
