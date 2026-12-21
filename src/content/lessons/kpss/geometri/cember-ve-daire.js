import { createKpssMathLesson } from '../matematik/factory.js'
const e=(n,title,prompt,steps,answer,takeaway)=>({title:'Seviye '+n+' · '+title,prompt,steps:steps.map(([title,body])=>({title,body})),answer,takeaway})
export default createKpssMathLesson({
 slug:'kpss-geometri-cember-ve-daire',subject:'Geometri',topic:'Çember ve Daire',order:4,minutes:75,
 prerequisites:[{topic:'Üçgenler',why:'Merkez açı, çevre açı ve dik üçgen ilişkileri kullanılır.'}],
 outcomes:['Çember ile daireyi ve yarıçap ile çapı ayırırım.','Merkez/çevre açı ile yay ölçüsünü bağlarım.','Çevre, alan, dilim ve halka sorularında doğru niceliği hesaplarım.'],
 lead:'Açı ölçüsünü, uzunluğu ve alanı aynı şeymiş gibi kullanma.',
 diagram: { image_url: '/lesson-assets/kpss-geometri/merkez-cevre-aci.svg', title: 'Aynı yayı gören iki açı', caption: 'AB yayını gören merkez açı 100° ise çevre açı 50°dir. Açıların aynı yayı görmesi koşuldur.', alt: 'O merkezli çemberde AOB merkez açısı 100 derece; ACB çevre açısı aynı AB yayını görüp 50 derece.' },
 introduction:'Çember merkezden sabit uzaklıktaki noktaların sınır çizgisidir; daire bu sınırın içiyle birlikte bütün bölgedir. Yarıçap r, çap 2r’dir. Çember çevresi 2πr uzunluk, daire alanı πr² yüzey ölçüsüdür. Bir soruda “tel”, “çevre yolu”, “kenar” uzunluğu; “boyanacak bölge”, “zemin” alanı ister.\n\nMerkez açının ölçüsü gördüğü küçük yayın derece ölçüsüne eşittir. Aynı yayı gören çevre açı bunun yarısıdır. Aynı yayı gören çevre açılar eşittir; çapı gören çevre açı 90°dir. Bir daire diliminin alanı, merkez açının 360° içindeki payı kadar tüm daire alanıdır. Yay uzunluğu da aynı payla tüm çember çevresinden alınır. “Dilim alanı” ve “yay uzunluğu” formüllerinin birimleri farklıdır. Teğet, değme noktasındaki yarıçapa diktir. Soruda küçük/büyük yay ayrımı verilirse doğru yayı seç; şekil ölçeksiz olabilir.',
 why:{question:'Çevre açı aynı yayı gören merkez açının neden yarısıdır?',body:'Çember üzerinde açının köşesi sınırdadır; kollarının oluşturduğu üçgenlerde iki yarıçap eş uzunlukta olur. Bu ikizkenar üçgenlerin açı toplamı kullanıldığında merkezdeki dönme, çevrede görülen açının iki katına çıkar. Ezberlemeden önce iki açının gerçekten aynı yayı görüp görmediğini denetle.'},
 concepts:[
 {term:'Çember ve daire',body:'Çember sınır çizgisidir, daire iç bölgeyi de kapsar. Çember çevresi uzunluk birimi, daire alanı kare birimle ifade edilir.'},
 {term:'Merkez ve çevre açı',body:'Merkez açı köşesi merkezde, çevre açı köşesi çember üstündedir. Aynı küçük yayı gören merkez açının ölçüsü çevre açının iki katıdır.'},
 {term:'Yay ve dilim',body:'α derecelik yayın uzunluğu (α/360)×2πr; dilimin alanı (α/360)×πr². Her ikisinde pay α/360 olsa da temel büyüklük farklıdır.'},
 {term:'Teğet ve kiriş',body:'Teğet çembere bir noktada değen doğrudur; değme yarıçapına diktir. Kiriş çemberin iki noktasını birleştirir; çap merkezden geçen en uzun kiriştir.'},
 ],
 quickFacts:['Çap=2r.','Çevre=2πr; alan=πr².','Aynı yayın çevre açısı merkez açının yarısıdır.','Çapı gören çevre açı 90°.','Teğet yarıçapa dik.','Dilim ve yayda α/360 payını uygula.'],
 method:{title:'Çember sorusunda ilk çizgi hangisi?',intro:'Merkezi ve istenen niceliğin birimini işaretle.',checks:[
 {question:'Soru açı mı istiyor?',yes:'Açıların hangi yayı gördüğünü belirle.',no:'Uzunluk mu alan mı sorulduğunu oku.'},
 {question:'Teğet veya çap var mı?',yes:'Diklikten doğan üçgeni kontrol et.',no:'Yarıçap ve merkez açıyı belirle.'},
 {question:'Yalnız dilim veya yay mı istiyor?',yes:'α/360 oranını çevreye ya da alana uygula.',no:'Bütün çember/daire formülünü kullan.'},
 ],takeaway:'Birimi yaz: cm sonuç çevre/yay, cm² sonuç alandır.'},
 formula:{title:'Çember ve daire ölçüleri',latex:'C=2\\pi r,\\qquad A=\\pi r^2,\\qquad A_{dilim}=\\frac{\\alpha}{360^\\circ}\\pi r^2',meaning:'Açı payı tüm daire alanından dilimi seçer; yay uzunluğunda πr² yerine 2πr kullanılır.',variables:[{symbol:'r',meaning:'Yarıçap'},{symbol:'α',meaning:'Merkez açı ölçüsü'}]},
 examples:[
 e(1,'Çaptan yarıçap','Çapı 14 cm olan çemberin yarıçapı?',[['İlişki','Çap 2r.'],['Böl','14/2=7 cm.']],'7 cm.','Çapı alan formülüne doğrudan koyma.'),
 e(1,'Çevreyi bul','Yarıçapı 5 cm olan çemberin çevresi?',[['Formül','2πr.'],['Yerine koy','2π×5=10π cm.']],'10π cm.','Çevre uzunluk birimindedir.'),
 e(2,'Alanı bul','Yarıçapı 4 cm olan dairenin alanı?',[['Formül','πr².'],['Yerine koy','π×16=16π cm².']],'16π cm².','r² kullan; 2πr çevre formülüdür.'),
 e(2,'Çevre açı','80° merkez açının gördüğü yayı gören çevre açı kaçtır?',[['Aynı yay','İki açı aynı yayı görür.'],['Yarıya indir','80/2=40°.']],'40°.','Farklı yaylarda doğrudan yarıya indirme.'),
 e(3,'Çapı gören açı','Bir çemberde çevre açının gördüğü kiriş çap ise açı kaçtır?',[['Yayı belirle','Çap yarım çember yayı görür: 180°.'],['Yarıya indir','180/2=90°.']],'90°.','Diklik yalnız çapı gören çevre açıda.'),
 e(3,'Yay uzunluğu','Yarıçapı 6 cm, merkez açısı 60° olan küçük yayın uzunluğu?',[['Tüm çevre','2π×6=12π.'],['Payı uygula','60/360×12π=2π cm.']],'2π cm.','Yay uzunluğunda çevreyi kullan.'),
 e(4,'Dilim alanı','Yarıçapı 6 cm, merkez açısı 90° olan dilimin alanı?',[['Tüm alan','π×36=36π.'],['Çeyreği','90/360×36π=9π cm².']],'9π cm².','Dilim alanı tüm alanın açısal payıdır.'),
 e(4,'Halka alanı','Dış yarıçap 5, iç yarıçap 3 cm olan halkanın alanı?',[['Dış alan','25π.'],['İç alan','9π.'],['Fark','25π−9π=16π cm².']],'16π cm².','Yarıçapları çıkarıp sonra karesini alma.'),
 e(5,'Teğet dikliğini kullan','Merkez O, teğet değme noktası T. OT=3 cm, dış nokta P için OP=5 cm. PT kaç cm?',[['Dikliği gör','OT⊥PT.'],['Pisagor','PT²=OP²−OT²=25−9=16.'],['Kök al','PT=4 cm.']],'4 cm.','OP hipotenüstür.'),
 e(5,'Çevreden alanı bul','Çevresi 18π cm olan dairenin alanı?',[['Yarıçap','2πr=18π ⇒ r=9.'],['Alan','π×9²=81π cm².']],'81π cm².','Çevre ve alanın formülleri farklıdır.'),
 ],
 traps:[{title:'Çevre ile alanı karıştırma',wrong:'Boyanacak daire için 2πr hesaplamak.',right:'Boyanacak yüzey πr²dir.',body:'İstenen birimi önce yaz.'},{title:'Farklı yaylara açı kuralı uygulama',wrong:'Şekildeki her çevre açı merkez açının yarısıdır.',right:'Açılar aynı yayı görüyorsa yarı ilişkisi kurulur.',body:'Yay uçlarını izle.'}],
 checkpoints:[
 {prompt:'Yarıçapı 7 cm olan çemberin çevresi ve dairenin alanı?',hint:'İki formülü ayrı uygula.',answer:'Çevre 14π cm, alan 49π cm².'},
 {prompt:'120° merkez açının gördüğü yayı gören çevre açı?',hint:'Aynı yay koşulu.',answer:'60°.'},
 {prompt:'Yarıçapı 9 cm, merkez açısı 40° olan dilimin alanı?',hint:'40/360=1/9.',answer:'9π cm².'},
 {prompt:'Yarıçapı 5 cm olan çemberde 72°lik yayın uzunluğu?',hint:'72/360=1/5.',answer:'2π cm.'},
 {prompt:'Çevresi 20π cm olan dairenin yarıçapı ve alanı?',hint:'Önce 2πr=20π.',answer:'r=10 cm, alan 100π cm².'},
 ],
 simulation:{title:'Yarıçaptan dilim alanı',passage:'Yarıçapı 10 cm olan dairede 72°lik bir merkez açıyla belirlenen küçük dilim boyanmıştır.',question:'Boyanan dilimin alanı kaç cm²dir?',options:[
 {text:'10π',explanation:'Yay uzunluğuna yakın bir sonuçtur, alan değildir.'},{text:'20π',explanation:'72/360=1/5; 100π/5=20π.'},{text:'40π',explanation:'Açı payını iki kat alır.'},{text:'72π',explanation:'Dereceyi doğrudan alan katsayısı sanır.'},{text:'100π',explanation:'Tüm daire alanıdır.'}],answer_index:1,stem_analysis:'Sorulan yüzey olduğundan önce πr²yi bul.',critical_point:'72° tüm açının beşte biri.',takeaway:'Dilim alanı 20π cm².'},
 simulations:[{title:'Çapı gören çevre açı',passage:'Bir çemberde A ile B çap uçları, C çember üzerindeki farklı bir noktadır.',question:'ACB açısı kaç derecedir?',options:[
 {text:'45',explanation:'Yarım çember yayını dörtte bire böler.'},{text:'60',explanation:'Eşkenarlık bilgisi verilmemiştir.'},{text:'90',explanation:'AB çapının gördüğü yarım yay 180°; çevre açı 90°.'},{text:'120',explanation:'Çevre açıyı geniş sanır.'},{text:'180',explanation:'Bu AB yarım yayının ölçüsüdür, çevre açı değildir.'}],answer_index:2,stem_analysis:'Çapı gören çevre açı bir yarım yayı görür.',critical_point:'Çevre açı yay ölçüsünün yarısıdır.',takeaway:'ACB=90°.'}],
 quizzes:[
 {question:'Yarıçap 3 ise çevre kaçtır?',options:['3π','6π','9π','18π'],answer_index:1,explanation:'2π×3=6π.',purpose:'apply'},
 {question:'Yarıçap 3 ise alan kaçtır?',options:['3π','6π','9π','18π'],answer_index:2,explanation:'π×3²=9π.',purpose:'apply'},
 {question:'Çapı gören çevre açı kaç derecedir?',options:['45','60','90','180'],answer_index:2,explanation:'Yarım yay 180°; çevre açı 90°.',purpose:'concept'},
 {question:'Teğet, değme noktasındaki yarıçapla hangi açıyı yapar?',options:['30','45','60','90'],answer_index:3,explanation:'Teğet yarıçapa diktir.',purpose:'concept'},
 {question:'Merkez açı 180° ise dilim tüm dairenin kaçta kaçıdır?',options:['1/4','1/3','1/2','3/4'],answer_index:2,explanation:'180/360=1/2.',purpose:'reason'},
 ],
 finalFacts:['Çember sınır, daire bölgedir.','Çap 2r, çevre 2πr, alan πr².','Aynı yayı gören çevre açı merkez açının yarısı.','Çapı gören çevre açı 90°.','Teğet değme yarıçapına dik.','Yay uzunluğu çevreden, dilim alanı daire alanından bulunur.'],
 next:{body:'Çemberde kurduğun uzunluk ve konum ilişkisini koordinat düzleminde kullan.',topics:['Analitik Geometri (Temel)']},
})
