import type { LegalDoc } from "@/lib/legal-pages";
import type { Lang } from "@/lib/types";

export const LEGAL_UPDATED = "2026-12-27";
/** Each part is a heading followed by its paragraphs. */
type Page = { title: string; intro: string; parts: [string, ...string[]][] };

/* These texts describe what the code does. When stored data, cookies or outside services change, change them too. */
export const legal: Record<LegalDoc, Record<Lang, Page>> = {
  terms: {
    en: { title: "Terms of use", intro: "The rules for using Fitwomen. By using the app you agree to them.", parts: [
      ["What Fitwomen is", "Fitwomen gives you workouts, meal ideas, cycle tracking and reminders. It gives general information, not medical care. Please also read the health disclaimer."],
      ["Who can use it", "You must be at least 13 years old. If the law where you live asks for a parent's permission, get it first."],
      ["Your account", "Use your own email address and keep your password to yourself. You can use many parts of Fitwomen without an account."],
      ["What is not allowed", "Do not try to break into Fitwomen or other people's accounts, overload the service, or copy its content to sell it."],
      ["Price", "Most of Fitwomen is free. Premium costs $9.99 a month. Each account can use Premium free for 7 days once, without a card. After the free week it closes, and nothing is charged. You can make a plan, look at its preview and ask for Premium without paying. Card payment is not available yet, so Fitwomen charges nothing by itself. The administrator opens Premium on your account. It ends on its last day and does not renew by itself. The challenges 28 Days Strong ($5.99) and 75 Days Strong ($11.99) are one payment each, are opened the same way and have no last day."],
      ["Changes and availability", "We may change Fitwomen or stop parts of it, and it may sometimes not work. Keep your own copy of anything important to you."],
      ["Responsibility", "You decide what you do with the workouts and recipes. As far as the law allows, we are not responsible for harm that comes from ignoring the health disclaimer. Nothing here takes away rights the law gives you."]] },
    ka: { title: "გამოყენების პირობები", intro: "Fitwomen-ის გამოყენების წესები. აპლიკაციის გამოყენებით თქვენ მათ ეთანხმებით.", parts: [
      ["რა არის Fitwomen", "Fitwomen გთავაზობთ ვარჯიშებს, კერძების იდეებს, ციკლის კალენდარსა და შეხსენებებს. ეს ზოგადი ინფორმაციაა და არა სამედიცინო მომსახურება. გთხოვთ, წაიკითხოთ ჯანმრთელობის გვერდიც."],
      ["ვის შეუძლია გამოყენება", "უნდა იყოთ სულ მცირე 13 წლის. თუ თქვენი ქვეყნის კანონი მშობლის თანხმობას მოითხოვს, ჯერ ის მიიღეთ."],
      ["თქვენი ანგარიში", "გამოიყენეთ საკუთარი ელფოსტა და პაროლი არავის გაუზიაროთ. Fitwomen-ის ბევრი ნაწილი ანგარიშის გარეშეც მუშაობს."],
      ["რა არ შეიძლება", "არ სცადოთ Fitwomen-ის ან სხვისი ანგარიშის გატეხვა, სერვისის გადატვირთვა ან შინაარსის გასაყიდად კოპირება."],
      ["ფასი", "Fitwomen-ის დიდი ნაწილი უფასოა. პრემიუმი თვეში $9.99 ღირს. თითოეულ ანგარიშს შეუძლია პრემიუმი ერთხელ 7 დღით უფასოდ გამოიყენოს, ბარათის გარეშე. უფასო კვირის შემდეგ ის იხურება და თანხა არ ჩამოიჭრება. გეგმის შედგენა, წინასწარ ნახვა და პრემიუმის მოთხოვნა გადახდის გარეშე შეგიძლიათ. ბარათით გადახდა ჯერ არ მუშაობს, ამიტომ Fitwomen თანხას თავად არ ჩამოჭრის. პრემიუმს თქვენს ანგარიშზე ადმინისტრატორი ხსნის. ის ბოლო დღეს სრულდება და თავისით არ გრძელდება. გამოწვევები „28 ძლიერი დღე“ ($5.99) და „75 ძლიერი დღე“ ($11.99) ერთჯერადად ფასიანია, იმავე გზით იხსნება და ბოლო დღე არ აქვს."],
      ["ცვლილებები და ხელმისაწვდომობა", "შეიძლება Fitwomen შევცვალოთ ან მისი ნაწილი შევწყვიტოთ, ზოგჯერ კი მან შეიძლება არ იმუშაოს. თქვენთვის მნიშვნელოვანი მონაცემების ასლი თავადაც შეინახეთ."],
      ["პასუხისმგებლობა", "თქვენ წყვეტთ, როგორ გამოიყენებთ ვარჯიშებსა და რეცეპტებს. კანონით დაშვებულ ფარგლებში პასუხს არ ვაგებთ ზიანზე, რომელიც ჯანმრთელობის გვერდის უგულებელყოფამ გამოიწვია. ეს პირობები არ ზღუდავს უფლებებს, რომლებსაც კანონი განიჭებთ."]] },
    es: { title: "Términos de uso", intro: "Las reglas para usar Fitwomen. Al usar la aplicación, las aceptas.", parts: [
      ["Qué es Fitwomen", "Fitwomen te ofrece entrenamientos, ideas de comidas, seguimiento del ciclo y recordatorios. Da información general, no atención médica. Lee también el aviso de salud."],
      ["Quién puede usarla", "Debes tener al menos 13 años. Si la ley del lugar donde vives exige el permiso de tus padres, consíguelo antes."],
      ["Tu cuenta", "Usa tu propio correo y no compartas tu contraseña. Muchas partes de Fitwomen funcionan sin cuenta."],
      ["Qué no está permitido", "No intentes entrar sin permiso en Fitwomen ni en cuentas ajenas, sobrecargar el servicio ni copiar su contenido para venderlo."],
      ["Precio", "La mayor parte de Fitwomen es gratis. Premium cuesta 9,99 USD al mes. Cada cuenta puede usar Premium gratis 7 días una vez, sin tarjeta. Después de la semana gratis se cierra y no se cobra nada. Puedes hacer un plan, ver su vista previa y pedir Premium sin pagar. Todavía no se puede pagar con tarjeta, así que Fitwomen no cobra nada por sí sola. La administración abre Premium en tu cuenta. Termina en su último día y no se renueva sola. Los retos 28 días fuerte (5,99 USD) y 75 días fuerte (11,99 USD) son un pago único cada uno, se abren de la misma forma y no tienen último día."],
      ["Cambios y disponibilidad", "Podemos cambiar Fitwomen o retirar partes, y a veces puede no funcionar. Guarda tu propia copia de lo que sea importante para ti."],
      ["Responsabilidad", "Tú decides qué haces con los entrenamientos y las recetas. Hasta donde permite la ley, no respondemos de los daños causados por ignorar el aviso de salud. Nada de esto te quita los derechos que te da la ley."]] },
  },
  refunds: {
    en: { title: "Refunds and cancellation", intro: "How to stop Premium or a challenge, and when you get your money back.", parts: [
      ["Payments now", "Fitwomen takes no payments on this site at this stage. Asking for Premium or a challenge is free and does not oblige you to buy. The rules below apply if you agreed with the administrator to pay in another way."],
      ["Cancel a request", "You owe nothing until you agree on a payment. If you changed your mind, write to us and we remove the request."],
      ["Cancel Premium", "The free week ends by itself and costs nothing. Premium does not renew by itself. It ends on its last day, so you do not need to cancel it. If you want it to end earlier, write to us."],
      ["Money back", "Write to us within 14 days after we open Premium or a challenge on your account, and you get the full price back. You do not have to give a reason. We then close it on your account.", "After 14 days we refund you if what you paid for did not work and we could not fix it."],
      ["How to ask", "Open the contact page, choose Refund, and tell us what you paid for and when. Sign in first, so we can see that the account is yours. We send the money back the way you paid, within 14 days after your message."],
      ["Your rights", "If the law where you live gives you more, that law applies."]] },
    ka: { title: "თანხის დაბრუნება და გაუქმება", intro: "როგორ შეწყვიტოთ პრემიუმი ან გამოწვევა და როდის დაგიბრუნდებათ თანხა.", parts: [
      ["გადახდა ახლა", "ამ ეტაპზე Fitwomen საიტზე თანხას არ იღებს. პრემიუმის ან გამოწვევის მოთხოვნა უფასოა და ყიდვას არ გავალდებულებთ. ქვემოთ მოცემული წესები მოქმედებს, თუ ადმინისტრატორთან სხვა გზით გადახდაზე შეთანხმდით."],
      ["მოთხოვნის გაუქმება", "სანამ გადახდაზე არ შეთანხმდებით, არაფრის გადახდა არ გევალებათ. თუ გადაიფიქრეთ, მოგვწერეთ და მოთხოვნას წავშლით."],
      ["პრემიუმის გაუქმება", "უფასო კვირა თავისით სრულდება და არაფერი ღირს. პრემიუმი თავისით არ გრძელდება. ის ბოლო დღეს სრულდება, ამიტომ გაუქმება საჭირო არ არის. თუ გსურთ, რომ ადრე დასრულდეს, მოგვწერეთ."],
      ["თანხის დაბრუნება", "მოგვწერეთ 14 დღის განმავლობაში მას შემდეგ, რაც პრემიუმს ან გამოწვევას თქვენს ანგარიშზე გავხსნით, და სრულ თანხას დაგიბრუნებთ. მიზეზის დასახელება საჭირო არ არის. ამის შემდეგ მას თქვენს ანგარიშზე დავხურავთ.", "14 დღის შემდეგ თანხას დაგიბრუნებთ, თუ ის, რაშიც გადაიხადეთ, არ მუშაობდა და ვერ გამოვასწორეთ."],
      ["როგორ მოითხოვოთ", "გახსენით საკონტაქტო გვერდი, აირჩიეთ „თანხის დაბრუნება“ და მოგვწერეთ, რაში და როდის გადაიხადეთ. ჯერ შედით ანგარიშში, რომ დავინახოთ, რომ ის თქვენია. თანხას იმავე გზით დაგიბრუნებთ, რომლითაც გადაიხადეთ, შეტყობინებიდან 14 დღის განმავლობაში."],
      ["თქვენი უფლებები", "თუ თქვენი ქვეყნის კანონი მეტს განიჭებთ, მოქმედებს ის კანონი."]] },
    es: { title: "Reembolsos y cancelación", intro: "Cómo dejar Premium o un reto, y cuándo recuperas tu dinero.", parts: [
      ["Pagos ahora", "Por ahora Fitwomen no cobra nada en esta web. Pedir Premium o un reto es gratis y no te obliga a comprar. Las reglas de abajo valen si acordaste con la administración pagar de otra forma."],
      ["Cancelar una solicitud", "No debes nada hasta que acuerdes un pago. Si cambiaste de idea, escríbenos y quitamos la solicitud."],
      ["Cancelar Premium", "La semana gratis termina sola y no cuesta nada. Premium no se renueva solo. Termina en su último día, así que no hace falta cancelarlo. Si quieres que termine antes, escríbenos."],
      ["Devolución del dinero", "Escríbenos en los 14 días siguientes a que abramos Premium o un reto en tu cuenta y te devolvemos el precio completo. No tienes que dar un motivo. Después lo cerramos en tu cuenta.", "Pasados 14 días te devolvemos el dinero si lo que pagaste no funcionó y no pudimos arreglarlo."],
      ["Cómo pedirlo", "Abre la página de contacto, elige Reembolso y dinos qué pagaste y cuándo. Inicia sesión antes, para que veamos que la cuenta es tuya. Te devolvemos el dinero por la misma vía en que pagaste, en los 14 días siguientes a tu mensaje."],
      ["Tus derechos", "Si la ley de donde vives te da más derechos, se aplica esa ley."]] },
  },
  privacy: {
    en: { title: "Privacy", intro: "What Fitwomen knows about you, why, and what you can do about it.", parts: [
      ["Without an account", "Your answers, cycle, body measurements, water and workouts stay in your browser. They are not sent to us. The page addresses you open and your internet address reach our hosting service, as on any website."],
      ["With an account", "We store your name, email and sign-in method. If you use Google, we also get the address of your profile picture. A password is stored only in a scrambled form that we cannot read.", "We store what you enter so it works on all your devices: goal, age, height, weight, food choices, pregnancy or recent birth, period days, mood, symptoms, measurements, water, workouts and the plans made for you. Some of this is health data. We use it only to run the app for you.", "We save the country, city and device you sign up from. The place is worked out from your internet address and can be wrong. For each sign-in we keep the device and internet address, to protect accounts."],
      ["Reminders", "If you turn on notifications, we store the address of your browser's notification service, your language, time zone, reminder settings and the next expected period date."],
      ["Messages to us", "When you use the contact page, we store your message, topic and email for up to one year. If you are not signed in, we also keep a scrambled form of your internet address, only to stop spam. Deleting your account deletes the messages you sent while signed in."],
      ["Who can see it", "The Fitwomen administrator sees a list with your name, email, sign-up date, place, device, last visit and plan (Free or Premium, with its dates and when you asked for it, and the paid challenges you asked for or have). Health data is not on that list. It is in our database, which the administrator can technically open.", "These companies process data for us: Vercel runs the website, MongoDB Atlas holds the database, Google handles Google sign-in, and your browser's maker (such as Google, Apple, Mozilla or Microsoft) delivers notifications. Their servers can be in other countries.", "We do not sell your data and we show no advertising."],
      ["How long we keep it", "Until you delete it or your account. Sign-ins end by themselves after about a week without use."],
      ["Your choices", "You can see and change your data in the app, and delete your account in Settings. You can also ask us for a copy of your data, a correction or deletion, and you can complain to the data protection authority where you live."],
      ["Children", "Fitwomen is not for children under 13."]] },
    ka: { title: "კონფიდენციალურობა", intro: "რა იცის Fitwomen-მა თქვენ შესახებ, რატომ და რისი გაკეთება შეგიძლიათ.", parts: [
      ["ანგარიშის გარეშე", "თქვენი პასუხები, ციკლი, სხეულის ზომები, წყალი და ვარჯიშები თქვენს ბრაუზერში რჩება და ჩვენ არ გვეგზავნება. გახსნილი გვერდების მისამართები და თქვენი ინტერნეტ-მისამართი ჩვენს ჰოსტინგს გადაეცემა, როგორც ნებისმიერ საიტზე."],
      ["ანგარიშით", "ვინახავთ თქვენს სახელს, ელფოსტასა და შესვლის მეთოდს. თუ Google-ს იყენებთ, ვიღებთ თქვენი პროფილის სურათის მისამართსაც. პაროლი ინახება მხოლოდ დაშიფრული სახით, რომლის წაკითხვაც არ შეგვიძლია.", "ვინახავთ იმას, რაც შეგყავთ, რომ ყველა თქვენს მოწყობილობაზე იმუშაოს: მიზანი, ასაკი, სიმაღლე, წონა, კვების არჩევანი, ორსულობა ან ახლახან მშობიარობა, მენსტრუაციის დღეები, განწყობა, სიმპტომები, ზომები, წყალი, ვარჯიშები და თქვენთვის შედგენილი გეგმები. მათი ნაწილი ჯანმრთელობის მონაცემებია. ვიყენებთ მხოლოდ იმისთვის, რომ აპლიკაციამ თქვენთვის იმუშაოს.", "ვინახავთ ქვეყანას, ქალაქსა და მოწყობილობას, საიდანაც დარეგისტრირდით. ადგილი ინტერნეტ-მისამართით განისაზღვრება და შეიძლება არაზუსტი იყოს. ანგარიშების დასაცავად ყოველი შესვლისას ვინახავთ მოწყობილობასა და ინტერნეტ-მისამართს."],
      ["შეხსენებები", "თუ შეტყობინებებს ჩართავთ, ვინახავთ თქვენი ბრაუზერის შეტყობინებების სერვისის მისამართს, ენას, დროის სარტყელს, შეხსენებების პარამეტრებსა და შემდეგი მენსტრუაციის სავარაუდო თარიღს."],
      ["შეტყობინებები ჩვენთან", "როცა საკონტაქტო გვერდიდან გვწერთ, თქვენს შეტყობინებას, თემასა და ელფოსტას მაქსიმუმ ერთი წელი ვინახავთ. თუ ანგარიშში შესული არ ხართ, ვინახავთ თქვენი ინტერნეტ-მისამართის დაშიფრულ ფორმასაც, მხოლოდ სპამის შესაჩერებლად. ანგარიშის წაშლისას წაიშლება ის შეტყობინებებიც, რომლებიც ანგარიშიდან გამოგვიგზავნეთ."],
      ["ვინ ხედავს", "Fitwomen-ის ადმინისტრატორი ხედავს სიას, სადაც არის თქვენი სახელი, ელფოსტა, რეგისტრაციის თარიღი, ადგილი, მოწყობილობა, ბოლო ვიზიტი და პაკეტი (უფასო ან პრემიუმი, თავისი თარიღებითა და მოთხოვნის დღით, და ფასიანი გამოწვევები, რომლებიც მოითხოვეთ ან გაქვთ). ჯანმრთელობის მონაცემები ამ სიაში არ არის. ისინი ჩვენს მონაცემთა ბაზაშია, რომლის გახსნაც ადმინისტრატორს ტექნიკურად შეუძლია.", "ჩვენთვის მონაცემებს ამუშავებენ ეს კომპანიები: Vercel უზრუნველყოფს საიტის მუშაობას, MongoDB Atlas ინახავს მონაცემთა ბაზას, Google უზრუნველყოფს Google-ით შესვლას, შეტყობინებებს კი თქვენი ბრაუზერის მწარმოებელი აგზავნის (მაგალითად, Google, Apple, Mozilla ან Microsoft). მათი სერვერები შეიძლება სხვა ქვეყნებში იყოს.", "თქვენს მონაცემებს არ ვყიდით და რეკლამას არ ვაჩვენებთ."],
      ["რამდენ ხანს ვინახავთ", "სანამ მონაცემებს ან ანგარიშს წაშლით. თუ აპლიკაციას არ იყენებთ, დაახლოებით ერთ კვირაში ანგარიშიდან ავტომატურად გახვალთ."],
      ["თქვენი არჩევანი", "მონაცემების ნახვა და შეცვლა აპლიკაციაში შეგიძლიათ, ანგარიშის წაშლა კი პარამეტრებში. ასევე შეგიძლიათ მოგვთხოვოთ მონაცემების ასლი, შესწორება ან წაშლა და მიმართოთ თქვენი ქვეყნის მონაცემთა დაცვის უწყებას."],
      ["ბავშვები", "Fitwomen არ არის განკუთვნილი 13 წლამდე ბავშვებისთვის."]] },
    es: { title: "Privacidad", intro: "Qué sabe Fitwomen de ti, por qué y qué puedes hacer.", parts: [
      ["Sin cuenta", "Tus respuestas, ciclo, medidas, agua y entrenamientos se quedan en tu navegador. No se nos envían. Las direcciones de las páginas que abres y tu dirección de internet llegan a nuestro servicio de alojamiento, como en cualquier web."],
      ["Con cuenta", "Guardamos tu nombre, tu correo y tu forma de iniciar sesión. Si usas Google, también recibimos la dirección de tu foto de perfil. La contraseña se guarda solo de una forma cifrada que no podemos leer.", "Guardamos lo que escribes para que funcione en todos tus dispositivos: objetivo, edad, altura, peso, preferencias de comida, embarazo o parto reciente, días de regla, ánimo, síntomas, medidas, agua, entrenamientos y los planes hechos para ti. Parte de esto son datos de salud. Solo los usamos para que la aplicación te funcione.", "Guardamos el país, la ciudad y el dispositivo desde los que te registras. El lugar se calcula a partir de tu dirección de internet y puede ser erróneo. En cada inicio de sesión guardamos el dispositivo y la dirección de internet, para proteger las cuentas."],
      ["Recordatorios", "Si activas las notificaciones, guardamos la dirección del servicio de notificaciones de tu navegador, tu idioma, tu zona horaria, los ajustes de recordatorios y la próxima fecha prevista de la regla."],
      ["Mensajes que nos envías", "Cuando usas la página de contacto, guardamos tu mensaje, el tema y tu correo durante un año como máximo. Si no has iniciado sesión, también guardamos una forma cifrada de tu dirección de internet, solo para frenar el spam. Al eliminar tu cuenta se borran los mensajes que enviaste con la sesión iniciada."],
      ["Quién puede verlo", "La administración de Fitwomen ve una lista con tu nombre, correo, fecha de registro, lugar, dispositivo, última visita y plan (Gratis o Premium, con sus fechas y el día en que lo pediste, y los retos de pago que pediste o tienes). Los datos de salud no están en esa lista. Están en nuestra base de datos, que la administración puede abrir técnicamente.", "Estas empresas tratan datos para nosotros: Vercel hace funcionar la web, MongoDB Atlas aloja la base de datos, Google gestiona el inicio de sesión con Google y el fabricante de tu navegador (como Google, Apple, Mozilla o Microsoft) entrega las notificaciones. Sus servidores pueden estar en otros países.", "No vendemos tus datos y no mostramos publicidad."],
      ["Cuánto tiempo los guardamos", "Hasta que los borres o elimines tu cuenta. Las sesiones se cierran solas tras una semana sin uso, más o menos."],
      ["Tus opciones", "Puedes ver y cambiar tus datos en la aplicación y eliminar tu cuenta en Ajustes. También puedes pedirnos una copia de tus datos, una corrección o su eliminación, y reclamar ante la autoridad de protección de datos de donde vives."],
      ["Menores", "Fitwomen no es para menores de 13 años."]] },
  },
  cookies: {
    en: { title: "Cookies", intro: "Fitwomen uses only what it needs to work. There are no advertising or tracking cookies, so there is nothing to accept or refuse.", parts: [
      ["Cookies", "Sign-in: keeps you signed in, for about a week after your last visit. During Google sign-in, one more cookie protects the sign-in for a few minutes.", "Language: remembers the language you choose, for one year."],
      ["Storage in your browser", "Fitwomen also keeps your data, your light or dark choice and your workout player settings in this browser. They stay until you delete them."],
      ["How to remove them", "Sign out to end the sign-in. To remove everything, clear the data of this site in your browser settings. Without an account, that also deletes your cycle, workouts and other entries for good."]] },
    ka: { title: "ქუქი-ფაილები", intro: "Fitwomen იყენებს მხოლოდ იმას, რაც მუშაობისთვის სჭირდება. სარეკლამო ან სათვალთვალო ქუქი-ფაილები არ არის, ამიტომ არც არაფერია დასათანხმებელი ან უარსაყოფი.", parts: [
      ["ქუქი-ფაილები", "შესვლა: ინარჩუნებს თქვენს შესვლას ბოლო ვიზიტიდან დაახლოებით ერთი კვირა. Google-ით შესვლისას კიდევ ერთი ფაილი რამდენიმე წუთით იცავს პროცესს.", "ენა: ერთი წლით იმახსოვრებს თქვენ მიერ არჩეულ ენას."],
      ["მეხსიერება თქვენს ბრაუზერში", "Fitwomen ამ ბრაუზერში ინახავს თქვენს მონაცემებს, ღია ან მუქი ფერების არჩევანსა და ვარჯიშის პარამეტრებს. ისინი რჩება, სანამ არ წაშლით."],
      ["როგორ წავშალოთ", "შესვლის დასასრულებლად გამოდით ანგარიშიდან. ყველაფრის წასაშლელად ბრაუზერის პარამეტრებში გაასუფთავეთ ამ საიტის მონაცემები. თუ ანგარიში არ გაქვთ, ასე სამუდამოდ წაიშლება თქვენი ციკლი, ვარჯიშები და სხვა ჩანაწერებიც."]] },
    es: { title: "Cookies", intro: "Fitwomen usa solo lo que necesita para funcionar. No hay cookies de publicidad ni de seguimiento, así que no hay nada que aceptar o rechazar.", parts: [
      ["Cookies", "Inicio de sesión: mantiene tu sesión abierta cerca de una semana desde tu última visita. Al entrar con Google, otra cookie protege el proceso durante unos minutos.", "Idioma: recuerda durante un año el idioma que eliges."],
      ["Almacenamiento en tu navegador", "Fitwomen también guarda en este navegador tus datos, tu elección de colores claros u oscuros y los ajustes del reproductor de entrenamientos. Se quedan hasta que los borres."],
      ["Cómo borrarlas", "Cierra la sesión para terminarla. Para borrarlo todo, elimina los datos de este sitio en los ajustes del navegador. Si no tienes cuenta, eso también borra para siempre tu ciclo, entrenamientos y demás registros."]] },
  },
  "delete-account": {
    en: { title: "Delete your account", intro: "You can do it yourself at any time. It cannot be undone.", parts: [
      ["How to do it", "Sign in, open Settings and choose Delete account. If you have a password, you enter it to confirm. If you use Google, you may have to sign in again first."],
      ["What is deleted", "Your account, sign-ins, answers, cycle, body measurements, water, workouts and personal plans are removed from our database at once. The copy in the browser you use is removed too."],
      ["Reminders on other devices", "Reminders belong to a device, not to the account. If you turned them on elsewhere, turn them off there before you delete the account."],
      ["Without an account", "Your data is only in your browser. Choose Delete all my data in Settings."]] },
    ka: { title: "ანგარიშის წაშლა", intro: "ამის გაკეთება თავად შეგიძლიათ ნებისმიერ დროს. მოქმედების გაუქმება შეუძლებელია.", parts: [
      ["როგორ წავშალოთ", "შედით ანგარიშში, გახსენით პარამეტრები და აირჩიეთ „ანგარიშის წაშლა“. თუ პაროლი გაქვთ, დასადასტურებლად შეიყვანეთ. თუ Google-ს იყენებთ, შეიძლება ჯერ ხელახლა შესვლა დაგჭირდეთ."],
      ["რა წაიშლება", "თქვენი ანგარიში, შესვლები, პასუხები, ციკლი, სხეულის ზომები, წყალი, ვარჯიშები და პერსონალური გეგმები ჩვენი მონაცემთა ბაზიდან მაშინვე წაიშლება. წაიშლება ასლიც იმ ბრაუზერიდან, რომელსაც იყენებთ."],
      ["შეხსენებები სხვა მოწყობილობებზე", "შეხსენებები მოწყობილობას ეკუთვნის და არა ანგარიშს. თუ სხვაგანაც ჩართეთ, ანგარიშის წაშლამდე იქ გამორთეთ."],
      ["ანგარიშის გარეშე", "თქვენი მონაცემები მხოლოდ თქვენს ბრაუზერშია. პარამეტრებში აირჩიეთ „ყველა მონაცემის წაშლა“."]] },
    es: { title: "Eliminar tu cuenta", intro: "Puedes hacerlo tú misma cuando quieras. No se puede deshacer.", parts: [
      ["Cómo hacerlo", "Inicia sesión, abre Ajustes y elige Eliminar cuenta. Si tienes contraseña, la escribes para confirmar. Si usas Google, quizá tengas que volver a iniciar sesión antes."],
      ["Qué se elimina", "Tu cuenta, sesiones, respuestas, ciclo, medidas, agua, entrenamientos y planes personales se borran de nuestra base de datos al momento. También se borra la copia del navegador que usas."],
      ["Recordatorios en otros dispositivos", "Los recordatorios pertenecen a un dispositivo, no a la cuenta. Si los activaste en otro, desactívalos allí antes de eliminar la cuenta."],
      ["Sin cuenta", "Tus datos están solo en tu navegador. Elige Borrar todos mis datos en Ajustes."]] },
  },
  health: {
    en: { title: "Health disclaimer", intro: "Fitwomen gives general information. It does not replace a doctor, midwife or dietitian.", parts: [
      ["Before you train", "Talk to a doctor first if you are pregnant or gave birth recently, have an illness or injury, take medicine that affects exercise, or have not trained for a long time."],
      ["Stop and get help", "Stop at once if you feel chest pain, dizziness, faintness, strong pain or unusual shortness of breath, and get medical help."],
      ["Food", "Calories, protein, carbs and fat are estimates. Allergen notes can be incomplete, so always read the labels of what you buy. If you have an allergy, diabetes, or have or had an eating disorder, ask a professional before you follow a meal plan."],
      ["Cycle", "Period and ovulation dates are estimates. Do not use them to prevent or plan a pregnancy, or to find out what an illness is. See a doctor if your cycle changes a lot or worries you."],
      ["Who made it", "The workouts and recipes have not been checked by a doctor or dietitian. Results differ from person to person, and none are promised."]] },
    ka: { title: "ჯანმრთელობის შესახებ", intro: "Fitwomen ზოგად ინფორმაციას გაწვდით. ის ვერ ჩაანაცვლებს ექიმს, ბებიაქალს ან დიეტოლოგს.", parts: [
      ["ვარჯიშამდე", "ჯერ ექიმს მიმართეთ, თუ ორსულად ხართ ან ახლახან იმშობიარეთ, გაქვთ დაავადება ან ტრავმა, იღებთ წამალს, რომელიც ვარჯიშზე მოქმედებს, ან დიდი ხანია არ გივარჯიშიათ."],
      ["შეჩერდით და მიმართეთ ექიმს", "მაშინვე შეჩერდით, თუ იგრძნობთ ტკივილს გულმკერდში, თავბრუსხვევას, გულის წასვლის შეგრძნებას, ძლიერ ტკივილს ან უჩვეულო ქოშინს, და მიმართეთ ექიმს."],
      ["კვება", "კალორიები, ცილა, ნახშირწყლები და ცხიმი სავარაუდოა. ინფორმაცია ალერგენების შესახებ შეიძლება არასრული იყოს, ამიტომ ყოველთვის წაიკითხეთ პროდუქტის ეტიკეტი. თუ გაქვთ ალერგია ან დიაბეტი, ან გაქვთ ან გქონდათ კვებითი აშლილობა, კვების გეგმის დაწყებამდე სპეციალისტს ჰკითხეთ."],
      ["ციკლი", "მენსტრუაციისა და ოვულაციის თარიღები სავარაუდოა. არ გამოიყენოთ ისინი ორსულობის თავიდან ასაცილებლად ან დასაგეგმად, ან დაავადების დასადგენად. მიმართეთ ექიმს, თუ ციკლი ძლიერ შეიცვალა ან გაწუხებთ."],
      ["ვინ შექმნა", "ვარჯიშები და რეცეპტები ექიმს ან დიეტოლოგს არ შეუმოწმებია. შედეგი ყველასთვის განსხვავებულია და მას არ გპირდებით."]] },
    es: { title: "Aviso de salud", intro: "Fitwomen da información general. No sustituye a un médico, una matrona ni un dietista.", parts: [
      ["Antes de entrenar", "Habla antes con un médico si estás embarazada o has dado a luz hace poco, tienes una enfermedad o lesión, tomas medicación que afecta al ejercicio o llevas mucho tiempo sin entrenar."],
      ["Para y pide ayuda", "Para de inmediato si notas dolor en el pecho, mareo, sensación de desmayo, dolor fuerte o una falta de aire inusual, y busca atención médica."],
      ["Comida", "Las calorías, proteínas, hidratos y grasas son estimaciones. Los avisos de alérgenos pueden estar incompletos, así que lee siempre las etiquetas de lo que compras. Si tienes alergia o diabetes, o tienes o has tenido un trastorno alimentario, consulta a un profesional antes de seguir un plan de comidas."],
      ["Ciclo", "Las fechas de la regla y la ovulación son estimaciones. No las uses para evitar o planear un embarazo ni para saber qué enfermedad tienes. Consulta a un médico si tu ciclo cambia mucho o te preocupa."],
      ["Quién lo ha hecho", "Ningún médico ni dietista ha revisado los entrenamientos y las recetas. Los resultados varían de una persona a otra y no se promete ninguno."]] },
  },
};
