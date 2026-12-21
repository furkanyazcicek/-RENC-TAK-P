import { createKpssKnowledgeLesson as create, kpssExample as e } from '../factory.js'
export default create({
 slug:'kpss-vatandaslik-idare-hukukuna-giris-turk-idari-teskilati',subject:'Vatandaşlık',topic:'İdare Hukukuna Giriş ve Türk İdari Teşkilatı',order:8,minutes:75,
 prerequisites:[{topic:'Yargı',why:'İdari işlem ve eylemlerin yargı denetimiyle ilişkisi kurulur.'}],
 outcomes:['Merkezden ve yerinden yönetimi ayırırım.','Hiyerarşi ile idari vesayeti farklı tüzel kişilik üzerinden açıklarım.','İdari işlem, kamu hizmeti ve idarenin yargısal denetimini örneğe uygularım.'],
 lead:'Önce tüzel kişiliği ve hizmetin yerel mi merkezî mi olduğunu sor.',
 introduction:'Anayasa madde 123 idarenin kuruluş ve görevleriyle bir bütün olduğunu, merkezden yönetim ve yerinden yönetim esaslarına dayandığını düzenler. Merkezden yönetimde devlet tüzel kişiliği içinde merkez teşkilatı ve taşra birimleri bulunur. Vali ilin, kaymakam ilçenin merkezî idare örgütündeki başlıca mülki idare yöneticileridir. Yerinden yönetimde ise ayrı kamu tüzel kişileri belirli yer veya hizmet alanlarında karar alır. Yerel yönetimler Anayasa 127’ye göre il, belediye veya köy halkının mahallî müşterek ihtiyaçlarını karşılamak üzere kurulur; karar organları seçmenlerce seçilir.\n\nHiyerarşi aynı tüzel kişilik içindeki üst-alt ilişkisidir. İdari vesayet, merkezî idarenin ayrı yerel yönetim tüzel kişileri üzerindeki kanuni sınırlarla kurulmuş denetim ilişkisidir; tam hiyerarşi değildir. İdari işlem kamu gücüyle hukuki sonuç doğuran tek taraflı karar olabilir; idari eylem fiili faaliyet olarak ortaya çıkabilir. İdarenin hizmet sunması sınırsız takdir yetkisi demek değildir. Anayasa 125, idarenin her türlü eylem ve işlemine karşı yargı yolunun açık olduğunu temel kural olarak söyler. Kamu tüzel kişiliği kural olarak kanunla veya Cumhurbaşkanlığı kararnamesiyle kurulabilir; Anayasa’nın özel hükümleri ayrıca dikkate alınır. Kurum adını ezberlemek yerine devlet tüzel kişiliği içinde mi, ayrı yerel/hizmet tüzel kişisi mi olduğunu belirle.',
 why:{question:'Vali ile belediye başkanı neden aynı idari konumda değildir?',body:'Vali merkezî idarenin ildeki teşkilatı içinde görev yapar. Belediye ise yerel halkın mahallî müşterek ihtiyaçları için ayrı kamu tüzel kişiliğine sahip yerel yönetimdir. Aynı coğrafi alanda görev yapsalar da tüzel kişilik ve yetki ilişkileri farklıdır.'},
 concepts:[
 {term:'Merkezden yönetim',body:'Devlet tüzel kişiliğinin merkez ve taşra örgütüyle kamu hizmeti yürütmesidir. İl/ilçe yöneticileri merkezî teşkilatın taşra ayağındadır.'},
 {term:'Yerinden yönetim',body:'Ayrı kamu tüzel kişiliğiyle yer veya belirli hizmet alanında karar alınmasıdır. Belediyeler yerel yönetim; üniversiteler hizmet yönünden yerinden yönetime örnek olabilir.'},
 {term:'Hiyerarşi ve vesayet',body:'Hiyerarşi aynı tüzel kişilikte üst-alt; idari vesayet ayrı kamu tüzel kişileri arasında kanunla sınırlandırılmış merkezî denetimdir.'},
 {term:'İdari işlem ve yargı',body:'Kamu gücüyle tek taraflı hukuki sonuç doğuran karar idari işlem olabilir. İdarenin eylem ve işlemlerine karşı yargı yolu Anayasa 125’in temel güvencesidir.'},
 ],
 quickFacts:['İdare merkezden ve yerinden yönetim esaslarına dayanır.','Vali/kaymakam merkezî idarenin taşra örgütünde.','Belediye yerel yönetim ve ayrı kamu tüzel kişisi.','Hiyerarşi aynı tüzel kişilikte.','Vesayet ayrı tüzel kişide kanuni denetim.','İdari eylem ve işleme karşı yargı yolu temel kuraldır.'],
 table:{title:'Kurum ve ilişkiyi ayır',columns:['Örnek','Yapı / ilişki','Ana kanıt'],rows:[
 ['Bakanlık merkez teşkilatı','Merkezden yönetim','Devlet tüzel kişiliği.'],
 ['Valilik / kaymakamlık','Merkezî taşra','İl/ilçe ölçeğinde devlet örgütü.'],
 ['Belediye','Yerel yerinden yönetim','Mahallî müşterek ihtiyaç; ayrı kamu tüzel kişisi.'],
 ['Üniversite','Hizmet yönünden yerinden yönetim','Belirli kamu hizmeti; ayrı tüzel kişilik.'],
 ['Aynı kurumda üst-alt','Hiyerarşi','Aynı tüzel kişilik.'],
 ['Merkez-yerel denetimi','İdari vesayet','Kanuni sınır ve ayrı tüzel kişilik.']],caption:'Coğrafi yakınlık kurumların aynı tüzel kişilikte olduğunu göstermez.'},
 method:{title:'İdari örgütü dört soruyla çöz',intro:'Önce kurumun tüzel kişiliğini ve hizmet alanını belirle.',steps:[
 {title:'Devlet örgütü içinde mi?',body:'Merkez veya taşra birimi olabilir.'},
 {title:'Ayrı kamu tüzel kişisi mi?',body:'Yerel ya da hizmet yönünden yerinden yönetim olabilir.'},
 {title:'İlişki hangi iki yapı arasında?',body:'Aynı tüzel kişilikte hiyerarşi, ayrı yerel tüzel kişide vesayet koşullarını ara.'},
 {title:'İşlem denetlenebilir mi?',body:'Anayasa 125 yargı yolunu temel kural olarak açar.'}],takeaway:'Kurum etiketinden önce hukuki ilişkiyi tanı.'},
 examples:[
 e(1,'Taşrayı tanı','Vali merkezî idare mi yerel yönetim mi içindedir?',[['Tüzel kişiliği belirle','Devletin ildeki teşkilatı.'],['Sınıflandır','Merkezî idarenin taşrası.']],'Merkezî idare taşrası.','İlde görev yapması yerel yönetim yapmaz.'),
 e(2,'Belediyeyi ayır','Belediye hangi idari yapı örneğidir?',[['İhtiyaç','Yerel halkın mahallî müşterek ihtiyaçları.'],['Yapı','Yerel yerinden yönetim.']],'Yerel yönetim.','Valilikle aynı tüzel kişilik değildir.'),
 e(3,'Hiyerarşiyi seç','Aynı bakanlık teşkilatındaki üst ve alt birimlerin ilişkisi?',[['Tüzel kişilik','Aynı devlet tüzel kişiliği içinde.'],['İlişki','Hiyerarşi.']],'Hiyerarşi.','Ayrı yerel tüzel kişilikte vesayet olabilir.'),
 e(4,'Vesayeti tanı','Merkezî idarenin belediye üzerinde kanuni usulle kurduğu denetim hangi kavramdır?',[['Tüzel kişilik','Merkez ve belediye ayrıdır.'],['Kavram','İdari vesayet.']],'İdari vesayet.','Tam hiyerarşi değildir.'),
 e(5,'İşlemden yargıya','İdare bir ruhsat başvurusunu tek taraflı kararla reddediyor. Temel yargı güvencesi?',[['İşlemi tanı','Kamu gücüyle hukuki sonuç doğuran idari işlem.'],['Denetim','Anayasa 125 yargı yolunu temel kural olarak açar.']],'Yargı denetimi.','İdarenin takdiri sınırsız değildir.'),
 e(5,'Yerel karar organı','Mahallî idarenin karar organları nasıl oluşur?',[['Madde','Anayasa 127.'],['Oluşum','Kanunda gösterilir ve seçmenlerce seçilir.']],'Seçimle.','Her yönetici makamın seçimle geldiği sonucu çıkmaz.'),
 ],
 traps:[{title:'İlde olmayı yerel yönetim sanma',wrong:'Vali ilde görev yapar, öyleyse belediyenin organıdır.',right:'Vali merkezî idarenin taşra örgütündedir.',body:'Mekânla tüzel kişiliği ayır.'},{title:'Vesayeti hiyerarşi sanma',wrong:'Merkezî idare ile belediye aynı tüzel kişilik içinde üst-alt ilişkidedir.',right:'Ayrı tüzel kişiler arasında kanuni idari vesayet söz konusu olabilir.',body:'İlişkinin iki tarafını yaz.'}],
 checkpoints:[
 {prompt:'Vali ve belediyeyi merkezden/yerinden yönetim bakımından sınıflandır.',hint:'Devlet tüzel kişiliği ve ayrı yerel tüzel kişi.',answer:'Vali merkezî idarenin taşrasında; belediye yerel yerinden yönetimdedir.'},
 {prompt:'Aynı bakanlık içindeki üst-alt ilişki ile merkez-belediye denetimini adlandır.',hint:'Hiyerarşi ve vesayet.',answer:'İlki hiyerarşi, ikincisi kanuni idari vesayettir.'},
 {prompt:'İdarenin ruhsat reddi işlemine karşı temel anayasal güvence nedir?',hint:'Anayasa 125.',answer:'İdari eylem ve işlemlere karşı yargı yolunun açık olması.'},
 {prompt:'Üniversite belediye gibi yerel yönetim midir?',hint:'Belirli hizmete göre yerinden yönetim.',answer:'Hayır; üniversite hizmet yönünden yerinden yönetim örneğidir.'},
 ],
 simulations:[
 {title:'Taşra ve yerel yönetim',passage:'Bir ilde valilik ile belediye aynı anda kamu hizmeti sunmaktadır.',question:'Hangisi doğru ayrımdır?',options:[
 {text:'İkisi de aynı belediye tüzel kişiliğidir.',explanation:'Valilik devlet örgütündedir.'},{text:'Valilik merkezî taşra, belediye yerel yönetimdir.',explanation:'Tüzel kişilik ve işlev farklıdır.'},{text:'Valilik yalnız özel hukuk kişisidir.',explanation:'Kamu idaresidir.'},{text:'Belediye merkezi bakanlık birimidir.',explanation:'Ayrı yerel kamu tüzel kişisidir.'},{text:'İlde iki idare bulunamaz.',explanation:'Birden fazla idare aynı alanda görev yapabilir.'}],answer_index:1,stem_analysis:'Coğrafi alan ortak, hukuki yapı farklıdır.',critical_point:'Devlet taşrası ve yerel tüzel kişi.',takeaway:'Valilik merkezî, belediye yereldir.'},
 {title:'Denetim türü',passage:'Bir bakanlığın kendi alt birimini denetlemesi ile merkezî idarenin belediye üzerindeki kanuni denetimi karşılaştırılıyor.',question:'İlişkiler sırasıyla hangileridir?',options:[
 {text:'Vesayet-hiyerarşi',explanation:'Sıra ters.'},{text:'Hiyerarşi-idari vesayet',explanation:'Aynı tüzel kişilik / ayrı yerel tüzel kişilik ayrımı.'},{text:'İki durumda da yalnız yargı',explanation:'İdari ilişki soruluyor.'},{text:'İki durumda da federasyon',explanation:'Devlet yapısı sınıflaması değil.'},{text:'Özel hukuk-kamu hukuku',explanation:'Denetim türünü karşılamaz.'}],answer_index:1,stem_analysis:'Denetimin taraflarının tüzel kişiliğini belirle.',critical_point:'Aynı/ayrı tüzel kişi.',takeaway:'Hiyerarşi ve vesayet.'},
 ],
 quizzes:[
 {question:'Vali hangi örgütte?',options:['Merkezî idare taşrası','Belediye','Üniversite','Sayıştay'],answer_index:0,explanation:'İlde devlet teşkilatını temsil eder.',purpose:'concept'},
 {question:'Belediye hangi tür?',options:['Yerel yönetim','Adli mahkeme','Bakanlık merkez birimi','Meclis komisyonu'],answer_index:0,explanation:'Mahallî müşterek ihtiyaçlara yönelik ayrı kamu tüzel kişisidir.',purpose:'apply'},
 {question:'Aynı tüzel kişilikte üst-alt?',options:['Hiyerarşi','Vesayet','Temyiz','Seçim'],answer_index:0,explanation:'Hiyerarşi aynı örgüt içindedir.',purpose:'concept'},
 {question:'Merkez-belediye kanuni denetimi?',options:['Hiyerarşi','İdari vesayet','Yasama','Hakemlik'],answer_index:1,explanation:'Ayrı yerel tüzel kişilerle ilişkilidir.',purpose:'reason'},
 {question:'İdari işleme karşı temel yargı güvencesi?',options:['Yargı yolu','Gensoru','Veto','Bütçe'],answer_index:0,explanation:'Anayasa 125 yargı yolunu açar.',purpose:'apply'},
 ],
 finalFacts:['İdare merkezden ve yerinden yönetim esaslarına dayanır.','Vali/kaymakam merkezî taşra; belediye yerel yönetim.','Hiyerarşi aynı, vesayet ayrı tüzel kişilikte.','Mahallî yönetimin karar organları seçimle oluşur.','İdari eylem ve işleme karşı yargı yolu temel kuraldır.'],
 next:{body:'Türkiye’nin içinde yer aldığı uluslararası örgütleri görevlerine göre ayır.',topics:['Uluslararası Kuruluşlar']},
})
