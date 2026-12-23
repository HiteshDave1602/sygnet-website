// Queue Management System product page (/products/queue-management-system/), rebuilt 2026-12-19 for a first-time retail
// visitor. Content ONLY from the client's three final documents (content/qms/QMS_Basic.docx, QMS_Pro.docx,
// QMS_Enterprise.docx, the same text as the client's PDFs). No photographs or raster images (2026-12-19, sixth brief; the
// exceptions: Basic's five How it works circles, cut from the user's own infographic (seventh brief), and the hero's three
// catalog cut-outs (ninth brief, the user's screenshot)): every
// other picture is drawn in code (build/qms-illustrations.mjs), plus three small live components built in HTML and CSS (a
// Now-serving board, a paper token, a phone message), decorative and aria-hidden, whose words are the drawings' own.
// Styles and script: build/qms-page/ (copied to /assets/qms-page/), loaded on this page
// only and scoped to main.qp-page. Shared CSS, header, footer and fonts are untouched.
// Sections: hero, what is it, a day at the counter, pick your version, questions, comparison, then the layout's closing
// CTA. Pick your version (2026-12-19, third brief): three separate model cards (links to #basic, #pro, #enterprise), then
// each model's full detail section ONCE: summary, how it works, what you get (a scroll story that also carries each part's key features and set-up), technical
// specifications (closed <details>), Enterprise's hardware flexibility and subscription slabs, Request a demo.
// qms-page.js makes the cards ARIA tabs and shows one detail section (Basic first, or the URL hash). Without script the
// three detail sections are stacked, each under its own heading, and the cards jump to them.
// The old page (build/qms.mjs) is no longer used by this page; queue.mjs and hall.mjs still read the QMS data in data.mjs.
import { page } from './layout.mjs';
import { esc, icon, btn, brochureBtn } from './ui.mjs';
import { productBySlug, industryBySlug } from './data.mjs';
import { art, DEFS, qrMini, HALL, hallBg } from './qms-illustrations.mjs';

const SLUG = 'queue-management-system';
const DEMO = `/contact/?product=${SLUG}`;
// no "Illustrative diagram" tag on the pictures (2026-12-23, user: removed from every picture on this page)
const TAG = '';
const fig = (svg, cls = '') => `<figure class="qp-fig${cls ? ' ' + cls : ''}">${svg}${TAG}</figure>`;
const ind = s => industryBySlug[s].name;

// ---------------------------------------------------------------- content
// Document sections are noted beside each block: B = QMS_Basic, P = QMS_Pro, E = QMS_Enterprise.
// hero (2026-12-19, fourth brief): split layout ported from share/queue-management.html's hero (its H1, lead, buttons
// and the .hero--brand ground), with the chip, quick facts and the three-bubble composition the brief describes
const HERO = {
  chip: 'Sygnet QMS',
  h1: ['Queue management', 'for every counter'],
  lead: 'Visitors take a token, operators call it, and every display in the waiting area updates. Choose hardware, on-premises software or cloud.',
  facts: [   // [figure, caption]
    ['3', 'tiers, one counter to many branches'],   // the three documents; B intro, P 7, E 7
    ['16', 'services on one token dispenser'],   // B 2 (Basic only; the user's 2026-12-19 hero reference drops "Up to" and "(Basic)")
    ['WhatsApp', 'SMS and QR tokens'],   // P 8; E 2, 8 (QR only in QMS_Pro; the reference drops "(Pro and Enterprise)")
  ],
  // 2026-12-19 (ninth brief, the user's screenshot): the three-bubble hero is back, with the client catalog cut-outs
  // (build/catalog/qms-*-cut.webp) and no picture tag, as in the screenshot. Each bubble links to its model.
  bubbles: [
    { id: 'basic', size: 's', name: 'Basic', kind: 'Hardware', img: 'qms-basic-cut.webp', w: 834, h: 698,
      alt: 'Sygnet Basic QMS: two red seven-segment LED displays and a white calling pad with an LCD and keypad' },
    { id: 'pro', size: 'l', name: 'Pro', kind: 'On-premises', img: 'qms-pro-cut.webp', w: 1032, h: 796, lcp: true,
      alt: 'Sygnet Pro QMS: a wall-mounted touchscreen token kiosk and a counter screen with the calling app' },
    { id: 'enterprise', size: 'm', name: 'Enterprise', kind: 'Cloud', img: 'qms-ent-cut.webp', w: 1076, h: 632,
      alt: 'Sygnet Enterprise QMS: a laptop with the cloud reports dashboard and a phone' },
  ],
};

// B 2-4 (dispenser, calling pad, displays); P 3-4 (voice)
const WHAT = {
  line: 'It gives every visitor a numbered token, shows on a screen which number each counter is serving, and lets staff call the next number with one press.',
  steps: [
    ['dispenser', 'Take a token', 'Press the button for your service and take your numbered token.', 'Token dispenser printing a numbered paper token'],
    // 2026-12-22, the user: Get called is step 2 and Wait comfortably step 3 (whole cards swapped)
    ['callpad', 'Get called', 'The counter calls the next number. Pro and Enterprise also announce it by voice.', 'Counter calling pad with a two-line screen and keypad'],
    ['wad1', 'Wait comfortably', 'Sit down and watch the display. Your number will show when it is your turn.', 'LED display showing counter 01 and token A102'],
  ],
};

const DAY = [
  { art: 'crowd', alt: 'A crowd of people pressing around one service counter, some confused', h: 'Without a queue system', cls: 'no',
    list: ['Everyone crowds around the counter.', 'Nobody is sure who is next.', 'Staff keep getting interrupted.'] },
  { art: 'queue', alt: 'Visitors seated with numbered tokens while the display calls token A102 to counter 2', h: 'With Sygnet QMS', cls: 'yes',
    list: ['Each visitor takes a numbered token and sits down.', 'The display shows which number each counter is serving.', 'Staff call the next number with one press.'] },
];

// the three versions. fit: site industries the documents name (B 9: hospitals, banks, educational institutions; P intro:
// hospitals, banks; E names no sector, its HMIS integration (E 8) is the hospital link). steps: [drawing, options, title, text]
const TIERS = [
  { id: 'basic', name: 'Basic', kind: 'Hardware', art: 'tierBasic', artAlt: 'Basic: token dispenser, calling pad and seven segment LED displays',
    line: 'Ready-made hardware: a token dispenser, calling pads and LED number displays that work together.',   // B intro, 1
    fit: ['healthcare', 'banking-finance', 'education'],
    // 2026-12-19, seventh brief: the five steps of the user's "Customer Queue Journey" infographic, each with its circle
    // picture ('@' = a file in build/qms-page/, cut by the scratchpad script). The text follows the documents: QMS_Basic
    // names no sound, so step 4 says the number shows (the picture's speaker is the infographic's own, flagged to the user)
    steps: [   // B 2, 2, 4, 3 and 5, 5
      ['@qms-basic-step-1.webp', null, 'Select a service', 'Press the button for your service on the token dispenser. It has 8 or 16 service buttons.', 'a visitor pressing a service button on the token dispenser'],
      ['@qms-basic-step-2.webp', null, 'Take your printed token', 'The dispenser prints your numbered token on paper and cuts it.', 'a hand holding a printed paper token, number 104'],
      ['@qms-basic-step-3.webp', null, 'Relax in the waiting area', 'Sit down and watch the waiting area display. Big red numbers show the token each counter is calling.', 'a visitor seated under a waiting area display showing token 104 at counter 3'],
      ['@qms-basic-step-4.webp', null, 'See your number called', 'The operator calls the next token on the calling pad, and your number shows on the counter display.', 'the counter 3 display showing token 104, beside a speaker'],
      ['@qms-basic-step-5.webp', null, 'Be served at your counter', 'Go to the counter shown on the display, where staff serve you.', 'a visitor being served by a staff member at counter 03'],
    ],
    get: [   // B 2, 3, 4, 5, 2 (mobile), 6 and 8
      ['dispenser', 'Token dispenser', 'Visitors press one of 8 or 16 service buttons.', 'It prints a numbered paper token and cuts it.', 'token dispenser with eight service buttons'],
      ['callpad', 'Calling pad at each counter', 'Call the next token with one key, or type any number.', 'Skip a token, send it to another counter or close the counter.', 'calling pad with sixteen keys'],
      ['wad4', 'Waiting area display', 'Big red numbers show the token each counter is calling.', 'One, two or four rows. More counters can share a four-row display.', 'four-row waiting area display'],
      ['cd', 'Counter display', 'Shows the called number right at the counter.', 'Three or four digits, for numbers up to 999 or 9999.', 'counter display with three red digits'],
      ['phoneSetup', 'Set up from your phone', 'Print your name and a message on every token, set over Wi-Fi.', 'See daily token counts and download 30 days of reports.', 'phone with the dispenser settings and a daily report'],
      ['wiring', 'Cable or Wi-Fi', 'Connect the units with a wired loop, Wi-Fi or a network cable.', 'Choose only the parts you need, for one counter or many.', 'dispenser, display and calling pad joined by cable and Wi-Fi'],
    ] },
  { id: 'pro', name: 'Pro', kind: 'Your own server', art: 'tierPro', artAlt: 'Pro: wall-mounted touchscreen kiosk and a laptop with the calling app',
    line: 'A touchscreen kiosk and apps, run from your own server. Regular queues work without internet, and branches can link up through APIs.',   // P intro, 1, 7
    fit: ['healthcare', 'banking-finance'],
    steps: [   // P 2 and 8, 4, 3, 5, 11
      ['kiosk', null, 'Get a token', 'Tap a service on the touchscreen kiosk and take a printed token. Or get it on WhatsApp or SMS, or join from a link or QR code.', 'touchscreen kiosk printing a token'],
      ['tv', null, 'Wait and watch the display', 'The TV lists the tokens being served and highlights the latest call. Your adverts can play beside it.', 'TV with adverts and a now serving list'],
      ['laptop', null, 'Counter calls next', 'The operator calls the next token from a Windows PC or an Android phone or tablet. The display announces it by voice.', 'laptop with the calling app'],
      ['served', { screen: 'tab' }, 'Visitor is served', 'The counter tablet shows the counter number and the token in large text.', 'visitor at a counter under a counter tablet'],
      ['dashboard', null, 'Reports', 'Your server reports footfall, waiting time and service time, by counter, department and branch.', 'reports screen with charts'],
    ],
    get: [   // P 2, 3, 4, 5, 8, 6 and 7
      ['kiosk', 'Touchscreen kiosk', 'Visitors tap a service and take a printed token.', 'Screens in Hindi, Gujarati, English and other languages.', 'wall-mounted touchscreen kiosk'],
      ['callApps', 'Calling app on a PC or phone', 'Call tokens from a Windows PC, or an Android phone or tablet.', 'On the PC, a small floating window leaves room for other work.', 'laptop and phone with the calling app'],
      ['tv', 'TV display with voice', 'Shows the queue and reads out each call in your chosen language.', 'Show your adverts beside the queue, or the queue full screen.', 'TV display with adverts and the queue'],
      ['counterTab', 'Counter tablet', 'A 10-inch tablet shows the counter number and the token in large text.', 'Use a Sygnet-supplied tablet or your own compatible Android tablet.', 'counter tablet showing counter 2 and token A104'],
      ['phoneQr', 'Tokens on the phone', 'Visitors can get their token on WhatsApp or SMS.', 'Share a link or put up a QR code so people can join from anywhere.', 'phone with a token message beside a QR code stand'],
      ['server', 'Your own server', 'A desktop PC or mini PC on your premises runs the queue and keeps the reports.', 'Data stays on your server. Daily queues work without internet.', 'mini PC server linked to the counters'],
    ] },
  { id: 'enterprise', name: 'Enterprise', kind: 'Cloud', art: 'tierEnterprise', artAlt: 'Enterprise: tablet kiosk, reports dashboard in a web browser and a phone with a token message',
    line: 'Runs in the cloud and opens in a browser on your own tablet, PC and Smart TV. Annual subscription per counter, for one site or many.',   // E intro, 10, 11
    fit: ['healthcare'],
    steps: [   // E 2 and 8, 4, 3, 5, 9
      ['tabletKiosk', null, 'Get a token', 'Choose a service on an Android tablet kiosk. The token arrives on WhatsApp or SMS, so no printer is needed. A virtual queue is also available.', 'tablet kiosk in a browser'],
      ['tv', { ad: false }, 'Wait and watch the display', 'A Smart TV browser shows the queue, highlights the latest call and announces it by voice.', 'Smart TV with a full-screen now serving list'],
      ['laptop', { browser: true }, 'Counter calls next', 'The operator logs in to their own counter in a web browser and calls the next token.', 'laptop with the calling page in a browser'],
      ['served', { screen: 'tab' }, 'Visitor is served', 'A tablet or display at the counter shows the counter number and the called token.', 'visitor at a counter under a counter display tablet'],
      ['dashboard', null, 'Reports', 'The cloud dashboard shows every branch, department and counter: footfall, waiting time and service time.', 'cloud reports dashboard'],
    ],
    get: [   // E 2, 3, 4, 5, 7 and 9, 6 and 11
      ['tabletKiosk', 'Tablet kiosk', 'Turn an Android tablet into a self-service kiosk in the browser.', 'Tokens go out by WhatsApp or SMS, so no printer is needed.', 'Android tablet used as a token kiosk'],
      ['laptop', 'Calling in the browser', 'Each operator logs in to their own counter from a PC or Android device.', 'Call the next token, forward one or move a whole queue.', 'laptop with the browser calling page', { browser: true }],
      ['tv', 'Smart TV display', "Open the queue screen in your Smart TV's browser.", 'Voice announcements, with or without adverts.', 'Smart TV with the queue screen'],
      ['counterTab', 'Counter display', 'An Android tablet or compatible display shows the called token.', 'No app to install: it opens in the browser.', 'tablet at a counter showing the called token'],
      ['dashboard', 'Head office dashboard', 'One admin account sees every branch, department and counter.', 'Reports on visitors, waiting time and service time.', 'browser dashboard with charts'],
      ['cloud', 'All branches on one cloud', 'Every branch connects to the Sygnet cloud over the internet.', 'Annual subscription, licensed per counter.', 'head office and branches connected to the Sygnet cloud'],
    ] },
];

// technical specifications: [group, rows] with rows [label, value], or { head: [...], rows: [[...]] } for a wider table
const SPECS = {
  basic: [
    ['Token dispenser', [   // B 2
      ['Models', '8-service and 16-service token dispensers'],
      ['Service selection', '8 or 16 physical service selection switches'],
      ['Printing', '58 mm (2-inch) thermal receipt, automatic receipt cutter'],
      ['Token numbers', 'Generated automatically'],
      ['Receipt', 'Customisable header and footer, organisation name, custom message'],
      ['Set-up', 'From a mobile phone over Wi-Fi'],
      ['Reports', 'Daily token generation summaries; historical daily reports for up to 30 days, downloaded in a mobile browser'],
    ]],
    ['Counter calling pad', [   // B 3
      ['Display', '16 × 2 character LCD'],
      ['Keypad', '16 physical keys'],
      ['Token entry', 'Manual number entry'],
      ['Functions', 'Manual, next and sequential calling; token forwarding to another counter; increment and decrement; skip; counter close; menu-based settings'],
    ]],
    ['Waiting area displays', [   // B 4
      ['WAD-4R', '4 rows × 2.3-inch digits'],
      ['WAD-2R', '2 rows × 2.3-inch digits'],
      ['WAD-1R', '1 row × 4-inch digits'],
      ['Digits', 'Six-digit display on all models'],
      ['Four-row modes', 'Fixed counter mapping: four counters, one row each. Dynamic scrolling: more than four counters, the latest call moves to the first row, four visible at a time'],
      ['Larger set-ups', 'Several four-row displays can be installed'],
    ]],
    ['Counter displays', [   // B 5
      ['CD-3D-4', '4-inch digits, 3 digits, token numbers up to 999'],
      ['CD-4D-2.3', '2.3-inch digits, 4 digits, token numbers up to 9999'],
    ]],
    ['Communication', [   // B 6
      ['RS485 wired loop', 'Wired communication between units using loop wiring'],
      ['Wi-Fi', 'Wireless communication between compatible units'],
      ['LAN Ethernet', 'Standard wired Ethernet LAN, without PoE'],
    ]],
  ],
  pro: [
    ['Touchscreen kiosks', { head: ['Specification', '8-inch kiosk', '21.5-inch kiosk'], rows: [   // P 2
      ['Display', 'Touchscreen', 'Touchscreen'], ['Printer', 'Thermal printer', 'Thermal printer'], ['Cutter', 'Manual cutter', 'Automatic cutter'],
      ['Mounting', 'Wall mount', 'Wall mount'], ['Operating system', 'Android', 'Android'],
    ], note: 'Both kiosks are wall mounted. Floor-mounted models are not in the current portfolio.' }],
    ['Kiosk features', [   // P 2, 8
      ['Service buttons', 'Customisable service names and button labels'],
      ['Languages', 'Hindi, Gujarati, English and other supported languages'],
      ['Token printing', 'Thermal token receipt, 3-inch printer configuration'],
    ]],
    ['Calling applications', [   // P 3
      ['Desktop', 'Installable on Windows PCs; Picture-in-Picture floating calling window'],
      ['Android', 'Android smartphones and tablets'],
      ['Functions', 'Manual, next and sequential calling; token forwarding; entire queue transfer between counters'],
    ]],
    ['Waiting area display', [   // P 4
      ['Layouts', 'With advertisement (split screen: advert left, queue right) or without (full-screen queue)'],
      ['Voice', 'Token and counter number announcements, configurable language; Indian and international languages, subject to compatible voice engine availability'],
      ['Hardware', 'Android Smart TVs and compatible Google TV devices'],
    ]],
    ['Counter display', [   // P 5
      ['Hardware', '10-inch Android tablet: Sygnet-supplied, externally powered (battery-less), touchscreen, or a customer-owned compatible tablet'],
      ['Shows', 'Counter number and the currently called token number'],
    ]],
    ['Tokens and integration', [   // P 8, 10
      ['Token channels', 'Touchscreen kiosk, printed receipt, WhatsApp, SMS, virtual queue by link or QR code'],
      ['Virtual queue', 'Internet connectivity is mandatory for remote token generation'],
      ['Integration', 'HMIS (Hospital Management Information Systems) and APIs for external applications and multi-location reporting'],
    ]],
    ['System requirements', [   // P 12
      ['8-inch kiosk', 'Android'], ['21.5-inch kiosk', 'Android'], ['Desktop calling', 'Windows PC'], ['Mobile calling', 'Android'], ['Tablet calling', 'Android'],
      ['Waiting area display', 'Android / Google TV'], ['Minimum display OS', 'Android 11'], ['Counter display', '10-inch Android tablet'], ['Minimum counter display OS', 'Android 11'],
      ['QMS server', 'Desktop PC / Mini PC'], ['Communication', 'Local network'], ['Multi-location access', 'Internet + API integration'],
    ]],
  ],
  // Enterprise's hardware flexibility table and subscription slabs are shown open in its detail section (ENTERPRISE below)
  enterprise: [
    ['Token kiosk', [   // E 2
      ['Needs', 'Android tablet, compatible web browser, internet connectivity; optional wall mount'],
      ['Token issuing', 'WhatsApp and SMS; no dedicated thermal printer required'],
    ]],
    ['Logins', [   // E 3, 7
      ['Users', 'Unique credentials for every counter operator; dedicated kiosk, waiting display and counter display users'],
      ['Head office', 'One Company Admin account for the whole organisation'],
    ]],
    ['Waiting area display', [   // E 4
      ['Layouts', 'With advertisement, or full-screen queue display'],
      ['Voice', 'Multilingual voice announcements'],
      ['Installation', 'Runs in the Smart TV browser; no dedicated display application is mandatory'],
    ]],
    ['Reports and integration', [   // E 9, 8
      ['Reports', 'Daily token generation, customer footfall, token calling history, waiting time, transaction time, turnaround time; counter, department and branch performance; consolidated enterprise reports'],
      ['Integration', 'HMIS and API integration'],
    ]],
  ],
};

// ---------------------------------------------------------------- the detail section of each version
// tag: the card's type tag. sub: the document's own subtitle. para: its introduction, shortened.
// get (2026-12-19, eighth brief): What you get became a scroll story and took in the old Key features and A typical set-up
// blocks. lead: the document's set-up introduction. items: one per TIERS[].get entry, in the same order: [key features,
// set-up], both lists. 2026-12-20 (tenth brief): the lists were cut too short; every part now carries ALL the key features
// and set-up / working points of its own document section, reworded short, nothing added. Platform-level lines (P 9-11,
// E 6-8) sit only on the server / cloud and dashboard parts (virtual queuing moved off the Enterprise tablet kiosk, token
// forwarding and queue transfer off the Pro calling apps, where their sections do not name them). Still brochure-only and
// left out: power supply (B 6), the yes/no capability table (B 7), P 13 key differentiators, the pathology example (P 9),
// the step-by-step virtual queue (P 8), prices. A list longer than four lines folds to four with a Show all button.
const DETAIL = {
  basic: {
    tag: 'Hardware', title: 'Sygnet Basic QMS', sub: 'Seven segment display based queue management.',   // B title
    para: 'A modular, hardware-based queue system built around seven segment LED displays, automatic token dispensing and counter calling pads. It works for a single counter or for many, with wired or wireless communication and set-up from a mobile phone.',   // B intro
    get: {
      lead: 'Basic is modular: choose only the parts you need. The number and arrangement of the parts are set to your services, counters and display locations.',   // B 8
      items: [
        [['8 or 16 physical service selection switches', 'Automatic thermal receipt cutter', '58 mm (2-inch) thermal receipt printing', 'Automatic token number generation',
          'Customisable receipt header and footer', 'Company or organisation name printed on the receipt', 'Custom message printed on receipts', 'Mobile-based configuration over Wi-Fi',
          'Daily token generation summary reports', 'Historical daily reports for up to 30 days', 'Reports download in a mobile browser'],   // B 2 key features
          ['Install one or more token dispensers.', 'Choose the 8-service or 16-service model.', 'Visitors select a service and take a printed token.', 'Set it up from a mobile phone over Wi-Fi.']],   // B 8, 2
        [['Manual token calling: enter and call any token number', 'Next token calling from the active queue', 'Sequential calling with the Next function',
          'Token forwarding to another counter, without a new token', 'Token increment and decrement', 'Token skip', 'Counter close', 'Menu-based configuration'],   // B 3 functional features
          ['Put an individual calling pad at each operating counter.', 'Operators use its 16 physical keys and 16 × 2 character LCD.', 'Token numbers are entered by hand on the keypad.']],   // B 8, 3 hardware
        [['Large, clear seven segment LED digits', 'Shows the calls of several counters', 'Updates automatically', 'Scrolling display', 'Configurable counter mapping',
          'Suits single and multi-counter installations', 'Six-digit display on all models'],   // B 4 key features
          ['Choose WAD-4R (4 rows, 2.3-inch digits), WAD-2R (2 rows, 2.3-inch) or WAD-1R (1 row, 4-inch).', 'Fixed mapping: four counters each keep their own row on a four-row display; a new call updates that row.',
            'Dynamic scrolling: more than four counters share one four-row display, four shown at a time.', 'The counter with the latest call moves to the first row; earlier calls shift down.',
            'Install several four-row displays for more counters.']],   // B 8, 4 models and multi-counter modes
        [['Shows the currently called token number at the counter', 'CD-3D-4: 4-inch, 3 digits, large digits for better visibility, token numbers up to 999',
          'CD-4D-2.3: 2.3-inch, 4 digits, token numbers up to 9999'],   // B 5
          ['Install an individual counter display at each service counter.', 'Pick the 3-digit model for numbers up to 999, or the 4-digit model for up to 9999.']],   // B 8, 5 model selection
        [['Set the organisation name and receipt details', 'Customise receipt messages', 'Change the supported token settings', 'View daily token generation summaries',
          'Download daily reports for up to 30 days'],   // B 2 mobile configuration and reporting
          ["Open the token dispenser's Wi-Fi configuration page on a mobile phone.", "Reports download in the phone's browser."]],   // B 2
        [['RS485 wired loop: wired communication between units using loop wiring', 'Wi-Fi: wireless communication between compatible units', 'LAN Ethernet: standard wired LAN, without PoE',
          'Single-counter and multi-counter queues'],   // B 6, intro
          ['Choose the communication that suits your installation.', 'Select only the components you need: token dispensers, calling pads, waiting area displays and counter displays.']],   // B 8, 6
      ],
    },
  },
  pro: {
    tag: 'On-premises software', title: 'Sygnet Pro QMS', sub: 'On-premises queue management platform.',   // P title
    para: 'A software-based queue system that runs on your own server. It brings together touchscreen token kiosks, calling apps, digital waiting area displays, voice announcements in many languages, virtual queuing and central reports. Regular queue operations run on your local network, without an active internet connection.',   // P intro, 1
    get: {
      lead: 'Each location runs on its own QMS server on the local network.',   // P 1, 6
      items: [
        [['Touchscreen-based service selection', 'Digital token generation', 'Thermal token receipt printing (3-inch printer)', 'Customisable service buttons', 'Multilingual user interface',
          'Customisable service names and button labels', 'Hindi, Gujarati, English and other supported languages', 'User-friendly self-service screen'],   // P 2 key features, 8 (printer)
          ['Choose the 8-inch kiosk (manual cutter) or the 21.5-inch kiosk (automatic cutter).', 'Both run on Android.', 'Both are wall mounted; floor-mounted models are not in the current range.',
            'Visitors select their service and take a token on the touchscreen.']],   // P 2 models, 8
        [['Windows PC: calls tokens straight from the computer', 'Manual token calling', 'Next token calling and sequential queue operations', 'Picture-in-Picture (PIP) minimising',
          'A floating calling window, so operators can carry on with other work', 'Android phones and tablets: app-based counter operations', 'Token calling and queue management on Android'],   // P 3
          ['Install the desktop app on Windows PCs, or the Android app on phones and tablets.', 'It replaces conventional hardware calling pads.', 'Each operator sees the queue operations assigned to them.']],   // P 3
        [['With adverts: split screen, adverts on the left, queue on the right', 'Without adverts: the queue full screen', 'Tokens of several counters on one screen', 'Latest called token highlighted',
          'Live queue updates', 'Automatic voice announcement of each token call', 'Counter number announced', 'Configurable announcement language',
          'Indian and international languages, subject to a compatible voice engine', 'Only the waiting area display announces; counter displays stay silent'],   // P 4
          ['Use an Android Smart TV or a compatible Google TV device.', 'Needs Android 11 or later.', 'Choose the layout with or without adverts.']],   // P 4 supported hardware
        [['Shows the counter number', 'Shows the currently called token number', 'The token number is highlighted in large text'],   // P 5 display information
          ['Place a 10-inch Android tablet at each counter.', 'Sygnet-supplied powered tablet, externally powered (battery-less) tablet, or touchscreen tablet.',
            'Or use your own compatible Android tablet.', 'Needs Android 11 or later.']],   // P 5 hardware options
        [['Digital tokens on WhatsApp', 'Token details and notifications by SMS', 'Virtual queuing: take a token remotely, without standing in the queue'],   // P 8 (3-5)
          ['Share the queue link directly, or put up its QR code at the premises.', 'Tokens taken from outside need internet.']],   // P 8
        [['Centralised queue management', 'Token transaction processing', 'Kiosk, counter, department, branch and user management', 'Report generation',
          'Operational data stored on your local server', 'Keeps the apps and displays in sync', 'Regular local queues need no internet',
          'Branches, departments, services and counters, with several services on one counter', 'Token forwarding and entire queue transfer between counters',
          'HMIS and API integration', 'Reports on footfall, waiting, transaction and turnaround time, by counter, department and branch'],   // P 6 server capabilities; platform-level: P 9, 10, 11
          ['Run the QMS server on a desktop PC or mini PC.', 'Each location can have its own local server, on its local network.', 'Each branch runs on its own, with local administrator access and local reports.',
            'More branches: with internet at every location, data is combined through APIs for head office reports.',
            'Head office sees branch-wise footfall, consolidated token reports and branch comparisons, remotely.']],   // P 6, 7
      ],
    },
  },
  enterprise: {
    tag: 'Cloud', title: 'Sygnet Enterprise QMS', sub: 'Cloud-based queue management platform.',   // E title
    para: 'A cloud-based queue system that opens in a web browser on your PCs, Android tablets and Smart TVs. It has the same queue management capabilities as Sygnet Pro, without dedicated queue hardware, and lets you manage branches, departments, counters and queues from anywhere.',   // E intro
    get: {
      lead: 'Every branch connects to the Sygnet cloud over the internet. The kiosk, every counter, the waiting display and each counter display have their own login.',   // E 1-7
      items: [
        [['Turns an Android tablet into a self-service token kiosk', 'Tokens are generated digitally', 'Tokens issued by WhatsApp', 'Tokens issued by SMS',
          'No dedicated thermal printer needed'],   // E 2 (virtual queuing moved to the cloud part: it is in E 8, not E 2)
          ['Needs an Android tablet, a compatible web browser and internet connectivity.', 'Wall mount optional.', 'Open the Sygnet Enterprise web platform.',
            'Log in with its own kiosk user credentials; the kiosk screen opens in the browser.', 'Visitors select the service they need.']],   // E 2 hardware requirements, working
        [['Unique login for every counter operator', 'Counter-specific login', 'Manual token calling', 'Next token calling', 'Sequential queue calling', 'Token forwarding',
          'Queue transfer', 'Counter operations'],   // E 3 key features
          ['Works in a web browser on a PC or compatible device.', 'Open the Sygnet Enterprise website.', 'Log in with the assigned counter user credentials.',
            'The assigned counter opens automatically.', 'Operators manage their queue in the browser.']],   // E 3 working
        [['With adverts: an advert section beside the queue', 'Without adverts: the queue full screen', 'Tokens of several counters on one screen', 'Latest called token highlighted',
          'Multilingual voice announcements'],   // E 4 layouts
          ['Open the browser on a compatible Smart TV.', 'Go to the Sygnet Enterprise platform.', 'Log in with the waiting display user credentials; the waiting area screen opens.',
            'No dedicated Android display app is mandatory.']],   // E 4 working
        [['Shows the counter number', 'Shows the currently called token number'],   // E 5 display information
          ['Use a compatible tablet or display you already have, at each service counter.', 'Open the Sygnet Enterprise website.', 'Log in with the assigned counter display user credentials.',
            'The display shows the assigned counter information automatically.']],   // E 5 working
        [['Branch-wise operations', 'Department-wise and counter-wise performance', 'Customer footfall and token generation', 'Waiting times and transaction times',
          'Overall organisational performance', 'Daily token generation reports', 'Token calling history', 'Turnaround time', 'Consolidated enterprise reports',
          'Spots poor-performing branches, departments and counters'],   // E 7 head office, E 9 reports
          ['A Company Admin reaches the whole organisation from one administrative account.', 'All participating branches are monitored on one cloud platform.']],   // E 7
        [['Centralised queue management', 'Multiple branches, departments and services', 'Several services per counter', 'Counter and user management', 'Token transaction management',
          'Cloud data storage and centralised reporting', 'Remote access', 'Token forwarding and entire queue transfer', 'Manual and sequential calling', 'Virtual queuing',
          'WhatsApp and SMS token issuing', 'Multilingual voice announcements', 'Advert-enabled waiting displays', 'HMIS and API integration', 'Operational analytics',
          'Opens in a web browser: no dedicated queue hardware or app installation is mandatory'],   // E 6 key capabilities, E 8 (platform-level), E 1
          ['Connect every branch to the internet; all branches use the Sygnet cloud.', 'No server to install: it runs on Sygnet cloud infrastructure.', 'Use your existing compatible devices.',
            'Create branches, departments, services and counters.', 'Assign individual users to counters.', 'Create dedicated kiosk, waiting display and counter display users.']],   // E 6, 10, 1, 7
      ],
    },
  },
};
// Enterprise only (E 10, E 11): hardware flexibility and the subscription slabs, without prices
const ENTERPRISE = {
  hardware: { head: ['Component', 'Compatible hardware'], rows: [
    ['Token kiosk', 'Android tablet'], ['Calling application', 'Windows PC / Android device'], ['Waiting area display', 'Compatible Smart TV'],
    ['Counter display', 'Android tablet / compatible display'], ['Printing', 'Not mandatory'], ['Server', 'Sygnet cloud infrastructure'],
  ] },
  hardwareLine: 'You do not have to buy dedicated queue hardware: use your existing compatible devices.',
  slabs: [['Up to 5 counters', 'Small deployment'], ['Up to 10 counters', 'Small / medium deployment'], ['Up to 25 counters', 'Medium deployment'],
    ['Up to 50 counters', 'Large deployment'], ['100+ counters', 'Enterprise deployment']],
  slabLine: 'Annual subscription with per-counter licensing. Our sales team will help you choose the slab that fits.',
};

// questions: answers only from the documents. [question, [[tier or '', text]]]
const FAQ = [
  ['What is a token?', [['', 'A token is your number in the queue. With Basic, you press a service button and the dispenser prints a numbered paper token. With Pro, the touchscreen kiosk prints it, or it arrives on WhatsApp or SMS, or you take it from a virtual queue link or QR code. With Enterprise, a tablet kiosk sends it by WhatsApp or SMS, and a virtual queue is also available.']]],
  ['Do I need internet?', [
    // PENDING_CLIENT_CONFIRMATION (data.mjs compare, item 3): QMS_Basic.docx does not say whether Basic needs internet.
    // Same wording as the comparison table's Basic cell until the client confirms.
    ['Basic', 'Works on local RS485, Wi-Fi or LAN.'],
    ['Pro', 'Not for regular queue operations, which run on your local network. Internet is needed for virtual tokens taken from outside and for multi-branch reports.'],
    ['Enterprise', 'Yes. It runs in the cloud, and every branch connects through the internet.'],
  ]],
  ['Do I have to buy hardware?', [
    ['Basic', 'Basic is a hardware system: you choose the token dispensers, calling pads and displays you need.'],
    ['Pro', 'Pro uses touchscreen kiosks, Android Smart TVs and 10-inch counter tablets (Sygnet-supplied or your own compatible tablet), with a desktop PC or mini PC as the server.'],
    ['Enterprise', 'No dedicated queue hardware is needed. It runs on your own Android tablets, PCs and compatible Smart TVs, and printing is not mandatory.'],
  ]],
  ['Can I run several branches?', [
    // PENDING_CLIENT_CONFIRMATION (data.mjs compare, item 1): QMS_Basic.docx does not mention branches. Same wording as the
    // comparison table's Basic cell until the client confirms.
    ['Basic', 'Daily reports per token dispenser (30 days), downloaded on a mobile browser.'],
    ['Pro', 'Yes. Each branch runs on its own local server. When every branch is online, their data is combined through APIs for head office reports.'],
    ['Enterprise', 'Yes. All branches connect to one cloud platform, and one Company Admin account sees them all.'],
  ]],
  ['How do reports work?', [
    ['Basic', 'The token dispenser keeps daily token summaries and up to 30 days of daily reports, which you download on a phone.'],
    ['Pro', 'The server reports daily tokens, footfall, calling history, and waiting, service and turnaround time, by counter, department and branch.'],
    ['Enterprise', 'The cloud dashboard gives the same reports for every branch, plus consolidated reports for the whole organisation.'],
  ]],
];

// the comparison: the rows in data.mjs (shared with queue.mjs and hall.mjs), with two changes on this page only:
// the documents give no commercial model for Basic ("Hardware purchase" is not in QMS_Basic.docx), so its cell is "—",
// and the row is named with the Enterprise document's own words, "Commercial model"
const compareRows = p => p.compare.rows.map(([f, v]) => f === 'Pricing model' ? ['Commercial model', ['—', v[1], v[2]]] : [f, v]);

// ---------------------------------------------------------------- markup
const sectionHead = (id, h, muted, p) => `<div class="qp-head"><h2 id="${id}-h">${esc(h)}${muted ? ` <span class="muted">${esc(muted)}</span>` : ''}</h2>${p ? `<p>${esc(p)}</p>` : ''}</div>`;
const sec = (id, cls, inner) => `<section class="section qp-sec ${cls}" id="${id}" aria-labelledby="${id}-h"><div class="wrap">${inner}</div></section>`;
const HEX = '<svg class="qp-hex" viewBox="0 0 28 32" aria-hidden="true"><polygon points="14,1 27,8.5 27,23.5 14,31 1,23.5 1,8.5"/></svg>';
const num = k => `<span class="qp-num">${HEX}<b>${k}</b></span>`;

// ---------------------------------------------------------------- the live components (decorative, aria-hidden)
// Their words are the drawings' own ("Now serving", "Token", "Counter", "TOKEN", the sample tokens, the phone message),
// so the page carries no new text. Motion lives in qms-page.css: the board's token steps A102 > A103 > A104 every 3 s,
// the paper token slides in once, the message pops in once. Without CSS animation (and under reduced motion) the first
// value shows and the rest stay hidden.
const steps3 = list => `<span class="qp-board__step">${list.map(t => `<i>${esc(t)}</i>`).join('')}</span>`;
const liveBoard = () => `<div class="qp-board" aria-hidden="true">
      <span class="qp-board__head">Now serving</span>
      <span class="qp-board__cols"><span>Token</span><span>Counter</span></span>
      <span class="qp-board__row qp-board__row--hi">${steps3(['A102', 'A103', 'A104'])}<b>2</b></span>
      <span class="qp-board__row">${steps3(['A101', 'A102', 'A103'])}<b>4</b></span>
    </div>`;
const liveTicket = () => `<div class="qp-ticket" aria-hidden="true"><span class="qp-ticket__k">TOKEN</span><b class="qp-ticket__n">A102</b>${qrMini()}</div>`;
const liveMsg = () => `<div class="qp-msg" aria-hidden="true"><span class="qp-msg__app">${HEX}<span>Service desk</span></span><span class="qp-msg__k">Your token number</span><b class="qp-msg__n">A106</b><span class="qp-msg__m">We will call you soon.</span></div>`;

// ---------------------------------------------------------------- 1. hero
// The bubbles (2026-12-19, ninth brief): each is one link to its model (qms-page.js's page-wide click handler selects that
// model card and scrolls there; without script it is a plain jump), named by its pill and described by its picture.
const bubble = (b, i) => `<a class="qp-bub qp-bub--${b.size}" href="#${b.id}" aria-labelledby="hb-${b.id}-n" aria-describedby="hb-${b.id}-i" style="--i: ${i}">
      <span class="qp-bub__pic"><img id="hb-${b.id}-i" src="/assets/catalog/${b.img}" alt="${esc(b.alt)}" width="${b.w}" height="${b.h}" ${b.lcp ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>
      <span class="qp-bub__pill" id="hb-${b.id}-n"><b>${esc(b.name)}</b> <span>${esc(b.kind)}</span></span>
    </a>`;
const hero = () => `<section class="section qp-hero hero--brand" aria-labelledby="hero-h"><div class="wrap qp-hero__in">
  <div class="qp-hero__txt">
    <p class="qp-chip">${HEX}<span>${esc(HERO.chip)}</span></p>
    <h1 id="hero-h">${HERO.h1.map(l => `<span>${esc(l)}</span>`).join(' ')}</h1>
    <span class="qp-hero__rule" aria-hidden="true"></span>
    <p class="qp-hero__lead">${esc(HERO.lead)}</p>
    <div class="btn-row">${btn(DEMO, 'Request a demo')}${brochureBtn()}</div>
    <ul class="qp-facts">${HERO.facts.map(([n, c]) => `<li><b>${esc(n)}</b><span class="qp-facts__c">${esc(c)}</span></li>`).join('')}</ul>
  </div>
  <div class="qp-orbit" role="group" aria-label="The three versions">
    <svg class="qp-orbit__ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/></svg>
    ${HERO.bubbles.map(bubble).join('\n    ')}
  </div>
</div></section>`;

// ---------------------------------------------------------------- 2. what is it: three step cards
// 2026-12-22: a hands-on demo of the three steps (qms-page.js, "the What is it demo"). The drawings carry only hooks for it
// (demo: groups and data attributes, the same picture), the list data-qp-demo, each step data-qp-step and its device data-qp-art; every button,
// hint, the printed paper token and the status line are added by the script.
// 2026-12-23 (user brief), the waiting hall: the list is one wide panel (a column a zone from 1024px, a zone a row below
// it, qms-page.css), each step a zone of the hall: its backdrop (hallBg: the door and post, the desk and staff member,
// the wall plate and chairs with two visitors) with the step's device placed on it in % of the zone (HALL), the step's
// heading and line under it as its caption. The same static scene without the script and under reduced motion
const pct = (v, of) => `${+(v / of * 100).toFixed(3)}%`;
const zone = (a, label, opts) => { const z = HALL.zones[a], [x, y, w, h] = z.dev;
  return `<figure class="qp-fig qp-hall">${hallBg(a)}${art(a, label, { opts, cls: 'qp-hall__dev', vb: z.vb,
    style: `left: ${pct(x, z.w)}; top: ${pct(y, HALL.H)}; width: ${pct(w, z.w)}; height: ${pct(h, HALL.H)}` })}${TAG}</figure>`; };
const what = () => sec('what', 'qp-what', `${sectionHead('what', 'What is a queue management system?', '', WHAT.line)}
  <ol class="qp-three" data-qp-demo>${WHAT.steps.map(([a, h, x, alt], i) => `<li data-qp-step="${i + 1}" data-qp-art="${a}" style="--qp-zw: ${HALL.zones[a].w}"><div class="qp-step">
    ${zone(a, `Step ${i + 1}, ${h.toLowerCase()}: ${alt}`, a === 'wad1' ? { tick: true, demo: true, bare: true } : a === 'callpad' ? { demo: true, tilt: true } : { demo: true, bare: true })}
    <h3>${num(i + 1)}<span>${esc(h)}</span></h3><p>${esc(x)}</p></div></li>`).join('')}</ol>`);

// ---------------------------------------------------------------- 3. a day at the counter: the live board in the "with" card
const day = () => sec('day', 'qp-day', `${sectionHead('day', 'A day at the counter.', 'Without and with a queue system.')}
  <div class="qp-day__row">${DAY.map(d => `<article class="qp-day__card qp-day__card--${d.cls}">
    <figure class="qp-fig">${art(d.art, d.alt)}${d.cls === 'yes' ? `<div class="qp-day__board">${liveBoard()}</div>` : ''}${TAG}</figure>
    <h3>${icon(d.cls === 'yes' ? 'check' : 'x')}<span>${esc(d.h)}</span></h3>
    <ul>${d.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul></article>`).join('')}</div>`);

// the three model cards: links to #basic, #pro, #enterprise (qms-page.js makes them ARIA tabs). The whole card is the
// tab; "View full details" is its visible button. A check mark shows on the chosen card
const CHECK = '<span class="qp-mcard__check" aria-hidden="true"><svg viewBox="0 0 28 32"><polygon points="14,1 27,8.5 27,23.5 14,31 1,23.5 1,8.5"/><path d="M8.5 16.5l4 4 7-8"/></svg></span>';
const card = t => `<a class="qp-mcard" href="#${t.id}" id="tab-${t.id}" data-qp-tab="${t.id}" aria-labelledby="tab-${t.id}-n tab-${t.id}-k tab-${t.id}-b" aria-describedby="tab-${t.id}-l tab-${t.id}-f">
      ${CHECK}
      <span class="qp-mcard__art"><span class="qp-mcard__scene">${art(t.art, t.artAlt)}</span>${TAG}</span>
      <span class="qp-mcard__top"><span class="qp-mcard__name" id="tab-${t.id}-n">${esc(t.name)}</span><span class="qp-mcard__kind" id="tab-${t.id}-k">${esc(DETAIL[t.id].tag)}</span></span>
      <span class="qp-mcard__line" id="tab-${t.id}-l">${esc(t.line)}</span>
      <span class="qp-mcard__fit" id="tab-${t.id}-f"><span class="qp-mcard__fitl">Best for:</span>${t.fit.map(s => `<span>${esc(ind(s))}</span>`).join('')}</span>
      <span class="btn btn--secondary qp-mcard__btn" id="tab-${t.id}-b">View full details${icon('chevron-down')}</span>
    </a>`;

// the live component in each model's header scene: Basic and Pro print a paper token, Enterprise sends it to a phone
const HEAD_LIVE = {
  basic: () => `<div class="qp-model__live qp-model__live--ticket">${liveTicket()}</div>`,
  pro: () => `<div class="qp-model__live qp-model__live--ticket">${liveTicket()}</div>`,
  enterprise: () => `<div class="qp-model__live qp-model__live--msg">${liveMsg()}</div>`,
};

// one model's full detail, in the brief's order
// How it works (2026-12-19, seventh brief): a winding path after the user's process-infographic reference. Each step is a
// circle on the path with its number badge at the bottom; on a desktop the circles sit high and low in turn and the text
// sits outside the wave (above a high circle, below a low one); below 1024px the path turns down the page and the circles
// swap sides. Each step draws its own stretch of the path to the next one (an S curve in an SVG on a desktop, two
// bordered corners below), so nothing is measured in script. Basic's circles are pictures, the others the drawings.
const SEG = { up: 'M0 0C50 0 50 100 100 100', down: 'M0 100C50 100 50 0 100 0' };
const seg = d => `<svg class="qp-path__seg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/><path class="qp-path__run" d="${d}" pathLength="100"/></svg>`;
const stepPic = (a, o, label) => a.startsWith('@')
  ? `<img src="/assets/qms-page/${a.slice(1)}" alt="${esc(label)}" width="248" height="248" loading="lazy" decoding="async">`
  : `<span class="qp-path__draw">${art(a, label, { opts: o })}</span>`;
const flow = t => `<figure class="qp-path">${TAG}
      <ol>${t.steps.map(([a, o, h, x, alt], i, all) => { const up = i % 2 === 0; return `<li class="qp-path__step qp-path__step--${up ? 'up' : 'down'}">
        <span class="qp-path__node">${i === 0 ? '<span class="qp-path__in" aria-hidden="true"></span>' : ''}${i < all.length - 1 ? seg(up ? SEG.up : SEG.down) : '<span class="qp-path__out" aria-hidden="true"></span>'}
          <span class="qp-path__dot${a.startsWith('@') ? ' qp-path__dot--pic' : ''}">${stepPic(a, o, `${t.name}, step ${i + 1}: ${alt}`)}${num(i + 1)}</span></span>
        <span class="qp-path__txt"><b>${esc(h)}</b><span>${esc(x)}</span></span>
      </li>`; }).join('')}</ol>
    </figure>`;
// What you get (2026-12-19, eighth brief): a scroll story after the user's product-page reference. Each part is one item:
// the text on the left (its number, name, what it does, its key features and how it is set up), its drawing large on the
// right. With qms-page.js on a desktop the list is pinned and scrolling steps through the items, the text and the drawing
// changing together; without it, and on a phone, the items simply stand one under the other, drawing first.
const two = k => String(k).padStart(2, '0');
// a part's key features (ticks) and set-up (bar list). Over four lines (2026-12-20, tenth brief): two columns on a desktop.
// Six lines or more: also data-qp-fold, which qms-page.js folds to the first four with a Show all button (a five-line list
// stays open: its button would hide one line and take that line's room); without script every line shows.
const FOLD = 4;
const getList = (id, list, set) => { const long = list.length > FOLD, fold = list.length > FOLD + 1;
  return `<ul class="${set ? 'qp-get__how' : 'qp-ticks'}${long ? ' qp-get__long' : ''}" id="${id}"${fold ? ` data-qp-fold="${FOLD}"` : ''}>${list.map(x => `<li>${set ? '' : icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul>`; };
const gets = t => { const G = DETAIL[t.id].get, n = t.get.length; return `<p class="qp-block__p">${esc(G.lead)}</p>
      <div class="qp-get" data-qp-get style="--n: ${n}"><div class="qp-get__pin">
      <ol class="qp-get__list">${t.get.map(([a, h, l1, l2, alt, o], i) => { const [feat, how] = G.items[i]; return `<li class="qp-get__item" data-qp-get-i="${i}">
        <div class="qp-get__txt">
          <p class="qp-get__n" aria-hidden="true"><b>${two(i + 1)}</b><span>/ ${two(n)}</span></p>
          <h5 id="${t.id}-get-${i}">${esc(h)}</h5>
          <p class="qp-get__p">${esc(l1)} ${esc(l2)}</p>
          ${feat.length ? `<div class="qp-get__sub"><h6>Key features</h6>${getList(`${t.id}-get-${i}-f`, feat)}</div>` : ''}
          <div class="qp-get__sub qp-get__sub--set"><h6>Set-up</h6>${getList(`${t.id}-get-${i}-s`, how, true)}</div>
        </div>
        <div class="qp-get__pic"><span class="qp-get__ghost" aria-hidden="true">${two(i + 1)}</span>${fig(art(a, `${t.name}: ${alt}`, { opts: o }))}</div>
      </li>`; }).join('')}</ol>
      </div></div>`; };
const wide = (label, t) => `<div class="qp-tscroll" tabindex="0" role="region" aria-labelledby="${label}"><table class="qp-wide"><thead><tr>${t.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(([l, ...v]) => `<tr><th scope="row">${esc(l)}</th>${v.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${t.note ? `<p class="qp-note">${esc(t.note)}</p>` : ''}`;
const specTable = (id, k, rows) => Array.isArray(rows)
  ? `<table class="qp-kv"><tbody>${rows.map(([l, v]) => `<tr><th scope="row">${esc(l)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`
  : wide(`${id}-g${k}`, rows);
const specs = t => `<details class="qp-spec" id="spec-${t.id}">
      <summary><span class="qp-spec__t"><h4 id="spec-${t.id}-h">Technical specifications</h4><span>${esc(t.name)} models and specification tables</span></span><span class="qp-pm" aria-hidden="true"></span></summary>
      <div class="qp-spec__body">${SPECS[t.id].map(([g, rows], k) => `<div class="qp-spec__grp"><h5 id="spec-${t.id}-g${k}">${esc(g)}</h5>${specTable(`spec-${t.id}`, k, rows)}</div>`).join('')}</div>
    </details>`;
const enterpriseOnly = () => `<div class="qp-block"><h4 id="enterprise-hw">Hardware flexibility</h4><p class="qp-block__p">${esc(ENTERPRISE.hardwareLine)}</p>${wide('enterprise-hw', ENTERPRISE.hardware)}</div>
    <div class="qp-block"><h4 id="enterprise-slabs">Annual subscription, by number of counters</h4>
      <ul class="qp-slabs">${ENTERPRISE.slabs.map(([c, k]) => `<li><b>${esc(c)}</b><span>${esc(k)}</span></li>`).join('')}</ul>
      <p class="qp-note">${esc(ENTERPRISE.slabLine)}</p></div>`;
const model = t => { const D = DETAIL[t.id]; return `<section class="qp-model" id="${t.id}" data-qp-panel="${t.id}" aria-labelledby="${t.id}-h">
    <div class="qp-model__head">
      <div class="qp-model__txt">
      <p class="qp-model__k">${esc(D.tag)}</p>
      <h3 id="${t.id}-h">${esc(D.title)}</h3>
      <p class="qp-model__sum">${esc(D.sub)}</p>
      <p class="qp-model__p">${esc(D.para)}</p>
      </div>
      <figure class="qp-fig qp-model__art" aria-hidden="true">${art(t.art, `${D.title}, set-up: ${t.artAlt.replace(/^[^:]+: /, '')}`)}${HEAD_LIVE[t.id]()}</figure>
    </div>
    <div class="qp-block"><h4 id="${t.id}-how">How it works</h4>${flow(t)}</div>
    <div class="qp-block qp-block--get"><h4 id="${t.id}-get">What you get</h4>${gets(t)}</div>
    <div class="qp-block">${specs(t)}</div>
    ${t.id === 'enterprise' ? enterpriseOnly() : ''}
    <div class="btn-row qp-model__cta">${btn(DEMO, `Request ${t.id === "enterprise" ? "an" : "a"} ${t.name} demo`)}</div>
  </section>`; };

const tiers = () => `<section class="section qp-sec qp-tiers-sec" id="tiers" aria-labelledby="tiers-h"><div class="wrap">
  ${sectionHead('tiers', 'Pick your version.', 'Three ways to run your queue.')}
  <div class="qp-tiers" data-qp-tiers>
    <nav class="qp-mcards" aria-label="Choose a version">
    ${TIERS.map(card).join('\n    ')}
    </nav>
    <div class="qp-stage">
  ${TIERS.map(model).join('\n  ')}
    </div>
  </div>
</div></section>`;

const faq = () => sec('faq', 'qp-faq', `${sectionHead('faq', 'Questions.', 'Plain answers.')}
  <div class="qp-faq__list">${FAQ.map(([q, a]) => `<details>
    <summary><span>${esc(q)}</span><span class="qp-pm" aria-hidden="true"></span></summary>
    <div class="qp-faq__a">${a.map(([k, x]) => `<p>${k ? `<b>${esc(k)}:</b> ` : ''}${esc(x)}</p>`).join('')}</div>
  </details>`).join('\n  ')}</div>`);

const compare = p => sec('compare', 'qp-compare', `${sectionHead('compare', 'Compare the three versions.', 'Side by side.')}
  <p class="qp-cmp__hint" aria-hidden="true"><span>Swipe sideways to compare</span><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></p>
  <div class="qp-cmpwrap"><div class="compare compare--bell qp-cmp" tabindex="0" role="region" aria-label="Compare ${TIERS.map(t => esc(t.name)).join(', ').replace(/, ([^,]+)$/, ' and $1')}, scroll sideways"><table>
  <thead><tr><th scope="col">Version</th>${TIERS.map(t => `<th scope="col" data-qp-col="${t.id}"><a class="qp-cmp__h" href="#${t.id}"><b>${esc(t.name)}</b><span>${esc(t.kind)}</span></a></th>`).join('')}</tr></thead>
  <tbody>${compareRows(p).map(([f, v]) => `<tr><th scope="row">${esc(f)}</th>${v.map((x, k) => `<td data-qp-col="${TIERS[k].id}">${/^Yes\b/.test(x) ? `<span class="qp-yes">${icon('check')}</span>` : ''}${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
  ${p.compare.note ? `<p class="qp-note">${esc(p.compare.note)}</p>` : ''}
  <div class="btn-row qp-compare__cta">${btn(DEMO, 'Request a demo')}${brochureBtn()}</div>`);

export function qmsPage(p = productBySlug[SLUG]) {
  const body = [hero(), what(), day(), tiers(), faq(), compare(p)].join('\n');
  const html = page({ path: `/products/${SLUG}/`, nav: 'products', title: p.title, desc: p.desc, body,
    close: { h2: 'See it working at your counter.', line: 'Tell us how many counters and services you have, and we will show you the version that fits.', label: 'Request a demo', href: DEMO } });
  return html.replace('</head>', '<link rel="stylesheet" href="/assets/qms-page/qms-page.css">\n<script src="/assets/qms-page/qms-page.js" defer></script>\n</head>')
    .replace('<main id="top">', `<main id="top" class="qp-page">\n${DEFS}`);
}
