'use client';

import { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';

export type SiteLanguage = 'uz' | 'ru' | 'en';

const CACHE_STORAGE_KEY = 'site_auto_translations_v1';
const MAX_CLIENT_CACHE = 1500;
const TRANSLATE_BATCH_SIZE = 50;

const messages: Record<string, Record<SiteLanguage, string>> = {
  'Bosh sahifa': { uz: 'Bosh sahifa', ru: 'Главная', en: 'Home' },
  'Biz haqimizda': { uz: 'Biz haqimizda', ru: 'О лицее', en: 'About us' },
  'Litsey haqida': { uz: 'Litsey haqida', ru: 'О лицее', en: 'About the lyceum' },
  'Yangiliklar': { uz: 'Yangiliklar', ru: 'Новости', en: 'News' },
  "Yangiliklar va E'lonlar": { uz: "Yangiliklar va E'lonlar", ru: 'Новости и объявления', en: 'News and announcements' },
  'Qabul': { uz: 'Qabul', ru: 'Приём', en: 'Admissions' },
  'Qabul komissiyasi': { uz: 'Qabul komissiyasi', ru: 'Приёмная комиссия', en: 'Admissions committee' },
  'Fotogalereya': { uz: 'Fotogalereya', ru: 'Фотогалерея', en: 'Photo gallery' },
  'Galereya': { uz: 'Galereya', ru: 'Галерея', en: 'Gallery' },
  "Bog'lanish": { uz: "Bog'lanish", ru: 'Контакты', en: 'Contact' },
  "Bog'lanish va Manzil": { uz: "Bog'lanish va Manzil", ru: 'Контакты и адрес', en: 'Contact and address' },
  'Aloqa': { uz: 'Aloqa', ru: 'Связаться', en: 'Contact' },
  "So'nggi Yangiliklar va E'lonlar": { uz: "So'nggi Yangiliklar va E'lonlar", ru: 'Последние новости и объявления', en: 'Latest news and announcements' },
  'Hozircha yangiliklar mavjud emas.': { uz: 'Hozircha yangiliklar mavjud emas.', ru: 'Пока нет новостей.', en: 'There are no news items yet.' },
  "Rasmlarni ko'rish": { uz: "Rasmlarni ko'rish", ru: 'Смотреть фотографии', en: 'View photos' },
  'Fotolavhalar': { uz: 'Fotolavhalar', ru: 'Фотоматериалы', en: 'Photo highlights' },
  'Videolar': { uz: 'Videolar', ru: 'Видеоматериалы', en: 'Videos' },
  'Videolar:': { uz: 'Videolar:', ru: 'Видео:', en: 'Videos:' },
  'Maqola': { uz: 'Maqola', ru: 'Статья', en: 'Article' },
  'Bo‘lim': { uz: 'Bo‘lim', ru: 'Раздел', en: 'Category' },
  'Sana': { uz: 'Sana', ru: 'Дата', en: 'Date' },
  'Yangilik matni yuklanmoqda...': { uz: 'Yangilik matni yuklanmoqda...', ru: 'Загрузка текста новости...', en: 'Loading news...' },
  'Yangiliklar yuklanmoqda...': { uz: 'Yangiliklar yuklanmoqda...', ru: 'Загрузка новостей...', en: 'Loading news...' },
  'Yangilik matnini yuklashda xatolik yuz berdi.': { uz: 'Yangilik matnini yuklashda xatolik yuz berdi.', ru: 'Не удалось загрузить текст новости.', en: 'Could not load the news text.' },
  'Tanlangan mezonlarga mos yangilik topilmadi.': { uz: 'Tanlangan mezonlarga mos yangilik topilmadi.', ru: 'По выбранным критериям новости не найдены.', en: 'No news items match the selected criteria.' },
  'Yangiliklardan qidirish...': { uz: 'Yangiliklardan qidirish...', ru: 'Поиск по новостям...', en: 'Search news...' },
  'Yangiliklardan qidirish': { uz: 'Yangiliklardan qidirish', ru: 'Поиск по новостям', en: 'Search news' },
  'Yangiliklarni filtrlash': { uz: 'Yangiliklarni filtrlash', ru: 'Фильтр новостей', en: 'Filter news' },
  'Filtrlarni ochish': { uz: 'Filtrlarni ochish', ru: 'Открыть фильтры', en: 'Open filters' },
  'Tozalash': { uz: 'Tozalash', ru: 'Сбросить', en: 'Reset' },
  'Barchasi': { uz: 'Barchasi', ru: 'Все', en: 'All' },
  'Sana oralig‘i': { uz: 'Sana oralig‘i', ru: 'Период дат', en: 'Date range' },
  'Boshlanish sanasini tanlang': { uz: 'Boshlanish sanasini tanlang', ru: 'Выберите дату начала', en: 'Select start date' },
  'tugash sanasini tanlang': { uz: 'tugash sanasini tanlang', ru: 'выберите дату окончания', en: 'select end date' },
  'Avval boshlanish, keyin tugash sanasini bosing': { uz: 'Avval boshlanish, keyin tugash sanasini bosing', ru: 'Сначала выберите дату начала, затем дату окончания', en: 'Select start date first, then end date' },
  'Sana oralig‘i tanlandi': { uz: 'Sana oralig‘i tanlandi', ru: 'Период дат выбран', en: 'Date range selected' },
  'Oldingi': { uz: 'Oldingi', ru: 'Назад', en: 'Previous' },
  'Keyingi': { uz: 'Keyingi', ru: 'Вперёд', en: 'Next' },
  'Oldingi oy': { uz: 'Oldingi oy', ru: 'Предыдущий месяц', en: 'Previous month' },
  'Keyingi oy': { uz: 'Keyingi oy', ru: 'Следующий месяц', en: 'Next month' },
  'Oldingi rasm': { uz: 'Oldingi rasm', ru: 'Предыдущее фото', en: 'Previous photo' },
  'Keyingi rasm': { uz: 'Keyingi rasm', ru: 'Следующее фото', en: 'Next photo' },
  'Oldingi media': { uz: 'Oldingi media', ru: 'Предыдущий файл', en: 'Previous media' },
  'Keyingi media': { uz: 'Keyingi media', ru: 'Следующий файл', en: 'Next media' },
  'Yangilikni yopish': { uz: 'Yangilikni yopish', ru: 'Закрыть новость', en: 'Close news' },
  'Yangiliklar sahifalari': { uz: 'Yangiliklar sahifalari', ru: 'Страницы новостей', en: 'News pagination' },
  'Ovoz o‘chiq': { uz: 'Ovoz o‘chiq', ru: 'Без звука', en: 'Muted' },
  'Kattalashtirish (+)': { uz: 'Kattalashtirish (+)', ru: 'Увеличить (+)', en: 'Zoom in (+)' },
  'Kichiklashtirish (-)': { uz: 'Kichiklashtirish (-)', ru: 'Уменьшить (-)', en: 'Zoom out (-)' },
  'Asl holatiga qaytarish': { uz: 'Asl holatiga qaytarish', ru: 'Сбросить масштаб', en: 'Reset zoom' },
  'Aylantirish 90°': { uz: 'Aylantirish 90°', ru: 'Повернуть на 90°', en: 'Rotate 90°' },
  'Kattalashtirib va Uskunalarni Ochish': { uz: 'Kattalashtirib va Uskunalarni Ochish', ru: 'Увеличить и открыть инструменты', en: 'Zoom and open tools' },
  'Tungi rejim': { uz: 'Tungi rejim', ru: 'Тёмная тема', en: 'Dark mode' },
  'Kunduzgi rejim': { uz: 'Kunduzgi rejim', ru: 'Светлая тема', en: 'Light mode' },
  "Tungi rejimga o'tish": { uz: "Tungi rejimga o'tish", ru: 'Включить тёмную тему', en: 'Switch to dark mode' },
  "Kunduzgi rejimga o'tish": { uz: "Kunduzgi rejimga o'tish", ru: 'Включить светлую тему', en: 'Switch to light mode' },
  'Tilni tanlash': { uz: 'Tilni tanlash', ru: 'Выбрать язык', en: 'Choose language' },
  'Til': { uz: 'Til', ru: 'Язык', en: 'Language' },
  'Barcha huquqlar himoyalangan.': { uz: 'Barcha huquqlar himoyalangan.', ru: 'Все права защищены.', en: 'All rights reserved.' },
  "O'zbekiston Respublikasi Ichki ishlar vazirligi Xorazm akademik litseyi. Barcha huquqlar himoyalangan.": { uz: "O'zbekiston Respublikasi Ichki ishlar vazirligi Xorazm akademik litseyi. Barcha huquqlar himoyalangan.", ru: 'Хорезмский академический лицей Министерства внутренних дел Республики Узбекистан. Все права защищены.', en: 'Khorezm Academic Lyceum of the Ministry of Internal Affairs of the Republic of Uzbekistan. All rights reserved.' },
  'Ma’lumot yuklanmoqda': { uz: 'Ma’lumot yuklanmoqda', ru: 'Загрузка данных', en: 'Loading data' },
  'Ma’lumotlar yuklanmoqda': { uz: 'Ma’lumotlar yuklanmoqda', ru: 'Загрузка данных', en: 'Loading data' },
  'Ma’lumotlar yuklanmoqda...': { uz: 'Ma’lumotlar yuklanmoqda...', ru: 'Загрузка данных...', en: 'Loading data...' },
  'Yuborilmoqda...': { uz: 'Yuborilmoqda...', ru: 'Отправка...', en: 'Sending...' },
  'Murojaatni Yuborish': { uz: 'Murojaatni Yuborish', ru: 'Отправить обращение', en: 'Send message' },
  'Onlayn Murojaat Yuborish': { uz: 'Onlayn Murojaat Yuborish', ru: 'Отправить обращение онлайн', en: 'Send an online message' },
  'Ism va Familiyangiz': { uz: 'Ism va Familiyangiz', ru: 'Имя и фамилия', en: 'Full name' },
  'Masalan: Azizbek Karimov': { uz: 'Masalan: Azizbek Karimov', ru: 'Например: Азизбек Каримов', en: 'For example: Azizbek Karimov' },
  'Telefon raqamingiz (ixtiyoriy)': { uz: 'Telefon raqamingiz (ixtiyoriy)', ru: 'Ваш телефон (необязательно)', en: 'Your phone (optional)' },
  'Emailingiz (ixtiyoriy)': { uz: 'Emailingiz (ixtiyoriy)', ru: 'Ваш email (необязательно)', en: 'Your email (optional)' },
  'Murojaat Yoki Savolingiz Matni': { uz: 'Murojaat Yoki Savolingiz Matni', ru: 'Текст обращения или вопроса', en: 'Message or question' },
  'Manzilimiz': { uz: 'Manzilimiz', ru: 'Наш адрес', en: 'Our address' },
  'Telefon raqam': { uz: 'Telefon raqam', ru: 'Телефон', en: 'Phone' },
  'Elektron pochta': { uz: 'Elektron pochta', ru: 'Электронная почта', en: 'Email' },
  'Ish Vaqti': { uz: 'Ish Vaqti', ru: 'Часы работы', en: 'Working hours' },
  'Pochta indeksi': { uz: 'Pochta indeksi', ru: 'Почтовый индекс', en: 'Postal code' },
  'Ma’lumot kiritilmagan': { uz: 'Ma’lumot kiritilmagan', ru: 'Данные не указаны', en: 'Not provided' },
  'Raqamni nusxalash': { uz: 'Raqamni nusxalash', ru: 'Скопировать номер', en: 'Copy number' },
  'Nusxalandi': { uz: 'Nusxalandi', ru: 'Скопировано', en: 'Copied' },
  'Qo‘ng‘iroq qilish': { uz: 'Qo‘ng‘iroq qilish', ru: 'Позвонить', en: 'Call' },
  "Xatolik yuz berdi. Qayta urinib ko'ring.": { uz: "Xatolik yuz berdi. Qayta urinib ko'ring.", ru: 'Произошла ошибка. Попробуйте ещё раз.', en: 'An error occurred. Please try again.' },
  "Server bilan bog'lanishda xatolik.": { uz: "Server bilan bog'lanishda xatolik.", ru: 'Ошибка подключения к серверу.', en: 'Server connection error.' },
  'Murojaatingiz admin paneliga saqlandi.': { uz: 'Murojaatingiz admin paneliga saqlandi.', ru: 'Ваше обращение сохранено.', en: 'Your message has been saved.' },
  'Admin login va paroli': { uz: 'Admin login va paroli', ru: 'Логин и пароль администратора', en: 'Admin username and password' },
  'Sayt sozlamalari': { uz: 'Sayt sozlamalari', ru: 'Настройки сайта', en: 'Site settings' },
  'Sozlamalarni saqlash': { uz: 'Sozlamalarni saqlash', ru: 'Сохранить настройки', en: 'Save settings' },
  'Saqlandi': { uz: 'Saqlandi', ru: 'Сохранено', en: 'Saved' },
  'Login/parolni yangilash': { uz: 'Login/parolni yangilash', ru: 'Изменить логин/пароль', en: 'Update username/password' },
  'Akkaunt ma’lumotlari saqlandi.': { uz: 'Akkaunt ma’lumotlari saqlandi.', ru: 'Данные аккаунта сохранены.', en: 'Account details saved.' },
  'Dashboard (Statistika)': { uz: 'Dashboard (Statistika)', ru: 'Панель (статистика)', en: 'Dashboard (statistics)' },
  'Rahbariyat': { uz: 'Rahbariyat', ru: 'Руководство', en: 'Leadership' },
  'Murojaatlar': { uz: 'Murojaatlar', ru: 'Обращения', en: 'Messages' },
  'Sozlamalar': { uz: 'Sozlamalar', ru: 'Настройки', en: 'Settings' },
  'Tizimdan chiqish': { uz: 'Tizimdan chiqish', ru: 'Выйти из системы', en: 'Log out' },
  'Tizimga kirish': { uz: 'Tizimga kirish', ru: 'Войти', en: 'Log in' },
  'Yangi yangilik': { uz: 'Yangi yangilik', ru: 'Новая новость', en: 'New article' },
  'Yangilikni tahrirlash': { uz: 'Yangilikni tahrirlash', ru: 'Редактировать новость', en: 'Edit article' },
  'Saqlash': { uz: 'Saqlash', ru: 'Сохранить', en: 'Save' },
  'Bekor qilish': { uz: 'Bekor qilish', ru: 'Отмена', en: 'Cancel' },
  'Rahbariyatni boshqarish': { uz: 'Rahbariyatni boshqarish', ru: 'Управление руководством', en: 'Manage leadership' },
  'Yangiliklar boshqaruvi': { uz: 'Yangiliklar boshqaruvi', ru: 'Управление новостями', en: 'News management' },
  'Qabul - 2026/2027': { uz: 'Qabul - 2026/2027', ru: 'Приём - 2026/2027', en: 'Admissions - 2026/2027' },
  'ICHKI ISHLAR VAZIRLIGI XORAZM AKADEMIK LITSEYI': { uz: 'ICHKI ISHLAR VAZIRLIGI XORAZM AKADEMIK LITSEYI', ru: 'ХОРЕЗМСКИЙ АКАДЕМИЧЕСКИЙ ЛИЦЕЙ МВД', en: 'KHOREZM ACADEMIC LYCEUM OF THE MINISTRY OF INTERNAL AFFAIRS' },
  "O'zbekiston Respublikasi Ichki ishlar vazirligi Xorazm akademik litseyi": { uz: "O'zbekiston Respublikasi Ichki ishlar vazirligi Xorazm akademik litseyi", ru: 'Хорезмский академический лицей Министерства внутренних дел Республики Узбекистан', en: 'Khorezm Academic Lyceum of the Ministry of Internal Affairs of the Republic of Uzbekistan' },
  'Vatanparvar va fidoyi yoshlarni tarbiyalash maskani': { uz: 'Vatanparvar va fidoyi yoshlarni tarbiyalash maskani', ru: 'Место воспитания патриотичной и преданной молодёжи', en: 'A place to educate patriotic and dedicated youth' },
  'Rasmiy Axborot va Yangiliklar Portali': { uz: 'Rasmiy Axborot va Yangiliklar Portali', ru: 'Официальный информационный портал', en: 'Official Information and News Portal' },
  'Xorazm akademik litseyi': { uz: 'Xorazm akademik litseyi', ru: 'Хорезмский академический лицей', en: 'Khorezm Academic Lyceum' },
  'Litsey Hayoti': { uz: 'Litsey Hayoti', ru: 'Жизнь лицея', en: 'Lyceum life' },
  'Tashkilot Haqida': { uz: 'Tashkilot Haqida', ru: 'О лицее', en: 'About the institution' },
  'Litsey Rahbariyati': { uz: 'Litsey Rahbariyati', ru: 'Руководство лицея', en: 'Lyceum leadership' },
  "Rasmiy tasdiqlangan rahbar va komandir-o'qituvchilarimiz": { uz: "Rasmiy tasdiqlangan rahbar va komandir-o'qituvchilarimiz", ru: 'Официально утверждённые руководители и преподаватели-командиры', en: 'Officially appointed leaders and instructor-commanders' },
  "Rahbariyat ma'lumotlari admin tomonidan kiritilmoqda.": { uz: "Rahbariyat ma'lumotlari admin tomonidan kiritilmoqda.", ru: 'Данные о руководстве добавляются администратором.', en: 'Leadership details are being added by the administrator.' },
  'Qidirish': { uz: 'Qidirish', ru: 'Поиск', en: 'Search' },
  'Saralash': { uz: 'Saralash', ru: 'Сортировка', en: 'Sort' },
  'Alifbo bo‘yicha': { uz: 'Alifbo bo‘yicha', ru: 'По алфавиту', en: 'Alphabetical' },
  'Lavozim bo‘yicha': { uz: 'Lavozim bo‘yicha', ru: 'По должности', en: 'By position' },
  'Filtr bo‘yicha rahbariyat ma’lumoti topilmadi.': { uz: 'Filtr bo‘yicha rahbariyat ma’lumoti topilmadi.', ru: 'По фильтру руководство не найдено.', en: 'No leadership entries match this filter.' },
  'IIV Xorazm Akademik Litseyiga Qabul': { uz: 'IIV Xorazm Akademik Litseyiga Qabul', ru: 'Приём в Хорезмский академический лицей МВД', en: 'Admissions to the MIA Khorezm Academic Lyceum' },
  "Vatanparvar, bilimli va mard yoshlarni akademik litseyimiz o'quvchilari safida kutib qolamiz.": { uz: "Vatanparvar, bilimli va mard yoshlarni akademik litseyimiz o'quvchilari safida kutib qolamiz.", ru: 'Мы ждём патриотичную, образованную и смелую молодёжь в рядах учащихся нашего академического лицея.', en: 'We welcome patriotic, knowledgeable, and courageous youth to join our academic lyceum.' },
  'Qabul Bosqichlari': { uz: 'Qabul Bosqichlari', ru: 'Этапы приёма', en: 'Admission stages' },
  'Hujjat topshirish': { uz: 'Hujjat topshirish', ru: 'Подача документов', en: 'Submit documents' },
  "Umumta'lim maktablarining 9-sinf bitiruvchilari my.dtm.uz (Bilimni baholash agentligi) orqali ariza topshirishadi.": { uz: "Umumta'lim maktablarining 9-sinf bitiruvchilari my.dtm.uz (Bilimni baholash agentligi) orqali ariza topshirishadi.", ru: 'Выпускники 9-х классов подают заявление через my.dtm.uz (Агентство оценки знаний).', en: 'Ninth-grade graduates apply through my.dtm.uz (Knowledge Assessment Agency).' },
  "Tibbiy ko'rik va jismoniy tayyorgarlik": { uz: "Tibbiy ko'rik va jismoniy tayyorgarlik", ru: 'Медицинский осмотр и физическая подготовка', en: 'Medical examination and physical fitness' },
  "IIV maxsus komissiyasi tomonidan salomatlik va jismoniy tayyorgarlik me'yorlari sinovdan o'tkaziladi.": { uz: "IIV maxsus komissiyasi tomonidan salomatlik va jismoniy tayyorgarlik me'yorlari sinovdan o'tkaziladi.", ru: 'Специальная комиссия МВД проверяет здоровье и физическую подготовку.', en: 'The MIA special commission assesses health and physical fitness.' },
  'Saralash test sinovlari': { uz: 'Saralash test sinovlari', ru: 'Отборочные тесты', en: 'Selection tests' },
  "Aniq va ijtimoiy fanlar hamda psixologik darajani aniqlash bo'yicha test sinovlari topshiriladi.": { uz: "Aniq va ijtimoiy fanlar hamda psixologik darajani aniqlash bo'yicha test sinovlari topshiriladi.", ru: 'Проводятся тесты по точным и общественным наукам, а также оценка психологической готовности.', en: 'Applicants take tests in exact and social sciences and a psychological assessment.' },
  "O'qishga qabul qilish": { uz: "O'qishga qabul qilish", ru: 'Зачисление на обучение', en: 'Admission to study' },
  "Test natijalariga ko'ra eng yuqori ball to'plagan nomzodlar litsey o'quvchilar safiga qabul qilinadi.": { uz: "Test natijalariga ko'ra eng yuqori ball to'plagan nomzodlar litsey o'quvchilar safiga qabul qilinadi.", ru: 'В лицей зачисляются кандидаты с наивысшими результатами тестирования.', en: 'Candidates with the highest test scores are admitted to the lyceum.' },
  'Talab Qilinadigan Hujjatlar:': { uz: 'Talab Qilinadigan Hujjatlar:', ru: 'Необходимые документы:', en: 'Required documents:' },
  'Ariza (Onlayn portal orqali)': { uz: 'Ariza (Onlayn portal orqali)', ru: 'Заявление (через онлайн-портал)', en: 'Application (via the online portal)' },
  "Tug'ilganlik haqida guvohnoma / ID karta nusxasi": { uz: "Tug'ilganlik haqida guvohnoma / ID karta nusxasi", ru: 'Копия свидетельства о рождении или ID-карты', en: 'Copy of birth certificate or ID card' },
  '9-sinfni bitirganligi haqida shahodatnoma (Attestat)': { uz: '9-sinfni bitirganligi haqida shahodatnoma (Attestat)', ru: 'Аттестат об окончании 9-го класса', en: 'Certificate of completion of grade 9' },
  "3x4 o'lchamli rangli fotosurat (8 ta)": { uz: "3x4 o'lchamli rangli fotosurat (8 ta)", ru: '8 цветных фотографий размером 3×4', en: 'Eight color photos, 3×4 cm' },
  "Tibbiy ma'lumotnoma (086-U shakl)": { uz: "Tibbiy ma'lumotnoma (086-U shakl)", ru: 'Медицинская справка (форма 086-У)', en: 'Medical certificate (form 086-U)' },
  'Savollaringiz bormi?': { uz: 'Savollaringiz bormi?', ru: 'Есть вопросы?', en: 'Have questions?' },
  'Qabul komissiyasi ishonch telefoni orqali barcha savollaringizga javob olishingiz mumkin.': { uz: 'Qabul komissiyasi ishonch telefoni orqali barcha savollaringizga javob olishingiz mumkin.', ru: 'Ответы на вопросы можно получить по телефону приёмной комиссии.', en: 'Contact the admissions committee hotline for answers to your questions.' },
  'IIV Xorazm Akademik Litseyida bo‘lib o‘tgan tadbirlar va o‘quv jarayonlaridan lavhalar': { uz: 'IIV Xorazm Akademik Litseyida bo‘lib o‘tgan tadbirlar va o‘quv jarayonlaridan lavhalar', ru: 'Моменты мероприятий и учебного процесса в Хорезмском академическом лицее МВД', en: 'Highlights from events and learning at the MIA Khorezm Academic Lyceum' },
  'Galereya rasmlari hozircha joylanmagan.': { uz: 'Galereya rasmlari hozircha joylanmagan.', ru: 'Фотографии пока не добавлены.', en: 'No gallery photos have been added yet.' },
  'Biz Bilan Aloqaga Chiqing': { uz: 'Biz Bilan Aloqaga Chiqing', ru: 'Свяжитесь с нами', en: 'Get in touch' },
  "Litsey ma'muriyatiga savol, taklif yoki murojaatlaringizni yo'llashingiz mumkin.": { uz: "Litsey ma'muriyatiga savol, taklif yoki murojaatlaringizni yo'llashingiz mumkin.", ru: 'Вы можете отправить администрации лицея вопрос, предложение или обращение.', en: 'Send the lyceum administration a question, suggestion, or message.' },
  'Ish vaqti': { uz: 'Ish vaqti', ru: 'Часы работы', en: 'Working hours' },
  'Bog‘lanish uchun telefon yoki emaildan kamida bittasini kiriting.': { uz: 'Bog‘lanish uchun telefon yoki emaildan kamida bittasini kiriting.', ru: 'Укажите телефон или электронную почту для связи.', en: 'Provide a phone number or email so we can contact you.' },
  'Boshqaruv Paneliga Kirish': { uz: 'Boshqaruv Paneliga Kirish', ru: 'Вход в панель управления', en: 'Admin panel login' },
  'Login (Username)': { uz: 'Login (Username)', ru: 'Логин', en: 'Username' },
  'Parol': { uz: 'Parol', ru: 'Пароль', en: 'Password' },
  'Ochiq eshiklar kuni': { uz: 'Ochiq eshiklar kuni', ru: 'День открытых дверей', en: 'Open Day' },
  "Yangi xabar qo'shish": { uz: "Yangi xabar qo'shish", ru: 'Добавить новость', en: 'Add a news item' },
  'Sayt sozlamalarini tahrirlash': { uz: 'Sayt sozlamalarini tahrirlash', ru: 'Изменить настройки сайта', en: 'Edit site settings' },
  'Xush kelibsiz,': { uz: 'Xush kelibsiz,', ru: 'Добро пожаловать,', en: 'Welcome,' },
  "Sayt holati va so'nggi ma'lumotlar bilan tanishing.": { uz: "Sayt holati va so'nggi ma'lumotlar bilan tanishing.", ru: 'Обзор состояния сайта и последних данных.', en: 'Review the site status and latest activity.' },
  'Bugungi sana': { uz: 'Bugungi sana', ru: 'Сегодня', en: 'Today' },
  'Jami yangiliklar': { uz: 'Jami yangiliklar', ru: 'Всего новостей', en: 'Total news' },
  'Haftalik noyob tashriflar': { uz: 'Haftalik noyob tashriflar', ru: 'Уникальные посетители за неделю', en: 'Unique weekly visits' },
  'Tizim holati': { uz: 'Tizim holati', ru: 'Состояние системы', en: 'System status' },
  'Faol': { uz: 'Faol', ru: 'Активна', en: 'Active' },
  'Tezkor harakatlar': { uz: 'Tezkor harakatlar', ru: 'Быстрые действия', en: 'Quick actions' },
  'Tizim haqida': { uz: 'Tizim haqida', ru: 'О системе', en: 'About the system' },
  'Tizim versiyasi:': { uz: 'Tizim versiyasi:', ru: 'Версия системы:', en: 'System version:' },
  'Foydalanuvchi huquqi:': { uz: 'Foydalanuvchi huquqi:', ru: 'Права пользователя:', en: 'User role:' },
  'Xavfsizlik:': { uz: 'Xavfsizlik:', ru: 'Безопасность:', en: 'Security:' },
  '+ Yangi yangilik': { uz: '+ Yangi yangilik', ru: '+ Новая новость', en: '+ New article' },
  "Hozircha yangilik qo'shilmagan.": { uz: "Hozircha yangilik qo'shilmagan.", ru: 'Новости пока не добавлены.', en: 'No news items have been added yet.' },
  'Tahrirlash': { uz: 'Tahrirlash', ru: 'Изменить', en: 'Edit' },
  "O'chirish": { uz: "O'chirish", ru: 'Удалить', en: 'Delete' },
  'Onlayn murojaatlar': { uz: 'Onlayn murojaatlar', ru: 'Онлайн-обращения', en: 'Online messages' },
  'Yangi': { uz: 'Yangi', ru: 'Новое', en: 'New' },
  "O'qilgan deb belgilash": { uz: "O'qilgan deb belgilash", ru: 'Отметить как прочитанное', en: 'Mark as read' },
  'Rahbariyat va xodimlar': { uz: 'Rahbariyat va xodimlar', ru: 'Руководство и сотрудники', en: 'Leadership and staff' },
  "Yangi ma'lumot qo'shish": { uz: "Yangi ma'lumot qo'shish", ru: 'Добавить данные', en: 'Add information' },
  "Ma'lumotni tahrirlash": { uz: "Ma'lumotni tahrirlash", ru: 'Изменить данные', en: 'Edit information' },
  "Qo'shimcha ma'lumot": { uz: "Qo'shimcha ma'lumot", ru: 'Дополнительная информация', en: 'Additional information' },
  'Rahbar rasmi (900 KB gacha)': { uz: 'Rahbar rasmi (900 KB gacha)', ru: 'Фото руководителя (до 900 КБ)', en: 'Leader photo (up to 900 KB)' },
  'Rasmni olib tashlash': { uz: 'Rasmni olib tashlash', ru: 'Удалить фото', en: 'Remove photo' },
  'Yangi login (ixtiyoriy)': { uz: 'Yangi login (ixtiyoriy)', ru: 'Новый логин (необязательно)', en: 'New username (optional)' },
  'Yangi parol (ixtiyoriy)': { uz: 'Yangi parol (ixtiyoriy)', ru: 'Новый пароль (необязательно)', en: 'New password (optional)' },
  'Joriy parol': { uz: 'Joriy parol', ru: 'Текущий пароль', en: 'Current password' },
  'Yangi parolni tasdiqlash': { uz: 'Yangi parolni tasdiqlash', ru: 'Подтвердите новый пароль', en: 'Confirm new password' },
  'Ism, familiya yoki lavozim': { uz: 'Ism, familiya yoki lavozim', ru: 'Имя, фамилия или должность', en: 'Name, surname, or position' },
  'Pochta indeksi:': { uz: 'Pochta indeksi:', ru: 'Почтовый индекс:', en: 'Postal code:' },
  'O‘zbekiston Respublikasi ichki ishlar vazirligining Xorazm Akademik litseyi Rasmiy Portali': { uz: 'O‘zbekiston Respublikasi ichki ishlar vazirligining Xorazm Akademik litseyi Rasmiy Portali', ru: 'Официальный портал Хорезмского академического лицея Министерства внутренних дел Республики Узбекистан', en: 'Official portal of the Khorezm Academic Lyceum of the Ministry of Internal Affairs of the Republic of Uzbekistan' },
  'Kelajak posbonlari va bilimli yoshlarni tarbiyalash maskani. Litsey faoliyatiga oid rasmiy axborotlar va yangiliklar minbari.': { uz: 'Kelajak posbonlari va bilimli yoshlarni tarbiyalash maskani. Litsey faoliyatiga oid rasmiy axborotlar va yangiliklar minbari.', ru: 'Место воспитания будущих защитников и образованной молодёжи. Официальная информация и новости о деятельности лицея.', en: 'A place to educate future defenders and knowledgeable young people. Official information and news about the lyceum.' },
  'O‘zbekiston Respublikasi Ichki Ishlar Vazirligi Tizimidagi Muassasa': { uz: 'O‘zbekiston Respublikasi Ichki Ishlar Vazirligi Tizimidagi Muassasa', ru: 'Учреждение системы Министерства внутренних дел Республики Узбекистан', en: 'An institution within the Ministry of Internal Affairs of Uzbekistan' },
  'Dushanba - Shanba: 08:30 - 18:00': { uz: 'Dushanba - Shanba: 08:30 - 18:00', ru: 'Понедельник - суббота: 08:30 - 18:00', en: 'Monday - Saturday: 08:30 - 18:00' },
  'Ish Rejimi': { uz: 'Ish Rejimi', ru: 'Часы работы', en: 'Working hours' },
  'Masalan: admin': { uz: 'Masalan: admin', ru: 'Например: admin', en: 'For example: admin' },
  "Litseyimizdagi barcha rasmiy e'lonlar, tadbirlar hamda muhim yangiliklar platformasi.": { uz: "Litseyimizdagi barcha rasmiy e'lonlar, tadbirlar hamda muhim yangiliklar platformasi.", ru: 'Площадка для официальных объявлений, мероприятий и важных новостей лицея.', en: 'A place for official announcements, events, and important lyceum news.' },
  "Batafsil va Rasmlarni Ko'rish": { uz: "Batafsil va Rasmlarni Ko'rish", ru: 'Подробнее и фотографии', en: 'Details and photos' },
  "E'lon": { uz: "E'lon", ru: 'Объявление', en: 'Announcement' },
  'Tadbir': { uz: 'Tadbir', ru: 'Мероприятие', en: 'Event' },
  'Yutuqlar': { uz: 'Yutuqlar', ru: 'Достижения', en: 'Achievements' },
  'Uchrashuv': { uz: 'Uchrashuv', ru: 'Встреча', en: 'Meeting' },
  'Tabrik': { uz: 'Tabrik', ru: 'Поздравление', en: 'Congratulations' },
  'Telefon:': { uz: 'Telefon:', ru: 'Телефон:', en: 'Phone:' },
  'Elektron pochta:': { uz: 'Elektron pochta:', ru: 'Электронная почта:', en: 'Email:' },
  "Rahbariyat ma'lumotlari hali kiritilmagan.": { uz: "Rahbariyat ma'lumotlari hali kiritilmagan.", ru: 'Данные о руководстве пока не внесены.', en: 'Leadership information has not been added yet.' },
  'Qidiruv bo‘yicha rahbariyat ma’lumoti topilmadi.': { uz: 'Qidiruv bo‘yicha rahbariyat ma’lumoti topilmadi.', ru: 'По запросу руководство не найдено.', en: 'No leadership entries match your search.' },
  'Jami:': { uz: 'Jami:', ru: 'Всего:', en: 'Total:' },
  "O'qilmagan:": { uz: "O'qilmagan:", ru: 'Не прочитано:', en: 'Unread:' },
  'Menyuni ochish': { uz: 'Menyuni ochish', ru: 'Открыть меню', en: 'Open menu' },
  'Menyuni yopish': { uz: 'Menyuni yopish', ru: 'Закрыть меню', en: 'Close menu' },
  'Super Admin': { uz: 'Super Admin', ru: 'Суперадминистратор', en: 'Super Admin' },
  'Yangilik va e’lon': { uz: 'Yangilik va e’lon', ru: 'Новости и объявления', en: 'News and announcements' },
  'Asosiy sarlavha': { uz: 'Asosiy sarlavha', ru: 'Главный заголовок', en: 'Main heading' },
  'Qisqa ta’rif': { uz: 'Qisqa ta’rif', ru: 'Краткое описание', en: 'Short description' },
  'Badge matni': { uz: 'Badge matni', ru: 'Текст значка', en: 'Badge text' },
  'About sahifasi sarlavhasi': { uz: 'About sahifasi sarlavhasi', ru: 'Заголовок страницы «О лицее»', en: 'About page heading' },
  'About sahifasi qisqa matni': { uz: 'About sahifasi qisqa matni', ru: 'Краткий текст страницы «О лицее»', en: 'About page summary' },
  'News sahifasi sarlavhasi': { uz: 'News sahifasi sarlavhasi', ru: 'Заголовок страницы новостей', en: 'News page heading' },
  'News sahifasi qisqa matni': { uz: 'News sahifasi qisqa matni', ru: 'Краткий текст страницы новостей', en: 'News page summary' },
  'Manzil': { uz: 'Manzil', ru: 'Адрес', en: 'Address' },
  'Hujjatlar': { uz: 'Hujjatlar', ru: 'Документы', en: 'Documents' },
  'Kategoriya': { uz: 'Kategoriya', ru: 'Категория', en: 'Category' },
  'Qisqacha mazmun': { uz: 'Qisqacha mazmun', ru: 'Краткое содержание', en: 'Summary' },
  'To‘liq matn': { uz: 'To‘liq matn', ru: 'Полный текст', en: 'Full text' },
  'Rasmlar': { uz: 'Rasmlar', ru: 'Фотографии', en: 'Images' },
  'F.I.Sh.': { uz: 'F.I.Sh.', ru: 'Ф.И.О.', en: 'Full name' },
  'Lavozimi': { uz: 'Lavozimi', ru: 'Должность', en: 'Position' },
  'Joriy login:': { uz: 'Joriy login:', ru: 'Текущий логин:', en: 'Current username:' },
  'O‘zgarishlarni tasdiqlash uchun joriy parol talab qilinadi.': { uz: 'O‘zgarishlarni tasdiqlash uchun joriy parol talab qilinadi.', ru: 'Для подтверждения изменений требуется текущий пароль.', en: 'Your current password is required to confirm changes.' },
  'Yangi parol kamida 12 belgidan iborat bo‘lib, katta-kichik harf, raqam va maxsus belgini o‘z ichiga olishi kerak. Faqat loginni yoki faqat parolni ham o‘zgartirish mumkin.': { uz: 'Yangi parol kamida 12 belgidan iborat bo‘lib, katta-kichik harf, raqam va maxsus belgini o‘z ichiga olishi kerak. Faqat loginni yoki faqat parolni ham o‘zgartirish mumkin.', ru: 'Новый пароль должен содержать не менее 12 символов, строчные и заглавные буквы, цифру и специальный символ. Можно изменить только логин или только пароль.', en: 'The new password must be at least 12 characters and include upper- and lowercase letters, a number, and a special character. You may change only the username or only the password.' },
  'Telefon, e-pochta, aniq manzil, ish vaqti va pochta indeksini rasmiy tasdiqlangan qiymatlar bilan to‘ldiring.': { uz: 'Telefon, e-pochta, aniq manzil, ish vaqti va pochta indeksini rasmiy tasdiqlangan qiymatlar bilan to‘ldiring.', ru: 'Укажите официально подтверждённые телефон, электронную почту, адрес, часы работы и почтовый индекс.', en: 'Enter the officially confirmed phone, email, address, working hours, and postal code.' },
  'Emailingizni kiriting': { uz: 'Emailingizni kiriting', ru: 'Введите адрес электронной почты', en: 'Enter your email address' },
  'Murojaatingizni shu yerga yozing...': { uz: 'Murojaatingizni shu yerga yozing...', ru: 'Напишите обращение здесь...', en: 'Write your message here...' },
  'Yopish (Esc)': { uz: 'Yopish (Esc)', ru: 'Закрыть (Esc)', en: 'Close (Esc)' },
  'Biriktirilgan Hujjatlar:': { uz: 'Biriktirilgan Hujjatlar:', ru: 'Прикреплённые документы:', en: 'Attached documents:' },
  'Biriktirilgan hujjatlar': { uz: 'Biriktirilgan hujjatlar', ru: 'Прикреплённые документы', en: 'Attached documents' },
  'Yuklab olish': { uz: 'Yuklab olish', ru: 'Скачать', en: 'Download' },
  'Xavfsizlik': { uz: 'Xavfsizlik', ru: 'Безопасность', en: 'Security' },
  "Hozircha murojaatlar yo'q.": { uz: "Hozircha murojaatlar yo'q.", ru: 'Обращений пока нет.', en: 'There are no messages yet.' },
  'Sarlavha': { uz: 'Sarlavha', ru: 'Заголовок', en: 'Title' },
  'Havola qo‘shish': { uz: 'Havola qo‘shish', ru: 'Добавить ссылку', en: 'Add link' },
  'Havola': { uz: 'Havola', ru: 'Ссылка', en: 'Link' },
  'Havoladan qo‘shish': { uz: 'Havoladan qo‘shish', ru: 'Добавить по ссылке', en: 'Add from URL' },
  'Olib tashlash': { uz: 'Olib tashlash', ru: 'Удалить', en: 'Remove' },
  'Ochish': { uz: 'Ochish', ru: 'Открыть', en: 'Open' },
  'Qalin': { uz: 'Qalin', ru: 'Жирный', en: 'Bold' },
  'Kursiv': { uz: 'Kursiv', ru: 'Курсив', en: 'Italic' },
  'Tagiga chizish': { uz: 'Tagiga chizish', ru: 'Подчёркнутый', en: 'Underline' },
  'Du': { uz: 'Du', ru: 'Пн', en: 'Mo' },
  'Se': { uz: 'Se', ru: 'Вт', en: 'Tu' },
  'Ch': { uz: 'Ch', ru: 'Ср', en: 'We' },
  'Pa': { uz: 'Pa', ru: 'Чт', en: 'Th' },
  'Ju': { uz: 'Ju', ru: 'Пт', en: 'Fr' },
  'Sh': { uz: 'Sh', ru: 'Сб', en: 'Sa' },
  'Ya': { uz: 'Ya', ru: 'Вс', en: 'Su' },
  'Ichki Ishlar Vazirligi Logotipi': { uz: 'Ichki Ishlar Vazirligi Logotipi', ru: 'Логотип Министерства внутренних дел', en: 'Ministry of Internal Affairs Logo' },
  'Ichki ishlar vazirligi logotipi': { uz: 'Ichki ishlar vazirligi logotipi', ru: 'Логотип Министерства внутренних дел', en: 'Ministry of Internal Affairs logo' },
  'O‘zbekiston Respublikasi Davlat gerbi': { uz: 'O‘zbekiston Respublikasi Davlat gerbi', ru: 'Государственный герб Республики Узбекистан', en: 'State Emblem of the Republic of Uzbekistan' },
  'Xorazm IIV litseyi | Rasmiy sayt': { uz: 'Xorazm IIV litseyi | Rasmiy sayt', ru: 'Хорезмский академический лицей МВД | Официальный сайт', en: 'MIA Khorezm Academic Lyceum | Official site' },
};

const MONTH_NAMES: Record<string, { ru: string; en: string }> = {
  Yanvar: { ru: 'Январь', en: 'January' },
  Fevral: { ru: 'Февраль', en: 'February' },
  Mart: { ru: 'Март', en: 'March' },
  Aprel: { ru: 'Апрель', en: 'April' },
  May: { ru: 'Май', en: 'May' },
  Iyun: { ru: 'Июнь', en: 'June' },
  Iyul: { ru: 'Июль', en: 'July' },
  Avgust: { ru: 'Август', en: 'August' },
  Sentabr: { ru: 'Сентябрь', en: 'September' },
  Oktabr: { ru: 'Октябрь', en: 'October' },
  Noyabr: { ru: 'Ноябрь', en: 'November' },
  Dekabr: { ru: 'Декабрь', en: 'December' },
};

function normalizeKey(value: string): string {
  return value.replace(/[’‘ʻʼ`]/g, "'").replace(/\s+/g, ' ').trim();
}

const normalizedMessages = new Map<string, Record<SiteLanguage, string>>();
for (const [original, entry] of Object.entries(messages)) {
  normalizedMessages.set(normalizeKey(original), entry);
}

interface LanguageContextValue {
  language: SiteLanguage;
  setLanguage: (language: SiteLanguage) => void;
}

const LanguageContext = createContext<LanguageContextValue>({ language: 'uz', setLanguage: () => undefined });

function normalizeUzbekText(value: string): string {
  return value.replace(
    /SH|Sh|sh|CH|Ch|ch|O['ʻʼ’]|o['ʻʼ’]|G['ʻʼ’]|g['ʻʼ’]/g,
    (match) => ({
      SH: 'Ş',
      Sh: 'Ş',
      sh: 'ş',
      CH: 'Ç',
      Ch: 'Ç',
      ch: 'ç',
      "O'": 'Ö',
      Oʻ: 'Ö',
      Oʼ: 'Ö',
      "O’": 'Ö',
      "o'": 'ö',
      oʻ: 'ö',
      oʼ: 'ö',
      "o’": 'ö',
      "G'": 'Ğ',
      Gʻ: 'Ğ',
      Gʼ: 'Ğ',
      "G’": 'Ğ',
      "g'": 'ğ',
      gʻ: 'ğ',
      gʼ: 'ğ',
      "g’": 'ğ',
    })[match] || match,
  );
}

function translateKnownPattern(text: string, language: SiteLanguage, autoCache: Map<string, string>): string | null {
  if (language === 'uz') return text;

  const key = normalizeKey(text);
  const exact = normalizedMessages.get(key)?.[language];
  if (exact) return exact;

  // Pattern: "Rasmlarni ko'rish (N)"
  const viewPhotosMatch = key.match(/^Rasmlarni ko'rish \((\d+)\)$/);
  if (viewPhotosMatch) {
    const count = viewPhotosMatch[1];
    return language === 'ru' ? `Смотреть фотографии (${count})` : `View photos (${count})`;
  }

  // Pattern: "N ta rasm"
  const photoCountMatch = key.match(/^(\d+)\s+ta rasm$/);
  if (photoCountMatch) {
    const count = photoCountMatch[1];
    return language === 'ru' ? `${count} фото` : `${count} photos`;
  }

  // Pattern: "Rasm X / Y"
  const slideMatch = key.match(/^Rasm (\d+)\s*\/\s*(\d+)$/);
  if (slideMatch) {
    return language === 'ru' ? `Фото ${slideMatch[1]} / ${slideMatch[2]}` : `Photo ${slideMatch[1]} / ${slideMatch[2]}`;
  }

  // Pattern: "Rasm N"
  const singleSlideMatch = key.match(/^Rasm (\d+)$/);
  if (singleSlideMatch) {
    return language === 'ru' ? `Фото ${singleSlideMatch[1]}` : `Photo ${singleSlideMatch[1]}`;
  }

  // Pattern: "Video yuklanmoqda... N%"
  const videoLoadMatch = key.match(/^Video yuklanmoqda\.\.\.\s*(\d+%)$/);
  if (videoLoadMatch) {
    return language === 'ru' ? `Загрузка видео... ${videoLoadMatch[1]}` : `Loading video... ${videoLoadMatch[1]}`;
  }

  // Pattern: "Yuklanmoqda: N%"
  const uploadLoadMatch = key.match(/^Yuklanmoqda:\s*(\d+%)$/);
  if (uploadLoadMatch) {
    return language === 'ru' ? `Загрузка: ${uploadLoadMatch[1]}` : `Uploading: ${uploadLoadMatch[1]}`;
  }

  // Pattern: "Yanvar 2026-y."
  const calendarMonthMatch = key.match(/^([A-Za-z]+)\s+(\d{4})-y\.$/);
  if (calendarMonthMatch && MONTH_NAMES[calendarMonthMatch[1]]) {
    const month = MONTH_NAMES[calendarMonthMatch[1]][language];
    return language === 'ru' ? `${month} ${calendarMonthMatch[2]} г.` : `${month} ${calendarMonthMatch[2]}`;
  }

  // Pattern: "Xush kelibsiz, <name> 👋"
  const welcomeMatch = key.match(/^Xush kelibsiz,\s*(.+)$/);
  if (welcomeMatch) {
    return language === 'ru' ? `Добро пожаловать, ${welcomeMatch[1]}` : `Welcome, ${welcomeMatch[1]}`;
  }

  // Pattern: "Jami: X · O'qilmagan: Y"
  const messagesSummaryMatch = key.match(/^Jami:\s*(\d+)\s*·\s*O'qilmagan:\s*(\d+)$/);
  if (messagesSummaryMatch) {
    return language === 'ru'
      ? `Всего: ${messagesSummaryMatch[1]} · Не прочитано: ${messagesSummaryMatch[2]}`
      : `Total: ${messagesSummaryMatch[1]} · Unread: ${messagesSummaryMatch[2]}`;
  }

  // Pattern: "Yangilikni to'liq ochish: <title>"
  const openNewsMatch = key.match(/^Yangilikni to'liq ochish:\s*(.+)$/);
  if (openNewsMatch) {
    const inner = autoCache.get(`${language}:${openNewsMatch[1].trim()}`) || openNewsMatch[1];
    return language === 'ru' ? `Открыть новость: ${inner}` : `Open news: ${inner}`;
  }

  // Pattern: "Yangilik: <title>"
  const dialogNewsMatch = key.match(/^Yangilik:\s*(.+)$/);
  if (dialogNewsMatch) {
    const inner = autoCache.get(`${language}:${dialogNewsMatch[1].trim()}`) || dialogNewsMatch[1];
    return language === 'ru' ? `Новость: ${inner}` : `News: ${inner}`;
  }

  // Pattern: "<title> rasmlarini ochish"
  const openGalleryMatch = key.match(/^(.+)\s+rasmlarini ochish$/);
  if (openGalleryMatch) {
    const inner = autoCache.get(`${language}:${openGalleryMatch[1].trim()}`) || openGalleryMatch[1];
    return language === 'ru' ? `Открыть фото: ${inner}` : `Open photos: ${inner}`;
  }

  // Pattern: "<title> galereyasi"
  const galleryLabelMatch = key.match(/^(.+)\s+galereyasi$/);
  if (galleryLabelMatch) {
    const inner = autoCache.get(`${language}:${galleryLabelMatch[1].trim()}`) || galleryLabelMatch[1];
    return language === 'ru' ? `Галерея: ${inner}` : `Gallery: ${inner}`;
  }

  return null;
}

function shouldAutoTranslate(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 2) return false;
  if (!/\p{L}{2,}/u.test(trimmed)) return false;
  if (/^(https?:\/\/|mailto:|tel:|\/)/i.test(trimmed)) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false;
  if (/^[\d\s.,:/+\-()%°×·•|!?@#]+$/.test(trimmed)) return false;
  if (/^(IIV|MVP|ESC|VIDEO|PDF|JPG|PNG|WEBP|v\d+\.\d+(\s+MVP)?)$/i.test(trimmed)) return false;
  return true;
}

function loadClientCache(): Map<string, string> {
  const map = new Map<string, string>();
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return map;
    const parsed = JSON.parse(raw) as Record<string, string>;
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string') map.set(k, v);
      }
    }
  } catch {
    // Ignore storage errors
  }
  return map;
}

function saveClientCache(cache: Map<string, string>) {
  try {
    const entries = Array.from(cache.entries()).slice(-MAX_CLIENT_CACHE);
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore storage quota errors
  }
}

const originalTextMap = new WeakMap<Text, string>();
const appliedTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<HTMLElement, Record<string, string>>();
const appliedAttrMap = new WeakMap<HTMLElement, Record<string, string>>();

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setCurrentLanguage] = useState<SiteLanguage>('uz');
  const [hasLoadedLanguage, setHasLoadedLanguage] = useState(false);

  const activeLanguageRef = useRef<SiteLanguage>('uz');
  const autoCacheRef = useRef<Map<string, string>>(new Map());
  const failedKeysRef = useRef<Set<string>>(new Set());
  const inFlightKeysRef = useRef<Set<string>>(new Set());
  const debounceTimerRef = useRef<number | null>(null);
  const observerRef = useRef<MutationObserver | null>(null);
  const originalDocTitleRef = useRef<string>('');
  const appliedDocTitleRef = useRef<string>('');

  const translateTextValue = (
    originalValue: string,
    targetLanguage: SiteLanguage,
    missingOut: Set<string>,
  ): string => {
    if (!originalValue.trim()) return originalValue;

    if (targetLanguage === 'uz') {
      return normalizeUzbekText(originalValue);
    }

    const leading = originalValue.match(/^\s*/)?.[0] || '';
    const trailing = originalValue.match(/\s*$/)?.[0] || '';
    const trimmed = originalValue.trim();

    // Handle leading symbol/emoji prefix (e.g. "📍 Manzil", "✅ Ariza...", "⬇ Yuklab olish")
    const symbolPrefixMatch = trimmed.match(/^([^\p{L}\p{N}\s"'«»“”‘’(+]+)\s+(.+)$/u);
    const prefixSymbol = symbolPrefixMatch ? trimmed.slice(0, trimmed.length - symbolPrefixMatch[2].length) : '';
    const candidate = symbolPrefixMatch?.[2]?.trim() || trimmed;

    // Also try full trimmed first for entries that include symbols like "+ Yangi yangilik" or "⬇ Yuklab olish"
    const directKnown = translateKnownPattern(trimmed, targetLanguage, autoCacheRef.current);
    if (directKnown !== null) {
      return `${leading}${directKnown}${trailing}`;
    }

    if (symbolPrefixMatch) {
      const candidateKnown = translateKnownPattern(candidate, targetLanguage, autoCacheRef.current);
      if (candidateKnown !== null) {
        return `${leading}${prefixSymbol}${candidateKnown}${trailing}`;
      }
    }

    const cacheKey = `${targetLanguage}:${candidate}`;
    const autoTranslated = autoCacheRef.current.get(cacheKey);
    if (autoTranslated) {
      return `${leading}${prefixSymbol}${autoTranslated}${trailing}`;
    }

    if (shouldAutoTranslate(candidate) && !failedKeysRef.current.has(cacheKey) && !inFlightKeysRef.current.has(cacheKey)) {
      missingOut.add(candidate);
    }

    return originalValue;
  };

  const requestMissingTranslations = (texts: string[], targetLanguage: SiteLanguage) => {
    if (targetLanguage === 'uz' || texts.length === 0) return;

    const toFetch = texts.filter((item) => {
      const key = `${targetLanguage}:${item}`;
      return !autoCacheRef.current.has(key) && !failedKeysRef.current.has(key) && !inFlightKeysRef.current.has(key);
    });
    if (toFetch.length === 0) return;

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      void (async () => {
        for (let offset = 0; offset < toFetch.length; offset += TRANSLATE_BATCH_SIZE) {
          if (activeLanguageRef.current !== targetLanguage) return;
          const chunk = toFetch.slice(offset, offset + TRANSLATE_BATCH_SIZE);
          chunk.forEach((item) => inFlightKeysRef.current.add(`${targetLanguage}:${item}`));

          try {
            const response = await fetch('/api/translate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ target: targetLanguage, source: 'auto', texts: chunk }),
            });

            const payload = response.ok ? await response.json() : { translations: {} };
            const received = (payload?.translations || {}) as Record<string, string>;

            let updated = false;
            for (const sourceText of chunk) {
              const key = `${targetLanguage}:${sourceText}`;
              inFlightKeysRef.current.delete(key);
              const translated = received[sourceText];
              if (typeof translated === 'string' && translated.trim()) {
                autoCacheRef.current.set(key, translated.trim());
                updated = true;
              } else {
                failedKeysRef.current.add(key);
              }
            }

            if (updated) {
              saveClientCache(autoCacheRef.current);
              if (activeLanguageRef.current === targetLanguage) {
                localizeDocument(targetLanguage);
              }
            }
          } catch {
            chunk.forEach((item) => {
              const key = `${targetLanguage}:${item}`;
              inFlightKeysRef.current.delete(key);
              failedKeysRef.current.add(key);
            });
          }
        }
      })();
    }, 80);
  };

  const localizeDocument = (targetLanguage: SiteLanguage) => {
    const missing = new Set<string>();

    // Document title
    const currentTitle = document.title;
    if (!originalDocTitleRef.current || (appliedDocTitleRef.current && currentTitle !== appliedDocTitleRef.current)) {
      originalDocTitleRef.current = currentTitle;
    }
    if (originalDocTitleRef.current) {
      const nextTitle = translateTextValue(originalDocTitleRef.current, targetLanguage, missing);
      if (nextTitle !== currentTitle) {
        appliedDocTitleRef.current = nextTitle;
        document.title = nextTitle;
      }
    }

    // Element attributes
    const elements = document.body.querySelectorAll<HTMLElement>('*');
    for (const element of elements) {
      if (element.closest('[data-no-translate],script,style,code,pre')) continue;

      let originals = originalAttrMap.get(element);
      if (!originals) {
        originals = {};
        originalAttrMap.set(element, originals);
      }
      let applied = appliedAttrMap.get(element);
      if (!applied) {
        applied = {};
        appliedAttrMap.set(element, applied);
      }

      for (const attribute of ['title', 'aria-label', 'placeholder', 'alt']) {
        const currentValue = element.getAttribute(attribute);
        if (!currentValue) continue;

        if (originals[attribute] === undefined || (applied[attribute] !== undefined && currentValue !== applied[attribute])) {
          originals[attribute] = currentValue;
        }

        const nextValue = translateTextValue(originals[attribute], targetLanguage, missing);
        if (nextValue !== currentValue) {
          applied[attribute] = nextValue;
          element.setAttribute(attribute, nextValue);
        }
      }
    }

    // Text nodes
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        const isOptionLabel = Boolean(parent?.closest('option'));
        if (!parent || parent.closest('[data-no-translate],script,style,textarea,input,code,pre') || (!isOptionLabel && parent.closest('select'))) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const textNodes: Text[] = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode as Text);

    for (const node of textNodes) {
      const currentValue = node.nodeValue || '';
      if (!currentValue.trim()) continue;

      const lastApplied = appliedTextMap.get(node);
      let originalValue = originalTextMap.get(node);
      if (originalValue === undefined || (lastApplied !== undefined && currentValue !== lastApplied)) {
        originalValue = currentValue;
        originalTextMap.set(node, originalValue);
      }

      const nextValue = translateTextValue(originalValue, targetLanguage, missing);
      if (nextValue !== currentValue) {
        appliedTextMap.set(node, nextValue);
        node.nodeValue = nextValue;
      }
    }

    document.documentElement.lang = targetLanguage;

    // Flush observer records created by our own DOM updates so we don't re-trigger unnecessarily
    observerRef.current?.takeRecords();

    if (missing.size > 0) {
      requestMissingTranslations(Array.from(missing), targetLanguage);
    }
  };

  useEffect(() => {
    autoCacheRef.current = loadClientCache();
    const saved = localStorage.getItem('site_language');
    const initial: SiteLanguage = saved === 'ru' || saved === 'en' ? saved : 'uz';
    activeLanguageRef.current = initial;
    setCurrentLanguage(initial);
    localizeDocument(initial);
    setHasLoadedLanguage(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hasLoadedLanguage) return;
    activeLanguageRef.current = language;
    localStorage.setItem('site_language', language);
    localizeDocument(language);

    const observer = new MutationObserver(() => {
      localizeDocument(activeLanguageRef.current);
    });
    observerRef.current = observer;
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    return () => {
      observer.disconnect();
      if (observerRef.current === observer) observerRef.current = null;
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, hasLoadedLanguage]);

  const value = useMemo(() => ({
    language,
    setLanguage: (nextLanguage: SiteLanguage) => {
      activeLanguageRef.current = nextLanguage;
      setCurrentLanguage(nextLanguage);
    },
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
