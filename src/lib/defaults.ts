import type { Config, TaskDef } from './types'

const T = (t: Omit<TaskDef, 'active' | 'owner'> & Partial<TaskDef>): TaskDef => ({ owner: 'menejer', active: true, ...t })

export const DEFAULT_TASKS: TaskDef[] = [
  T({ id: 'd1', freq: 'kunlik', due: '08:45', form: 'checkin', title: 'Ishga 8:45 dan kech qolmay yetib kelish', hint: 'Kelgan vaqtni belgilang',
    guide: '1. Markazga kelishingiz bilan "Keldim" tugmasini bosing — vaqt avtomatik yoziladi.\n2. 08:45 dan keyin bosilsa, kechikish sifatida belgilanadi va direktorga ko‘rinadi.\n3. Sababli kechikish bo‘lsa, izohga yozing.' }),
  T({ id: 'd2', freq: 'kunlik', due: '09:15', form: 'problems', title: 'Xonalar va kompaniya holati, tozaligini tekshirish', hint: 'Muammo bo‘lsa xodimlarga aytib bartaraf qilish',
    guide: '1. Har bir xonani aylanib chiqing: pol, stol, doska, kompyuterlar, proyektor, konditsioner, internet.\n2. Hojatxona va qabulxonani ham tekshiring.\n3. Muammo topilsa — xona, muammo va mas’ul xodimni yozing, xodimga darhol ayting.\n4. Hal qilingach "Hal qilindi" deb belgilang.' }),
  T({ id: 'd3', freq: 'kunlik', due: '09:30', form: 'assign', title: 'Xodimlarga kunlik ish taqsimoti qilib berish', hint: 'Har bir xodimga bugungi vazifa',
    guide: '1. Har bir xodimga bugun aniq nima qilishini yozing (aniq, o‘lchanadigan: "12 ta lidga qo‘ng‘iroq", "2 ta story").\n2. Muddatini ayting.\n3. Kecha bajarilmagan ishlarni qayta bering.' }),
  T({ id: 'd4', freq: 'kunlik', due: '18:00', form: 'staffReport', title: 'Ish taqsimoti bo‘yicha xodimlardan hisobot qabul qilish', hint: 'Bajarildi / bajarilmadi',
    guide: '1. Kun oxirida har bir xodimdan bergan ishingiz bo‘yicha natijani so‘rang.\n2. "Bajarildi" yoki "Bajarilmadi" deb belgilang.\n3. Bajarilmagan bo‘lsa sababini izohga yozing va ertangi taqsimotga qo‘shing.' }),
  T({ id: 'd5', freq: 'kunlik', due: '19:30', form: 'lessons', title: 'Darslar o‘z vaqtida o‘tilishini nazorat qilish', hint: 'Bugungi dars jadvali bo‘yicha',
    guide: '1. Har dars boshlanishida xonaga kirib o‘qituvchi va o‘quvchilar joyida ekanini tekshiring.\n2. Holatni belgilang: o‘z vaqtida / kechikdi / bekor qilindi.\n3. Kechikish bo‘lsa, sababini so‘rab izohga yozing.' }),
  T({ id: 'd6', freq: 'kunlik', due: '18:30', form: 'payments', title: 'Kunlik to‘lovlar bo‘yicha hisobotni qabul qilish', hint: 'Naqd, karta, o‘tkazma',
    guide: '1. Administratordan kunlik to‘lovlar ro‘yxatini oling.\n2. Naqd pulni sanab, kassadagi summa bilan solishtiring.\n3. Karta va o‘tkazmalarni terminal / bank ilovasi bilan tekshiring.\n4. Summalarni kiriting.' }),
  T({ id: 'd7', freq: 'kunlik', due: '12:00', form: 'attendance', title: 'O‘quvchilar davomatini ko‘zdan kechirish', hint: 'Guruhlar bo‘yicha davomat va kelmaganlar',
    guide: '1. Har bir guruh bo‘yicha nechta o‘quvchi kelganini yozing.\n2. Kelmaganlar ismini yozing.\n3. 2 kundan ortiq kelmagan o‘quvchi ota-onasiga admin qo‘ng‘iroq qilishini nazorat qiling.' }),
  T({ id: 'd8', freq: 'kunlik', due: '15:00', form: 'debtors', title: 'Qarzdor o‘quvchilar bo‘yicha adminni nazorat qilish', hint: 'Qo‘ng‘iroqlar va va’da qilingan sanalar',
    guide: '1. Qarzdorlar ro‘yxatini yangilang (yangi qarzdor qo‘shing, to‘laganini o‘chiring).\n2. Admin har biriga qo‘ng‘iroq qilganini tekshiring.\n3. To‘lov va’da qilingan sanani yozing va o‘sha kuni nazorat qiling.' }),
  T({ id: 'd9', freq: 'kunlik', due: '17:00', form: 'social', title: 'Darslardan lavhalar tayyorlab ijtimoiy tarmoqqa joylash', hint: 'Instagram va Telegram havolalari',
    guide: '1. Darslardan 2–3 ta qisqa video yoki rasm oling (o‘quvchilar ishlayotgan payt).\n2. Instagram story / Reels va Telegram kanalga joylang.\n3. Post havolasini shu yerga qo‘shing. Kunlik reja: kamida 2 ta.' }),

  T({ id: 'w1', freq: 'haftalik', due: '1', form: 'meeting', title: 'Xodimlar bilan haftalik yig‘ilish o‘tkazish', hint: 'Kun tartibi, qatnashchilar, qarorlar',
    guide: '1. Kun tartibini oldindan yozing (o‘tgan hafta natijalari, muammolar, rejalar).\n2. Yig‘ilishda kim qatnashganini belgilang.\n3. Har bir qarorga mas’ul va muddat belgilang.\n4. Protokolni saqlang.' }),
  T({ id: 'w2', freq: 'haftalik', due: '3', form: 'generic', title: 'O‘qituvchi dars sifatini kuzatish (kamida 1 dars)', hint: 'Darsga kirib kuzatish va xulosa',
    guide: 'Bitta darsga to‘liq kirib o‘tiring: o‘qituvchi tayyorgarligi, o‘quvchilar faolligi, amaliy mashg‘ulot bormi — xulosani yozing.' }),
  T({ id: 'w3', freq: 'haftalik', due: '1', form: 'generic', title: 'Haftalik kontent rejasini tuzish', hint: 'Instagram / Telegram uchun 7 kunlik reja' }),
  T({ id: 'w4', freq: 'haftalik', due: '4', form: 'generic', title: 'Guruhlar to‘liqligi tahlili', hint: 'Qaysi guruhda bo‘sh joy bor, qaysi biri to‘lgan' }),
  T({ id: 'w5', freq: 'haftalik', due: '5', form: 'generic', title: 'Yangi lidlar va qabul bo‘yicha hisobot', hint: 'Nechta murojaat, nechtasi o‘qishga yozildi' }),
  T({ id: 'w6', freq: 'haftalik', due: '5', form: 'generic', title: 'Inventar va texnika holatini tekshirish', hint: 'Kompyuterlar, proyektor, internet, mebel' }),
  T({ id: 'w7', freq: 'haftalik', due: '6', form: 'generic', title: 'Haftalik hisobotni direktorga topshirish', hint: 'Hafta natijalari, muammolar, keyingi hafta rejasi' }),

  T({ id: 'm1', freq: 'oylik', due: '31', form: 'finance', title: 'Oylik moliyaviy hisobot (tushum, qarzdorlik, xarajatlar)', hint: 'Summalarni kiriting', owner: 'transfer' }),
  T({ id: 'm2', freq: 'oylik', due: '28', form: 'generic', title: 'O‘quvchilar soni dinamikasi va ketganlar sababi', hint: 'Ketgan har bir o‘quvchi bilan suhbat' }),
  T({ id: 'm3', freq: 'oylik', due: '31', form: 'generic', title: 'Xodimlar KPI baholash', hint: 'Har bir xodim natijasi', owner: 'direktor' }),
  T({ id: 'm4', freq: 'oylik', due: '25', form: 'generic', title: 'Yangi guruhlar ochish rejasi', hint: 'Qaysi yo‘nalish, qachon, qaysi o‘qituvchi' }),
  T({ id: 'm5', freq: 'oylik', due: '25', form: 'generic', title: 'Ota-onalar va o‘quvchilar so‘rovnomasi', hint: 'Google Form orqali fikr yig‘ish' }),
  T({ id: 'm6', freq: 'oylik', due: '31', form: 'generic', title: 'Marketing natijalari tahlili', hint: 'Reklama xarajati, lidlar, sotuvlar', owner: 'transfer' }),
  T({ id: 'm7', freq: 'oylik', due: '31', form: 'generic', title: 'Direktor bilan oylik yig‘ilish', hint: 'Oy yakuni va keyingi oy rejasi' }),
]

export const DEFAULT_CONFIG: Config = { tasks: DEFAULT_TASKS, staff: [], lessons: [] }

export const FORM_LABELS: Record<string, string> = {
  checkin: 'Kelish vaqti belgisi',
  problems: 'Muammolar jurnali',
  assign: 'Xodimlar bo‘yicha taqsimot',
  staffReport: 'Bajarildi / bajarilmadi',
  lessons: 'Dars jadvali holati',
  payments: 'Summalar (so‘m)',
  attendance: 'Guruhlar davomati',
  debtors: 'Qarzdorlar ro‘yxati',
  social: 'Post havolalari',
  meeting: 'Yig‘ilish protokoli',
  finance: 'Moliyaviy summalar',
  generic: 'Jarayon % · izoh',
}
