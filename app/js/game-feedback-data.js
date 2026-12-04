// Question-specific captions & short memory-hook feedback for all 22 mini-games (en, my, zh).
// Every line speaks directly to "you / your" so each answer serves as a concrete memory recap.
(function() {
    function L() { return (window.currentLang && { en: 1, my: 1, zh: 1 }[window.currentLang]) ? window.currentLang : 'en'; }
    function pick3(entry) {
        if (!entry) return '';
        var l = L();
        return entry[l] || entry.en || '';
    }
    function tGame(k) {
        var tr = window.translations || {};
        var langMap = tr[L()] || tr.en || {};
        return langMap[k] || (tr.en && tr.en[k]) || k;
    }

    // Helper: concise 3-language tuple builder
    function tr(en, my, zh) { return { en: en, my: my, zh: zh }; }

    // -------------------------------------------------------------------------
    // 1. SORT & MATCH CARD CAPTIONS (shown on card + spoken via VO, never leaks answer)
    // -------------------------------------------------------------------------
    var CARD_CAP = {
        // 2-1-sort & 2-1-types (touch photos)
        '2.1 hug.jpg': tr(
            'A warm hug you feel happy to share.',
            'Pelukan mesra yang membuat anda gembira.',
            '一个你愿意接受的温暖拥抱。'
        ),
        '2.1 dentist.jpg': tr(
            'Checking your teeth at the clinic with your parent beside you.',
            'Memeriksa gigi anda di klinik dengan ibu bapa di sisi anda.',
            '爸爸或妈妈陪着你在诊所检查牙齿。'
        ),
        '2.1 handshake.jpg': tr(
            'Shaking hands politely to say hello.',
            'Berjabat tangan dengan sopan untuk menyapa.',
            '礼貌地握手打招呼。'
        ),
        '2.2 suncream.jpg': tr(
            'Mom puts sunscreen on your face before swimming.',
            'Emak menyapu krim pelindung matahari di muka anda sebelum berenang.',
            '游泳前妈妈帮你的脸涂防晒霜。'
        ),
        '2.2 highfive.jpg': tr(
            'Giving a happy high-five with a friend.',
            'Memberi tepukan tangan gembira bersama kawan.',
            '开心地和朋友击掌庆祝。'
        ),
        '2.2 standup.jpg': tr(
            'A friend reaches out to help you stand up.',
            'Kawan menghulurkan tangan membantu anda bangun.',
            '朋友伸手扶你站起来。'
        ),
        '2.2 teacher.jpg': tr(
            'Your teacher lightly taps your shoulder to remind you.',
            'Guru menepuk bahu anda dengan lembut untuk mengingatkan anda.',
            '老师轻轻拍拍你的肩膀提醒你。'
        ),
        '2.2 haircut.jpg': tr(
            'Getting your hair cut neatly at the salon.',
            'Memotong rambut anda dengan kemas di kedai gunting.',
            '在理发店把头发剪整齐。'
        ),
        '2.2 doctor.jpg': tr(
            'Seeing the doctor with your parent right beside you.',
            'Berjumpa doktor dengan ibu bapa berada di sisi anda.',
            '爸爸妈妈陪着你去看医生做检查。'
        ),
        '2.2 yellow hug.jpg': tr(
            'A relative hugs you so tight that you feel squished.',
            'Saudara memeluk anda terlalu ketat hingga anda rasa sesak.',
            '亲戚抱得太紧，让你觉得不舒服。'
        ),
        '2.2 pinch.jpg': tr(
            'A relative pinches your cheek hard.',
            'Saudara mencubit pipi anda dengan kuat.',
            '亲戚用力捏你的脸颊。'
        ),
        '2.2 hug too long.jpg': tr(
            'A friend keeps hugging you and will not let go.',
            'Kawan terus memeluk anda dan tidak mahu melepaskan.',
            '朋友抱住你太久一直不放手。'
        ),
        '2.2 bump.jpg': tr(
            'A classmate takes your eraser off your desk without asking you.',
            'Rakan sekelas mengambil pemadam anda tanpa bertanya dahulu.',
            '同学没问你就伸手拿走你的橡皮。'
        ),
        '2.2 teach.jpg': tr(
            'An adult leaves their hand on your shoulder for too long.',
            'Orang dewasa meletakkan tangan di bahu anda terlalu lama.',
            '大人把手放在你的肩膀上太久没有拿开。'
        ),
        '2.2 stretch.jpg': tr(
            'Someone pushes your leg too hard during stretching and it hurts.',
            'Seseorang menekan kaki anda terlalu kuat semasa regangan hingga sakit.',
            '拉伸时别人推得太用力，让你觉得很痛。'
        ),
        '2.2 market.jpg': tr(
            'A stranger at the shop touches your hair without asking.',
            'Orang asing di kedai menyentuh rambut anda tanpa bertanya.',
            '商店里的陌生人没问你就摸你的头发。'
        ),
        '2.1 harm.jpg': tr(
            'Someone hits or kicks your body.',
            'Seseorang memukul atau menendang badan anda.',
            '有人生气的打你或踢你的身体。'
        ),
        '2.2 push.jpg': tr(
            'Someone keeps pushing you even after you say stop.',
            'Seseorang terus menolak anda walaupun anda sudah kata berhenti.',
            '你已经说停了，对方还是继续推你。'
        ),
        '2.2 lap.jpg': tr(
            'An adult you barely know tells you to sit on their lap.',
            'Orang dewasa yang tidak dikenali menyuruh anda duduk di pangkuannya.',
            '不太认识的大人让你坐到他的腿上。'
        ),
        '2.2 look.jpg': tr(
            'Someone peeks through the door while you are changing.',
            'Seseorang mengintai melalui pintu semasa anda menukar baju.',
            '你换衣服时，有人从门缝偷看你。'
        ),
        '2.2 hush.jpg': tr(
            'Someone tells you to keep a touch secret from everyone.',
            'Seseorang menyuruh anda merahsiakan sentuhan daripada semua orang.',
            '有人要你对触碰保密，不准告诉任何人。'
        ),

        // 1-2-place (no "public" or "private" word in caption!)
        '1.2 door open.jpg': tr('A room with the door left wide open.', 'Bilik dengan pintu terbuka luas.', '门大开着的房间。'),
        '1.2 shower public.jpg': tr('An open shower area where others can walk past.', 'Tempat mandi terbuka yang orang lain boleh lalu.', '别人看得到的开放淋浴区。'),
        '1.2 bus photo.jpg': tr('A bus where many strangers sit nearby.', 'Bas tempat ramai orang asing duduk berdekatan.', '有很多陌生人坐在旁边的公交车。'),
        '1.2 supermarket photo.jpg': tr('A busy supermarket where shoppers walk by.', 'Pasar raya yang sibuk dengan ramai pembeli.', '人来人往的超市。'),
        '1.2 school hallway photo.jpg': tr('A school hallway where students walk past.', 'Koridor sekolah tempat murid lalu-lalang.', '同学们走来走去的学校走廊。'),
        '1.2 school classroom photo.jpg': tr('A classroom with other students and your teacher.', 'Bilik darjah bersama rakan dan guru anda.', '有同学和老师的教室。'),
        '1.2 school library photo.jpg': tr('A school library shared with other students.', 'Perpustakaan sekolah yang dikongsi bersama murid lain.', '大家共用的学校图书馆。'),
        '1.2 park photo.jpg': tr('An open park where anyone outside can see you.', 'Taman terbuka yang sesiapa sahaja boleh nampak anda.', '外面任何人都能看到的公园。'),
        '1.2 playground photo.jpg': tr('A playground where other children are playing.', 'Taman permainan tempat kanak-kanak lain bermain.', '其他小朋友也在玩的游乐场。'),
        '1.2 door closed.jpg': tr('A room with the door shut tight.', 'Bilik dengan pintu ditutup rapat.', '门关得紧紧的房间。'),
        '1.2 shower private.jpg': tr('A bathroom for one person with the door closed.', 'Bilik mandi seorang diri dengan pintu tertutup.', '关上门一个人用的浴室。'),
        '1.2 fitting room photo.jpg': tr('A changing stall with a closed door.', 'Bilik cuba baju dengan pintu yang tertutup.', '关好门的试衣间。'),
        '1.2 school toilet photo.jpg': tr('A toilet stall with the door locked.', 'Tandas bertutup dengan pintu dikunci.', '锁好门的厕所隔间。'),
        '1.2 home door photo.jpg': tr('Your own room at home behind a closed door.', 'Bilik anda di rumah dengan pintu bertutup.', '家里关上门的自己的房间。'),
        '1.2 home bedroom photo.jpg': tr('Your bedroom at home with the door shut.', 'Bilik tidur anda di rumah dengan pintu ditutup.', '家里关上门的卧室。'),
        '1.2 home bathroom photo.jpg': tr('Your bathroom at home with the door shut.', 'Bilik air di rumah dengan pintu ditutup.', '家里关上门的浴室。'),

        // 4-1-change (describe clue, never leak bucket name!)
        '4.1 sweat.jpg': tr('Your skin feels wet after playing or moving.', 'Kulit anda terasa basah selepas bermain atau bergerak.', '运动或玩耍后皮肤湿湿的。'),
        '4.1 height.jpg': tr('Your trousers look shorter because your legs grew.', 'Seluar anda nampak pendek kerana kaki semakin panjang.', '裤子变短了，身体向上长。'),
        '4.1 strength.jpg': tr('Your arms can lift and carry heavier things now.', 'Lengan anda boleh mengangkat barang yang lebih berat sekarang.', '你的手臂现在能提起更重的东西了。'),
        '4.1 acne.jpg': tr('Small red bumps appear on your cheeks or forehead.', 'Bintik merah kecil muncul di pipi atau dahi anda.', '脸颊或额头上冒出小红点。'),
        '4.1 hair boy.jpg': tr('New soft hair starts growing on your body.', 'Bulu baharu mula tumbuh pada badan anda.', '身体上开始长出新的毛发。'),
        '4.1 hair girl.jpg': tr('New soft hair starts growing on your body.', 'Bulu baharu mula tumbuh pada badan anda.', '身体上开始长出新的毛发。'),

        // 5-1-people (describe role without naming bucket label)
        '5.1 family.jpg': tr('The people who live at home and care for you.', 'Orang yang tinggal di rumah dan menjaga anda.', '和你住在家里、照顾你的人。'),
        '5.1 friend.jpg': tr('Someone your age you enjoy playing and talking with.', 'Rakan sebaya yang suka bermain dan berbual dengan anda.', '你喜欢一起玩、一起聊天的同龄伙伴。'),
        '5.1 teacher.jpg': tr('The grown-up who guides and teaches you at school.', 'Orang dewasa yang membimbing dan mengajar anda di sekolah.', '在学校教导和帮助你的大人。'),
        '5.1 classmate.jpg': tr('Someone who learns in the same room with you at school.', 'Murid yang belajar dalam bilik yang sama dengan anda.', '和你在同一间教室上课的同学。'),
        '5.1 deliveryman.jpg': tr('A worker bringing a parcel to your house gate.', 'Pekerja yang menghantar bungkusan ke pintu rumah anda.', '把包裹送到你家门口的工作人员。'),

        // 3-2-body (describe physical clue without naming emotion)
        '3.2 warm.jpg': tr('Your chest feels warm and peaceful.', 'Dada anda terasa hangat dan tenang.', '胸口感觉暖暖的、很安稳。'),
        '3.2 relaxed.jpg': tr('Your shoulders drop loose and your body feels easy.', 'Bahu anda kendur dan badan terasa selesa.', '肩膀放松下来，身体很舒展。'),
        '3.2 light.jpg': tr('Your whole body feels light and bouncy.', 'Seluruh badan anda terasa ringan dan ceria.', '全身感觉轻飘飘、充满活力。'),
        '3.2 yeah.jpg': tr('You jump up with arms raised and a bright smile.', 'Anda melompat dengan tangan terangkat dan senyuman lebar.', '你开心地举起双手跳起来。'),
        '3.2 tired.jpg': tr('Your body feels heavy and low on energy.', 'Badan anda terasa berat dan kurang bertenaga.', '身体沉沉的，没什么力气。'),
        '3.2 alone 1.jpg': tr('You sit quietly by yourself looking down.', 'Anda duduk diam seorang diri memandang ke bawah.', '你一个人静静坐着低着头。'),
        '3.2 alone 2.jpg': tr('You curl up alone wanting comfort.', 'Anda duduk bersendirian mahu dipujuk.', '你独自蜷坐着，希望有人安慰。'),
        '3.2 cry.jpg': tr('Tears fall down your cheeks.', 'Air mata mengalir di pipi anda.', '眼泪从脸颊流下来。'),
        '3.2 hot.jpg': tr('Your face feels hot and your shoulders stiffen.', 'Muka anda terasa panas dan bahu menegang.', '脸感觉发烫，肩膀绷得很紧。'),
        '3.2 throw.jpg': tr('Your hands feel tight like throwing something.', 'Tangan anda menggenggam kuat seperti mahu membaling.', '手握得紧紧的，冲动想扔东西。'),
        '3.2 shout.jpg': tr('Your jaw clenches and a loud voice wants to burst out.', 'Rahang anda mengetap dan suara kuat mahu terlepas.', '咬紧牙关，很想大声喊出来。'),
        '3.2 heart beat.jpg': tr('Your heart thumps fast inside your chest.', 'Jantung anda berdegup laju di dalam dada.', '心跳在胸口扑通扑通跳得很快。'),
        '3.2 sweat.jpg': tr('Your palms feel cold and sweaty and your legs shake.', 'Tapak tangan anda berpeluh dingin dan kaki menggeletar.', '手心冒冷汗，双腿有点发抖。'),
        '3.2 bed.jpg': tr('You pull the blanket up tight over yourself.', 'Anda menarik selimut rapat menutupi diri.', '你紧紧拉起被子遮住自己。'),
        '3.2 hide.jpg': tr('You want to duck behind something to stay away.', 'Anda mahu bersembunyi di belakang sesuatu.', '你想躲到东西后面避开。'),
        '3.2 spider.jpg': tr('You jump back fast with wide eyes.', 'Anda melompat ke belakang dengan mata terbuka luas.', '你瞪大眼睛吓得往后跳开。'),

        // 2-3-match (helper pictures — avoid leaking label name!)
        '2.4 tell mom.jpg': tr('The grown-ups at home who take care of you.', 'Orang dewasa di rumah yang menjaga anda.', '家里照顾你、保护你的亲近大人。'),
        '2.4 tell police.jpg': tr('A uniformed safety officer who protects people in public.', 'Pegawai keselamatan beruniform yang menjaga orang ramai.', '穿制服、保护大家安全的守护者。'),

        // 4-1b-care (body situations)
        '4.1 sleep.jpg': tr('You feel sleepy and it is bedtime.', 'Anda rasa mengantuk dan tiba masa untuk tidur.', '觉得困了，到睡觉时间了。'),
        '4.1 eat.jpg': tr('You are about to sit down and eat your food.', 'Anda hampir duduk untuk makan makanan anda.', '准备坐下来吃饭了。'),
        '4.2 toilet.jpg': tr('You just finished using the toilet.', 'Anda baru sahaja selesai menggunakan tandas.', '刚上完厕所。')
    };

    var GAME_CAP = {
        '2-3-match': {
            '2.2 doctor.jpg': tr('A clinic helper wearing a white coat with your parent nearby.', 'Pembantu klinik berjubah putih dengan ibu bapa anda di sisi.', '诊所里穿白大褂、有爸爸妈妈陪着你的帮手。'),
            '2.2 teacher.jpg': tr('A school grown-up standing beside your classroom board.', 'Orang dewasa di sekolah berhampiran papan kelas anda.', '站在教室黑板旁边的学校大人。')
        },
        '3-1-face': {
            happy: tr('Bright eyes and a mouth curving up in a smile.', 'Mata bersinar dan mulut melengkung senyum ke atas.', '眼睛亮亮的，嘴角向上弯起微笑。'),
            sad: tr('Drooping eyebrows and corners of the mouth turning down.', 'Kening jatuh ke bawah dan hujung mulut melengkung turun.', '眉毛垂下来，嘴角往下瘪。'),
            angry: tr('Brows pulled down tight and lips pressed together.', 'Kening berkerut rapat dan bibir diketap ketat.', '眉毛紧紧皱起，嘴巴紧绷着。'),
            scared: tr('Eyes open wide and mouth tense or open in alarm.', 'Mata terbuka luas dan mulut terbuka kerana terkejut.', '眼睛睁得大大的，嘴巴紧张张开。')
        },
        '3-1a-match': {
            'happy': tr('Bright eyes and a smiling mouth.', 'Mata bersinar dan mulut tersenyum.', '眼睛亮晶晶，嘴巴在微笑。'),
            'sad': tr('Drooping brows and a downturned mouth.', 'Kening menurun dan mulut melengkung ke bawah.', '眉毛下垂，嘴角往下掉。'),
            'angry': tr('Tightly pulled brows and a tense frown.', 'Kening berkerut ketat dengan muka marah.', '眉毛皱紧，一脸生气的样子。'),
            'scared': tr('Wide eyes and a startled open mouth.', 'Mata terbuka luas dengan mulut terkejut.', '眼睛瞪大，吓了一跳张着嘴。'),
            'tired': tr('Half-closed eyes and a sleepy yawn.', 'Mata separuh tertutup dan menguap mengantuk.', '眼睛半闭，困得打哈欠。')
        },
        '5-1-touch': {
            '2.1 hug.jpg': tr('Family sharing a warm hug at home.', 'Keluarga berkongsi pelukan mesra di rumah.', '家人在家里温暖拥抱。'),
            '2.2 highfive.jpg': tr('Friends sharing a cheerful high-five.', 'Kawan berkongsi tepukan high five gembira.', '朋友间开心地击掌。'),
            '5.1 classmate.jpg': tr('A classmate learning near you at school.', 'Rakan sekelas belajar bersama di sekolah.', '在学校一起上课的同学。'),
            '2.2 teacher.jpg': tr('A school teacher helping you in class.', 'Guru sekolah membantu anda di dalam kelas.', '在教室教你的老师。'),
            '2.2 hug stranger.jpg': tr('Someone you do not know reaching to hug you.', 'Orang yang tidak dikenali cuba memeluk anda.', '不认识的陌生人想抱你。')
        }
    };

    // -------------------------------------------------------------------------
    // 2. SORT FEEDBACK (Right recap + Choice-specific 1st-wrong hint)
    // -------------------------------------------------------------------------
    var SORT_FB = {
        '2-1-sort': {
            '2.2 doctor.jpg': {
                ok: tr('The doctor checks your chest for your health, with your parent beside you.', 'Doktor memeriksa dada anda untuk kesihatan anda, dengan ibu bapa di sisi anda.', '医生听你的胸口是为了你的健康，爸爸妈妈就在你身边。'),
                w: {
                    yellow: tr('Your parent is right beside you and the check-up helps your health—you do not need to feel unsure.', 'Ibu bapa berada di sisi anda dan pemeriksaan ini untuk kesihatan anda—anda tidak perlu ragu.', '爸爸妈妈就在身边，而且检查是为了你的健康，不用迟疑。'),
                    red: tr('Your parent is with you and the doctor is helping your health, not hurting you.', 'Ibu bapa bersama anda dan doktor membantu kesihatan anda, bukan menyakiti.', '爸爸妈妈陪着你，医生是在保护你的健康，不是伤害你。')
                }
            },
            '2.1 dentist.jpg': {
                ok: tr('The dentist checks your teeth for your health while your parent stays with you.', 'Doktor gigi memeriksa gigi untuk kesihatan anda sambil ibu bapa menemani anda.', '牙医检查牙齿是为了你的健康，而且有爸爸妈妈陪着你。'),
                w: {
                    yellow: tr('Your parent is right there and checking your teeth keeps your mouth healthy.', 'Ibu bapa ada di situ dan pemeriksaan ini menjaga kesihatan gigi anda.', '爸爸妈妈就在旁边，检查牙齿是为了保持你的口腔健康。'),
                    red: tr('Seeing the dentist with your parent protects your teeth—this is safe for you.', 'Berjumpa doktor gigi bersama ibu bapa menjaga gigi anda—ini selamat untuk anda.', '和家长一起看牙医是在保护你的牙齿，这对你是安全的。')
                }
            },
            '2.2 suncream.jpg': {
                ok: tr('Mom puts sunscreen on your face to protect your skin and keep you healthy.', 'Emak menyapu krim matahari untuk melindungi kulit dan menjaga kesihatan anda.', '妈妈给你涂防晒霜是为了保护你的皮肤和健康。'),
                w: {
                    yellow: tr('Mom is caring for your skin before swimming—this is safe for your health.', 'Emak menjaga kulit anda sebelum berenang—ini selamat untuk kesihatan anda.', '妈妈在游泳前保护你的皮肤，这对你的健康是安全的。'),
                    red: tr('Putting on sunscreen helps protect your skin from sunburn—Mom is keeping you safe.', 'Krim matahari melindungi kulit anda daripada selaran—emak menjaga anda.', '涂防晒霜是保护你不被晒伤，妈妈是在关心你。')
                }
            },
            '2.1 hug.jpg': {
                ok: tr('You wanted this warm hug, so it feels happy and safe for you.', 'Anda mahukan pelukan mesra ini, jadi ia terasa gembira dan selamat untuk anda.', '这是你愿意接受的温暖拥抱，让你感到开心又安全。'),
                w: {
                    yellow: tr('You feel happy and comfortable with this hug—there is no discomfort here.', 'Anda berasa selesa dan gembira dengan pelukan ini—tiada rasa tidak selesa.', '你喜欢这个拥抱而且感觉舒服，不需要担心。'),
                    red: tr('This is a gentle hug you wanted, not a touch that hurts or scares you.', 'Ini pelukan lembut yang anda mahu, bukan sentuhan yang menyakitkan.', '这是你想要的温柔拥抱，并不是伤害你的触碰。')
                }
            },
            '2.2 highfive.jpg': {
                ok: tr('A cheerful high-five you both want is friendly and safe for you.', 'Tepukan tangan gembira yang anda dan kawan mahukan adalah mesra dan selamat.', '你和朋友都愿意的击掌友好又安全。'),
                w: {
                    yellow: tr('Both of you are smiling and sharing a quick high-five—that feels comfortable.', 'Anda berdua tersenyum berkongsi tepukan ringkas—ini terasa selesa.', '你们都笑着轻轻击掌，这让你感觉很舒服。'),
                    red: tr('A quick, friendly high-five with your friend does not hurt or cross your boundary.', 'Tepukan mesra bersama kawan tidak menyakiti atau melanggar sempadan anda.', '和朋友友好击掌不会伤害你，也没有越过界线。')
                }
            },
            '2.2 standup.jpg': {
                ok: tr('Your friend gently helps you stand up—that kind help is safe for you.', 'Kawan membantu anda bangun dengan baik—pertolongan itu selamat untuk anda.', '朋友温柔扶你起来，这种善意的帮助对你很安全。'),
                w: {
                    yellow: tr('Your friend is kindly helping you up when you fell—it is helpful and gentle.', 'Kawan membantu anda bangun dengan baik selepas jatuh—ia menolong dan lembut.', '你摔倒时朋友友善地扶你起来，这是温柔的帮助。'),
                    red: tr('Helping you up off the ground is kind, not harmful to you.', 'Membantu anda bangun adalah perbuatan baik, bukan menyakitkan anda.', '扶你站起来是友好的帮助，不是在伤害你。')
                }
            },
            '2.2 teacher.jpg': {
                ok: tr('Your teacher gently taps your shoulder to guide you—that is safe for you.', 'Guru menepuk bahu anda dengan lembut untuk membimbing—ini selamat untuk anda.', '老师轻轻拍肩膀提醒你是在指导你，这对你是安全的。'),
                w: {
                    yellow: tr('This is a quick, gentle tap in class to remind you—it does not linger or hurt.', 'Ini tepukan ringkas dan lembut di kelas untuk mengingatkan anda.', '这是课堂上轻轻一下的提醒，并没有停留太久或弄痛你。'),
                    red: tr('Your teacher gives a light tap to help you focus, not to hurt or scare you.', 'Guru menepuk ringan untuk membantu anda fokus, bukan untuk menyakiti.', '老师轻轻拍一下是为了提醒你注意，不是伤害你。')
                }
            },
            '2.2 haircut.jpg': {
                ok: tr('Cutting your hair keeps you neat and cared for, with your parent nearby.', 'Memotong rambut menjaga kekemasan anda, dengan ibu bapa berdekatan.', '剪头发让你保持整洁干净，家长也在旁边。'),
                w: {
                    yellow: tr('Getting a haircut with your parent near helps care for your grooming safely.', 'Menggunting rambut dengan ibu bapa berdekatan membantu menjaga diri dengan selamat.', '家长在场时理发是为了照顾你的仪容，这是安全的。'),
                    red: tr('A gentle haircut takes care of your neatness—it is safe, not harmful.', 'Gunting rambut yang lembut menjaga kekemasan anda—ia selamat, bukan bahaya.', '理发是为了让你干净整洁，并不是危险的触碰。')
                }
            },
            '2.2 pinch.jpg': {
                ok: tr('Pinching your cheek hard hurts you—pause and say stop or tell your parent.', 'Mencubit pipi dengan kuat menyakitkan anda—kata berhenti atau beritahu ibu bapa.', '用力捏脸会弄痛你——可以停下来请对方放手，或告诉爸妈。'),
                w: {
                    green: tr('A hard pinch hurts your cheek, so it does not feel comfortable for you.', 'Cubitan kuat menyakitkan pipi anda, jadi ia tidak terasa selesa.', '用力捏脸颊会痛，并不让你感到舒服，所以不算安全舒服的触碰。'),
                    red: tr('Your relative is trying to be affectionate, just too hard—you can ask them to stop and tell your parent.', 'Saudara mungkin mahu bermesra tetapi terlalu kuat—anda boleh minta berhenti dan beritahu ibu bapa.', '亲戚可能是想表达喜爱，只是太用力了——你需要喊停并询问家长。')
                }
            },
            '2.2 hug too long.jpg': {
                ok: tr('A hug that holds you too long feels trapping—you can ask them to let go.', 'Pelukan yang terlalu lama terasa tersepit—anda boleh minta mereka lepaskan.', '抱太久让你觉得被困住——你有权请对方放手。'),
                w: {
                    green: tr('Holding on when you want to step back makes you uneasy—check your feelings first.', 'Terus memeluk apabila anda mahu berundur membuat anda tidak selesa.', '当你感觉被困住不舒服时，就不能算作完全安全的触碰。'),
                    red: tr('It started as play, though it lasted too long—pause, ask them to stop, and check with an adult.', 'Ia bermula sebagai permainan tetapi terlalu lama—berhenti, minta lepaskan dan tanya orang dewasa.', '原本是在玩闹但抱太久了——可以先暂停说停，必要时请大人帮忙。')
                }
            },
            '2.2 yellow hug.jpg': {
                ok: tr('A tight hug that squishes you feels uncomfortable—you can tell them please stop.', 'Pelukan ketat yang menghimpit terasa tidak selesa—anda boleh kata tolong berhenti.', '抱太紧挤得你难受——你可以礼貌地说请停下。'),
                w: {
                    green: tr('When a hug squeezes too tight for your comfort, it is not completely okay.', 'Apabila pelukan terlalu ketat hingga tidak selesa, ia bukan sentuhan hijau.', '拥抱太紧让你不舒服时，就不是可以放心的接触。'),
                    red: tr('A relative may not know they squeezed too hard—tell them to stop and check with Mom or Dad.', 'Saudara mungkin tidak sedar terlalu kuat—kata berhenti dan beritahu Emak atau Ayah.', '亲戚可能没发现抱太紧——可以说请松一点，并告诉爸爸妈妈。')
                }
            },
            '2.2 bump.jpg': {
                ok: tr('Taking your eraser without asking breaks your boundary—ask them to ask you first.', 'Mengambil pemadam tanpa bertanya melanggar sempadan anda—minta dia tanya dahulu.', '没问就拿你的橡皮越界了——请对方先征求你的同意。'),
                w: {
                    green: tr('Reaching across your desk without asking makes you feel unsure—it is not totally okay.', 'Mengambil barang di meja anda tanpa izin membuat anda tidak pasti.', '没经过你同意就伸手拿东西，你不确定可不可以，就不算完全没问题。'),
                    red: tr('Your classmate crossed a small boundary, not physical harm—ask them to ask first or tell your teacher.', 'Rakan melanggar sempadan kecil, bukan kecederaan—minta dia tanya dahulu atau beritahu guru.', '同学只是没先问就拿东西，可以先请他先问再拿，不行就告诉老师。')
                }
            },
            '2.2 teach.jpg': {
                ok: tr('A hand staying on your shoulder too long feels strange—step away and tell your parent.', 'Tangan yang kekal terlalu lama di bahu anda terasa pelik—undur dan beritahu ibu bapa.', '大人的手停在肩膀太久让你觉得奇怪——走开并告诉父母或可信任的大人。'),
                w: {
                    green: tr('If a touch lingers and feels weird to you, do not treat it as okay.', 'Jika sentuhan berlarutan dan terasa pelik, jangan anggap ia sentuhan hijau.', '如果触碰停留太久让你感觉怪怪的，就不要当作没关系。'),
                    red: tr('This touch feels uncertain and uncomfortable—pause, step back, and check with Mom or Dad right away.', 'Sentuhan ini terasa pelik dan tidak pasti—undur dahulu dan semak dengan Emak atau Ayah.', '这种停留太久的碰触让你不安——先退开一步，立刻告诉爸爸妈妈确认。')
                }
            },
            '2.2 stretch.jpg': {
                ok: tr('Stretching that hurts your body is too hard—tell your coach to be gentle.', 'Regangan yang menyakitkan badan anda terlalu kuat—beritahu jurulatih supaya perlahan.', '拉伸到觉得痛就是太用力了——立刻告诉教练对你轻一点。'),
                w: {
                    green: tr('When a stretch causes pain, it does not feel safe or comfortable for you.', 'Apabila regangan menyebabkan sakit, ia tidak terasa selesa untuk anda.', '拉伸已经弄痛你了，并不安全舒服。'),
                    red: tr('The coach is helping exercise, just pushing too hard—speak up so they stop and ease off.', 'Jurulatih membantu senaman tetapi terlalu kuat—bersuara supaya dia perlahankan.', '教练本来是在帮训练，只是推过头了——先说“请轻一点”，不听就告诉家长。')
                }
            },
            '2.2 market.jpg': {
                ok: tr('A stranger touching your hair without asking is not okay—move close to your parent.', 'Orang asing menyentuh rambut tanpa izin tidak patut berlaku—rapat ke ibu bapa anda.', '陌生人没问就摸你头发，让你觉得不对劲——立刻回到家长身边。'),
                w: {
                    green: tr('A stranger touching you without your permission is never comfortable for you.', 'Orang asing menyentuh anda tanpa izin tidak pernah terasa selesa.', '陌生人没经允许就碰你的头发，这绝不是让你安心的触碰。'),
                    red: tr('Even if it did not hurt, a stranger touched you without asking—pause, step back, and stay near your parent.', 'Walaupun tidak sakit, orang asing menyentuh tanpa izin—undur dan pergi ke ibu bapa anda.', '虽然没弄痛你，但陌生人没问就碰你——要立刻警觉，退后回到爸爸妈妈身边。')
                }
            },
            '2.1 harm.jpg': {
                ok: tr('Hitting or kicking hurts your body—say STOP, move away, and tell an adult.', 'Memukul atau menendang menyakitkan anda—kata BERHENTI, menjauh dan beritahu guru.', '打或踢会伤害你的身体——大声说停、走开，并告诉信任的大人。'),
                w: {
                    green: tr('Hitting hurts your body and is never safe or enjoyable for you.', 'Pukulan menyakitkan badan anda dan tidak pernah selamat.', '打人会伤害你的身体，永远不是安全的触碰。'),
                    yellow: tr('Hitting is much worse than feeling unsure—it directly hurts your body and is never allowed.', 'Memukul jauh lebih serius daripada ragu-ragu—ia menyakiti badan anda secara langsung.', '动手打人直接伤害你的身体，比需要“问一问”严重得多，绝不可以。')
                }
            },
            '2.2 push.jpg': {
                ok: tr('Pushing you after you said stop is unsafe—walk away and tell a trusted adult.', 'Menolak selepas anda kata berhenti tidak selamat—pergi dan beritahu orang dewasa.', '你喊停后还继续推你是危险的——马上走开并告诉信任的大人。'),
                w: {
                    green: tr('Being pushed even after saying stop hurts you and breaks your boundary.', 'Ditolak selepas kata berhenti menyakiti anda dan melanggar sempadan.', '说了停还推你是在伤害你、不尊重你的界线，绝不是安全的。'),
                    yellow: tr('You already said stop and they kept pushing—this is no longer just a pause; get help right away.', 'Anda sudah kata berhenti tetapi dia masih menolak—ini bukan sekadar tunggu; minta tolong segera.', '你已经喊停对方却不听，这不只是小误会，快找大人帮忙。')
                }
            },
            '2.2 lap.jpg': {
                ok: tr('Sitting on an unfamiliar adult\'s lap is unsafe—say NO, move away, and tell your parent.', 'Duduk di pangkuan orang asing tidak selamat untuk anda—kata TIDAK, menjauh dan beritahu ibu bapa.', '坐到不熟的大人腿上对你很危险——大声说不、走开，立刻告诉爸爸妈妈。'),
                w: {
                    green: tr('An unfamiliar adult pulling you onto their lap puts your body at risk—never treat it as safe.', 'Orang dewasa yang kurang dikenali mengajak duduk di pangkuan tidak selamat untuk badan anda.', '不太认识的大人让你坐腿上很不安全，绝对不能答应。'),
                    yellow: tr('Sitting on a stranger\'s lap is serious and unsafe for your body—do not wait, say NO and leave.', 'Duduk di pangkuan orang yang tidak dikenali sangat tidak selamat—kata TIDAK dan pergi segera.', '坐陌生人腿上非常危险，不能犹豫等待，要立刻说“不”并离开。')
                }
            },
            '2.2 look.jpg': {
                ok: tr('Peeking while you change breaks your privacy—close the door and tell an adult.', 'Mengintai semasa anda menukar baju melanggar privasi—tutup pintu dan beritahu ibu bapa.', '偷看你换衣服侵犯你的隐私——立刻关上门并告诉大人。'),
                w: {
                    green: tr('No one is allowed to spy on your private body while you change clothes.', 'Tiada siapa dibenarkan mengintai badan peribadi anda semasa menukar baju.', '你换衣服时任何人都不准偷看你的隐私部位。'),
                    yellow: tr('Peeking through a changing-room door is a clear privacy violation—stop it and tell an adult right away.', 'Mengintai di bilik persalinan jelas melanggar privasi—hentikan dan beritahu orang dewasa.', '从门缝偷看换衣服已经严重侵犯隐私，要马上喊停并告诉大人。')
                }
            },
            '2.2 hush.jpg': {
                ok: tr('Secret touches are never okay—always tell Mom, Dad, or your teacher right away.', 'Rahsia sentuhan tidak pernah OK—beritahu Emak, Ayah atau guru anda segera.', '要求你保密的触碰绝对不可以——一定要立刻告诉爸爸妈妈或老师。'),
                w: {
                    green: tr('No safe touch ever asks you to hide it as a secret from Mom or Dad.', 'Sentuhan selamat tidak pernah menyuruh anda berahsia daripada Emak atau Ayah.', '安全的触碰绝不会叫你瞒着爸爸妈妈保密。'),
                    yellow: tr('A touch with a threat or secret is always dangerous—never wait, tell a trusted adult immediately.', 'Sentuhan dengan ancaman atau rahsia sentiasa berbahaya—jangan tunggu, beritahu orang dewasa segera.', '带有威胁或保密要求的触碰非常危险，绝不要等，马上去告诉大人。')
                }
            }
        },
        '2-1-types': {
            '2.1 handshake.jpg': {
                ok: tr('Shaking hands with someone you greet is a friendly touch when you want it.', 'Berjabat tangan untuk menyapa ialah sentuhan mesra apabila anda mahu.', '礼貌握手打招呼是你想做时友好的触碰。'),
                w: {
                    caring: tr('A polite handshake is a friendly greeting, not a close family care touch.', 'Berjabat tangan ialah sapaan mesra, bukan sentuhan penjagaan keluarga.', '握手是礼貌打招呼，不是家人亲密照顾的触碰。'),
                    medical: tr('A handshake happens to say hello, not to check your health at a clinic.', 'Jabat tangan adalah untuk menyapa, bukan pemeriksaan kesihatan.', '握手只是打招呼，不是医生检查健康。'),
                    harmful: tr('A gentle handshake does not hurt your body—it is a polite greeting.', 'Jabat tangan lembut tidak menyakitkan anda—ia sapaan yang sopan.', '轻轻握手不会伤害你，这是友善的问候。')
                }
            },
            '2.2 highfive.jpg': {
                ok: tr('A cheerful high-five with a friend is a friendly touch you enjoy.', 'Tepukan tangan gembira bersama kawan ialah sentuhan mesra untuk anda.', '你和朋友击掌庆祝是友好愉快的触碰。'),
                w: {
                    caring: tr('High-fiving celebrates with a friend, rather than family care like sunscreen.', 'Tepukan tangan meraikan bersama kawan, bukan penjagaan diri keluarga.', '击掌是和朋友一起庆祝，不是家人照顾身体的触碰。'),
                    medical: tr('Friends high-five for fun—there is no doctor or health check here.', 'Kawan memberi high five untuk bergembira—tiada pemeriksaan doktor di sini.', '和朋友击掌是开心的互动，不是医疗检查。'),
                    harmful: tr('A high-five does not hurt when both of you smile and agree.', 'High five tidak menyakitkan apabila kedua-dua pihak gembira.', '双方开心击掌不会伤害你的身体。')
                }
            },
            '2.2 standup.jpg': {
                ok: tr('A friend helping you up is a friendly, kind touch when you need a hand.', 'Kawan membantu anda bangun ialah sentuhan mesra yang baik hati.', '你需要帮忙时朋友拉你一把，是善意友好的触碰。'),
                w: {
                    caring: tr('This is a friend lending a hand, rather than a close family care touch.', 'Ini kawan yang menghulurkan tangan, bukan penjagaan rapat keluarga.', '这是朋友帮忙拉你站起来，主要是同学朋友间的友好帮助。'),
                    medical: tr('Helping you stand up after a trip is friendly help, not a clinic check-up.', 'Membantu anda bangun ialah pertolongan mesra, bukan pemeriksaan klinik.', '扶你站起来是朋友帮忙，不是看医生。'),
                    harmful: tr('Your friend is helping you safely off the floor, not hurting you.', 'Kawan membantu anda bangun dengan selamat, bukan menyakiti anda.', '朋友在帮你站起来，没有伤害你。')
                }
            },
            '2.2 teacher.jpg': {
                ok: tr('Your teacher gently tapping your shoulder to remind you is a friendly guidance touch.', 'Guru menepuk bahu anda dengan lembut ialah sentuhan mesra yang membimbing.', '老师轻轻拍肩提醒你是友好的指引触碰。'),
                w: {
                    caring: tr('This quick classroom reminder comes from your teacher, not family care at home.', 'Peringatan ringkas ini daripada guru anda di kelas, bukan penjagaan keluarga.', '这是老师在课堂上的轻拍提醒，不是家人照顾。'),
                    medical: tr('Your teacher is helping you focus in class, not checking your health.', 'Guru membantu anda fokus di kelas, bukan membuat pemeriksaan kesihatan.', '老师是在课堂提醒你，不是医生检查身体。'),
                    harmful: tr('A light reminder tap on your shoulder does not hurt or trap you.', 'Tepukan ringan untuk mengingatkan tidak menyakitkan anda.', '轻轻拍一下提醒你并不会伤害你。')
                }
            },
            '2.1 hug.jpg': {
                ok: tr('A warm hug you want from someone close helps you feel cared for and safe.', 'Pelukan mesra yang anda mahu daripada keluarga membuat anda rasa disayangi.', '来自亲近的人、你愿意接受的温暖拥抱让你感到被关爱和安全。'),
                w: {
                    friendly: tr('A close, loving hug shows deep family care—more personal than a greeting wave or high-five.', 'Pelukan kasih sayang menunjukkan penjagaan rapat keluarga berbanding sapaan biasa.', '亲密温暖的拥抱表达的是家人深切的关爱，不只是普通招呼。'),
                    medical: tr('A warm hug comforts and loves you—it is not a doctor checking your health.', 'Pelukan mesra memberi kasih sayang—bukan pemeriksaan doktor.', '温暖的拥抱是关爱与安慰，不是看病检查。'),
                    harmful: tr('When you want this warm hug, it feels happy and safe for you.', 'Apabila anda mahukan pelukan ini, ia terasa selamat dan menggembirakan.', '这个你想要的拥抱让你感到开心安全，不是伤害。')
                }
            },
            '2.2 suncream.jpg': {
                ok: tr('Mom putting sunscreen on your face is a caring touch that protects your skin.', 'Emak menyapu krim matahari ialah sentuhan penyayang yang melindungi kulit anda.', '妈妈为你涂防晒霜是关爱的触碰，保护你的皮肤。'),
                w: {
                    friendly: tr('Mom is caring for your body before swimming, not just saying hello.', 'Emak menjaga badan anda sebelum berenang, bukan sekadar menyapa.', '妈妈是在照顾你的身体防晒，不只是打招呼。'),
                    medical: tr('Mom protects your skin at the pool—this is daily family care rather than a clinic visit.', 'Emak melindungi kulit anda di kolam—ini penjagaan keluarga di luar klinik.', '妈妈在泳池旁照顾你，这是日常家人关爱，不是在诊所看医生。'),
                    harmful: tr('Sunscreen keeps your skin from getting burned—Mom is keeping you safe.', 'Krim matahari melindungi kulit anda—emak menjaga keselamatan anda.', '涂防晒霜是在保护你的皮肤不被晒伤，不是伤害。')
                }
            },
            '2.1 dentist.jpg': {
                ok: tr('A dentist checking your teeth with your parent near is a medical touch for your health.', 'Doktor gigi memeriksa gigi anda bersama ibu bapa ialah sentuhan perubatan untuk kesihatan anda.', '家长在场时牙医检查你的牙齿是为了健康的医疗触碰。'),
                w: {
                    friendly: tr('A tooth check-up at a clinic is for your health, not a casual playground greeting.', 'Pemeriksaan gigi di klinik untuk kesihatan anda, bukan sapaan mesra biasa.', '诊所查牙齿是为了治疗保健，不只是平时友好的招呼。'),
                    caring: tr('Even with your parent there, the dentist\'s instruments check your health specifically.', 'Walaupun ibu bapa menemani, doktor gigi memeriksa kesihatan mulut anda.', '虽然家长陪着，但检查牙齿是专业医生为了健康做的医疗检查。'),
                    harmful: tr('With your parent beside you, the dentist checks your teeth safely for your health.', 'Dengan ibu bapa di sisi, doktor gigi memeriksa anda dengan selamat untuk kesihatan.', '有爸爸妈妈陪着，牙医是在安全地检查保护你的牙齿健康。')
                }
            },
            '2.2 doctor.jpg': {
                ok: tr('The doctor listens to your chest for your health, with your parent beside you.', 'Doktor mendengar dada anda untuk kesihatan anda dengan ibu bapa di sisi.', '医生听诊是为了你的健康，而且有爸爸妈妈在身边陪伴，这是医疗触碰。'),
                w: {
                    friendly: tr('Using a stethoscope at the clinic is a health check, not a friendly greeting.', 'Menggunakan stetoskop ialah pemeriksaan kesihatan, bukan sapaan biasa.', '医生用听诊器检查是为了你的健康，不是普通打招呼。'),
                    caring: tr('Your parent stays beside you to comfort you, while the doctor performs a health check.', 'Ibu bapa menemani anda, manakala doktor menjalankan pemeriksaan kesihatan.', '家长在旁照顾你，而医生检查听诊专门是为了医疗健康。'),
                    harmful: tr('The doctor checks over your clothes for your health with your parent watching—this keeps you well.', 'Doktor memeriksa di atas baju dengan ibu bapa di sisi untuk kesihatan anda.', '医生隔着衣服听诊且家长就在旁边，这是为了你的健康，不会伤害你。')
                }
            },
            '2.1 harm.jpg': {
                ok: tr('Hitting or kicking hurts your body—say NO, move away, and tell an adult.', 'Memukul atau menendang menyakitkan badan anda—kata TIDAK, menjauh dan beritahu orang dewasa.', '打或踢会伤害你的身体——说“不”、走开并告诉信任的大人。'),
                w: {
                    friendly: tr('Hitting hurts your body and is never friendly.', 'Memukul menyakitkan badan anda dan tidak pernah mesra.', '打人会弄痛你，绝对不是友好的触碰。'),
                    caring: tr('Someone hurting you in anger does not care for your safety.', 'Orang yang menyakiti anda dalam marah tidak menjaga keselamatan anda.', '生气的拳打脚踢是在伤害你，不是关爱。'),
                    medical: tr('A fist or kick in anger is not a doctor helping your health.', 'Tumbukan atau tendangan bukan pemeriksaan doktor untuk kesihatan anda.', '打或踢不是医生检查，而是实实在在的伤害。')
                }
            },
            '2.2 push.jpg': {
                ok: tr('Pushing you after you say stop is harmful—walk away and tell a trusted adult.', 'Menolak selepas anda kata berhenti ialah bahaya—menjauh dan beritahu orang dewasa.', '说了停还继续推你是有害的触碰——快走开并告诉大人。'),
                w: {
                    friendly: tr('Pushing you down after you asked them to stop is not friendly.', 'Menolak anda selepas anda minta berhenti bukanlah mesra.', '你都说停了还推你，这不是友好的玩笑。'),
                    caring: tr('Rough pushing hurts and ignores your feelings—it does not care for you.', 'Tolakan kasar menyakitkan dan tidak menjaga perasaan anda.', '用力推人会伤到你，完全不是关爱。'),
                    medical: tr('Pushing someone is unsafe behavior, not a health check.', 'Menolak orang lain ialah perbuatan berbahaya, bukan pemeriksaan kesihatan.', '推人不是看病或健康检查，是不安全行为。')
                }
            },
            '2.2 lap.jpg': {
                ok: tr('An unfamiliar adult pulling you onto their lap is harmful—say NO, leave, and tell your parent.', 'Duduk di pangkuan orang asing merbahayakan anda—kata TIDAK, pergi dan beritahu ibu bapa.', '陌生人让你坐到腿上是有害触碰——立刻说不、走开并告诉父母。'),
                w: {
                    friendly: tr('An adult you barely know asking you onto their lap is unsafe, not friendly.', 'Orang dewasa yang kurang dikenali mengajak duduk di pangkuan tidak selamat.', '不太认识的大人让你坐腿上不安全，不是普通友好。'),
                    caring: tr('Only safe, trusted adults respect your boundaries—this crosses a dangerous line.', 'Hanya orang dewasa selamat menghormati sempadan anda—ini melampaui batas.', '真正关爱你的大人会尊重你的身体界线，这已经越界危险了。'),
                    medical: tr('This is not a clinic or a health check—stay away and tell Mom or Dad.', 'Ini bukan klinik atau pemeriksaan kesihatan—menjauh dan beritahu Emak atau Ayah.', '这不是医院看病检查，要立刻走开告诉爸爸妈妈。')
                }
            }
        }
    };

    // Build dynamic 1-2-place per-card feedback (16 cards)
    var PLACE_CARDS = {
        '1.2 door open.jpg': ['public', tr('With the door wide open, others can see inside—keep your private body covered here.', 'Jika pintu terbuka luas, orang lain boleh nampak—jaga privasi anda di sini.', '门大开着别人会看到里面——这里你要保持穿好衣服。'), tr('People outside can look right through an open door—is that really hidden for you?', 'Orang di luar boleh nampak melalui pintu terbuka—adakah itu benar-benar tertutup?', '门开着的时候外面的人能看见里面，并不算藏好私密空间哦。')],
        '1.2 shower public.jpg': ['public', tr('An open shower is shared with others, so keep your swimwear on here.', 'Tempat mandi terbuka dikongsi ramai—kekalkan pakaian renang anda di sini.', '开放式淋浴区大家共用，你在这里要穿好泳衣保护隐私部位。'), tr('Other swimmers walk past an open shower—your body is visible to everyone here.', 'Orang lain lalu di kawasan mandi terbuka—badan anda boleh dilihat semua orang.', '开放淋浴区别人能看见你，不是可以单独脱光的地方。')],
        '1.2 bus photo.jpg': ['public', tr('Other passengers ride the bus with you, so keep your private body covered.', 'Penumpang lain menaiki bas bersama anda—pastikan bahagian sulit anda bertutup.', '公交车上周围都是乘客，要保护好你的隐私部位不能露出来。'), tr('Many strangers sit near you on a bus—nobody has privacy to undress here.', 'Ramai orang asing duduk berdekatan di bas—tiada privasi untuk menukar baju di sini.', '公交车里全是外人，大家都能看见彼此，不是私密空间。')],
        '1.2 supermarket photo.jpg': ['public', tr('Shoppers walk down every aisle, so a supermarket is open to everyone around you.', 'Pembeli berjalan di setiap lorong—pasar raya terbuka kepada semua orang di sekeliling anda.', '超市里到处都是逛街的人，你身边都是外人，这是公共场所。'), tr('You cannot close a door around a supermarket aisle—other shoppers can see you.', 'Anda tidak boleh menutup pintu di lorong pasar raya—pembeli lain boleh nampak.', '超市过道人来人往、没有门可以遮挡，不能算私密的地方。')],
        '1.2 school hallway photo.jpg': ['public', tr('Students and teachers pass through the hallway, so keep your private habits for the locked toilet stall.', 'Murid dan guru lalu di koridor—simpan perkara peribadi anda untuk bilik tandas tertutup.', '走廊上老师和同学经常走过，你的私密事要进锁好门的厕所隔间做。'), tr('Anyone walking past a hallway can see you—there is no door to hide behind.', 'Sesiapa yang lalu di koridor boleh nampak anda—tiada pintu untuk berlindung.', '走廊随时有人走过，没有门可以关上，所以不是私密空间。')],
        '1.2 school classroom photo.jpg': ['public', tr('A classroom is shared with your teacher and classmates—stay dressed properly here.', 'Bilik darjah dikongsi dengan guru dan rakan anda—kekal berpakaian kemas di sini.', '教室里有你的老师和同学们，大家共用的地方要穿戴整齐。'), tr('Classmates and teachers learn together in the classroom—it is not a private changing room.', 'Rakan dan guru belajar bersama di kelas—ia bukan tempat menukar pakaian.', '教室里有很多同学和老师看着，并不是能处理私密事情的地方。')],
        '1.2 school library photo.jpg': ['public', tr('Students share the library to read—it is an open space where others can see you.', 'Murid berkongsi perpustakaan untuk membaca—orang lain boleh nampak anda di sini.', '图书馆是大家一起看书的共用空间，别人看得到你。'), tr('Other students sit at nearby tables in a library—you are not alone behind a locked door.', 'Murid lain duduk di meja berhampiran—anda tidak bersendirian di sebalik pintu berkunci.', '图书馆里有其他同学在看书，不是关门独处的私密房间。')],
        '1.2 park photo.jpg': ['public', tr('A park is outdoors where anyone walking by can see you.', 'Taman berada di luar dan sesiapa sahaja yang lalu boleh nampak anda.', '户外公园里路过的人都能看到你，这是公共场所。'), tr('Outdoors in a park, there are no walls or doors—everyone around can see you.', 'Di taman terbuka tiada dinding atau pintu—semua orang boleh nampak anda.', '户外公园没有门也没有墙遮挡，外人都看得见，不算私密处。')],
        '1.2 playground photo.jpg': ['public', tr('Other children and parents are at the playground—always keep your clothes on outside.', 'Kanak-kanak dan ibu bapa lain ada di taman permainan—kekal berpakaian di luar apabila anda bermain.', '游乐场有很多小朋友和家长，你在外面必须穿好衣服。'), tr('Many families share a playground—you are visible to everyone playing nearby.', 'Ramai keluarga berkongsi taman permainan—anda dapat dilihat oleh semua orang.', '游乐场大家都在玩耍，所有人都能看见你，不是私密场所。')],
        '1.2 door closed.jpg': ['private', tr('Closing the door keeps others out so you can change or rest privately.', 'Menutup pintu menghalang orang lain nampak supaya anda boleh tukar baju dengan selamat.', '关上门别人就看不见里面，你可以在这里安心换衣服或休息。'), tr('A closed door blocks people outside from seeing you—why would others see inside?', 'Pintu tertutup menghalang orang luar melihat anda—siapa yang boleh nampak dari luar?', '门已经关紧了，外面的人看不见你，这里可以保护你的隐私。')],
        '1.2 shower private.jpg': ['private', tr('A closed shower room keeps you hidden while you wash your whole body.', 'Bilik mandi tertutup melindungi anda semasa anda membersihkan badan.', '关好门的浴室能遮挡外人视线，让你安全自在地洗澡。'), tr('You close the bathroom door so nobody else can enter or watch while you wash.', 'Anda menutup pintu bilik air supaya tiada siapa masuk atau melihat semasa anda mandi.', '一人一间且关上门的浴室不会有外人看到，这是保护你的私密空间。')],
        '1.2 fitting room photo.jpg': ['private', tr('A closed fitting room hides you while you try on new clothes at the shop.', 'Bilik cuba baju yang tertutup melindungi anda semasa mencuba pakaian baharu.', '关上门的试衣间把你遮住，在商店试穿衣服时不会被人看到。'), tr('Shoppers outside cannot see past a locked fitting room door while you change.', 'Pembeli di luar tidak nampak di sebalik pintu bilik cuba baju yang dikunci.', '试衣间有可以关上的门，外面的顾客看不见里面，不是大家都能看的地方。')],
        '1.2 school toilet photo.jpg': ['private', tr('Locking the toilet stall door keeps your private body hidden at school.', 'Mengunci pintu tandas melindungi bahagian peribadi anda di sekolah.', '锁好学校的厕所隔间门，能把你的隐私部位安全遮住。'), tr('When you lock the stall door inside a toilet, classmates outside cannot see you.', 'Apabila anda mengunci pintu tandas, rakan di luar tidak boleh nampak anda.', '关上并锁好厕所隔间门后，别人看不到你，不是公开区域。')],
        '1.2 home door photo.jpg': ['private', tr('Your room behind a closed door at home is your private space to change.', 'Bilik anda dengan pintu bertutup di rumah ialah ruang peribadi untuk menukar baju.', '家里关上门的房间属于你的私密空间，可以安心换衣服。'), tr('With your home door shut, people in other rooms cannot see you inside.', 'Dengan pintu bilik rumah tertutup, orang di ruang lain tidak nampak anda.', '关上家里的房门后，外面的人看不见里面，这里可以保护你的隐私。')],
        '1.2 home bedroom photo.jpg': ['private', tr('Your bedroom with the door closed gives you privacy when changing clothes.', 'Bilik tidur anda dengan pintu tertutup memberi privasi anda semasa menukar baju.', '卧室关好门就是你的私密地方，适合在这里换衣服。'), tr('Closing your bedroom door makes it hidden for you—others outside cannot peek.', 'Menutup pintu bilik tidur menjadikannya tertutup untuk anda—orang luar tidak nampak.', '卧室关上门只有你自己，别人看不到里面，所以不算公开地方。')],
        '1.2 home bathroom photo.jpg': ['private', tr('Your bathroom at home with the door shut keeps washing and toileting private.', 'Bilik air anda di rumah dengan pintu tertutup menjaga kebersihan diri anda.', '家里关上门的浴室能保护你洗澡和上厕所时的隐私。'), tr('Behind a closed bathroom door at home, nobody outside can see your private parts.', 'Di sebalik pintu bilik air yang tertutup, tiada siapa di luar dapat melihat anda.', '关上家里浴室的门，外人看不到里面，这是专属于你的私密处。')]
    };
    SORT_FB['1-2-place'] = {};
    Object.keys(PLACE_CARDS).forEach(function(img) {
        var d = PLACE_CARDS[img];
        var wrongBucket = d[0] === 'public' ? 'private' : 'public';
        var wObj = {};
        wObj[wrongBucket] = d[2];
        SORT_FB['1-2-place'][img] = { ok: d[1], w: wObj };
    });

    // 4-1-change: per-card feedback
    SORT_FB['4-1-change'] = {
        '4.1 sweat.jpg': {
            ok: tr('Sweating cools your growing body down—washing with soap keeps you fresh.', 'Berpeluh menyejukkan badan anda yang membesar—mandi bersabun memastikan anda segar.', '长大会更容易出汗来帮你的身体降温——记得洗澡保持清爽。'),
            w: {
                height: tr('Look at the wet skin drops—this shows body moisture, not measuring tall.', 'Lihat titisan pada kulit—ini tentang titisan di kulit, bukan mengukur tinggi.', '看皮肤上的小水珠——这是身体的湿润变化，不是在量身高。'),
                strong: tr('Look at the damp skin drops—this is about body cooling, not lifting heavy weights.', 'Lihat titisan di kulit—ini bukan tentang mengangkat beban berat.', '图里画的是皮肤上的水珠变化，不是比力气变强壮。'),
                acne: tr('These are watery cooling drops on your skin after moving, not red skin spots.', 'Ini titisan air pada kulit selepas bergerak, bukan bintik merah di muka.', '这是运动后皮肤上冒出的水珠，不是脸上的小红点。'),
                hair: tr('Look at the drops on warm skin—this shows cooling moisture, not growing new hair.', 'Lihat titisan pada kulit hangat—ini menunjukkan penyejukan kulit, bukan bulu baharu.', '图上是发热的皮肤冒出小水珠，不是长出新体毛。')
            }
        },
        '4.1 height.jpg': {
            ok: tr('Growing taller happens as your bones lengthen—clothes start feeling shorter on you.', 'Menjadi lebih tinggi berlaku apabila tulang anda memanjang—baju terasa lebih pendek pada anda.', '你的骨骼生长让你长高，原来的裤子和衣服会变短。'),
            w: {
                sweat: tr('Look at the measuring ruler—your body is growing upward, not sweating.', 'Lihat pembaris pengukur—badan anda membesar ke atas, bukan berpeluh.', '旁边有量身高的尺子——这是长高，不是出汗。'),
                strong: tr('The ruler beside you measures how tall you grow, not muscle strength.', 'Pembaris di sebelah mengukur ketinggian anda, bukan kekuatan otot.', '图中的尺子在量身高，不是在比肌肉力气。'),
                acne: tr('This picture shows measuring upward growth, not skin bumps on your face.', 'Gambar ini menunjukkan ukuran tinggi, bukan bintik di muka.', '这是在量身高长高了，不是脸上的痘痘。'),
                hair: tr('The ruler measures your body getting taller, not hair growth.', 'Pembaris ini mengukur ketinggian anda, bukan pertumbuhan bulu.', '图里量的是你长高了，不是体毛变化。')
            }
        },
        '4.1 strength.jpg': {
            ok: tr('Your muscles get stronger as you grow so you can help carry heavier things.', 'Otot anda makin kuat semasa membesar supaya anda boleh membantu mengangkat barang.', '成长时你的肌肉变得更强壮，能帮你提起更重的东西。'),
            w: {
                sweat: tr('Look at your arm muscles lifting—this shows strength, not sweat drops.', 'Lihat otot lengan mengangkat—ini menunjukkan kekuatan, bukan peluh.', '手臂正在用力举东西——这是变强壮，不是出汗。'),
                height: tr('Look at the flexing arm lifting—this shows muscle power, not height.', 'Lihat lengan yang kuat mengangkat—ini kuasa otot, bukan ketinggian.', '图里展示的是手臂肌肉力量，不是量身高。'),
                acne: tr('Look at your strong arm muscles here, not pimples on your face.', 'Lihat otot lengan anda yang kuat di sini, bukan jerawat di muka.', '看强壮的手臂肌肉，图里不是长痘痘。'),
                hair: tr('Look at the muscle lifting weight—this shows getting stronger, not body hair.', 'Lihat otot mengangkat beban—ini menunjukkan semakin kuat, bukan bulu badan.', '重点是肌肉力气变大了，不是长体毛。')
            }
        },
        '4.1 acne.jpg': {
            ok: tr('Pimples happen when your growing skin makes extra oil—wash gently and never squeeze them.', 'Jerawat berlaku apabila kulit anda yang membesar menghasilkan minyak—cuci lembut dan jangan picit.', '长大后你的皮肤分泌油脂会长痘痘——温和洗脸，千万不要用手挤。'),
            w: {
                sweat: tr('Look closely at the red bumps on the cheeks—those are skin bumps, not water drops.', 'Lihat bintik merah di pipi—itu benjolan kulit, bukan titisan air.', '看脸颊上的小红点——那是皮肤上的小疙瘩，不是水珠。'),
                height: tr('Look at the face skin close-up—this is about cheek bumps, not growing taller.', 'Lihat kulit muka dengan dekat—ini tentang bintik kulit, bukan ketinggian.', '图上是近距离看脸上的皮肤红点，不是在长高。'),
                strong: tr('This close-up shows spots on growing skin, not muscle strength.', 'Gambar ini menunjukkan bintik pada kulit muka, bukan kekuatan otot.', '这张图展示的是脸部皮肤变化，不是肌肉变强。'),
                hair: tr('Look at the red spots on the face—those are skin bumps, not hair growth.', 'Lihat bintik merah di muka—itu bintik kulit, bukan pertumbuhan bulu.', '脸上长的是小红点，不是新体毛。')
            }
        },
        '4.1 hair boy.jpg': {
            ok: tr('New body hair grows naturally as you grow up—keep clean by washing every day.', 'Bulu badan anda tumbuh secara semula jadi semasa membesar—cuci bersih setiap hari.', '长大后你身上长出体毛是正常的自然变化——每天清洗干净就好。'),
            w: {
                sweat: tr('Look at the new hair growing as your body matures, not water sweat.', 'Lihat bulu baharu yang tumbuh apabila badan membesar, bukan peluh.', '图里展示的是长大后长出的毛发，不是汗珠。'),
                height: tr('This shows hair growing on your maturing body, not measuring height.', 'Ini menunjukkan pertumbuhan bulu badan, bukan ukuran tinggi.', '这是身体长出的新毛发，不是量身高。'),
                strong: tr('Look closely at the body hair sign—it is not about lifting heavy muscles.', 'Lihat tanda bulu badan—ini bukan tentang kekuatan otot.', '图里看的是体毛生长，不是肌肉力气。'),
                acne: tr('Look at the hair growth clue here—it is not red bumps on your cheeks.', 'Lihat petunjuk pertumbuhan bulu—ini bukan bintik merah di pipi.', '这里提示的是毛发变化，不是脸上的痘痘。')
            }
        }
    };
    SORT_FB['4-1-change']['4.1 hair girl.jpg'] = SORT_FB['4-1-change']['4.1 hair boy.jpg'];

    // 5-1-people: per-card feedback
    SORT_FB['5-1-people'] = {
        '5.1 family.jpg': {
            ok: tr('Your family lives with you and cares for you closely every single day.', 'Keluarga anda tinggal bersama dan menjaga anda dengan penuh kasih setiap hari.', '家人和你住在一起，每天贴心照顾你。'),
            w: {
                friend: tr('Look at the parents and child at home—these are closer relatives than a play friend.', 'Lihat ibu bapa dan anak di rumah—ini ahli keluarga terdekat, bukan kawan bermain.', '这是家里的父母和孩子，比普通玩伴更亲近哦。'),
                teacher: tr('Look at the home family group—this is not a school classroom teacher.', 'Lihat kumpulan keluarga di rumah—ini bukan guru sekolah di kelas.', '这是家里的亲人，不是学校的老师。'),
                classmate: tr('These grown-ups and child live together at home, not sitting in a school class.', 'Mereka tinggal bersama di rumah, bukan murid di dalam bilik darjah.', '这是一起住在家的亲人，不是同班同学。'),
                delivery: tr('These are the people who live inside your home, not a worker bringing parcels.', 'Mereka tinggal di dalam rumah anda, bukan pekerja penghantar bungkusan.', '这是住在家里的家人，不是送快递的工作人员。')
            }
        },
        '5.1 friend.jpg': {
            ok: tr('Your friend is someone your age you play with and share happy moments with.', 'Kawan anda ialah rakan sebaya untuk bermain dan berkongsi detik gembira.', '朋友是你喜欢一起玩耍、分享快乐的同龄伙伴。'),
            w: {
                family: tr('Look at the happy playmate your age—this friend does not live at home as your parent.', 'Lihat rakan sebaya ini—kawan ini bukan ahli keluarga yang tinggal serumah.', '这是跟你年纪相仿一起玩的小伙伴，不是住在家的家人。'),
                teacher: tr('Both are kids playing together, not the grown-up teaching a class.', 'Kedua-duanya kanak-kanak bermain bersama, bukan orang dewasa yang mengajar.', '两个都是小朋友一起玩，不是教课的大人。'),
                classmate: tr('Think closely: this picture shows your close play buddy you choose to spend time with.', 'Fikir teliti: gambar ini menunjukkan sahabat bermain pilihan anda.', '看仔细：这是和你开心一起玩闹的好朋友，不只是同班坐着上课。'),
                delivery: tr('This child is playing with you, not a grown-up dropping off packages.', 'Kanak-kanak ini bermain dengan anda, bukan pekerja menghantar barang.', '这是和你一起玩的小朋友，不是送包裹的工人。')
            }
        },
        '5.1 teacher.jpg': {
            ok: tr('Your teacher is the trusted school adult who teaches and helps keep you safe.', 'Guru anda ialah orang dewasa dipercayai di sekolah yang mengajar dan menjaga anda.', '老师是在学校教导你、保护你安全的信任大人。'),
            w: {
                family: tr('Look at the school board behind this grown-up—they teach you at school, not live at home.', 'Lihat papan sekolah di belakang—dia mengajar di sekolah, bukan tinggal di rumah.', '身后有教室黑板——这是学校里教你的大人，不是家人。'),
                friend: tr('This is a school grown-up guiding students, not a child your age.', 'Ini orang dewasa di sekolah yang membimbing murid, bukan rakan sebaya.', '这是一位指导学生的成年老师，不是同龄小朋友。'),
                classmate: tr('Look at the adult standing up to teach, rather than a fellow student.', 'Lihat orang dewasa yang berdiri mengajar, bukan rakan sekelas.', '这是站在黑板前讲课的大人，不是学生。'),
                delivery: tr('Look at the school board—this grown-up works in your classroom, not delivering boxes.', 'Lihat papan kelas—orang dewasa ini mengajar di kelas, bukan menghantar kotak.', '看背后的黑板，这位大人在教室里工作，不是送快递的。')
            }
        },
        '5.1 classmate.jpg': {
            ok: tr('A classmate sits in the same school class and learns beside you each day.', 'Rakan sekelas belajar di kelas yang sama bersama anda setiap hari.', '同学每天和你在同一间教室里一起上课学习。'),
            w: {
                family: tr('Look at the school uniform and desk—this student learns with you at school, not home.', 'Lihat pakaian seragam dan meja sekolah—murid ini belajar bersama di sekolah.', '穿着校服在书桌前——这是学校里一起上课的人，不是家人。'),
                friend: tr('Look closely at the classroom desk—you share a school desk period together rather than out playing.', 'Lihat meja kelas—kalian belajar di bilik darjah yang sama, bukan sekadar bermain di luar.', '画面是在教室课桌旁一起穿校服上课，不只是下课游玩哦。'),
                teacher: tr('Look at the student in uniform at the desk, not the adult teaching the lesson.', 'Lihat murid berseragam di meja, bukan orang dewasa yang mengajar.', '这是穿校服坐在桌前的学生，不是讲课的大人。'),
                delivery: tr('This student is learning inside a classroom, not delivering packages to your gate.', 'Murid ini belajar di dalam kelas, bukan menghantar bungkusan.', '这是在教室上课的学生，不是送包裹的工作人员。')
            }
        },
        '5.1 deliveryman.jpg': {
            ok: tr('A delivery helper brings parcels to your door—keep safe space and stay polite.', 'Penghantar barang membawa bungkusan ke pintu anda—jaga jarak selamat dan kekal sopan.', '快递员帮你把包裹送到门外——保持安全距离、礼貌就好。'),
            w: {
                family: tr('Look at the parcel box and uniform—this visitor brings packages, not family inside your home.', 'Lihat kotak bungkusan dan seragam—pelawat ini membawa barang, bukan ahli keluarga.', '拿着快递箱、穿着制服——他是送货上门的来访者，不是家里人。'),
                friend: tr('This grown-up is working to deliver a parcel, not a child coming to play.', 'Orang dewasa ini bekerja menghantar bungkusan, bukan kawan untuk bermain.', '这是一位正在送货的大人，不是来找你玩的朋友。'),
                teacher: tr('He is carrying a delivery box outside a house, not teaching in a classroom.', 'Dia membawa kotak penghantaran di luar rumah, bukan mengajar di kelas.', '他在门外抱着包裹，不是在教室教课的老师。'),
                classmate: tr('This grown-up worker brings boxes to your house, not learning beside you at school.', 'Pekerja dewasa ini menghantar kotak ke rumah, bukan belajar di sekolah.', '这是送货的成年工人，不是在学校一起上课的同学。')
            }
        }
    };

    // 3-1-face: feedback by answer emotion
    SORT_FB['3-1-face'] = {
        happy: {
            ok: tr('Bright eyes and an upward smile show you or someone feels happy.', 'Mata bersinar dan senyuman ke atas menunjukkan anda atau seseorang berasa gembira.', '亮晶晶的眼睛和上扬的微笑说明你或别人感到开心。'),
            w: {
                sad: tr('Look at the upward smile and bright eyes—this face is not crying or drooping down.', 'Lihat senyuman ke atas dan mata cerah—wajah ini tidak sedih atau muram.', '你看嘴角往上扬、眼睛弯弯笑着，并没有低落难过哦。'),
                angry: tr('Look at the relaxed, smiling mouth—there are no tight frowning brows here.', 'Lihat mulut yang tersenyum tenang—tiada kening berkerut marah di sini.', '嘴巴正在开心微笑，眉毛也没有皱起来生气。'),
                scared: tr('This smiling face feels cheerful and warm, not startled or frightened.', 'Wajah tersenyum ini ceria dan hangat, bukan terkejut atau ketakutan.', '这张笑脸很放松温暖，没有受到惊吓害怕的样子。')
            }
        },
        sad: {
            ok: tr('Drooping brows and downturned lips show someone feels sad and may need your kind comfort.', 'Kening jatuh dan mulut ke bawah menunjukkan rasa sedih dan anda boleh memberi pujukan.', '眉毛垂下、嘴角瘪着表示伤心，你可以温柔安慰或请大人抱抱你。'),
            w: {
                happy: tr('Look at the downturned mouth and heavy eyes—this face is not smiling cheerfully.', 'Lihat mulut melengkung turun dan mata sayu—wajah ini tidak tersenyum gembira.', '嘴角往下撇、眼神低落，并没有开心笑出来哦。'),
                angry: tr('Notice the soft, drooping eyes wanting comfort—not fierce, tense anger.', 'Perhatikan mata sayu yang mahu dipujuk—bukan kemarahan yang garang.', '眼睛是低垂难过的样子，不是凶凶地皱眉发火。'),
                scared: tr('Look at the gentle, downcast look—it shows hurt feelings rather than sudden alarm.', 'Lihat riak sayu ke bawah—ia menunjukkan rasa sedih, bukan terkejut takut.', '表情主要是低落难过，而不是瞪大眼睛被吓到。')
            }
        },
        angry: {
            ok: tr('Tightly pulled brows and a tense mouth show angry feelings—pause and take your slow breaths.', 'Kening berkerut ketat dan mulut tegang menunjukkan marah—anda boleh berhenti dan tarik nafas.', '紧皱的眉头和绷紧的嘴巴表示生气——当你或别人这样时，先停下来慢慢呼吸。'),
            w: {
                happy: tr('Look at the tightly pulled eyebrows—this face is frowning, not smiling happily.', 'Lihat kening yang berkerut ketat—wajah ini berkerut, bukan tersenyum.', '眉头紧紧挤在一起，并没有开心地笑。'),
                sad: tr('Look at the sharp, pulled-down brows and tight jaw—this shows strong frustration, not quiet tears.', 'Lihat kening tajam dan rahang tegang—ini menunjukkan kemarahan kuat, bukan sedih.', '眉毛又紧又向下压、下巴绷着，这是明显的火气，不是伤心落泪。'),
                scared: tr('These sharp brows point downward in anger rather than opening wide in fright.', 'Kening tajam ini menunduk marah, bukan mata terbuka luas kerana takut.', '眉毛向下压着生气，而不是受惊吓得瞪大眼。')
            }
        },
        scared: {
            ok: tr('Wide-open eyes and a tense look show scared feelings—you can stay near a safe adult.', 'Mata terbuka luas dan riak terkejut menunjukkan takut—anda boleh rapat ke orang dewasa selamat.', '瞪大的眼睛和紧张的表情表示害怕，这时你可以找安全的大人陪着你。'),
            w: {
                happy: tr('Look at the wide, startled eyes—this face feels alarmed, not cheerful.', 'Lihat mata yang terbuka luas terkejut—wajah ini cemas, bukan ceria.', '眼睛睁大、看起来很紧张，并没有开心的笑容。'),
                sad: tr('Look at the wide, startled eyes—they show sudden fear rather than quiet sadness.', 'Lihat mata yang terbeliak—ia menunjukkan ketakutan, bukan kesedihan perlahan.', '眼睛瞪得大大的、像是突然吓到了，不只是安静地伤心。'),
                angry: tr('Look at the wide eyes pulling back in fright rather than squeezing shut in anger.', 'Lihat mata terbuka luas yang terkejut, bukan kening menegang marah.', '整张脸是吓一跳往后缩的惊恐，不是紧咬牙关发怒。')
            }
        }
    };

    // 3-2-body: helper per emotion + card-specific OK lines
    var BODY_OK = {
        '3.2 warm.jpg': tr('When you feel happy, your chest feels warm and safe inside.', 'Apabila anda gembira, dada anda terasa hangat dan tenang di dalam.', '当你开心时，胸口会觉得暖暖的、很安心。'),
        '3.2 relaxed.jpg': tr('When you feel happy and calm, your shoulders drop loose and comfortable.', 'Apabila anda gembira dan tenang, bahu anda terasa ringan dan selesa.', '当你开心又平静时，肩膀会放松下来感觉很舒服。'),
        '3.2 light.jpg': tr('When you feel happy, your body feels light and full of good energy.', 'Apabila anda gembira, badan anda terasa ringan dan ceria.', '当你开心时，身体感觉轻盈充满快乐能量。'),
        '3.2 yeah.jpg': tr('Jumping with arms up shows you feel excited and happy inside.', 'Melompat dengan tangan terangkat menunjukkan anda rasa teruja dan gembira.', '举起双手高兴跳起来，说明你内心非常开心兴奋。'),
        '3.2 tired.jpg': tr('Heavy legs and low energy can be a body clue that you feel sad inside.', 'Kaki terasa berat dan kurang tenaga boleh jadi tanda anda rasa sedih.', '双腿沉重、没精神可能是身体在提示你感到难过低落。'),
        '3.2 alone 1.jpg': tr('Pulling away quietly with your head down is a clue you feel sad.', 'Berundur senyap dengan kepala menunduk ialah petunjuk anda rasa sedih.', '你低着头一个人静静坐着，是身体表达伤心的线索。'),
        '3.2 alone 2.jpg': tr('Curling up alone shows you feel sad—asking a trusted adult for comfort helps.', 'Membongkok seorang diri menunjukkan rasa sedih—anda boleh minta pujukan orang dewasa.', '独自缩成一团说明你心里伤心——找信任的大人抱抱或聊聊会好些。'),
        '3.2 cry.jpg': tr('Tears falling from your eyes show you feel sad—let yourself breathe and ask for comfort.', 'Air mata mengalir menunjukkan anda rasa sedih—bernafas perlahan dan minta sokongan.', '流眼泪是你伤心的身体线索——慢慢呼吸，找信任的大人安慰你。'),
        '3.2 hot.jpg': tr('Your hot face and tight fists show angry energy—stop and cool down with slow breaths.', 'Muka panas dan penumbuk ketat menunjukkan anda marah—berhenti dan bernafas perlahan.', '脸发烫、拳头握紧是你在生气的信号——停下来深呼吸降温。'),
        '3.2 throw.jpg': tr('Wanting to throw something shows strong anger—keep your hands safe and ask for help.', 'Rasa mahu membaling menunjukkan anda sangat marah—jaga tangan dan minta tolong.', '想扔东西代表你非常生气——管好双手别伤人，找大人帮忙。'),
        '3.2 shout.jpg': tr('A tight jaw wanting to shout shows anger—pause, drop your shoulders, and use calm words.', 'Rahang ketat mahu menjerit menunjukkan anda marah—berhenti dan guna kata tenang.', '想大喊大叫说明你很生气——停一停，用你平静的话说出来。'),
        '3.2 heart beat.jpg': tr('A fast heartbeat shows your body feels scared and is getting ready for safety.', 'Jantung berdegup laju menunjukkan badan anda rasa takut dan perlukan keselamatan.', '心跳飞快说明你的身体感到害怕，正在提醒你要保护安全。'),
        '3.2 sweat.jpg': tr('Cold, sweaty hands and shaking show you feel scared—move close to a trusted adult.', 'Tangan berpeluh dingin dan menggeletar menunjukkan anda takut—rapat ke orang dewasa.', '手心出汗和发抖是你害怕的信号——快到信任的大人身边。'),
        '3.2 bed.jpg': tr('Pulling the blanket tight over you shows you feel scared—tell Mom or Dad how you feel.', 'Menarik selimut menutupi diri menunjukkan anda takut—beritahu Emak atau Ayah.', '紧紧裹着被子是你害怕的表现——告诉爸爸妈妈你现在的感受。'),
        '3.2 hide.jpg': tr('Wanting to hide away shows your body feels scared—find a safe adult right away.', 'Mahu bersembunyi menunjukkan badan anda rasa takut—cari orang dewasa yang selamat.', '想躲起来说明你感到害怕——马上去找安全的大人陪你。'),
        '3.2 spider.jpg': tr('Jumping back with wide eyes shows you feel scared—take a breath and get safe help.', 'Melompat ke belakang dengan mata luas menunjukkan anda takut—tarik nafas dan minta tolong.', '吓得往后跳、睁大眼睛说明你很害怕——先稳住你的呼吸再求助。')
    };
    var BODY_ANS = {
        '3.2 warm.jpg': 'happy', '3.2 relaxed.jpg': 'happy', '3.2 light.jpg': 'happy', '3.2 yeah.jpg': 'happy',
        '3.2 tired.jpg': 'sad', '3.2 alone 1.jpg': 'sad', '3.2 alone 2.jpg': 'sad', '3.2 cry.jpg': 'sad',
        '3.2 hot.jpg': 'angry', '3.2 throw.jpg': 'angry', '3.2 shout.jpg': 'angry',
        '3.2 heart beat.jpg': 'scared', '3.2 sweat.jpg': 'scared', '3.2 bed.jpg': 'scared', '3.2 hide.jpg': 'scared', '3.2 spider.jpg': 'scared'
    };
    var BODY_WRONG_REASON = {
        happy: tr('Look closely at the body clue—your body here feels uneasy or tense, not light and cheerful.', 'Lihat petunjuk badan dengan teliti—badan terasa tegang atau berat, bukan ceria.', '再看看身体线索——身体感觉难受或紧绷，并不是轻松愉快的样子。'),
        sad: tr('Notice the energy in this body clue—it does not look like quiet tears or heavy drooping.', 'Perhatikan tenaga pada petunjuk badan ini—ia bukan kesedihan perlahan atau tangisan.', '看看身体给出的信号——这并不像低落垂头或流眼泪的伤心。'),
        angry: tr('Notice your body here—this clue does not show hot fists wanting to shout or throw.', 'Perhatikan badan di sini—petunjuk ini tidak menunjukkan muka panas atau hendak menjerit.', '看仔细身体表现——这里并不是脸红握拳想发火的生气。'),
        scared: tr('Look at this body clue—it does not show your heart jumping or hiding in sudden fear.', 'Lihat petunjuk badan ini—ia tidak menunjukkan jantung berdebar atau bersembunyi ketakutan.', '看看图里的线索——这并没有表现出吓得心跳加快或躲起来的害怕。')
    };
    SORT_FB['3-2-body'] = {};
    Object.keys(BODY_OK).forEach(function(img) {
        var ans = BODY_ANS[img];
        var w = {};
        ['happy', 'sad', 'angry', 'scared'].forEach(function(b) { if (b !== ans) w[b] = BODY_WRONG_REASON[b]; });
        SORT_FB['3-2-body'][img] = { ok: BODY_OK[img], w: w };
    });

    // 5-1-touch: Which touch for each person?
    var TOUCH_META = {
        family: {
            ans: 'touchHug',
            ok: tr('Warm hugs are safe with family you love, when you want a hug.', 'Pelukan mesra selamat dengan keluarga yang anda sayang apabila anda mahu.', '和关爱你的家人可以在你愿意时温暖拥抱。'),
            w: {
                touchHigh5: tr('With close family at home, you can share a warmer greeting than just a quick high-five.', 'Dengan keluarga terdekat di rumah, anda boleh berkongsi pelukan mesra.', '面对亲近的家人，可以有比击掌更亲密的温暖拥抱哦。'),
                touchWave: tr('Waving from afar is for classmates—family close to you can share warm hugs when you want.', 'Melambai dari jauh untuk rakan sekelas—keluarga boleh berkongsi pelukan mesra.', '挥手通常是和同学远距离打招呼，对亲近的家人可以温暖拥抱。'),
                touchHand: tr('Shaking hands is formal for helpers—family at home shows warmth with a loving hug.', 'Berjabat tangan lebih formal untuk pembantu—keluarga berkongsi pelukan mesra.', '握手一般用于礼貌对待帮助者，和家里人可以用拥抱表达爱。'),
                touchNone: tr('Safe family who care for you are trusted—you do not need to avoid hugging them if you want.', 'Keluarga selamat menjaga anda—anda boleh berpeluk apabila anda mahu.', '爱你保护你的家人是安全的，只要你愿意，可以给他们一个拥抱。')
            }
        },
        friend: {
            ans: 'touchHigh5',
            ok: tr('A cheerful high-five with your friend is fun and respects both of your space.', 'High five bersama kawan anda seronok dan menghormati ruang anda berdua.', '你和朋友击掌既开心又能尊重彼此的身体空间。'),
            w: {
                touchHug: tr('Save close hugs for family—with a friend, a cheerful touch respects your space.', 'Simpan pelukan rapat untuk keluarga—dengan kawan, pilih sentuhan yang jaga jarak.', '拥抱留给亲近家人更好——和朋友用保护空间的方式打招呼。'),
                touchWave: tr('Your close play friend can share a lively hand tap instead of only waving from far away.', 'Kawan rapat boleh berkongsi tepukan tangan mesra, bukan sekadar melambai jauh.', '好朋友可以更有活力地互动，不只远远挥挥手哦。'),
                touchHand: tr('A stiff handshake is for adults or helpers—friends greet each other playfully.', 'Jabat tangan formal untuk pembantu dewasa—kawan menyapa dengan lebih ceria.', '握手比较正式，通常是给老师或帮助者的，朋友间更活泼。'),
                touchNone: tr('Your trusted friend is safe to play with—you can greet them kindly instead of no touch.', 'Kawan baik selamat untuk bermain—anda boleh menyapa dengan mesra.', '这是你信任的好朋友，不用完全零接触，可以友好打招呼。')
            }
        },
        classmate: {
            ans: 'touchWave',
            ok: tr('Waving hello to your classmate keeps friendly respect and your comfortable personal space.', 'Melambai kepada rakan sekelas anda mengekalkan hormat dan ruang peribadi anda.', '向你的同班同学挥手打招呼，既友善又保持你舒服的个人空间。'),
            w: {
                touchHug: tr('Hugging classmates crosses personal space—keep hugs for safe family at home.', 'Memeluk rakan sekelas melangkaui ruang peribadi—simpan pelukan untuk keluarga.', '拥抱会太贴近同学的界线，拥抱还是留给家人吧。'),
                touchHigh5: tr('With classmates in general, waving hands keeps space without needing body contact.', 'Dengan rakan sekelas biasa, melambai menjaga ruang tanpa sentuhan badan.', '和普通同学更适合不接触身体的打招呼方式哦。'),
                touchHand: tr('Formal handshakes are for adult helpers, not children in your classroom.', 'Jabat tangan formal adalah untuk pembantu dewasa, bukan rakan sekelas.', '握手比较正式，多用于成年帮助者，同学之间不必这样。'),
                touchNone: tr('You can still be friendly to classmates from afar—try a greeting without touching!', 'Anda masih boleh bersikap mesra dari jauh—cuba sapaan tanpa menyentuh!', '不用完全不理会同学，你可以用不碰触身体却依然友好的方式问好！')
            }
        },
        teacher: {
            ans: 'touchHand',
            ok: tr('A polite handshake with your teacher or helper shows respect while keeping your clear boundaries.', 'Jabat tangan sopan dengan guru atau pembantu menunjukkan hormat serta sempadan anda.', '和你的老师或帮助者礼貌握手，既尊重对方又守住你的清晰界线。'),
            w: {
                touchHug: tr('Save big hugs for family at home—a teacher is a school helper, so use a polite boundary.', 'Simpan pelukan untuk keluarga—guru ialah pembantu di sekolah, guna sempadan sopan.', '拥抱留给家里人——老师是学校的帮助者，保持礼貌大方的接触更好。'),
                touchHigh5: tr('With an adult helper or teacher, choose a polite greeting rather than playful friend taps.', 'Dengan pembantu dewasa atau guru, pilih sapaan sopan berbanding tepukan kawan.', '面对老师等成年帮助者，用庄重礼貌的问候比玩闹式击掌更合适。'),
                touchWave: tr('You can greet a trusted helper or teacher politely with a respectful hand greeting.', 'Anda boleh menyapa guru atau pembantu dengan cara tangan yang lebih sopan.', '和老师或帮助者近距离问好时，可以用礼貌大方的手部礼节。'),
                touchNone: tr('Your trusted teacher helps you at school—it is okay to share a polite, respectful greeting.', 'Guru yang dipercayai membantu anda di sekolah—sapaan sopan dibenarkan.', '信任的老师在学校保护你，可以给予礼貌尊重的问候。')
            }
        },
        stranger: {
            ans: 'touchNone',
            ok: tr('Never let a stranger touch you—keep your distance and stay close to your parent.', 'Jangan biar orang asing menyentuh anda—jaga jarak dan rapat ke ibu bapa.', '绝对不让陌生人碰你——保持你的安全距离，待在爸爸妈妈身边。'),
            w: {
                touchHug: tr('Never hug a stranger! Keep your body strictly safe away from people you do not know.', 'Jangan pernah peluk orang asing! Jauhkan badan anda daripada orang tidak dikenali.', '绝对不能拥抱陌生人！不认识的人要保持安全距离。'),
                touchHigh5: tr('Do not touch hands with a stranger or delivery worker—keep safe space.', 'Jangan sentuh tangan orang asing atau penghantar barang—jaga jarak selamat.', '不要和陌生人或快递员碰手，要保护好身体空间。'),
                touchWave: tr('Do not get comfortable greeting strangers close up—stay strictly hands-off and near your parent.', 'Jangan beramah mesra dengan orang asing—kekal tanpa sentuhan dan dekat dengan ibu bapa.', '面对陌生人要坚持零接触，并立刻回到家长身边。'),
                touchHand: tr('Never shake hands or reach toward a stranger—keep your hands safely to yourself.', 'Jangan jabat tangan orang asing—simpan tangan anda dengan selamat.', '千万不要伸手去握陌生人的手，保持不碰触才安全。')
            }
        }
    };
    SORT_FB['5-1-touch'] = {
        '5.1 family.jpg': TOUCH_META.family,
        '2.1 hug.jpg': TOUCH_META.family,
        '5.1 friend.jpg': TOUCH_META.friend,
        '2.2 highfive.jpg': TOUCH_META.friend,
        '5.1 classmate.jpg': TOUCH_META.classmate,
        '5.1 teacher.jpg': TOUCH_META.teacher,
        '2.2 teacher.jpg': TOUCH_META.teacher,
        '5.1 deliveryman.jpg': TOUCH_META.stranger,
        '2.2 hug stranger.jpg': TOUCH_META.stranger
    };

    // -------------------------------------------------------------------------
    // 3. MATCH FEEDBACK (3 games: 2-3-match, 3-1a-match, 4-1b-care)
    // -------------------------------------------------------------------------
    var MATCH_FB = {
        '2-3-match': {
            '2.4 tell mom.jpg': tr('Mom and Dad love you and will always step in to keep you safe.', 'Emak dan Ayah menyayangi anda dan sentiasa melindungi keselamatan anda.', '爸爸妈妈很爱你，发生任何事都会立刻保护你的安全。'),
            '2.2 teacher.jpg': tr('Your teacher cares for students at school and helps stop unsafe behavior.', 'Guru menjaga murid di sekolah dan membantu melindungi anda daripada bahaya.', '老师在学校照看大家，能帮你制止不安全的行为。'),
            '2.4 tell police.jpg': tr('Police officers are trained community helpers who protect you in danger.', 'Polis ialah pembantu masyarakat terlatih yang melindungi anda ketika bahaya.', '警察是专门保护大家安全的守护者，有危险时能帮到你。'),
            '2.2 doctor.jpg': tr('Doctors check your health safely while your parent stays right beside you.', 'Doktor memeriksa kesihatan anda dengan selamat sambil ibu bapa menemani anda.', '有爸爸妈妈陪着时，医生会安全地为你检查保护健康。'),
            '5.1 family.jpg': tr('Trusted family members care about you and help keep you safe.', 'Ahli keluarga yang dipercayai mengambil berat tentang anda dan menjaga keselamatan anda.', '信任的家人同样关心你，会一起守护你的安全。')
        },
        '3-1a-match': {
            happy: tr('Bright eyes and an upward smile show you or someone feels happy inside.', 'Mata bersinar dan senyuman ke atas menunjukkan anda atau seseorang gembira.', '亮晶晶的眼睛和向上弯的微笑说明你或别人感到开心。'),
            sad: tr('Drooping brows and downturned corners show sad feelings when you or someone needs comfort.', 'Kening jatuh dan mulut ke bawah menunjukkan sedih dan anda boleh mencari pujukan.', '下垂的眉毛和向下的嘴角表示伤心，你可以温柔安慰或找人抱抱你。'),
            angry: tr('Tightly furrowed brows and tense lips show angry feelings—pause and calm your breath.', 'Kening berkerut rapat dan bibir tegang menunjukkan marah—anda boleh tarik nafas.', '紧皱的眉毛和绷紧的嘴唇表示生气——感到火大时你先深呼吸。'),
            scared: tr('Wide eyes and an open, startled mouth show scared feelings when you need safety.', 'Mata terbuka luas dengan mulut terkejut menunjukkan takut—anda boleh cari orang dewasa selamat.', '睁大的眼睛和吓一跳的嘴巴表示害怕，你可以立刻回到安全大人身边。'),
            tired: tr('Heavy, half-shut eyes and a yawn show tired feelings—your body needs rest.', 'Mata separuh tertutup dan menguap menunjukkan anda penat—badan anda perlukan rehat.', '半闭的眼皮和打哈欠表示累了——你的身体需要好好休息。')
        },
        '4-1b-care': {
            '4.1 sweat.jpg': tr('Taking a shower washes away sweat and germs so your body stays fresh.', 'Mandi membersihkan peluh dan kuman supaya badan anda kekal segar.', '洗澡能冲掉汗水和细菌，让你的身体保持清爽干净。'),
            '4.1 acne.jpg': tr('Washing your face gently clears extra oil so your skin stays healthy.', 'Mencuci muka anda dengan lembut membuang minyak berlebihan supaya kulit sihat.', '轻轻洗脸可以洗去多余油脂，保护你的皮肤健康。'),
            '4.1 sleep.jpg': tr('Wearing clean pajamas and resting helps your growing body recharge overnight.', 'Memakai baju tidur bersih dan berehat membantu badan membesar anda pulih.', '穿干净睡衣好好睡觉，能帮助长大的你恢复精神。'),
            '4.1 eat.jpg': tr('Washing your hands before eating stops germs from entering your tummy.', 'Mencuci tangan sebelum makan menghalang kuman masuk ke perut anda.', '吃饭前先洗手可以挡住细菌，不让病菌跑进你的肚子里。'),
            '4.2 toilet.jpg': tr('Washing hands with soap after the toilet keeps germs off your hands.', 'Mencuci tangan bersabun selepas tandas menjauhkan kuman daripada tangan anda.', '上完厕所用肥皂洗手，能把病菌冲走保护你的健康。')
        }
    };

    var MATCH_WRONG = {
        '2-3-match': {
            '2.4 tell mom.jpg': tr('Look at the picture—is that Mom and Dad at home? Check the uniform or setting.', 'Lihat gambar—adakah itu Emak dan Ayah di rumah? Semak pakaian dan tempatnya.', '再看看图片——穿的衣服和地点像是家里的爸爸妈妈吗？'),
            '2.2 teacher.jpg': tr('Check where this picture takes place—a teacher works at a school board.', 'Semak tempat gambar ini—seorang guru berada di depan papan kelas sekolah.', '看看场景和穿着——老师通常在教室黑板前教你哦。'),
            '2.4 tell police.jpg': tr('Notice the clothing—a police officer wears a safety uniform with a badge.', 'Perhatikan pakaian—polis memakai pakaian seragam keselamatan berlencana.', '看看穿戴——警察叔叔阿姨穿着专门的安全制服、戴着徽章。'),
            '2.2 doctor.jpg': tr('Look for the white coat and stethoscope—only a clinic helper wears those.', 'Cari jubah putih dan stetoskop—hanya pembantu klinik memakainya.', '找找白大褂和听诊器——只有诊所里的医生才戴听诊器哦。'),
            '5.1 family.jpg': tr('Look at the whole group together—is this a multi-person family photo?', 'Lihat keseluruhan gambar—adakah ini gambar seluruh ahli keluarga?', '看看画面人数——是一家人围在一起的合照吗？')
        },
        '3-1a-match': {
            happy: tr('Check the mouth and eyes—this face is not smiling cheerfully.', 'Semak mulut dan mata—wajah ini tidak tersenyum gembira.', '看看眼睛和嘴巴——这张脸并没有开心微笑哦。'),
            sad: tr('Look closely at the face—does this expression show drooping sadness or another feeling?', 'Lihat wajah dengan teliti—adakah ini menunjukkan sedih atau perasaan lain?', '仔细看看眉毛和嘴巴——这是伤心难过的表情吗？'),
            angry: tr('Check the eyebrows—angry brows pull sharply down in frustration.', 'Semak kening—kening marah berkerut tajam ke bawah.', '注意看眉毛——生气时眉头会紧紧向下压住。'),
            scared: tr('Look at the eyes—scared eyes open wide in sudden alarm.', 'Lihat mata—mata takut terbuka luas kerana terkejut.', '看眼睛——害怕时眼睛会睁得大大的。'),
            tired: tr('Look for heavy eyelids and a yawn—is this face sleepy or wide awake?', 'Cari kelopak mata yang berat dan menguap—adakah wajah ini mengantuk?', '找找困倦半闭的眼皮或哈欠——这张脸看起来想睡觉吗？')
        },
        '4-1b-care': {
            '4.1 sweat.jpg': tr('Think about what the picture needs—a shower is for washing off heavy sweat.', 'Fikir apa gambar perlukan—mandi adalah untuk membersihkan peluh banyak.', '想想图里发生了什么——大汗淋漓时最需要洗澡冲干净。'),
            '4.1 acne.jpg': tr('Look at the picture—washing your face specifically helps cheek bumps and oil.', 'Lihat gambar—mencuci muka khusus membantu kulit muka yang berjerawat.', '看看图里的情况——洗脸主要帮助的是脸颊油腻或小痘痘。'),
            '4.1 sleep.jpg': tr('Clean pajamas are for bedtime rest—does this picture show feeling sleepy?', 'Baju tidur bersih untuk waktu tidur—adakah gambar ini menunjukkan mengantuk?', '换睡衣是为了睡觉休息，图里是在准备睡觉吗？'),
            '4.1 eat.jpg': tr('Think when you need clean hands—before putting food into your mouth!', 'Fikir bila tangan perlu bersih—sebelum menyuap makanan ke mulut!', '想想什么时候要洗手——图里准备坐下来吃东西了吗？'),
            '4.2 toilet.jpg': tr('Washing with soap right after the toilet fits the bathroom scene—check the picture!', 'Mencuci tangan bersabun selepas tandas sesuai dengan gambar bilik air—semak gambar!', '用肥皂洗手对应的是刚上完厕所的场景，再看看图！')
        }
    };

    // -------------------------------------------------------------------------
    // 4. ORDER FEEDBACK (4 games: 2-2-order, 1-2-order, 3-5-calm, 4-1a-hygiene)
    // -------------------------------------------------------------------------
    var ORDER_OK = {
        '2-2-order': {
            '2.4 say no.jpg': tr('Say NO loudly first so the person knows your clear boundary right away.', 'Kata TIDAK dengan kuat dahulu supaya dia tahu sempadan anda serta-merta.', '第一步先大声说“不”，让对方立刻知道你的界线。'),
            '2.4 run.jpg': tr('Move away fast next to put safe space between you and danger.', 'Jauhkan diri dengan cepat untuk meletakkan jarak selamat antara anda dan bahaya.', '第二步赶快走开，让你离开危险保持安全距离。'),
            '2.4 tell mom.jpg': tr('Tell Mom or Dad right away so a trusted adult protects and helps you.', 'Beritahu Emak atau Ayah segera supaya orang dewasa dipercayai melindungi anda.', '最后立刻告诉爸爸或妈妈，让信任的大人保护你。'),
            '2.2 teacher.jpg': tr('Tell your teacher right away so a trusted adult at school helps keep you safe.', 'Beritahu guru segera supaya orang dewasa di sekolah membantu menjaga anda.', '立刻告诉老师，让学校里可信任的大人来保护你。'),
            '2.4 tell police.jpg': tr('Ask police or a doctor for help whenever you are in danger away from home.', 'Minta bantuan polis atau doktor apabila anda dalam bahaya di luar rumah.', '当你遇到危险需要保护时，向警察或医生求助。')
        },
        '1-2-order': {
            '1.2 home bedroom photo.jpg': tr('First go into your private bedroom before you change clothes.', 'Mula-mula masuk ke bilik tidur peribadi anda sebelum menukar baju.', '第一步先走进你的私密卧室，再准备换衣服。'),
            '1.2 home bathroom photo.jpg': tr('First go inside a private bathroom where others cannot see you.', 'Mula-mula masuk ke bilik air peribadi anda supaya orang lain tidak nampak.', '第一步先进入只有你自己的私密浴室。'),
            '1.2 door closed.jpg': tr('Always close the door before you take off clothes so nobody can see you.', 'Sentiasa tutup pintu sebelum anda menukar baju supaya tiada siapa nampak.', '一定要先把门关紧再换你的衣服，这样别人才看不见。'),
            '1.2 home door photo.jpg': tr('Shut your door tight first to protect your private body while dressing.', 'Tutup pintu rapat dahulu untuk melindungi badan peribadi anda semasa berpakaian.', '先关紧房门再换衣，保护好你的隐私身体。'),
            '4.2 get dressed.jpg': tr('With the door closed, put on your clean clothes privately and neatly.', 'Setelah pintu tertutup, pakai baju bersih anda dengan kemas secara peribadi.', '关好门后再穿上你干净整齐的衣服。'),
            '1.2 tidy.jpg': tr('Keep your desk tidy next so your room looks neat before class.', 'Kemaskan meja anda seterusnya supaya bilik anda kelihatan teratur sebelum kelas.', '接着整理好你的书桌，让房间整整齐齐准备上课。'),
            '1.2 school classroom photo.jpg': tr('Once dressed and tidy, you are ready to join your online class!', 'Setelah berpakaian kemas dan teratur, anda bersedia menyertai kelas!', '穿戴整齐、桌面整洁后，你就可以安心开始上课了！')
        },
        '3-5-calm': {
            '3.2 hot.jpg': tr('Notice your body clue first—your hot face tells you a big feeling started.', 'Perhatikan petunjuk badan anda dahulu—muka panas menandakan perasaan besar bermula.', '第一步先觉察你的身体信号——脸发热说明强烈情绪来了。'),
            '3.3 broken.jpg': tr('First notice what upset you so you can pause instead of reacting fast.', 'Perhatikan dahulu apa yang membuat anda sedih supaya anda boleh berhenti seketika.', '先发现让你难过的事情，才能停下来不冲动。'),
            '3.2 heart beat.jpg': tr('Feel your fast heartbeat first—that clue tells you it is time to slow down.', 'Rasa jantung berdegup laju dahulu—petunjuk itu mengingatkan anda untuk perlahan.', '先觉察到心跳变快——这是提示你该放慢呼吸的信号。'),
            '3.2 relaxed.jpg': tr('Next stop and take slow deep breaths so your body starts feeling safe and calm.', 'Seterusnya berhenti dan tarik nafas dalam perlahan supaya badan anda kembali tenang.', '接着停下来慢慢深呼吸，让你的身体平静下来。'),
            '3.3 ask.jpg': tr('Once calmer, use your voice to ask a trusted adult nicely for help.', 'Apabila lebih tenang, guna suara anda untuk meminta bantuan orang dewasa dengan baik.', '稳下来后，用你平静的话礼貌地请信任的大人帮忙。'),
            '3.2 yeah.jpg': tr('Great—taking calm steps helps your body feel steady, calm, and ready again!', 'Bagus—mengambil langkah tenang membantu badan anda rasa stabil dan bersedia semula!', '太棒了——按步骤调整后，你又能感到平静、准备好了！'),
            '3.2 light.jpg': tr('Well done—now your body feels calm, light, and ready to continue your day!', 'Syabas—sekarang badan anda terasa tenang, ringan dan bersedia semula!', '做得好——现在你的身体轻松又平稳，可以继续接下来的事！')
        },
        '4-1a-hygiene': {
            '4.2 h1.1.jpg': tr('Turn on the tap first so clean water wets your hands.', 'Buka paip dahulu supaya air bersih membasahkan tangan anda.', '先打开水龙头，用清水把你的手打湿。'),
            '4.2 h2.1.jpg': tr('Put soap on your wet hands so you can wash germs away.', 'Letak sabun pada tangan basah anda untuk mencuci kuman.', '在你的湿手上挤洗手液，准备洗去细菌。'),
            '4.2 h3.jpg': tr('Rub your hands and between your fingers to scrub away hidden germs.', 'Gosok tangan anda dan celah jari untuk menanggalkan kuman tersembunyi.', '仔细搓洗你的双手和指缝，把躲起来的细菌洗掉。'),
            '4.2 h4.jpg': tr('Rinse all the soapy bubbles off your hands with clean running water.', 'Bilas semua buih sabun pada tangan anda dengan air bersih yang mengalir.', '用流动的清水把你手上的泡泡彻底冲干净。'),
            '4.2 h5.jpg': tr('Turn off the tap next so you save clean water.', 'Tutup paip air selepas membilas supaya anda tidak membazir air.', '冲干净后记得关掉水龙头，帮你节约每一滴清水。'),
            '4.2 h6.jpg': tr('Dry your clean hands with a towel so your hands stay fresh.', 'Lap tangan bersih anda dengan tuala supaya sentiasa segar.', '最后用干净毛巾擦干你的双手，保持清爽。'),
            '4.2 b1.jpg': tr('Put a pea-sized drop of toothpaste on your brush first.', 'Letak sedikit ubat gigi pada berus anda dahulu.', '先在你的牙刷上挤一点牙膏。'),
            '4.2 b2.jpg': tr('Brush your teeth gently in small circles to clean away food.', 'Berus gigi anda dengan lembut untuk membersihkan sisa makanan.', '轻轻打圈刷你的每一颗牙齿，刷掉食物残渣。'),
            '4.2 b4.jpg': tr('Rinse your mouth with clean water and spit out the foam.', 'Kumur mulut anda dengan air bersih dan ludahkan buih.', '用清水漱口并把泡泡从你嘴里吐干净。'),
            '4.2 b6.jpg': tr('Rinse your toothbrush clean under water so it stays fresh for next time.', 'Bilas berus gigi anda dengan air bersih supaya sedia untuk esok.', '把你的牙刷冲洗干净，下次用才卫生。'),
            '4.2 b7.jpg': tr('Wipe your mouth dry with a clean towel when finished.', 'Lap mulut anda dengan tuala bersih setelah selesai.', '最后用干净毛巾擦干你的嘴巴周围。'),
            '4.2 s1.jpg': tr('Wet your hair and body under the shower first.', 'Basahkan rambut dan badan anda di bawah pancuran dahulu.', '先用花洒把你的头发和全身淋湿。'),
            '4.2 s2.jpg': tr('Wash your hair gently with shampoo next to remove sweat and dirt.', 'Cuci rambut anda dengan syampu untuk membuang peluh dan kotoran.', '接着用洗发水轻轻洗你的头发，洗掉汗水和灰尘。'),
            '4.2 s3.jpg': tr('Wash your whole body with soap next so your skin stays fresh.', 'Sabun seluruh badan anda seterusnya supaya kulit anda kekal segar.', '再用沐浴露清洗你的全身，让皮肤干净清爽。'),
            '4.2 s4.jpg': tr('Rinse all the shampoo and soap bubbles off your body.', 'Bilas semua buih syampu dan sabun dari badan anda.', '把你头上和身上的泡泡全部冲干净。'),
            '4.2 s5.jpg': tr('Turn off the shower tap when your bubbles are all rinsed off.', 'Tutup pancuran air apabila anda sudah membilas semua buih.', '把你身上的泡泡冲干净后，关掉花洒开关。'),
            '4.2 s6.jpg': tr('Dry your body thoroughly with a clean towel before you dress.', 'Lap badan anda dengan tuala bersih sehingga kering sebelum berpakaian.', '最后用干净毛巾擦干你的身体再穿衣服。')
        }
    };

    var ORDER_WRONG = {
        '2-2-order': tr('Wait—think which action comes right now so you stop the unsafe moment first, before moving away or getting help.', 'Tunggu—fikir tindakan mana perlu dibuat sekarang dahulu sebelum menjauh atau mencari bantuan.', '等一等——想想现在这一步最先该做什么保护自己，然后再离开或找大人帮忙。'),
        '1-2-order': tr('Think what comes right before that step—always enter a private room and close the door before changing.', 'Fikir apa langkah sebelumnya—sentiasa masuk bilik peribadi dan tutup pintu sebelum menukar baju.', '想想上一步还差什么——换衣服前要先进入私密房间并把门关好。'),
        '3-5-calm': tr('Check what happens right now—notice your feeling and slow down to breathe before moving to the next step.', 'Semak langkah sekarang—perasan perasaan anda dan tarik nafas perlahan sebelum langkah seterusnya.', '看看现在该做什么——先觉察情绪并停下来深呼吸，再往下一步。'),
        '4-1a-hygiene': tr('Not yet! Think what needs to happen right before that step so your clean routine works properly.', 'Belum lagi! Fikir apa yang perlu dibuat sebelum langkah itu dalam rutin kebersihan anda.', '还不是这一步！想想在这之前要先完成什么清洁动作。')
    };

    // -------------------------------------------------------------------------
    // 5. PICK FEEDBACK (6 games × 9 scenes = 54 scenes + choice-specific hints)
    // -------------------------------------------------------------------------
    var PICK_OK = {
        // 2-4-pick
        pickS1: tr('Saying NO and moving away keeps your body safe from strangers.', 'Mengatakan TIDAK dan menjauhkan diri menjaga keselamatan badan anda.', '大声说“不”并走开，能保护你远离陌生人的危险。'),
        pickS2: tr('Telling them to stop protects your comfort when a hug feels too tight.', 'Menyuruh berhenti melindungi keselesaan anda apabila pelukan terlalu ketat.', '抱得太紧不舒服时，说出“停，我不喜欢”能保护你的界线。'),
        pickS3: tr('Moving away and telling a trusted adult gets you help right away when hurt.', 'Menjauh dan memberitahu orang dewasa membantu anda mendapat perlindungan segera.', '你受伤时离开现场并告诉信任的大人，能立刻得到帮助。'),
        pickS4: tr('Saying NO and stepping away stops a stranger from touching your hair.', 'Mengatakan TIDAK dan menjauh menghentikan orang asing menyentuh rambut anda.', '说“不”并走开，可以制止陌生人随便摸你的头发。'),
        pickS5: tr('Saying STOP tells others clearly when a pinch hurts you.', 'Mengatakan BERHENTI memberitahu dengan jelas apabila cubitan menyakitkan anda.', '别人用力捏你弄痛你时，清楚说“停”能让他们知道界线。'),
        pickS6: tr('Moving away and telling a trusted adult protects you from unsafe lap sitting.', 'Menjauh dan memberitahu orang dewasa melindungi anda daripada duduk di pangkuan asing.', '不熟悉的成年人叫你坐腿上时，走开并告诉大人最安全。'),
        pickS7: tr('Closing the door and telling Mom or Dad right away keeps you safe from peeking.', 'Menutup pintu dan memberitahu Emak atau Ayah segera melindungi privasi anda daripada diintai.', '发现偷看立刻关上门并告诉爸爸妈妈，能保护你的隐私安全。'),
        pickS8: tr('Never keep touch secrets—telling Mom, Dad, or a teacher keeps you safe.', 'Jangan simpan rahsia sentuhan—memberitahu Emak, Ayah atau guru melindungi anda.', '绝不保守触碰的秘密，告诉爸爸妈妈或老师才能保护你。'),
        pickS9: tr('Stepping away and saying please stop keeps you safe from a lingering hand that feels weird.', 'Berundur dan kata tolong berhenti menamatkan sentuhan yang membuat anda rasa tidak selesa.', '大人手放你肩膀太久感觉不对时，退开并请对方停下来。'),

        // 3-3-pick
        calmS1: tr('Taking a breath and telling your teacher solves toy grabbing safely without hitting.', 'Menarik nafas dan memberitahu guru membantu anda menyelesaikan masalah tanpa bergaduh.', '深呼吸后告诉你的老师，不用抢不用打就能安全解决。'),
        calmS2: tr('Breathing slowly and asking for help lets an adult help you look for your toy.', 'Bernafas perlahan dan meminta tolong membolehkan orang dewasa membantu anda mencari.', '慢慢呼吸再请大人帮忙，大家能一起帮你找回玩具。'),
        calmS3: tr('Pausing, breathing, and saying OK helps your body stay calm when you hear no.', 'Berhenti, bernafas dan kata OK membantu badan anda kekal tenang apabila dilarang.', '先停下来深呼吸再说“好的”，能帮你平稳接受不能吃零食。'),
        calmS4: tr('Taking a breath and speaking calmly keeps you and everyone safe after an accident.', 'Menarik nafas dan bercakap tenang menjaga anda selamat selepas kemalangan kecil.', '不小心打翻东西时你先深呼吸、平静提醒，能安全解决问题。'),
        calmS5: tr('Using calm words like "Excuse me, I was here first" protects your turn kindly.', 'Guna kata tenang "Maaf, saya di sini dahulu" menjaga giliran anda dengan baik.', '有人插队时用平静的话说明“我先排在这里”，帮你礼貌又坚定地守住位置。'),
        calmS6: tr('Waiting your turn and asking nicely helps you share toys peacefully.', 'Menunggu giliran dan bertanya dengan baik membantu anda berkongsi dengan aman.', '你耐心等一等并礼貌询问“下一个可以给我玩吗”，能友好轮流玩。'),
        calmS7: tr('Putting hands down, breathing slowly, and telling a teacher keeps you and others safe.', 'Menurunkan tangan, bernafas perlahan dan beritahu guru menjaga keselamatan anda semua.', '你非常生气时放下手、慢呼吸并找老师帮忙，既不伤自己也不伤人。'),
        calmS8: tr('Stepping to a quiet spot and breathing slowly helps you calm overwhelming feelings inside a shop.', 'Pergi ke tempat senyap dan bernafas perlahan membantu menenangkan diri anda di kedai.', '想在店里大喊时走到安静角落慢慢呼吸，能帮你找回平静。'),
        calmS9: tr('Asking a trusted adult for a calm break gives your senses time to rest.', 'Meminta rehat tenang daripada orang dewasa memberi deria anda masa untuk pulih.', '太吵太难受时请信任的大人让你休息一下，能帮你的感官舒缓。'),

        // 5-2-pick
        bndS1: tr('Saying "No, thank you" and walking away keeps you safe from strangers.', 'Berkata "Tidak, terima kasih" dan berjalan pergi menjaga keselamatan anda.', '对陌生人的糖果说“不，谢谢”并走开，能保护你的安全。'),
        bndS2: tr('Saying STOP and telling a trusted adult protects your body when someone pulls you.', 'Mengatakan BERHENTI dan memberitahu orang dewasa melindungi badan anda apabila ditarik.', '别人拉你手臂你不喜欢时，说“停”并告诉信任的大人保护自己。'),
        bndS3: tr('Saying "No, thank you" kindly lets you say no to play without hurting anyone.', 'Mengatakan "Tidak, terima kasih" dengan baik membolehkan anda menolak tanpa menyakiti.', '你不想玩时礼貌说“不，谢谢，下次吧”，既表达界线又尊重别人。'),
        bndS4: tr('Saying "No thanks, hands to myself" protects your personal space kindly.', 'Kata "Tidak terima kasih, tangan pada diri sendiri" menjaga ruang peribadi anda.', '你不想牵手时礼貌说“不用了谢谢”，能护好自己的身体空间。'),
        bndS5: tr('Never share your name or address with strangers—say no and return to your parents.', 'Jangan kongsi nama atau alamat dengan orang asing—kata tidak dan pergi ke ibu bapa anda.', '绝不告诉陌生人你的姓名或住址——说“不”并回到爸爸妈妈身边。'),
        bndS6: tr('Saying "Okay" and playing something else respects your friend\'s boundary.', 'Mengatakan "Baiklah" dan bermain benda lain menghormati sempadan kawan anda.', '朋友说不想玩时你说“好吧”去玩别的，就是尊重别人的界线。'),
        bndS7: tr('When a friend says "Do not touch me," stopping right away shows you respect their body.', 'Apabila kawan kata "Jangan sentuh saya", anda berhenti serta-merta untuk menghormati badannya.', '朋友说“别碰我”时你立刻停手给空间，尊重了对方的身体界线。'),
        bndS8: tr('Speaking up "Too tight, please let go" lets relatives know your boundary.', 'Bersuara "Terlalu ketat, tolong lepaskan" memberitahu saudara sempadan anda.', '拥抱太紧时开口说“太紧了请放开”，清楚守住你的舒适界线。'),
        bndS9: tr('Asking them to ask first—or telling your teacher—handles grabbing peacefully.', 'Minta dia bertanya dahulu—atau beritahu guru anda—mengurus masalah dengan tenang.', '你的橡皮被直接拿走时说“请先问一问”或找老师，能平和保护物品边界。'),

        // 1-1-privacy
        privS1: tr('Closing the door in a private room keeps your body hidden while changing.', 'Menutup pintu di bilik peribadi melindungi badan anda semasa menukar baju.', '在私密房间关上门换衣服，能保护好你的隐私部位。'),
        privS2: tr('Showering alone behind a closed bathroom door keeps your body private and safe.', 'Mandi seorang diri dengan pintu tertutup menjaga privasi dan keselamatan anda.', '你在关好门的浴室单独洗澡，既安全又守住隐私。'),
        privS3: tr('Your bedroom with the door closed is a safe private place to change clothes.', 'Bilik tidur anda dengan pintu tertutup ialah tempat peribadi untuk menukar baju.', '家里关上门的卧室是你安全又私密的换衣服地点。'),
        privS4: tr('Talking privately with Mom or Dad is the respectful place for your private body questions.', 'Bercakap secara peribadi dengan Emak atau Ayah sesuai untuk soalan badan anda.', '关于你身体的私密问题，私下单独问爸爸妈妈最合适。'),
        privS5: tr('Dressing neatly at a tidy desk keeps your body and home private on camera.', 'Anda berpakaian kemas di meja teratur untuk menjaga privasi badan dan bilik semasa kelas video.', '上视频课时穿戴整齐坐在整洁书桌前，能保护好你和家里的隐私。'),
        privS6: tr('Never send your private photos online—say no and tell Mom, Dad, or a trusted adult right away.', 'Jangan sekali-kali hantar gambar peribadi anda—beritahu Emak, Ayah atau orang dewasa segera.', '绝对不在网上发你的隐私照片，立刻拒绝并告诉爸爸妈妈或信任的大人。'),
        privS7: tr('Always change inside a closed fitting room where other shoppers cannot see you.', 'Sentiasa tukar baju di bilik cuba tertutup supaya pembeli lain tidak nampak anda.', '你试衣服时一定要进关好门的试衣间，不让外人看见你。'),
        privS8: tr('Closing and locking the toilet stall door protects your privacy at school.', 'Menutup dan mengunci pintu tandas melindungi privasi anda di sekolah.', '你在学校上厕所记得关紧并锁上隔间门，保护好你的隐私。'),
        privS9: tr('Never send your photo to a stranger—tell a trusted adult right away.', 'Jangan hantar gambar anda kepada orang asing—beritahu orang dewasa dipercayai segera.', '绝不给陌生人发你的照片——立刻告诉爸爸妈妈或信任的大人。'),

        // 4-2-care
        careN1: tr('Showering with soap and wearing clean clothes keeps your growing body fresh after sweat.', 'Mandi bersabun dan memakai baju bersih menjaga badan anda segar selepas berpeluh.', '运动出汗后用沐浴露洗澡换干净衣服，让你的身体清爽健康。'),
        careN2: tr('Washing gently with mild soap and not squeezing keeps pimples from hurting your skin.', 'Mencuci muka lembut tanpa memicit mengelakkan jerawat merosakkan kulit anda.', '温和洗脸不要挤痘痘，能保护你的皮肤不受伤留印。'),
        careN3: tr('Breathing slowly and talking to a trusted adult helps when your growing-up moods feel big.', 'Bernafas perlahan dan berbual dengan orang dewasa membantu emosi anda semasa membesar.', '心情起伏时慢慢呼吸并和信任的大人聊一聊，能让你舒服很多。'),
        careB1: tr('Staying calm, washing up, and telling Mom or Dad is normal and keeps you clean.', 'Bertenang, cuci bersih dan beritahu Emak atau Ayah menjaga kebersihan anda dengan tenang.', '发现你的床单或内裤湿了不要慌，洗干净并告诉爸爸妈妈很正常。'),
        careB2: tr('Rinsing stains with cold water helps you lift the mark cleanly from fabric.', 'Membilas kesan dengan air sejuk membantu anda menanggalkan kotoran dengan lebih bersih.', '你用冷水冲洗污渍，更容易把痕迹洗干净。'),
        careB3: tr('Putting on clean underwear and clothes keeps you dry, comfortable, and healthy.', 'Memakai seluar dalam dan baju bersih menjadikan anda selesa dan sihat.', '洗净后换上干净的内裤和衣服，能让你干爽舒适又健康。'),
        careG1: tr('Using a clean pad and telling Mom or a trusted adult helps you care for your period.', 'Mengguna tuala wanita bersih dan beritahu Emak membantu anda menjaga kebersihan haid.', '经期来时你使用干净卫生巾并告诉妈妈或信任的大人，就能照顾好自己。'),
        careG2: tr('Sticking the pad smoothly inside your clean underwear catches blood neatly and safely.', 'Melekat tuala wanita dengan kemas di dalam seluar dalam bersih menjaga keselesaan anda.', '把卫生巾平整贴在你的干净内裤中间，才能接住经血又舒适安全。'),
        careG3: tr('Washing hands with soap and changing pads regularly keeps your body clean and healthy.', 'Mencuci tangan bersabun dan menukar tuala wanita secara berkala menjaga kesihatan anda.', '你勤用肥皂洗手并定时更换卫生巾，能让你一直干净健康。'),

        // 5-3-consent
        conS1: tr('Asking nicely first gives your friend a real choice before you hold hands.', 'Bertanya dengan baik dahulu memberi kawan anda pilihan sebelum berpegang tangan.', '你想牵手前先礼貌问一问，给了朋友表达是否愿意的选择权。'),
        conS2: tr('Saying "Okay" and keeping hands to yourself respects your friend\'s No.', 'Mengatakan "Baiklah" dan jaga tangan sendiri menghormati jawapan tidak kawan anda.', '朋友说不要时你说“好的”并管好自己的手，就是尊重别人的“不”。'),
        conS3: tr('Asking "Can I play with you?" lets classmates welcome you politely.', 'Bertanya "Boleh saya main bersama?" membolehkan rakan menjemput anda dengan mesra.', '你想加入游戏先问“我可以一起玩吗”，这样既礼貌又尊重大家。'),
        conS4: tr('Stopping touch right away and stepping back protects your classmate\'s comfort.', 'Berhenti menyentuh segera dan berundur menjaga keselesaan rakan sekelas anda.', '同学说“别碰我”时你马上停手退后，守护了对方的舒适空间。'),
        conS5: tr('Politely offering a wave or high-five lets you say no kindly when you do not want a hug.', 'Menawarkan lambaian atau high five membantu anda menolak pelukan dengan sopan.', '你不想拥抱时礼貌地说“不用了谢谢，可以挥挥手”，温柔守住自己界线。'),
        conS6: tr('Asking "Please stop" and telling a teacher helps keep you safe from bag pulling.', 'Anda boleh kata "Tolong berhenti" dan beritahu guru untuk hentikan tarikan beg.', '有人拉扯你的书包时说“请停下来”并告诉老师，能安全制止。'),
        conS7: tr('Asking first and waiting for yes shows respect for your friend\'s belongings.', 'Bertanya dahulu dan menunggu jawapan ya menghormati barang milik kawan anda.', '你借东西先问一问并等对方答应，体现你尊重朋友的物品。'),
        conS8: tr('Giving quiet space when a friend asks shows you care and respect their feelings.', 'Memberi ruang senyap kepada kawan anda menunjukkan anda prihatin dan hormat.', '朋友难过要静一静时你给他安静空间，需要时再找大人帮忙。'),
        conS9: tr('Always ask first and only hug when both of you say yes.', 'Sentiasa tanya dahulu sebelum anda berpeluk dan hanya jika kedua-duanya setuju.', '你拥抱别人前一定要先问，只有双方都说愿意才可以抱。')
    };

    var PICK_WRONG_CHOICE = {
        pickHug: tr('Hugging someone who wants a hug when you do not know them puts your body at risk.', 'Memeluk orang yang anda tidak kenal membahayakan keselamatan badan anda.', '去抱不认识的人会让你处于危险中。'),
        pickFreeze: tr('Staying quiet does not make an unsafe touch stop—your voice matters!', 'Berdiam diri tidak menghentikan sentuhan yang tidak selamat—suara anda penting!', '什么都不说不会让不舒服的触碰停下来，你可以勇敢说出来！'),
        pickKeep: tr('Keeping a hug that squishes or traps you ignores how uncomfortable your body feels.', 'Terus berpeluk yang menyempit mengabaikan rasa tidak selesa badan anda.', '觉得太紧难受还继续抱着，会让你越来越不舒服。'),
        pickHit: tr('Hitting back can hurt someone and start a fight—use your words and tell an adult instead.', 'Membalas pukulan boleh mencederakan—guna kata-kata dan beritahu orang dewasa.', '动手打回去会弄伤别人把事情变糟，要用语言喊停并找大人。'),
        pickPushBack: tr('Pushing back turns it into a fight—move away and get adult help instead.', 'Menolak balik mencetuskan pergaduhan—menjauh dan dapatkan bantuan orang dewasa.', '推回去只会变成打架——离开并告诉大人才安全。'),
        pickNothing: tr('Staying silent lets unfair or unsafe behavior keep happening to you.', 'Tidak berkata apa-apa membiarkan kelakuan tidak selamat terus berlaku kepada anda.', '什么都不说会让不公平或不安全的事继续发生。'),
        pickKeepChanging: tr('Never keep changing with an open door when someone is peeking—cover up and get help!', 'Jangan terus tukar baju dengan pintu terbuka jika ada yang mengintai—tutup dan minta tolong!', '有人偷看时绝对不能开着门继续换，要立刻关门并告诉大人！'),
        pickKeepSecret: tr('Unsafe people ask you to keep touch secrets—you never have to hide a touch from Mom or Dad.', 'Orang tidak selamat menyuruh anda merahsiakan sentuhan—beritahu Emak atau Ayah segera.', '坏人才会要求把触碰当作秘密——永远不要瞒着爸爸妈妈！'),
        calmGrab: tr('Grabbing a toy back often leads to pushing or crying—ask an adult to help settle turns.', 'Merampas balik sering mencetuskan pergaduhan—minta orang dewasa membantu giliran.', '硬抢回来容易变成推打争吵，请老师帮你们轮流才好。'),
        calmHit: tr('Hitting hurts someone else\'s body and gets you in trouble even if you felt angry first.', 'Memukul menyakiti orang lain dan menyusahkan anda walaupun anda marah dahulu.', '就算生气也不可以打人，伤到别人会把事情变得更糟。'),
        calmYell: tr('Yelling loudly upsets your body more and does not solve what went wrong.', 'Menjerit kuat lebih membebankan badan anda dan tidak menyelesaikan masalah.', '大声尖叫不仅让你更难受，也解决不了眼前的麻烦。'),
        calmRun: tr('Running off alone makes it harder for a safe adult to find and help you.', 'Berlari pergi seorang diri menyukarkan orang dewasa selamat mencari dan membantu anda.', '乱跑走开会让照顾你的大人找不到你、帮不了你。'),
        calmGrabSnack: tr('Grabbing a snack after hearing no breaks family rules—pause and breathe instead.', 'Mengambil snek selepas dilarang melanggar peraturan—berhenti dan tarik nafas dahulu.', '说了不可以还去抢零食会破坏规则——先深呼吸冷静。'),
        calmBreakBack: tr('Breaking their things back causes more damage instead of solving the accident.', 'Merosakkan barangnya balik menambah masalah berbanding menyelesaikan kemalangan kecil.', '故意弄坏对方的东西只会引起更大的麻烦，不能解决问题。'),
        calmPushLine: tr('Pushing someone out of line can make them fall—use calm words instead.', 'Menolak orang keluar barisan boleh menyebabkannya jatuh—guna kata-kata tenang.', '把人推出队伍可能会让他摔伤——用平静的话说清楚。'),
        calmSnatch: tr('Snatching a toy right out of someone\'s hands starts a fight instead of sharing turns.', 'Merampas mainan dari tangan kawan mencetuskan pergaduhan, bukan berkongsi.', '直接从别人手里抢走玩具会引起争吵，不如礼貌问能不能轮流玩。'),
        calmThrowToy: tr('Throwing a toy can break things or hit someone by mistake—put your hands down.', 'Membaling mainan boleh memecahkan barang atau terkena orang—turunkan tangan.', '扔玩具可能会砸坏东西或打到别人——先把东西放下。'),
        calmScreamShop: tr('Screaming inside a shop scares people and makes your ears feel even louder.', 'Terus menjerit di kedai membuat keadaan lebih bising dan menekan deria anda.', '在店里大叫会吓到大家，也会让周围显得更吵让你更难受。'),
        calmHideAllDay: tr('Hitting a wall can hurt your hands and does not let an adult know you need quiet time.', 'Memukul dinding boleh menyakitkan tangan dan tidak memberi isyarat anda perlukan rehat.', '撞墙会弄痛你的手，大人也不知道你需要安静休息。'),
        bndTake: tr('Never take candy from a stranger—you do not know what is safe or where they want to lead you.', 'Jangan ambil gula-gula orang asing—anda tidak tahu sama ada ia selamat.', '绝不能拿陌生人的糖果，你不知道里面有什么、安不安全。'),
        bndGo: tr('Never walk away with a stranger—stay strictly with Mom, Dad, or a trusted adult.', 'Jangan ikut orang asing—kekal bersama Emak, Ayah atau orang dewasa dipercayai.', '千万不能跟陌生人走——一定要待在爸爸妈妈或老师身边。'),
        bndFight: tr('Fighting and yanking back can hurt your arm—say STOP loudly and get adult help.', 'Tarik-menarik kuat boleh mencederakan lengan—kata BERHENTI dan cari orang dewasa.', '硬拉扯容易扭伤手臂——大声说“停”并找信任的大人。'),
        bndQuiet: tr('Staying quiet when someone bothers you leaves you stuck—speak up firmly!', 'Berdiam diri membiarkan gangguan berterusan—bersuara dengan tegas!', '有人弄你不舒服还忍气吞声只会一直受委屈，要大声说“不”！'),
        bndHit: tr('Pushing or hitting hurts others instead of stating your boundary calmly.', 'Menolak atau memukul menyakiti orang lain berbanding menyatakan sempadan dengan tenang.', '推打别人会造成伤害，不如冷静清楚地说出你的想法。'),
        bndForce: tr('Forcing yourself to play when you feel uncomfortable ignores your own feelings.', 'Memaksa diri bermain apabila tidak mahu mengabaikan perasaan anda sendiri.', '明明不想玩还硬撑着，会忽视你自己的感受。'),
        bndHoldForce: tr('Holding someone\'s hand when you do not want to makes you feel uncomfortable.', 'Memegang tangan walaupun tidak mahu membuat anda rasa tidak selesa.', '不想牵手还强迫自己牵，会让你觉得别扭难受。'),
        bndTellAddr: tr('Never share your name or home address with strangers—keep personal details private!', 'Jangan kongsi nama atau alamat rumah kepada orang asing—simpan secara rahsia!', '绝对不要告诉陌生人姓名和住址——个人信息必须保密！'),
        bndForcePlay: tr('Forcing a friend to play after they said no breaks their boundary.', 'Memaksa kawan bermain selepas dia kata tidak melanggar sempadannya.', '朋友都说不想玩了还硬逼他，这是不尊重别人的界线。'),
        bndTouchMore: tr('Continuing to touch someone after they said stop disrespects their body boundary.', 'Terus menyentuh selepas dia kata berhenti tidak menghormati sempadan badannya.', '对方已经说“别碰我”还继续碰，是非常不尊重界线的行为。'),
        bndSayNothing: tr('Staying silent when a hug feels too tight means they may not realize it hurts you.', 'Berdiam diri apabila pelukan terlalu ketat membuat mereka tidak tahu ia menyakitkan.', '抱太紧时什么都不说，对方可能不知道你觉得勒得慌。'),
        bndTakeBackHit: tr('Hitting a classmate over an eraser causes harm—use calm words or tell the teacher.', 'Memukul rakan kerana pemadam mencederakan—guna kata tenang atau beritahu guru.', '因为橡皮动手打同学会伤人惹祸，先开口提醒或找老师。'),
        privOpenDoor: tr('An open door lets anyone walking past see your private body!', 'Pintu terbuka membolehkan sesiapa yang lalu melihat badan peribadi anda!', '门开着的话，外面经过的人都会看见你的隐私部位！'),
        privLiving: tr('A living room is shared with everyone—never change clothes where others walk through.', 'Ruang tamu dikongsi bersama—jangan tukar baju di tempat orang lalu-lalang.', '客厅是大家都能走动的地方，绝不能在这里换衣服。'),
        privShowerPublic: tr('Washing naked where others can see gives you zero body privacy.', 'Mandi di tempat orang lain boleh nampak langsung tidak menjaga privasi badan anda.', '在别人能看到的地方光着洗澡，完全没有保护你的隐私。'),
        privClassroom: tr('A classroom is a public room with classmates and teachers—keep private things for home or locked stalls.', 'Bilik darjah tempat terbuka bersama rakan dan guru—simpan hal peribadi untuk tempat tertutup.', '教室里大家都在，不是谈论或做私密事情的地方。'),
        privDinnerTable: tr('Shouting private body questions at dinner makes everyone uncomfortable—wait to ask Mom or Dad privately.', 'Menjerit soalan peribadi di meja makan membuat orang tidak selesa—tanya Emak atau Ayah secara peribadi.', '在餐桌上大声喊隐私问题不礼貌也不妥当，等私下单独问爸妈。'),
        privMessyRoom: tr('Pajamas or a messy bed on video camera shows private home habits to the whole class.', 'Baju tidur atau bilik bersepah pada kamera mendedahkan privasi rumah kepada kelas.', '穿着睡衣或露出乱房间上视频课，会把家里隐私拍给所有人看。'),
        privSendOne: tr('Even one private photo sent online cannot be taken back—never share private pictures.', 'Sekali gambar peribadi dihantar dalam talian, ia tidak boleh ditarik balik—jangan sekali-kali hantar!', '只要发出哪怕一张隐私照片就收不回来了，千万不能发！'),
        privShopAisle: tr('People shopping in the aisle can see you—never undress in the middle of a store.', 'Pembeli di lorong kedai boleh nampak anda—jangan menukar baju di kawasan terbuka.', '商店过道人来人往都能看见你，换试衣服必须进试衣间。'),
        privWaitOutside: tr('Leaving a school toilet door open lets classmates look inside—always lock the stall.', 'Membiarkan pintu tandas terbuka membenarkan rakan melihat ke dalam—sentiasa kunci pintu.', '不关厕所隔间门会让别人看进来——一定要关好并锁上门。'),
        careStaySweaty: tr('Leaving sweat on your skin traps germs and odors instead of keeping your body healthy.', 'Membiarkan peluh di kulit memerangkap kuman dan bau badan.', '流汗后不洗澡会把汗渍和细菌留在皮肤上，容易生病发臭。'),
        careSqueezePimple: tr('Squeezing or scratching pimples hurts your skin and can cause infection or marks.', 'Memicit atau menggaru jerawat merosakkan kulit dan boleh menyebabkan jangkitan.', '用手挤或抓痘痘会弄破皮肤发炎，还容易留下疤痕。'),
        careShoutBreak: tr('Throwing things when upset can break items or hurt someone—breathe slowly instead.', 'Membaling barang apabila marah boleh merosakkan barang atau mencederakan orang.', '心情不好就摔东西既危险又解决不了难过——慢慢呼吸并找大人聊聊。'),
        careWetHide: tr('Hiding wet sheets leaves them damp and keeps you worried instead of getting quick help.', 'Menyorok cadar basah membuatnya lembap dan anda terus risau tanpa bantuan.', '把湿床单藏起来只会一直潮湿发臭，其实告诉爸妈一点也不用害怕。'),
        careWetIgnore: tr('Staying in wet underwear can chill you and irritate your skin—change cleanly right away.', 'Memakai pakaian dalam basah membuat kulit gatal dan tidak selesa—tukar pakaian bersih.', '一直穿着湿衣服会着凉也不卫生，洗净换上干爽衣物才舒服。'),
        careHotWater: tr('Leaving stains unwashed makes them harder to clean out—rinse promptly with cold water.', 'Membiarkan kesan kotor menjadikannya sukar ditanggalkan—bilas cepat dengan air sejuk.', '放着污渍不管会越来越难洗，趁早用冷水冲才容易干净。'),
        careSameUndies: tr('Putting dirty underwear back on puts germs right against your clean skin.', 'Memakai semula seluar dalam kotor meletakkan kuman kembali pada kulit bersih anda.', '洗完澡还穿脏内裤，会把细菌重新带回干净皮肤上。'),
        careHidePad: tr('Hiding or staying silent leaves you managing big body changes alone without supplies.', 'Berdiam diri membuat anda mengurus perubahan badan seorang diri tanpa bantuan.', '躲起来不说就没有大人帮你准备干净用品，也会让你更紧张。'),
        careSkipPad: tr('Doing nothing during a period lets blood stain your clothes—using a pad keeps you clean.', 'Tidak berbuat apa-apa menyebabkan baju terkena kotoran—guna tuala wanita untuk kebersihan.', '什么都不做会让经血弄脏衣服，用卫生巾就能干爽舒适。'),
        carePadOutside: tr('Sticking a pad on the outside of pants will not catch anything—place it inside clean underwear.', 'Melekat tuala wanita di luar seluar tidak berfungsi—letak di bahagian dalam seluar dalam.', '把卫生巾贴在裤子外面接不到经血，要贴在干净内裤里面。'),
        carePadNever: tr('Wearing the same pad too long traps wetness and germs—change it regularly with clean hands.', 'Memakai tuala wanita sama terlalu lama memerangkap kuman—tukar secara berkala.', '一整周用同一片会滋生细菌，必须定时更换新的并洗手。'),
        conGrabHand: tr('Grabbing someone\'s hand without asking surprises them and crosses their space.', 'Menarik tangan tanpa bertanya mengejutkan mereka dan melanggar ruang peribadi.', '不问就直接抓别人的手会吓到对方，也没有尊重他的边界。'),
        conPullHand: tr('Pulling their hand after they said no forces your touch against their will.', 'Menarik tangan selepas dia kata tidak memaksa sentuhan tanpa keizinan.', '朋友已经说不想牵手还硬拉，就是强迫别人、不尊重“不”。'),
        conPushIn: tr('Pushing into a game without asking disrupts everyone playing—ask nicely first.', 'Menolak masuk permainan tanpa bertanya mengganggu kawan—tanya dengan baik dahulu.', '不问就硬挤进游戏里不礼貌，先开口问大家愿不愿意一起玩。'),
        conPokeBack: tr('Poking someone back after they said stop ignores their boundary and upsets them.', 'Mencucuk lagi selepas dia kata berhenti mengabaikan sempadan dan menyakitkan hati.', '别人说别碰了还去戳他，是不尊重身体界线的行为。'),
        conForceHug: tr('Never force yourself into a hug you hate—your feelings matter just as much!', 'Jangan paksa diri memeluk jika anda tidak mahu—perasaan anda juga penting!', '不情愿的时候不用勉强拥抱，你的意愿和感受同样重要！'),
        conPullBack: tr('Pulling harder turns a tug into a fight—speak up and ask a teacher for help.', 'Menarik lebih kuat mencetuskan pergaduhan—bersuara dan minta bantuan guru.', '越用力拉扯越容易受伤起冲突——喊停并请老师解决。'),
        conSnatchPencil: tr('Taking a friend\'s pencil off their desk without permission feels unfair to them.', 'Mengambil pensel dari meja tanpa izin terasa tidak adil bagi kawan anda.', '不问就拿别人桌上的笔会让朋友生气，觉得不被尊重。'),
        conFollowCloser: tr('Crowding someone who asked to be left alone makes them feel trapped and more upset.', 'Menghampiri rapat apabila dia mahu ruang sunyi membuatnya lebih tertekan.', '朋友想要静一静时还贴在面前跟着，会让他觉得烦躁压迫。'),
        conHugSurprise: tr('Grabbing someone from behind without warning startles them—always ask first face to face.', 'Memeluk mengejut dari belakang memeranjatkan orang—tanya dahulu dari depan.', '从背后突然冲上去抱住会吓到别人，拥抱前一定要先征求同意。')
    };

    var PICK_SCENE_WRONG_OVERRIDE = {
        'careN1:careHidePad': tr('Hiding won\'t wash sweat off your skin—take a clean shower after sports.', 'Bersembunyi tidak membersihkan peluh di kulit—mandi bersih selepas bersukan.', '躲起来不说话并不能洗掉运动后的汗水，去洗个澡吧。'),
        'careN3:careHidePad': tr('Bottling up moody feelings alone makes them heavier—talk with a trusted adult.', 'Memendam perasaan seorang diri membuatnya lebih berat—berbual dengan orang dewasa.', '把难过烦躁全藏在心里会更憋闷——找信任的大人聊聊吧。')
    };

    // -------------------------------------------------------------------------
    // 6. METER FEEDBACK (3-4-meter: Step 1 size + Step 2 tool)
    // -------------------------------------------------------------------------
    var METER_S1_OK = {
        meterS1: tr('An untied shoelace is a small problem you can fix calmly.', 'Tali kasut terbuka ialah masalah kecil yang anda boleh selesaikan dengan tenang.', '鞋带松了只是一个小小问题，你可以冷静系好。'),
        meterS2: tr('Waiting in a long line builds medium tight feelings in your body.', 'Menunggu dalam barisan panjang memberi rasa agak tegang pada badan anda.', '排长队等待会让你的身体慢慢觉得紧绷不耐烦，属于中等感受。'),
        meterS3: tr('Being pushed and having your toy taken is a big problem—stop and get help.', 'Ditolak dan mainan dirampas ialah perasaan besar untuk anda—berhenti dan minta tolong.', '你被推倒又被抢玩具是很强烈的感受——先停下来找大人帮忙。'),
        meterS4: tr('A broken bottle feels upsetting and tight for you—this medium feeling needs calm words.', 'Botol pecah membuat badan anda tegang—perasaan sederhana ini perlukan kata tenang.', '你的水壶摔坏了心里发紧难受——这是中等感受，深呼吸后再说。'),
        meterS5: tr('A loud supermarket makes your body feel tight—that medium feeling needs calming.', 'Pasar raya bising membuat badan anda tegang—perasaan sederhana perlukan langkah tenang.', '吵闹的超市让你感觉胸口发紧——这属于中等感受，要用感官冷静。'),
        meterS6: tr('An unsafe touch is a big emergency feeling—stop and tell a trusted adult right away.', 'Sentuhan tidak selamat ialah perasaan besar untuk anda—berhenti dan beritahu orang dewasa segera.', '遇到不安全的触碰对你来说是很强烈的警报感受——立刻停下找信任的大人！'),
        meterS7: tr('Sweaty hands and a fast heartbeat show your body feels medium tension—use senses to settle.', 'Tangan berpeluh dan jantung laju tanda badan anda tegang sederhana—guna deria untuk tenang.', '你手心出汗、心跳加快说明情绪升到中等了——试着稳定下来。'),
        meterS8: tr('A hard puzzle causes small frustration you can ease with slow breaths.', 'Teka-teki susah memberi kekecewaan kecil yang anda boleh tenangkan dengan nafas perlahan.', '拼图有点难只是一点点小烦躁，你深呼吸几次就能慢慢解决。'),
        meterS9: tr('Wanting to shout and throw things is a big feeling—stop safely and get help.', 'Mahu menjerit dan membaling barang ialah perasaan besar untuk anda—berhenti dan minta bantuan.', '你气得想大喊和扔东西是非常强烈的感受——赶快停手找老师帮忙！')
    };

    var METER_S1_SIZE = {
        meterS1: 1, meterS2: 2, meterS3: 3, meterS4: 2, meterS5: 2, meterS6: 3, meterS7: 2, meterS8: 1, meterS9: 3
    };
    var METER_S1_WRONG_BY_ACTUAL = {
        '1->2': tr('Notice how quick this problem is to fix—it is smaller than medium tension.', 'Lihat betapa cepat masalah ini boleh diselesaikan—ia lebih kecil daripada sederhana.', '仔细想想这个问题很容易解决，不需要升到中等紧张哦。'),
        '1->3': tr('Take a look—this small everyday hiccup is not an unsafe emergency.', 'Lihat semula—masalah harian kecil ini bukan kecemasan yang berbahaya.', '这只是生活中的小小不便，并不是危险或爆发的大问题。'),
        '2->1': tr('Wait—when your body feels hot, crowded, or shaky, it has already grown past small.', 'Tunggu—apabila badan rasa panas atau tegang, ia sudah lebih daripada kecil.', '等等——身体已经感到紧绷、心跳加快或烦躁，比“小”还要强烈一些哦。'),
        '2->3': tr('Your body feels tense, though you are still safe enough to breathe and settle yourself.', 'Badan terasa tegang tetapi anda masih selamat untuk bernafas dan menenangkan diri.', '虽然身体有点紧绷，但你目前是安全的，还可以自己深呼吸稳定下来。'),
        '3->1': tr('Look closely—someone hurt you or pushed your safety limit; that is way too serious to be small!', 'Lihat teliti—keselamatan anda terganggu; ini terlalu serius untuk dianggap kecil!', '看仔细——这涉及受伤、安全威胁或快失控了，绝不是小问题！'),
        '3->2': tr('Check safety! When someone hurts you, threatens safety, or you might throw things, it is at the top level.', 'Semak keselamatan! Apabila anda terancam atau hampir membaling barang, ia pada tahap paling besar.', '注意安全！涉及身体伤害、危险触碰或想扔东西，已经是最大级别的感受了！')
    };

    var METER_S2_OK = {
        meterS1: tr('Using calm words to ask nicely helps you solve small everyday problems easily.', 'Guna kata tenang untuk membantu anda menyelesaikan masalah kecil harian dengan mudah.', '你用平静的话礼貌请求，能轻松解决生活中的小麻烦。'),
        meterS2: tr('Three slow deep breaths calm your body while you wait patiently in line.', 'Tiga nafas dalam perlahan menenangkan badan anda semasa menunggu dalam barisan.', '你排队觉得久时慢慢深呼吸 3 次，能让紧绷的身体放松。'),
        meterS3: tr('Asking a trusted adult right away protects you when someone takes your toy and pushes you.', 'Meminta bantuan orang dewasa melindungi anda apabila ditolak dan mainan dirampas.', '被推又被抢玩具时找信任的大人帮忙，能保护你的安全。'),
        meterS4: tr('Speaking calmly lets you ask your classmate to be careful instead of shouting.', 'Bercakap tenang membantu anda meminta rakan lebih berhati-hati tanpa menjerit.', '水壶摔坏时你用平静的话请同学下次小心，比大吼或发脾气有效。'),
        meterS5: tr('Your 5-4-3-2-1 senses anchor your attention calmly inside a noisy supermarket.', 'Latihan deria 5-4-3-2-1 menenangkan tumpuan anda di pasar raya yang bising.', '超市很吵时你用 5-4-3-2-1 感官练习，能把注意力稳稳带回来。'),
        meterS6: tr('Telling a trusted adult immediately is the safest step when you face an unsafe touch.', 'Memberitahu orang dewasa dipercayai segera ialah langkah paling selamat untuk anda.', '遇到不安全的触碰立刻告诉信任的大人，是最保护你的做法。'),
        meterS7: tr('Using 5-4-3-2-1 senses slows down your fast heartbeat and brings you back to calm.', 'Latihan deria 5-4-3-2-1 memperlahankan degupan jantung laju dan menenangkan anda.', '手心出汗心跳加快时做 5-4-3-2-1 感官练习，能帮你稳定呼吸。'),
        meterS8: tr('Taking 3 slow breaths clears frustration so you can try the puzzle step by step.', 'Tarik nafas 3 kali mengurangkan rasa kecewa anda supaya anda boleh teruskan teka-teki.', '拼图难时你先慢呼吸 3 次，心里平静了就能一步步接着拼。'),
        meterS9: tr('Asking a trusted adult for help keeps you and everyone at school safe when anger feels huge.', 'Meminta bantuan orang dewasa menjaga keselamatan anda semua apabila kemarahan terasa besar.', '学校里火气大到想砸东西时你立刻找老师帮忙，保护大家安全。')
    };

    var METER_S2_WRONG = {
        meterToolYell: tr('Yelling or throwing things can hurt someone and makes your big feeling even louder.', 'Menjerit atau membaling barang boleh mencederakan orang dan membesarkan lagi kemarahan.', '大喊大叫或扔东西会伤到人，只会让愤怒越变越大。'),
        meterToolHide: tr('Keeping big feelings locked inside leaves you stuck alone without the help you need.', 'Memendam perasaan di dalam membuat anda kekal tersekat tanpa bantuan yang diperlukan.', '全部憋在心里不说话，大人就没办法知道并帮你解决问题。')
    };

    // -------------------------------------------------------------------------
    // 7. COMPACT VISUAL-FIRST LABELS (1-3 words in en, my, zh for Non-Reader)
    // -------------------------------------------------------------------------
    var COMPACT_LABELS = {
        pickSayNoMove: tr('Say NO & go', 'Kata TIDAK & pergi', '说不并走开'),
        pickHug: tr('Hug', 'Peluk', '拥抱'),
        pickFreeze: tr('Stay quiet', 'Diam sahaja', '不出声'),
        pickStop: tr('Say STOP', 'Kata BERHENTI', '说停'),
        pickKeep: tr('Keep hugging', 'Terus peluk', '继续抱'),
        pickHit: tr('Hit', 'Pukul', '打人'),
        pickTellAdult: tr('Go & tell adult', 'Pergi & beritahu', '走开找大人'),
        pickPushBack: tr('Push back', 'Tolak balik', '推回去'),
        pickNothing: tr('Say nothing', 'Diam', '不说'),
        pickCloseTell: tr('Close door & tell', 'Tutup & beritahu', '关门找爸妈'),
        pickKeepChanging: tr('Keep door open', 'Biarkan terbuka', '开着门换'),
        pickNoSecret: tr('Tell adult', 'Beritahu dewasa', '告诉大人'),
        pickKeepSecret: tr('Keep secret', 'Simpan rahsia', '保守秘密'),
        pickStepAway: tr('Step back & stop', 'Undur & berhenti', '退后喊停'),

        calmBreathTell: tr('Breathe & tell', 'Nafas & beritahu', '呼吸告诉老师'),
        calmGrab: tr('Grab back', 'Rampas balik', '抢回来'),
        calmHit: tr('Hit', 'Pukul', '打他'),
        calmBreathAsk: tr('Breathe & ask', 'Nafas & minta', '呼吸求助'),
        calmYell: tr('Yell loudly', 'Menjerit kuat', '大喊大叫'),
        calmRun: tr('Run away', 'Lari pergi', '乱跑走开'),
        calmBreathOk: tr('Breathe & say OK', 'Nafas & kata OK', '呼吸说好'),
        calmGrabSnack: tr('Grab snack', 'Ambil snek', '抢零食'),
        calmBreathApologise: tr('Breathe & talk', 'Nafas & cakap', '呼吸平静说'),
        calmBreakBack: tr('Break back', 'Rosakkan balik', '弄坏回去'),
        calmBreathLine: tr('Use calm words', 'Kata tenang', '平静说明'),
        calmPushLine: tr('Push out', 'Tolak keluar', '推开对方'),
        calmBreathTurn: tr('Wait for turn', 'Tunggu giliran', '等一等轮流'),
        calmSnatch: tr('Snatch toy', 'Rampas mainan', '抢走玩具'),
        calmBreathSafe: tr('Hands down & tell', 'Tangan turun', '放下手找老师'),
        calmThrowToy: tr('Throw toy', 'Baling mainan', '扔玩具'),
        calmBreathQuiet: tr('Quiet spot', 'Tempat senyap', '去安静角落'),
        calmScreamShop: tr('Scream', 'Menjerit', '继续喊'),
        calmBreathBreak: tr('Calm break', 'Rehat tenang', '平静休息'),
        calmHideAllDay: tr('Hit wall', 'Pukul dinding', '敲打墙壁'),

        bndNoThanks: tr('No, go away', 'Tidak, pergi', '说不走开'),
        bndTake: tr('Take candy', 'Ambil gula', '拿糖果'),
        bndGo: tr('Go with them', 'Ikut dia', '跟他走'),
        bndStopTell: tr('STOP & tell', 'BERHENTI & beritahu', '说停找大人'),
        bndFight: tr('Pull hard', 'Tarik kuat', '用力拉'),
        bndQuiet: tr('Stay quiet', 'Diam sahaja', '不出声'),
        bndNoKind: tr('No, thank you', 'Tidak, terima kasih', '不，谢谢'),
        bndHit: tr('Push away', 'Tolak', '推开'),
        bndForce: tr('Force play', 'Paksa main', '硬逼自己'),
        bndNoHand: tr('Hands to self', 'Tangan sendiri', '不牵手'),
        bndHoldForce: tr('Force hold', 'Pegang juga', '强行牵手'),
        bndNoShareInfo: tr('Say NO, stay', 'Tidak & kembali', '不，回爸妈身边'),
        bndTellAddr: tr('Tell address', 'Beritahu alamat', '告诉地址'),
        bndAcceptNo: tr('Say OK', 'Kata Baiklah', '说好吧'),
        bndForcePlay: tr('Force them', 'Paksa dia', '硬拉着玩'),
        bndStopNow: tr('Stop & space', 'Berhenti & ruang', '停手让空间'),
        bndTouchMore: tr('Keep touching', 'Terus sentuh', '继续碰'),
        bndTooTight: tr('Say "Too tight"', 'Kata "Terlalu ketat"', '说太紧了'),
        bndSayNothing: tr('Stay silent', 'Diam sahaja', '不出声'),
        bndAskBack: tr('Ask first / tell', 'Tanya / beritahu', '先问或找老师'),
        bndTakeBackHit: tr('Hit them', 'Pukul dia', '动手打'),

        privCloseDoor: tr('Close door', 'Tutup pintu', '关好房门'),
        privOpenDoor: tr('Open door', 'Biarkan terbuka', '门开着'),
        privLiving: tr('Living room', 'Ruang tamu', '在客厅'),
        privShowerAlone: tr('Closed bathroom', 'Bilik air tertutup', '关门浴室'),
        privShowerPublic: tr('Open area', 'Tempat terbuka', '公开地方'),
        privBedroom: tr('Closed bedroom', 'Bilik tidur tertutup', '关门卧室'),
        privClassroom: tr('Classroom', 'Bilik darjah', '教室里'),
        privAskPrivate: tr('Ask privately', 'Tanya secara peribadi', '私下问爸妈'),
        privDinnerTable: tr('Dinner table', 'Meja makan', '饭桌上喊'),
        privTidyDesk: tr('Dressed & tidy', 'Kemas & teratur', '穿整齐'),
        privMessyRoom: tr('In pajamas', 'Berbaju tidur', '穿睡衣'),
        privNoPhoto: tr('Never send & tell', 'Jangan hantar', '绝不发找大人'),
        privSendOne: tr('Send one', 'Hantar satu', '发一张'),
        privFittingRoom: tr('Closed stall', 'Bilik cuba tertutup', '关门试衣间'),
        privShopAisle: tr('Shop aisle', 'Lorong kedai', '商店过道'),
        privLockStall: tr('Lock stall door', 'Kunci pintu tandas', '锁好隔间门'),
        privWaitOutside: tr('Leave open', 'Biarkan terbuka', '开着门'),

        careWetCalm: tr('Wash & tell', 'Cuci & beritahu', '洗净找爸妈'),
        careWetHide: tr('Hide sheets', 'Sorok cadar', '藏起来'),
        careWetIgnore: tr('Stay wet', 'Pakai basah', '穿湿衣'),
        careColdWater: tr('Cold water', 'Air sejuk', '用冷水冲'),
        careHotWater: tr('Leave dirty', 'Biarkan kotor', '不管它'),
        careCleanUndies: tr('Clean clothes', 'Baju bersih', '换干净衣物'),
        careSameUndies: tr('Dirty clothes', 'Baju kotor', '穿脏的'),
        careUsePad: tr('Use pad & tell', 'Guna tuala & beritahu', '用卫生巾找大人'),
        careHidePad: tr('Tell no one', 'Diam sahaja', '不告诉人'),
        careSkipPad: tr('Do nothing', 'Tidak buat apa', '什么都不做'),
        carePadCenter: tr('Inside underwear', 'Dalam seluar dalam', '贴在内裤里'),
        carePadOutside: tr('Outside pants', 'Luar seluar', '贴在裤外'),
        carePadWash: tr('Wash & change', 'Cuci & tukar', '洗手勤更换'),
        carePadNever: tr('Same pad all week', 'Sama sepanjang minggu', '一直不换'),
        careShowerSoap: tr('Shower & clean', 'Mandi & bersih', '洗澡换衣'),
        careStaySweaty: tr('Skip shower', 'Tidak mandi', '不洗澡'),
        careWashFace: tr('Wash gently', 'Cuci lembut', '温和洗脸'),
        careSqueezePimple: tr('Squeeze pimples', 'Picit jerawat', '用手挤'),
        careTalkCalm: tr('Breathe & talk', 'Nafas & berbual', '呼吸聊一聊'),
        careShoutBreak: tr('Throw things', 'Baling barang', '摔东西'),

        conAskFirst: tr('Ask first', 'Tanya dahulu', '先礼貌问'),
        conGrabHand: tr('Grab hand', 'Tarik tangan', '直接抓手'),
        conRespectStop: tr('OK, hands off', 'Baik, jaga tangan', '说好不碰'),
        conPullHand: tr('Pull anyway', 'Tarik juga', '硬拉手'),
        conAskJoin: tr('Ask to play', 'Tanya untuk main', '问能玩吗'),
        conPushIn: tr('Push in', 'Menolak masuk', '硬挤进去'),
        conGiveSpace: tr('Stop & space', 'Berhenti & ruang', '停手退后'),
        conPokeBack: tr('Poke again', 'Cucuk lagi', '再戳他'),
        conNoPolite: tr('Say "No thanks"', 'Kata "Tidak, terima kasih"', '说不用谢谢'),
        conForceHug: tr('Hug anyway', 'Peluk juga', '勉强抱'),
        conStopAdult: tr('STOP & tell', 'Berhenti & beritahu', '喊停找老师'),
        conPullBack: tr('Pull harder', 'Tarik kuat', '更用力拉'),
        conAskBorrow: tr('Ask & wait', 'Tanya & tunggu', '先问再借'),
        conSnatchPencil: tr('Take it', 'Ambil terus', '直接拿走'),
        conStepBack: tr('Quiet space', 'Beri ruang', '给安静空间'),
        conFollowCloser: tr('Crowd them', 'Rapat sangat', '贴着跟'),
        conAskAlways: tr('Ask both first', 'Tanya dahulu', '双方同意才抱'),
        conHugSurprise: tr('Surprise hug', 'Peluk mengejut', '突然抱住'),

        meterSmall: tr('1 · Small', '1 · Kecil', '1 · 小'),
        meterMedium: tr('2 · Medium', '2 · Sederhana', '2 · 中等'),
        meterBig: tr('3 · Big', '3 · Besar', '3 · 很大'),
        meterToolAsk: tr('Ask calmly', 'Tanya tenang', '平静说'),
        meterToolBreathe: tr('3 slow breaths', '3 nafas dalam', '慢呼吸3次'),
        meterToolSenses: tr('5-4-3-2-1 senses', 'Deria 5-4-3-2-1', '5-4-3-2-1 感官'),
        meterToolAdult: tr('Ask adult', 'Minta tolong dewasa', '找大人帮忙'),
        meterToolYell: tr('Yell / throw', 'Jerit / baling', '大喊或扔'),
        meterToolHide: tr('Keep quiet', 'Pendam sahaja', '憋在心里'),

        orderSay: tr('Say NO', 'Kata TIDAK', '说“不”'),
        orderRun: tr('Move away', 'Jauhkan diri', '走开'),
        orderTell: tr('Tell adult', 'Beritahu dewasa', '告诉大人'),
        orderTellTeacher: tr('Tell teacher', 'Beritahu guru', '告诉老师'),
        orderPolice: tr('Police / Doctor', 'Polis / Doktor', '找警察/医生'),
        o12Room: tr('Bedroom', 'Bilik tidur', '去卧室'),
        o12Bath: tr('Bathroom', 'Bilik air', '去浴室'),
        o12Door: tr('Close door', 'Tutup pintu', '关上门'),
        o12Dress: tr('Clean clothes', 'Baju bersih', '穿衣服'),
        o12Tidy: tr('Tidy desk', 'Meja kemas', '整理书桌'),
        o12Class: tr('Join class', 'Sertai kelas', '去上课'),
        o35Upset: tr('Big feeling', 'Perasaan besar', '觉察情绪'),
        o35Stop: tr('Slow breaths', 'Nafas perlahan', '慢呼吸'),
        o35Ask: tr('Ask calmly', 'Minta tenang', '平静求助'),
        o35Happy: tr('Feel ready', 'Rasa bersedia', '平静了'),
        o4h1: tr('Tap on', 'Buka paip', '开水龙头'),
        o4h2: tr('Soap', 'Sabun', '涂洗手液'),
        o4h3: tr('Rub hands', 'Gosok tangan', '搓双手'),
        o4h4: tr('Rinse', 'Bilas', '冲干净'),
        o4h5: tr('Tap off', 'Tutup paip', '关水龙头'),
        o4h6: tr('Dry hands', 'Lap tangan', '擦干手'),
        o4b1: tr('Toothpaste', 'Ubat gigi', '挤牙膏'),
        o4b2: tr('Brush gently', 'Berus lembut', '轻轻刷牙'),
        o4b4: tr('Rinse mouth', 'Kumur mulut', '清水漱口'),
        o4b6: tr('Rinse brush', 'Bilas berus', '洗牙刷'),
        o4b7: tr('Wipe mouth', 'Lap mulut', '擦嘴巴'),
        o4s1: tr('Wet body', 'Basah badan', '淋湿身体'),
        o4s2: tr('Shampoo', 'Syampu', '洗头发'),
        o4s3: tr('Soap body', 'Sabun badan', '涂沐浴露'),
        o4s4: tr('Rinse off', 'Bilas buih', '冲掉泡泡'),
        o4s5: tr('Tap off', 'Tutup paip', '关花洒'),
        o4s6: tr('Towel dry', 'Lap tuala', '毛巾擦干')
    };

    function shortLabel(key) {
        if (COMPACT_LABELS[key]) return pick3(COMPACT_LABELS[key]);
        return tGame(key);
    }

    function cardCaption(gid, itemId, ctx) {
        if (GAME_CAP[gid] && GAME_CAP[gid][itemId]) return pick3(GAME_CAP[gid][itemId]);
        if (GAME_CAP[gid] && ctx && ctx.answer && GAME_CAP[gid][ctx.answer]) return pick3(GAME_CAP[gid][ctx.answer]);
        if (CARD_CAP[itemId]) return pick3(CARD_CAP[itemId]);
        return '';
    }

    function rightRecap(gid, itemId, ctx) {
        if (SORT_FB[gid]) {
            var sEntry = SORT_FB[gid][itemId] || (ctx && ctx.answer && SORT_FB[gid][ctx.answer]);
            if (sEntry && sEntry.ok) return pick3(sEntry.ok);
        }
        if (MATCH_FB[gid]) {
            var mEntry = MATCH_FB[gid][itemId] || (ctx && ctx.answer && MATCH_FB[gid][ctx.answer]);
            if (mEntry) return pick3(mEntry);
        }
        if (ORDER_OK[gid] && ORDER_OK[gid][itemId]) {
            return pick3(ORDER_OK[gid][itemId]);
        }
        if (ctx && ctx.sceneKey && PICK_OK[ctx.sceneKey]) {
            return pick3(PICK_OK[ctx.sceneKey]);
        }
        if (gid === '3-4-meter' && ctx && ctx.sceneKey && METER_S2_OK[ctx.sceneKey]) {
            return pick3(METER_S2_OK[ctx.sceneKey]);
        }
        return '';
    }

    function wrongHint(gid, itemId, tappedVal, ctx) {
        if (SORT_FB[gid]) {
            var sEntry = SORT_FB[gid][itemId] || (ctx && ctx.answer && SORT_FB[gid][ctx.answer]);
            if (sEntry && sEntry.w && sEntry.w[tappedVal]) {
                return pick3(sEntry.w[tappedVal]) + ' ' + tGame('gamesTry');
            }
        }
        if (MATCH_WRONG[gid]) {
            var mEntry = MATCH_WRONG[gid][tappedVal] || MATCH_WRONG[gid][itemId] || (ctx && ctx.tappedKey && MATCH_WRONG[gid][ctx.tappedKey]);
            if (mEntry) return pick3(mEntry) + ' ' + tGame('gamesTry');
        }
        if (ORDER_WRONG[gid]) {
            return pick3(ORDER_WRONG[gid]) + ' ' + tGame('gamesTry');
        }
        if (ctx && ctx.sceneKey && tappedVal) {
            var ovKey = ctx.sceneKey + ':' + tappedVal;
            if (PICK_SCENE_WRONG_OVERRIDE[ovKey]) {
                return pick3(PICK_SCENE_WRONG_OVERRIDE[ovKey]) + ' ' + tGame('gamesTry');
            }
        }
        if (tappedVal && PICK_WRONG_CHOICE[tappedVal]) {
            return pick3(PICK_WRONG_CHOICE[tappedVal]) + ' ' + tGame('gamesTry');
        }
        if (gid === '3-4-meter' && tappedVal && METER_S2_WRONG[tappedVal]) {
            return pick3(METER_S2_WRONG[tappedVal]) + ' ' + tGame('gamesTry');
        }
        return '';
    }

    function meterStep1Right(sceneKey) {
        return METER_S1_OK[sceneKey] ? pick3(METER_S1_OK[sceneKey]) : '';
    }

    function meterStep1Wrong(sceneKey, tappedSize) {
        var actual = METER_S1_SIZE[sceneKey];
        if (!actual || !tappedSize) return '';
        var key = actual + '->' + tappedSize;
        if (METER_S1_WRONG_BY_ACTUAL[key]) {
            return pick3(METER_S1_WRONG_BY_ACTUAL[key]) + ' ' + tGame('gamesTry');
        }
        return '';
    }

    window.msiGameFeedback = {
        cardCaption: cardCaption,
        right: rightRecap,
        wrong: wrongHint,
        meterStep1Right: meterStep1Right,
        meterStep1Wrong: meterStep1Wrong,
        shortLabel: shortLabel
    };
})();
