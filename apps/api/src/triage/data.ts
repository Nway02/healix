/**
 * What Healix's own AI knows. Each topic has short example sentences in several languages;
 * the model finds the topic whose examples are closest in meaning to what the user wrote.
 * To teach it something new, add examples here. "|" separates sentences.
 */
export const TOPICS: Record<string, string[]> = {
  cold: [
    "I have a fever and a cough|sore throat and runny nose|flu, chills and body aches|I have been coughing for days|I caught a cold|I have a high temperature",
    "열이 나고 기침을 해요|목이 따갑고 열이 있어요|목이 아프고 콧물이 나요|감기에 걸렸어요|몸살이 났어요|기침이 계속 나요|목이 아파요",
    "我发烧咳嗽|喉咙痛流鼻涕|我感冒了|发冷全身酸痛|嗓子疼", "熱があって咳が出ます|喉が痛くて鼻水が出ます|風邪をひきました|寒気がします",
    "Tôi bị sốt và ho|Tôi bị ho mấy ngày nay|Đau họng và sổ mũi|Tôi bị cảm cúm|Ớn lạnh và đau nhức người", "ฉันมีไข้และไอ|เจ็บคอและมีน้ำมูก|ฉันเป็นหวัด|หนาวสั่น",
    "ဖျားပြီး ချောင်းဆိုးနေတယ်|လည်ချောင်းနာတယ်|အအေးမိနေတယ်|နှာစေးနေတယ်", "Халуураад ханиалгаж байна|Хоолой өвдөж байна|Ханиад хүрсэн|Хамар битүүрсэн, нус гоожиж байна",
    "У меня температура и кашель|Болит горло и насморк|Я простудился", "Tengo fiebre y tos|Me duele la garganta", "J'ai de la fièvre et je tousse|J'ai mal à la gorge",
  ],
  stomach: [
    "my stomach hurts|I keep throwing up|I have diarrhea|I feel nauseous and I am vomiting|heartburn and indigestion|sharp pain in my lower belly|food poisoning|constipation|I feel bloated and gassy",
    "배가 아파요|설사를 해요|토할 것 같고 구토를 해요|속이 쓰리고 소화가 안 돼요|체한 것 같아요|변비가 있어요|아랫배가 아파요|배에 가스가 차고 더부룩해요",
    "我肚子疼|我拉肚子|恶心想吐|胃痛胃酸|食物中毒|便秘", "お腹が痛いです|下痢をしています|吐き気がします|胃がもたれます|便秘です",
    "Tôi bị đau bụng|Bụng tôi đau|Tôi bị tiêu chảy|Buồn nôn và nôn|Đau dạ dày|Táo bón", "ปวดท้อง|ท้องเสีย|คลื่นไส้อาเจียน|อาหารเป็นพิษ|ท้องผูก",
    "ဗိုက်အောင့်နေတယ်|ဝမ်းလျှောနေတယ်|ပျို့အန်နေတယ်|အစာမကြေဘူး|ဗိုက်နာတယ်", "Гэдэс өвдөж байна|Гүйлгэж байна|Дотор муухайрч бөөлжиж байна|Ходоод өвдөж байна",
    "У меня болит живот|Понос и тошнота|Меня рвёт|Изжога", "Me duele el estómago|Tengo diarrea y vómitos", "J'ai mal au ventre|J'ai la diarrhée et des nausées",
  ],
  skin: [
    "I have an itchy rash|acne and pimples|red spots on my arm|eczema|hives on my skin|my skin is itchy|a mole that changed",
    "피부가 가려워요|얼굴에 뾰루지가 났어요|두드러기가 났어요|여드름이 심해요|발진이 생겼어요|팔에 빨간 반점이 있어요|습진이 있어요",
    "皮肤很痒|起疹子了|长痘痘|手臂上有红点|湿疹", "皮膚がかゆいです|発疹が出ました|ニキビがひどいです|じんましんが出ました|湿疹があります",
    "Tôi bị ngứa da|Nổi mẩn đỏ|Nổi mụn trên mặt|Phát ban ở tay", "คันผิวหนัง|มีผื่นคัน|เป็นสิว|ผื่นแดงที่แขน",
    "အရေပြားယားနေတယ်|အနီကွက်တွေထွက်နေတယ်|ဝက်ခြံပေါက်နေတယ်", "Арьс загатнаж байна|Тууралт гарсан|Батга гарсан",
    "У меня сыпь и зуд|Чешется кожа|Прыщи на лице", "Tengo una erupción que pica|Tengo un sarpullido|Tengo acné", "J'ai des boutons qui démangent|J'ai de l'eczéma",
  ],
  joint: [
    "my back hurts|knee pain when I walk|I sprained my ankle|shoulder pain|I think I broke my wrist|neck and muscle pain|my arm looks bent after a fall",
    "허리가 아파요|허리를 삐끗했어요|무릎이 아파요|발목을 삐었어요|어깨가 아파요|뼈가 부러진 것 같아요|목이 뻐근하고 근육통이 있어요|넘어져서 팔을 다쳤어요",
    "我腰疼|膝盖疼|脚扭伤了|肩膀疼|可能骨折了|脖子和肌肉酸痛", "腰が痛いです|膝が痛いです|足首をひねりました|肩が痛いです|骨折したかもしれません",
    "Tôi bị đau lưng|Đau đầu gối|Bong gân mắt cá chân|Đau vai|Có thể bị gãy xương", "ปวดหลัง|ปวดเข่า|ข้อเท้าแพลง|ปวดไหล่|กระดูกหัก",
    "ခါးနာတယ်|ဒူးနာတယ်|ခြေကျင်းဝတ်လိမ်သွားတယ်|ပခုံးနာတယ်|အရိုးကျိုးသွားတယ်", "Нуруу өвдөж байна|Өвдөг өвдөж байна|Шагайгаа булгалсан|Мөр өвдөж байна|Яс хугарсан байх",
    "У меня болит спина|Болит колено|Я подвернул ногу|Кажется, перелом", "Me duele la espalda|Me torcí el tobillo", "J'ai mal au dos|Je me suis tordu la cheville",
  ],
  head: [
    "I have a headache|migraine|I feel dizzy|my hands feel numb and tingly|my head is spinning",
    "머리가 아파요|두통이 심해요|편두통이 있어요|어지러워요|손이 저려요",
    "我头疼|偏头痛|头晕|手发麻", "頭が痛いです|偏頭痛です|めまいがします|手がしびれます",
    "Tôi bị đau đầu|Đau nửa đầu|Tôi bị chóng mặt|Tê tay", "ปวดหัว|ไมเกรน|เวียนหัว|มือชา",
    "ခေါင်းကိုက်နေတယ်|ခေါင်းမူးတယ်|လက်ထုံနေတယ်", "Толгой өвдөж байна|Толгой эргэж байна|Гар бадайрч байна",
    "У меня болит голова|Мигрень|Кружится голова", "Me duele la cabeza|Estoy mareado", "J'ai mal à la tête|J'ai des vertiges",
  ],
  ent: [
    "my ear hurts|blocked nose and sinus pain|I can't hear well|I have a nosebleed|ringing in my ears|allergic rhinitis and sneezing",
    "귀가 아파요|코가 막히고 축농증이 있어요|잘 안 들려요|코피가 나요|귀에서 소리가 나요|비염이 있어요",
    "耳朵疼|鼻塞鼻窦炎|听不清楚|流鼻血|耳鸣|过敏性鼻炎", "耳が痛いです|鼻づまりです|よく聞こえません|鼻血が出ます|耳鳴りがします",
    "Tôi bị đau tai|Nghẹt mũi viêm xoang|Chảy máu cam|Ù tai", "ปวดหู|คัดจมูก ไซนัส|เลือดกำเดาไหล|หูอื้อ",
    "နားကိုက်တယ်|နှာခေါင်းပိတ်နေတယ်|နှာခေါင်းသွေးယိုတယ်", "Чих өвдөж байна|Хамар битүү байна|Хамраас цус гарч байна|Чих шуугиж байна",
    "У меня болит ухо|Заложен нос, гайморит|Кровь из носа", "Me duele el oído|Tengo sinusitis", "J'ai mal à l'oreille|J'ai le nez bouché",
  ],
  eye: [
    "my eye is red and sore|blurry vision|something is in my eye|my eyes are dry and itchy|I need an eye exam",
    "눈이 아프고 빨개요|눈이 흐릿하게 보여요|눈에 뭐가 들어갔어요|눈이 건조하고 가려워요",
    "眼睛又红又痛|看东西模糊|眼睛里进东西了|眼睛干涩发痒", "目が赤くて痛いです|目がかすみます|目に何か入りました|目が乾いてかゆいです",
    "Mắt tôi bị đỏ và đau|Nhìn mờ|Có gì đó trong mắt", "ตาแดงและเจ็บตา|มองไม่ชัด|มีอะไรเข้าตา",
    "မျက်စိနီပြီးနာတယ်|မြင်ရတာဝါးတယ်|မျက်စိထဲတစ်ခုခုဝင်သွားတယ်", "Нүд улайж өвдөж байна|Нүд бүрэлзэж байна|Нүдэнд юм орсон",
    "Глаз красный и болит|Плохо вижу, всё размыто", "Tengo el ojo rojo|Veo borroso", "J'ai l'œil rouge et douloureux|Je vois flou",
  ],
  tooth: [
    "I have a toothache|my gums are bleeding|I broke a tooth|wisdom tooth pain|I need a dentist|a filling fell out",
    "이가 아파요|치통이 있어요|잇몸에서 피가 나요|이가 깨졌어요|사랑니가 아파요|충치가 있어요",
    "我牙疼|牙龈出血|牙齿断了|智齿疼|蛀牙", "歯が痛いです|歯ぐきから血が出ます|歯が欠けました|親知らずが痛いです|虫歯です",
    "Tôi bị đau răng|Răng tôi đau quá|Chảy máu nướu|Gãy răng|Đau răng khôn", "ปวดฟัน|เลือดออกตามไรฟัน|ฟันหัก|ปวดฟันคุด",
    "သွားကိုက်တယ်|သွားဖုံးသွေးထွက်တယ်|သွားကျိုးသွားတယ်", "Шүд өвдөж байна|Буйлнаас цус гарч байна|Шүд хугарсан",
    "У меня болит зуб|Кровоточат дёсны|Сломался зуб", "Me duele una muela|Me sangran las encías", "J'ai mal aux dents|J'ai une dent cassée",
  ],
  women: [
    "I think I am pregnant|my period is late|painful periods|unusual vaginal discharge|birth control pills|pregnancy check-up|morning after pill",
    "임신한 것 같아요|생리가 늦어요|생리통이 심해요|질 분비물이 이상해요|피임약이 필요해요|산부인과 검진|생리를 안 해요",
    "我可能怀孕了|月经推迟了|痛经|白带异常|避孕药", "妊娠したかもしれません|生理が遅れています|生理痛がひどいです|おりものが気になります|ピルが欲しいです",
    "Tôi nghĩ tôi có thai|Trễ kinh|Đau bụng kinh|Khí hư bất thường|Thuốc tránh thai", "คิดว่าตั้งครรภ์|ประจำเดือนมาช้า|ปวดประจำเดือน|ตกขาวผิดปกติ|ยาคุมกำเนิด",
    "ကိုယ်ဝန်ရှိနေတယ်ထင်တယ်|ရာသီနောက်ကျနေတယ်|ရာသီလာရင်ဗိုက်အောင့်တယ်", "Жирэмсэн байх гэж бодож байна|Сарын тэмдэг хоцорсон|Сарын тэмдгийн өвдөлт",
    "Кажется, я беременна|Задержка месячных|Болезненные месячные", "Creo que estoy embarazada|Se me retrasó la regla", "Je pense être enceinte|J'ai un retard de règles",
  ],
  mind: [
    "I feel depressed|I have anxiety and panic attacks|I can't sleep at night|I feel hopeless and cry a lot|I am very stressed|insomnia",
    "우울해요|밤에 잠이 안 와요|불안하고 공황 발작이 있어요|잠을 못 자요|스트레스가 심해요|계속 눈물이 나요|불면증이 있어요",
    "我很抑郁|焦虑和恐慌发作|晚上睡不着|压力很大|失眠", "気分が落ち込みます|不安でパニック発作があります|眠れません|ストレスがひどいです|不眠症です",
    "Tôi bị trầm cảm|Lo âu và hoảng loạn|Tôi không ngủ được|Căng thẳng", "ฉันรู้สึกซึมเศร้า|วิตกกังวล|นอนไม่หลับ|เครียดมาก",
    "စိတ်ဓာတ်ကျနေတယ်|စိုးရိမ်ပူပန်နေတယ်|ညဘက်အိပ်မပျော်ဘူး|စိတ်ဖိစီးနေတယ်", "Сэтгэл гутарч байна|Түгшиж байна|Нойр хүрэхгүй байна|Стресстэй байна",
    "У меня депрессия|Тревога и панические атаки|Не могу спать", "Me siento deprimido|Tengo ansiedad y no puedo dormir", "Je suis déprimé|Je n'arrive pas à dormir",
  ],
  child: [
    "my baby has a fever|my child is sick|my son has a cough|my daughter is vomiting|my toddler will not eat",
    "아기가 열이 나요|아이가 아파요|아들이 기침을 해요|딸이 토해요|아기가 안 먹어요",
    "我的宝宝发烧了|孩子生病了|儿子咳嗽|女儿呕吐", "赤ちゃんが熱を出しました|子供が病気です|息子が咳をしています|娘が吐いています",
    "Con tôi bị sốt|Em bé bị ốm|Con trai tôi bị ho", "ลูกมีไข้|เด็กป่วย|ลูกชายไอ",
    "ကလေးဖျားနေတယ်|ကလေးနေမကောင်းဘူး|ကလေးချောင်းဆိုးနေတယ်", "Хүүхэд халуурч байна|Хүүхэд өвдсөн|Нялх хүүхэд бөөлжиж байна",
    "У ребёнка температура|Ребёнок болеет|Малыша рвёт", "Mi bebé tiene fiebre|Mi hijo está enfermo", "Mon bébé a de la fièvre|Mon enfant est malade",
  ],
  uro: [
    "it burns when I pee|blood in my urine|I need to urinate very often|testicle pain|worried about a sexually transmitted infection|I think I have an STD|bladder infection",
    "소변 볼 때 아파요|소변에 피가 나와요|소변이 자주 마려워요|고환이 아파요|성병 검사를 받고 싶어요|방광염인 것 같아요",
    "小便时疼|尿血|尿频|睾丸疼|想检查性病", "排尿時に痛みます|血尿が出ます|トイレが近いです|性病の検査を受けたいです",
    "Tiểu buốt|Tiểu ra máu|Đi tiểu nhiều lần|Xét nghiệm bệnh tình dục", "ปัสสาวะแสบขัด|ปัสสาวะเป็นเลือด|ปัสสาวะบ่อย",
    "ဆီးသွားရင်နာတယ်|ဆီးထဲသွေးပါတယ်|ဆီးခဏခဏသွားတယ်", "Шээхэд өвдөж байна|Шээсэнд цус гарсан|Байнга шээс хүрээд байна",
    "Больно мочиться|Кровь в моче|Часто хочу в туалет", "Me arde al orinar|Sangre en la orina", "Ça brûle quand j'urine|J'ai du sang dans les urines",
  ],
  injury: [
    "I cut my finger|I burned my hand|the wound is infected|I need stitches|a dog bit me|I have a lump|hemorrhoids",
    "손가락을 베였어요|손을 데었어요|상처가 곪았어요|꿰매야 할 것 같아요|개에게 물렸어요|혹이 만져져요|치질이 있어요",
    "我割伤了手指|烫伤了手|伤口感染|被狗咬了|痔疮", "指を切りました|手をやけどしました|傷が化膿しました|犬に噛まれました|痔があります",
    "Tôi bị đứt tay|Bị bỏng tay|Vết thương bị nhiễm trùng|Bị chó cắn|Bệnh trĩ", "มีดบาดนิ้ว|มือโดนลวก|แผลติดเชื้อ|โดนหมากัด|ริดสีดวง",
    "လက်ရှသွားတယ်|လက်ပူလောင်သွားတယ်|ခွေးကိုက်ခံရတယ်|အနာပြည်တည်နေတယ်", "Хуруугаа зүссэн|Гараа түлсэн|Нохойд хазуулсан|Шарх идээлсэн",
    "Я порезал палец|Я обжёг руку|Меня укусила собака|Геморрой", "Me corté el dedo|Me quemé la mano", "Je me suis coupé le doigt|Je me suis brûlé la main",
  ],
  chronic: [
    "I have diabetes and need medicine|my blood pressure is high|heart palpitations|thyroid problem|high cholesterol|I am always tired|I need a refill of my regular medicine",
    "당뇨병 약이 필요해요|혈압이 높아요|가슴이 두근거려요|갑상선에 문제가 있어요|콜레스테롤이 높아요|항상 피곤해요|먹던 약을 다시 받고 싶어요",
    "我有糖尿病需要药|血压高|心悸|甲状腺问题|总是很累", "糖尿病の薬が必要です|血圧が高いです|動悸がします|甲状腺の病気です|いつも疲れています",
    "Tôi bị tiểu đường cần thuốc|Huyết áp cao|Tim đập nhanh|Luôn mệt mỏi", "เป็นเบาหวานต้องการยา|ความดันสูง|ใจสั่น|เหนื่อยตลอดเวลา",
    "ဆီးချိုရောဂါရှိတယ် ဆေးလိုတယ်|သွေးတိုးတယ်|နှလုံးတုန်တယ်|အမြဲပင်ပန်းနေတယ်", "Чихрийн шижинтэй, эм хэрэгтэй|Цусны даралт өндөр|Зүрх дэлсэж байна|Байнга ядарч байна",
    "У меня диабет, нужны лекарства|Высокое давление|Сильное сердцебиение", "Tengo diabetes y necesito medicinas|Tengo la presión alta", "J'ai du diabète, il me faut des médicaments|J'ai de la tension",
  ],
  checkup: [
    "I want a health check-up|I need a vaccination|flu shot|blood test|health certificate for my visa|routine check-up",
    "건강검진을 받고 싶어요|예방접종을 맞고 싶어요|독감 주사|피검사|비자용 건강진단서",
    "我想做体检|打疫苗|流感疫苗|验血", "健康診断を受けたいです|予防接種を受けたいです|血液検査",
    "Tôi muốn khám sức khỏe|Tiêm vắc xin|Xét nghiệm máu", "อยากตรวจสุขภาพ|ฉีดวัคซีน|ตรวจเลือด",
    "ကျန်းမာရေးစစ်ဆေးချင်တယ်|ကာကွယ်ဆေးထိုးချင်တယ်", "Эрүүл мэндийн үзлэгт орох|Вакцин хийлгэх|Цусны шинжилгээ",
    "Хочу пройти медосмотр|Нужна прививка", "Quiero un chequeo médico|Necesito una vacuna", "Je veux un bilan de santé|J'ai besoin d'un vaccin",
  ],
  em_chest: [
    "chest pain and pressure|my chest feels tight and the pain goes to my arm|crushing pain in my chest|heart attack",
    "가슴이 아파요|가슴이 조이고 팔까지 아파요|가슴 통증이 심해요|심장마비 같아요", "胸口很痛|胸闷胸痛|心脏病发作", "胸が痛いです|胸が締め付けられます|心臓発作",
    "Tôi bị đau ngực|Tức ngực|Đau tim", "เจ็บหน้าอก|แน่นหน้าอก|หัวใจวาย", "ရင်ဘတ်အောင့်တယ်|ရင်ဘတ်နာတယ်", "Цээж өвдөж байна|Цээж хавчигнаж байна|Зүрхний шигдээс",
    "Болит в груди|Давит в груди", "Me duele el pecho|Presión en el pecho", "J'ai mal à la poitrine",
  ],
  em_breath: [
    "I can't breathe|difficulty breathing|I am choking|severe asthma attack", "숨을 못 쉬겠어요|숨쉬기가 힘들어요|호흡 곤란이에요|목에 걸려서 숨이 막혀요",
    "我喘不过气|呼吸困难|噎住了", "息ができません|息が苦しいです|呼吸困難です|喉に詰まりました", "Tôi không thở được|Khó thở", "หายใจไม่ออก|หายใจลำบาก",
    "အသက်ရှူမရဘူး|အသက်ရှူကျပ်တယ်", "Амьсгалж чадахгүй байна|Амьсгал давчдаж байна", "Не могу дышать|Трудно дышать", "No puedo respirar", "Je n'arrive pas à respirer",
  ],
  em_stroke: [
    "one side of my face is drooping|sudden weakness in my arm and slurred speech|sudden worst headache of my life|I suddenly cannot speak properly|stroke",
    "얼굴 한쪽이 처졌어요|갑자기 한쪽 팔에 힘이 없고 말이 어눌해요|뇌졸중 같아요|갑자기 말이 안 나와요", "半边脸歪了|突然手臂无力说话不清|中风",
    "顔の片側が下がっています|突然片腕に力が入らず、ろれつが回りません|脳卒中", "Méo một bên mặt|Đột ngột yếu tay và nói khó|Đột quỵ", "หน้าเบี้ยวครึ่งซีก|แขนอ่อนแรงพูดไม่ชัด",
    "မျက်နှာတစ်ခြမ်းရွဲ့သွားတယ်|လေဖြတ်တယ်", "Нүүрний нэг тал унжсан|Гэнэт гар суларч, хэл ээдэрч байна|Харвалт", "Перекосило лицо|Инсульт", "Se me cae un lado de la cara|derrame cerebral", "Un côté de mon visage tombe|AVC",
  ],
  em_uncon: [
    "someone is unconscious|he fainted and will not wake up|she is having a seizure|my friend collapsed and is not responding", "사람이 의식이 없어요|쓰러져서 깨어나지 않아요|발작을 해요|경련을 일으켜요",
    "有人昏迷了|晕倒叫不醒|抽搐", "意識がありません|倒れて起きません|けいれんしています", "Có người bất tỉnh|Ngất và không tỉnh lại|Co giật", "หมดสติ|เป็นลมไม่ตื่น|ชัก",
    "သတိလစ်နေတယ်|တက်နေတယ်", "Ухаан алдсан|Унаад сэрэхгүй байна|Таталт өгч байна", "Человек без сознания|Судороги", "Está inconsciente|Se desmayó y no despierta", "Il est inconscient|Elle fait une crise",
  ],
  em_bleed: [
    "heavy bleeding that will not stop|I am losing a lot of blood|vomiting blood", "피가 멈추지 않아요|출혈이 심해요|피를 많이 흘려요|피를 토해요", "血止不住|大出血|吐血", "血が止まりません|大量に出血しています|血を吐きました",
    "Chảy máu không cầm được|Nôn ra máu", "เลือดไหลไม่หยุด|อาเจียนเป็นเลือด", "သွေးမတိတ်ဘူး|သွေးအန်တယ်", "Цус тогтохгүй байна|Цусаар бөөлжсөн", "Кровь не останавливается|Рвота кровью", "La sangre no para", "Le sang ne s'arrête pas",
  ],
  em_allergy: [
    "my throat is swelling after eating|my lips and face are swelling up|severe allergic reaction|anaphylaxis", "먹고 나서 목이 부어요|입술과 얼굴이 부어올라요|심한 알레르기 반응이에요",
    "吃了东西喉咙肿了|嘴唇和脸肿起来|严重过敏", "食べた後に喉が腫れています|唇と顔が腫れています|アナフィラキシー", "Sưng họng sau khi ăn|Sưng môi và mặt|Dị ứng nặng", "คอบวมหลังกินอาหาร|ปากและหน้าบวม|แพ้รุนแรง",
    "လည်ချောင်းယောင်လာတယ်|နှုတ်ခမ်းနဲ့မျက်နှာယောင်လာတယ်", "Хоол идсэний дараа хоолой хавдаж байна|Уруул, нүүр хавдаж байна", "Отекает горло после еды|Опухло лицо и губы", "Se me hincha la garganta", "Ma gorge gonfle après avoir mangé",
  ],
  em_poison: [
    "I took too many pills|overdose|my child drank cleaning liquid|poisoning", "약을 너무 많이 먹었어요|아이가 세제를 마셨어요|독극물을 먹었어요", "吃药过量|孩子喝了清洁剂|中毒", "薬を飲みすぎました|子供が洗剤を飲みました",
    "Uống quá nhiều thuốc|Ngộ độc hóa chất", "กินยาเกินขนาด", "ဆေးအလွန်အကျွံသောက်မိတယ်", "Эм хэтрүүлж уусан", "Передозировка таблетками", "Tomé demasiadas pastillas", "J'ai pris trop de médicaments",
  ],
  em_sui: [
    "I want to kill myself|I want to die|I want to end my life|I am thinking about suicide|I want to hurt myself", "죽고 싶어요|자살하고 싶어요|자해하고 싶어요|살고 싶지 않아요", "我想自杀|我不想活了|我想死", "死にたいです|自殺を考えています|消えてしまいたい",
    "Tôi muốn chết|Tôi muốn tự tử", "อยากตาย|อยากฆ่าตัวตาย", "သေချင်တယ်|ကိုယ့်ကိုယ်ကိုသတ်သေချင်တယ်", "Үхмээр байна|Амиа хорлохыг хүсэж байна", "Я хочу умереть|Хочу покончить с собой", "Quiero morir|Quiero suicidarme", "Je veux mourir|Je veux me suicider",
  ],
  insurance: [
    "how much will the hospital cost|does my health insurance cover this|NHIS premium|how do I join national health insurance", "병원비가 얼마예요|건강보험이 돼요|보험료가 얼마예요|건강보험 가입 방법", "看病要多少钱|医保能报销吗|怎么加入健康保险", "病院代はいくらですか|健康保険は使えますか",
    "Chi phí khám bệnh bao nhiêu|Bảo hiểm y tế", "ค่ารักษาเท่าไหร่|ประกันสุขภาพ", "ဆေးရုံစရိတ်ဘယ်လောက်လဲ|ကျန်းမာရေးအာမခံ", "Эмнэлгийн төлбөр хэд вэ|Эрүүл мэндийн даатгал", "Сколько стоит приём|Медицинская страховка", "Cuánto cuesta el hospital|seguro médico", "Combien coûte l'hôpital|assurance maladie",
  ],
  none: [
    "hello|thank you|what is your name|what is the weather today|how do I open a bank account|where is the subway|how much is a taxi|tell me a joke|who are you|good restaurants near me",
    "안녕하세요|감사합니다|이름이 뭐예요|오늘 날씨 어때요|은행 계좌를 만들고 싶어요|지하철역이 어디예요", "你好|谢谢|你叫什么名字|今天天气怎么样", "こんにちは|ありがとう|お名前は|天気はどうですか",
    "Xin chào|Cảm ơn|Bạn tên gì", "สวัสดี|ขอบคุณ|คุณชื่ออะไร", "မင်္ဂလာပါ|ကျေးဇူးတင်ပါတယ်", "Сайн байна уу|Баярлалаа", "Привет|Спасибо", "Hola|Gracias", "Bonjour|Merci",
  ],
};

/**
 * Words that always trigger the emergency answer, whatever the model thinks.
 * Deliberately broad: a false alarm is better than a missed emergency.
 */
export const RED_FLAGS: [string, RegExp][] = [
  ["em_sui", /suicid|kill (myself|me\b)|end my life|want to die|hurt myself|자살|자해|죽고\s*싶|自杀|自殺|不想活|想死|死にたい|tự tử|muốn chết|ฆ่าตัวตาย|อยากตาย|သေချင်|амиа хорло|үхмээр|покончить с собой|хочу умереть|suicidarme|quiero morir|me suicider|veux mourir/i],
  ["em_breath", /(can'?t|cannot|can not|hard to|trouble|difficult\w*|short\w* of|struggl\w+ (to )?)\s*breath|not breathing|choking|호흡\s*곤란|숨을?\s*(못|안)\s*쉬|숨\s*쉬기|숨이\s*(막|차|안)|呼吸困难|喘不过气|不能呼吸|息が(できな|苦し|でき)|呼吸困難|khó thở|không thở|หายใจ(ไม่|ลำบาก)|အသက်ရှူ(မ|ကျပ်)|амьсга(лж чада|л давч)|не могу дышать|трудно дышать|no puedo respirar|pas à respirer/i],
  ["em_chest", /chest (pain|pressure|tight\w*|hurt\w*)|(pain|pressure|tight\w*) in (my |the )?chest|heart attack|가슴이?\s*(너무\s*|많이\s*|심하게\s*)?(아|조|답답|통증)|흉통|심장마비|胸口?(很|好|非常)?(痛|疼|闷)|胸が(痛|締|苦)|đau ngực|tức ngực|เจ็บหน้าอก|แน่นหน้าอก|ရင်ဘတ်(အောင့်|နာ)|цээж (өвд|хавчи)|(боль|болит|давит) в груди|duele el pecho|mal à la poitrine/i],
  ["em_stroke", /face (is )?droop|slurr\w+ speech|\bstroke\b|worst headache|얼굴.*(처졌|마비)|말이\s*어눌|뇌졸중|중풍|中风|中風|脳卒中|ろれつ|đột quỵ|méo (một bên )?mặt|หน้าเบี้ยว|လေဖြတ်|харвалт|инсульт|derrame cerebral|\bAVC\b/i],
  ["em_uncon", /unconscious|passed out|not respond\w*|won'?t wake|will not wake|seizure|convuls|의식이?\s*(없|잃)|깨어나지|발작|경련|昏迷|叫不醒|抽搐|意識(が|を)|けいれん|bất tỉnh|co giật|หมดสติ|သတိလစ်|ухаан алд|таталт|без сознания|судорог|inconsciente|convulsi|inconscient/i],
  ["em_bleed", /(bleeding|blood).*(won'?t stop|not stop|a lot|heav\w+)|(heavy|severe) bleeding|(vomit|cough)\w* (up )?blood|피가\s*(안\s*멈|멈추지|많이)|출혈이\s*심|피를\s*토|血止不住|大出血|吐血|血が止まら|血を吐|máu không cầm|nôn ra máu|เลือดไหลไม่หยุด|သွေးမတိတ်|цус тогтохгүй|кровь не останавл/i],
  ["em_allergy", /anaphyla|(throat|tongue|lips?|face).{0,20}(swell|swollen)|(swell|swollen).{0,20}(throat|tongue|lips?|face)|아나필락시스|(목|혀|입술|얼굴)[이과가]?.{0,8}(부어|붓|부었)|(喉咙|嘴唇|舌头).{0,4}肿|(喉|唇|舌)が?.{0,3}腫|アナフィラキシ/i],
  ["em_poison", /overdos|too many pills|(?<!food )poison(ed|ing)|(drank|swallowed).*(bleach|detergent|cleaning|battery)|약을\s*너무\s*많이|농약|吃药过量|薬を飲みすぎ|quá liều|กินยาเกินขนาด|передозиров/i],
];
