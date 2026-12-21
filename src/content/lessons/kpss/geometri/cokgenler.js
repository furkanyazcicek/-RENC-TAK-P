import { createKpssMathLesson } from '../matematik/factory.js'
const e=(n,title,prompt,steps,answer,takeaway)=>({title:'Seviye '+n+' · '+title,prompt,steps:steps.map(([title,body])=>({title,body})),answer,takeaway})
export default createKpssMathLesson({
 slug:'kpss-geometri-cokgenler',subject:'Geometri',topic:'Çokgenler',order:3,minutes:75,
 prerequisites:[{topic:'Üçgenler',why:'Çokgenler üçgenlere ayrılarak açı ve alan ilişkileri kurulur.'}],
 outcomes:['n kenarlı çokgenin açı toplamını hesaplarım.','Dörtgenlerin köşegen ve açı özelliklerini ayırırım.','Paralelkenar, dikdörtgen, kare, eşkenar dörtgen ve yamuk alanlarını doğru yükseklikle bulurum.'],
 lead:'Çokgeni üçgene ayır; dörtgende özel şekil işaretlerini ayrıca denetle.',
 diagram: { image_url: '/lesson-assets/kpss-geometri/besgen.svg', title: 'Beşgeni üç üçgene ayır', caption: 'Bir köşeden çizilen iki köşegen beşgeni 3 üçgene böler: iç açı toplamı 3×180° = 540°.', alt: 'A B C D E beşgeni; A noktasından C ve D noktalarına çizilen köşegenler üç üçgen oluşturuyor.' },
 introduction:'Çokgen, doğru parçalarıyla sınırlanmış kapalı bir şekildir. Bir köşeden çizilen köşegenler, n kenarlı çokgeni n−2 üçgene ayırır; iç açılar toplamı (n−2)×180° olur. Dış açıları aynı yönde birer kez dolaşırsan toplam 360°dir. Düzgün çokgende tüm kenarlar ve iç açılar eşittir; yalnız eş kenar veya yalnız eş açı bilgisi her dörtgende kare sonucunu vermez.\n\nDörtgen ailesinde özellikler iç içedir: kare hem dikdörtgen hem eşkenar dörtgen hem paralelkenardır. Her paralelkenarın karşılıklı kenarları ve açıları eşittir, köşegenleri birbirini ortalar. Dikdörtgende köşegenler ayrıca eşittir; eşkenar dörtgende dik kesişir. Yamukta yalnız bir karşılıklı kenar çifti paralel kabul edilir. Alan sorusunda yüksekliği eğik kenarla karıştırma: yükseklik tabanlara dik uzaklıktır. Çizimde benzer görünen iki şeklin farklı kuralları olabilir; verilen işareti esas al.',
 why:{question:'İç açı toplamında neden n−2 kullanılır?',body:'Bir köşeden bütün uygun köşegenler çizildiğinde köşedeki açıdan başlayarak iç bölge n−2 üçgene bölünür. Her üçgen 180° katkı verir. Örneğin beşgende üç üçgen ve toplam 540° vardır.'},
 concepts:[
 {term:'Çokgen açıları',body:'n≥3 için iç açı toplamı (n−2)×180°dir. Düzgün çokgende tek iç açı bu toplamın n’ye bölümüdür; tek dış açı 360°/n olur.'},
 {term:'Paralelkenar ailesi',body:'Karşılıklı kenarlar paralel ve eş, köşegenler birbirini ortalar. Dikdörtgende bütün açılar 90° ve köşegenler eş; eşkenar dörtgende bütün kenarlar eş; kare ikisinin ortak özel hâlidir.'},
 {term:'Yamuk ve alan',body:'Yamukta paralel iki kenara taban denir. Alan=(alt taban+üst taban)×yükseklik/2. Paralelkenar alanı taban×yüksekliktir.'},
 {term:'Köşegen',body:'Bir çokgende komşu olmayan iki köşeyi birleştirir. n kenarlı dışbükey çokgenin köşegen sayısı n(n−3)/2. Her köşeden n−3 köşegen çıkar; iki uçtan sayıldığı için ikiye bölünür.'},
 ],
 quickFacts:['İç açı toplamı (n−2)×180°.','Dış açılar toplamı 360°.','Düzgün çokgende bir dış açı 360°/n.','Paralelkenar alanı taban×dik yükseklik.','Yamuk alanı (tabanlar toplamı)×yükseklik/2.','Her kare dikdörtgendir; her dikdörtgen kare değildir.'],
 method:{title:'Çokgende hangi bağıntıyı seçeceğim?',intro:'Şeklin özel adından önce verilen koşulları oku.',checks:[
 {question:'Kenar sayısı ve açı mı soruluyor?',yes:'Üçgenlere ayırıp (n−2)×180° kullan.',no:'Dörtgenin paralel, dik ve eş kenar işaretlerini incele.'},
 {question:'Alan mı soruluyor?',yes:'Tabanı ve ona dik yüksekliği işaretle.',no:'Köşegen veya açı ilişkisini seç.'},
 {question:'Düzgün çokgen mi verilmiş?',yes:'Eş açı ve kenar koşullarını kullan; dış açı 360°/n.',no:'Tek açıyı toplamı n’ye bölerek bulma.'},
 ],takeaway:'“Düzgün” sözcüğü yoksa iç açıların eşit olduğunu varsayma.'},
 formula:{title:'Açı ve alan',latex:'S=(n-2)\\cdot180^\\circ,\\qquad A_{yamuk}=\\frac{(a+b)h}{2}',meaning:'Açı toplamında n kenar sayısı; alan için h tabanlara dik uzaklıktır.',variables:[{symbol:'n',meaning:'Kenar sayısı'},{symbol:'h',meaning:'Dik yükseklik'}]},
 examples:[
 e(1,'Beşgen açısı','Bir beşgenin iç açıları toplamı kaç derecedir?',[['Üçgen sayısı','5−2=3.'],['Topla','3×180=540°.']],'540°.','Düzgün olmasa da toplam değişmez.'),
 e(1,'Dış açı toplamı','Dışbükey bir yedigenin dış açıları aynı yönde birer kez alınıyor. Toplam?',[['Tam dönüşü düşün','Çevre boyunca yön bir tur döner.'],['Sonuç','Toplam 360°.']],'360°.','Kenar sayısından bağımsızdır.'),
 e(2,'Düzgün sekizgen iç açısı','Düzgün sekizgenin bir iç açısı kaçtır?',[['Toplam','(8−2)×180=1080°.'],['Sekize böl','1080/8=135°.']],'135°.','Eş açılara bölme yalnız düzgün çokgende.'),
 e(2,'Dış açıdan kenar sayısı','Düzgün çokgenin bir dış açısı 30° ise kenar sayısı?',[['Dış toplam','360°.'],['Eş dış açılara böl','360/30=12.']],'12.','İç açıyı 30° sanma.'),
 e(3,'Paralelkenar alanı','Tabanı 10 cm, bu tabana ait yüksekliği 6 cm olan paralelkenarın alanı?',[['İlişkiyi seç','Alan=taban×yükseklik.'],['Çarp','10×6=60 cm².']],'60 cm².','Eğik kenar uzunluğu yükseklik değildir.'),
 e(3,'Yamuk alanı','Paralel tabanları 8 ve 14 cm, yüksekliği 5 cm olan yamuğun alanı?',[['Tabanları topla','8+14=22.'],['Yükseklikle çarp ve böl','22×5/2=55.']],'55 cm².','Taban ortalaması×yükseklik de aynı sonucu verir.'),
 e(4,'Köşegen sayısı','Altıgenin köşegen sayısı kaçtır?',[['Formülü kur','n(n−3)/2.'],['Yerine koy','6×3/2=9.']],'9.','Kenarları köşegen sayma.'),
 e(4,'Kare köşegeni','Bir karenin kenarı 5 cm. Köşegeni kaç cm?',[['Dik üçgeni kur','Kenarlar 5,5; köşegen hipotenüs.'],['Pisagor','d²=25+25=50 ⇒ d=5√2.']],'5√2 cm.','Köşegen iki dik kenarı birleştirir.'),
 e(5,'Paralelkenarda açı','Paralelkenarın bir iç açısı 70°. Komşu iç açısı kaçtır?',[['Komşu ilişkisi','Paralelkenarda komşular bütünlerdir.'],['Çıkar','180−70=110°.']],'110°.','Karşı açılar eşittir; komşular eşit olmayabilir.'),
 e(5,'Alanla yükseklik bul','Alanı 84 cm² ve tabanı 12 cm olan paralelkenarın o tabana ait yüksekliği?',[['Formülü ters kur','84=12h.'],['Çöz','h=7 cm.']],'7 cm.','İstenen eğik kenar değil dik yüksekliktir.'),
 ],
 traps:[{title:'Eğik kenarı yükseklik sanma',wrong:'Paralelkenarın yan kenarını tabanla çarpmak.',right:'Tabana dik uzaklığı çarp.',body:'Alan seçilen tabana göre yükseklik ister.'},{title:'Düzgünlük varsayma',wrong:'Altıgenin her iç açısı 120°dir.',right:'Bu yalnız düzgün altıgende kesinleşir.',body:'Sıradan altıgende yalnız iç açı toplamı sabittir.'}],
 checkpoints:[
 {prompt:'Dokuzgenin iç açıları toplamı kaçtır?',hint:'n−2 üçgen.',answer:'7×180=1260°.'},
 {prompt:'Düzgün ongenin bir dış açısı kaçtır?',hint:'360/n.',answer:'36°.'},
 {prompt:'Tabanı 9, yüksekliği 4 olan paralelkenarın alanı?',hint:'Dik yükseklik.',answer:'36 birim².'},
 {prompt:'Tabanları 6 ve 10, yüksekliği 3 olan yamuğun alanı?',hint:'Taban ortalaması×yükseklik.',answer:'(6+10)×3/2=24 birim².'},
 {prompt:'Düzgün sekizgenin bir dış açısı 45° ise bir iç açısı kaçtır?',hint:'Komşu iç-dış toplamı 180°.',answer:'135°.'},
 {prompt:'Bir paralelkenarın bir açısı 65° ise karşısındaki ve komşusundaki açıları ayrı ayrı bul. Bu iki farklı ilişkiyi aynı sanma.',hint:'Karşı açılar eşit, komşu açılar bütünler.',answer:'Karşı açı 65°, komşu açı 180−65=115°dir. Toplamı ve konumları denetle.'},
 ],
 simulation:{title:'Düzgün çokgende kenar sayısı',passage:'Bir düzgün çokgende bir iç açı 150°dir.',question:'Bu çokgen kaç kenarlıdır?',options:[
 {text:'6',explanation:'Altıgende dış açı 60° olur.'},{text:'8',explanation:'Sekizgende dış açı 45° olur.'},{text:'10',explanation:'Bu durumda dış açı 36° olur.'},{text:'12',explanation:'Dış açı 180−150=30°; 360/30=12.'},{text:'15',explanation:'Dış açı 24° olur.'}],answer_index:3,stem_analysis:'İç açıdan komşu dış açıyı çıkar.',critical_point:'Dış açılar toplamı 360°.',takeaway:'12 kenar.'},
 simulations:[{title:'Yamukta yükseklik',passage:'Bir yamuğun paralel tabanları 7 ve 13 cm, alanı 50 cm²dir.',question:'Yüksekliği kaç cm’dir?',options:[
 {text:'4',explanation:'Taban toplamını yanlış yarıya indirir.'},{text:'5',explanation:'50=(7+13)h/2=10h ⇒ h=5.'},{text:'7',explanation:'Kısa tabanı yükseklik sanır.'},{text:'10',explanation:'Taban ortalamasını sonuç sanır.'},{text:'20',explanation:'Taban toplamıdır.'}],answer_index:1,stem_analysis:'Alan ve tabanlar verildi; yükseklik ters işlemle bulunur.',critical_point:'Taban ortalaması 10 cm.',takeaway:'Yükseklik 5 cm.'}],
 quizzes:[
 {question:'Dörtgenin iç açı toplamı kaçtır?',options:['180','270','360','540'],answer_index:2,explanation:'(4−2)×180=360°.',purpose:'concept'},
 {question:'Düzgün altıgenin bir dış açısı?',options:['30','45','60','120'],answer_index:2,explanation:'360/6=60°.',purpose:'apply'},
 {question:'Kenarları 4 ve 6 olan dikdörtgenin alanı?',options:['10','20','24','48'],answer_index:2,explanation:'4×6=24.',purpose:'apply'},
 {question:'Paralelkenarda karşı açı ilişkisi?',options:['Eşit','Tümler','Toplam 90','İlişkisiz'],answer_index:0,explanation:'Karşı açılar eşittir.',purpose:'concept'},
 {question:'n kenarlı dışbükey çokgenin köşegen sayısı?',options:['n−2','n(n−3)/2','n²','360/n'],answer_index:1,explanation:'Her köşeden n−3 çizilir; her köşegen iki kez sayılır.',purpose:'reason'},
 ],
 finalFacts:['Çokgen iç açı toplamı (n−2)×180°.','Dış açıların toplamı 360°.','Düzgün çokgende eşlik verilir; sıradan çokgende verilmez.','Paralelkenar alanı taban×yükseklik.','Yamuk alanı taban ortalaması×yükseklik.','Kare, dikdörtgen ve eşkenar dörtgen özelliklerini birlikte taşır.'],
 next:{body:'Düz kenarlardan sonra çemberde yarıçap, yay ve daire alanını kur.',topics:['Çember ve Daire']},
})
