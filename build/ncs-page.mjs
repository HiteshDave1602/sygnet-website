// Nurse Call System product page (/products/nurse-call-system/), rebuilt 2026-12-22 from the client's document
// "Nurse Call System Models & Features" (Product Family: Components, Models & Functional Summary). That document is the
// ONLY source: every line below comes from it, with its section number beside the block. Nothing is added (no figures,
// capacities, prices, clients, certificates or features that the document does not give). The old three tiers
// (NCS-Plus, NCS-Professional, NCS-Enterprise) and their bed capacities are gone from this page; the catalogue data in
// data.mjs (PRODUCTS 'nurse-call-system': range, parts, setups, compare...) is no longer read by this page, and its
// one / menu lines still feed the product cards on other pages (left untouched by the brief).
// Layout: the Queue Management page's pattern (build/qms-page.mjs), copied here under the np- class prefix (the QMS files
// are not changed): hero, what is it (the three layers), the call colours (door indicator), four separate model cards
// with ONE detail section per model (summary, how a call works, what you get, model blocks, a closed Technical
// specifications accordion with every table, Request a demo), special switches, the distributed architecture, questions,
// comparison. ncs-page.js makes the cards ARIA tabs and shows the chosen model only; without script the four detail
// sections stand one under the other and the cards jump to them.
// Pictures: drawn in code only (build/ncs-illustrations.mjs), each tagged "Illustrative diagram". Styles and script:
// build/ncs-page/ (copied to /assets/ncs-page/), loaded on this page only and scoped to main.np-page.
import { page } from './layout.mjs';
import { esc, icon, btn, brochureBtn } from './ui.mjs';
import { productBySlug } from './data.mjs';
import { art, DEFS, DOOR_STATES } from './ncs-illustrations.mjs';

const SLUG = 'nurse-call-system';
const DEMO = `/contact/?product=${SLUG}`;
const TAG = '<span class="np-tag">Illustrative diagram</span>';
const fig = (svg, cls = '') => `<figure class="np-fig${cls ? ' ' + cls : ''}">${svg}${TAG}</figure>`;

// this page's own title and description (data.mjs keeps the old ones for the cards on other pages)
const TITLE = 'Sygnet Nurse Call System: Basic, Advanced LED, Standard LCD and Enterprise LCD';
const DESC = 'Sygnet Nurse Call System in four configurations, Basic, Advanced LED, Standard LCD and Enterprise LCD: bed switches, door indicators, bathroom pull cords, LED and LCD nurse stations, reporting servers and staff mobile apps, wired (RS485) or wireless (Wi-Fi).';

// ---------------------------------------------------------------- content
// hero (1, 8, 2.3 B, 7.2)
const HERO = {
  chip: 'Sygnet Nurse Call System',
  h1: ['Connect every bed', 'to your nurse station'],
  lead: 'A healthcare communication system for patients, nursing staff, housekeeping staff and emergency response teams. Wired or wireless, from small clinics and nursing homes to multi-floor hospitals and large healthcare facilities.',   // 1
  facts: [
    ['4', 'configurations, from small clinics to large hospitals'],   // 1, 8
    ['30', 'bed tiles at once on an LCD nurse station'],   // 2.3 B
    ['RS485 / Wi-Fi', 'wired or wireless communication'],   // 7.2
  ],
};

// what is it: the three functional layers (11), with the overview (1)
const WHAT = {
  line: 'Patient calling devices, bathroom emergency switches, room door indicators, nurse station displays and centralized reporting software, working together.',   // 1
  layers: [
    ['layer1', 'Patient communication', ['Bed switches', 'Handheld pendants', 'Bathroom pull cords', 'Standalone Code Blue switches', 'Attend / Acknowledge switches', 'Door indicators'],
      'Door indicator above a room door, a four-call bed switch and a handheld pendant'],
    ['layer2', 'Nursing operations', ['8 / 16 / 24 bed LED nurse stations', '30 bed LCD nurse stations', 'Local call processing', 'Call acknowledgement', 'Call clearing', 'Emergency indication'],
      'An LED nurse station with two columns of room lights and an LCD nurse station showing bed tiles'],
    ['layer3', 'Hospital intelligence and management', ['Standard Reporting Server', 'Enterprise Reporting Server', 'Patient management', 'Call analytics', 'Staff hierarchy', 'Call escalation', 'Inter-station forwarding', 'Mobile applications', 'Device health monitoring'],
      'A reporting server with users and message notifications, and a staff phone with a Code Blue alert'],
  ],
};

// the door indicator's call colours (2.2): [state, event, indication]
const DOOR = [
  ['call', 'Nurse Call', 'First section, red'],
  ['attend', 'Nurse Attend', 'Second section, green'],
  ['hk', 'Housekeeping Call', 'Third section, yellow'],
  ['bath', 'Bathroom Call', 'All four sections, red, blinking'],
  ['blue', 'Code Blue', 'All four sections, blue, blinking'],
];
const DOOR_LIT = { call: [1, 0, 0, 0], attend: [0, 1, 0, 0], hk: [0, 0, 1, 0], bath: [1, 1, 1, 1], blue: [1, 1, 1, 1] };

// the parts (2.1 to 6), shared by the models: [drawing, opts, name, line, points, alt]
const PART = {
  pendant: ['pendant', null, 'Single call pendant bed switch', 'A handheld pendant-type device, connected through a cable.',   // 2.1 A
    ['RJ-11 connector for the telephone-type socket', 'Nurse Call', 'Call Clear'], 'handheld pendant with a Call button and a Clear key, its cable plugged into a wall socket'],
  switch2: ['switch2', null, 'Two-call bed switch', 'Mounted on the bed head panel.',   // 2.1 B
    ['Nurse Call', 'Attend / Acknowledge', 'Clear', 'An additional handheld pendant can be connected'], 'bed head panel switch with Call, Attend and Clear keys'],
  switch4: ['switch4', null, 'Four-call bed switch', 'Mounted on the bed head panel.',   // 2.1 C
    ['Nurse Call', 'Attend / Acknowledge', 'Code Blue Call', 'Housekeeping Call', 'An additional handheld pendant can be connected'], 'bed head panel switch with Nurse Call, Attend, Code Blue and Housekeeping keys'],
  door: ['door', { state: 'call' }, 'Door indicator', 'A four-section LED door indicator above the entrance of each patient room. It shows the calls generated from that room.',   // 2.2
    ['Nurse Call: first section red', 'Nurse Attend: second section green', 'Housekeeping Call: third section yellow', 'Bathroom Call: all four sections blinking red', 'Code Blue: all four sections blinking blue', 'The same call colours show on the nurse station'],
    'four-section door indicator above a room door, its first section lit'],
  led: ['ledStation', { rooms: 16 }, 'LED nurse station', 'An embedded LED nurse station in 8, 16 and 24 bed models, with room-wise call indication.',   // 2.3 A
    ['Embedded LED indicators for each room, two LEDs per room', 'Vertical mounting, two-column display layout', 'One call active: both LEDs show its colour', 'Two different calls: separate LEDs show their own colours',
      'Code Blue has the highest visual priority: both LEDs turn blue, overriding the other calls'], 'vertical LED nurse station with two columns of rooms, two lights per room'],
  lcd: ['lcdStation', null, '30 bed LCD nurse station', 'An LCD monitor with a dedicated Display Driver Unit and the Nurse Call application pre-installed. It shows 30 bed tiles at once.',   // 2.3 B
    ['LCD monitor provided separately, as per project requirement', 'The Display Driver Unit is the independent operational control unit of its nurse station', 'Local application and data storage',
      'Each bed tile: patient name, room number, bed number, doctor name, patient gender, call timer, bathroom icon and housekeeping icon',
      'Tile colours: red nurse call, green attend, orange housekeeping, pink additional nurse help, blue Code Blue',
      'Additional nurse help: when the patient calls again after a nurse has acknowledged, the tile turns pink'], 'LCD monitor showing 30 bed tiles, some coloured by calls, with its display driver unit'],
  pullBasic: ['pull', null, 'Basic bathroom pull cord', 'An economical emergency call from the bathroom, connected directly to the bed switch.',   // 3 A
    ['No separate bathroom calling unit', 'The bathroom call is associated with the connected bed number', 'Shows on the corresponding bed tile / nurse station', 'For hospitals that do not need separate bathroom identification'],
    'bathroom pull cord linked to the bed switch'],
  pullAdv: ['pull', { adv: true }, 'Advanced bathroom pull cord', 'Independent bathroom identification, with a dedicated bathroom calling unit.',   // 3 B
    ['Its own room / bathroom number', 'Its own bathroom tile on the LCD nurse station', 'Not associated with a particular bed number', 'Suits shared bathrooms serving multiple beds'],
    'bathroom pull cord linked to its own bathroom calling unit'],
  serverStd: ['server', null, 'Standard Reporting Server', 'Single user licence, for centralized patient information and call reporting.',   // 4.1
    ['Single admin login', 'Patient name, doctor name and patient gender entry', 'Room / bed mapping', 'Call generation, nurse attendance and call closing records', 'Response time reports', 'Basic staff performance reports', 'Historical call records'],
    'reporting server and monitor with report charts, one user'],
  serverEnt: ['server', { team: true, msg: true }, 'Enterprise Reporting Server', 'Multi-user enterprise licence, for large hospitals and multi-floor healthcare facilities.',   // 4.2
    ['Multi-level user hierarchy', 'Automatic call escalation', 'SMS / WhatsApp notifications', 'Inter-station call forwarding', 'Centralized monitoring dashboard', 'Staff performance analytics', 'Centralized device health monitoring map'],
    'reporting server and monitor with report charts, several users and message notifications'],
  apps: ['apps', null, 'Staff mobile applications', 'The Enterprise Reporting Server includes three staff mobile application categories.',   // 5
    ['Nursing Staff App: the nursing team', 'Housekeeping Staff App: the housekeeping team', 'Code Blue Staff App: the emergency response team'], 'three staff phones: nursing, housekeeping and Code Blue apps'],
};
// communication (7.2); Basic lists both options as its connectivity (8, Model 1), the others carry the section's condition
const connect = line => ['wiring', null, 'Wired or wireless', line,
  ['Wi-Fi based wireless: needs a Wi-Fi router / network infrastructure', 'RS485 wired: for installations that need dedicated communication cabling'], 'devices joined by an RS485 cable, and devices joined over Wi-Fi'];
const BOTH = 'Both wired and wireless options are available, subject to hardware compatibility and project design.';   // 7.2

// the four models (8, 10). kind: market positioning; fit: the target segment
const MODELS = [
  { id: 'basic', name: 'Basic', code: 'Model 1', kind: 'Economy', art: 'tierBasic', artAlt: 'Basic: an LED nurse station, a handheld pendant and a two-call bed switch',
    line: 'Patient-to-nurse calling with a single call pendant or two-call bed switch and an 8, 16 or 24 bed LED nurse station.',
    fit: ['Small clinics', 'Nursing homes', '10–16 bed hospitals'] },
  { id: 'advanced-led', name: 'Advanced LED', code: 'Model 2', kind: 'Mid-range', art: 'tierAdvanced', artAlt: 'Advanced LED: an LED nurse station, a door indicator and a four-call bed switch',
    line: 'Nurse, housekeeping, Code Blue and bathroom calls, with door indicators and an 8, 16 or 24 bed LED nurse station.',
    fit: ['Small and medium hospitals', 'About 15–50 beds'] },
  { id: 'standard-lcd', name: 'Standard LCD', code: 'Model 3', kind: 'Standard reporting', art: 'tierStandard', artAlt: 'Standard LCD: an LCD nurse station with bed tiles and a reporting server',
    line: 'A 30 bed LCD nurse station with patient details on every bed tile, and a Standard Reporting Server for call records and reports.',
    fit: ['Multi-floor hospitals', 'Patient information management', 'Centralized reporting'] },
  { id: 'enterprise-lcd', name: 'Enterprise LCD', code: 'Model 4', kind: 'Enterprise', art: 'tierEnterprise', artAlt: 'Enterprise LCD: an LCD nurse station, a reporting server with several users and a staff phone with a Code Blue alert',
    line: 'Hospital-wide: LCD nurse stations, an Enterprise Reporting Server, staff mobile apps, call escalation and a device health map.',
    fit: ['Large hospitals', 'Multi-floor hospitals', 'Premium healthcare facilities'] },
];

// technical specifications, shared groups: [group, rows] with rows [label, value], or { head, rows } for a wider table
const SPEC = {
  ledModels: ['LED nurse station models', { head: ['Model', 'Room / bed capacity', 'Column 1', 'Column 2'], rows: [   // 2.3 A
    ['8 bed LED nurse station', '8', 'Rooms 1–4', 'Rooms 5–8'], ['16 bed LED nurse station', '16', 'Rooms 1–8', 'Rooms 9–16'], ['24 bed LED nurse station', '24', 'Rooms 1–12', 'Rooms 13–24']] }],
  ledLogic: ['LED nurse station: indication', [   // 2.3 A
    ['LEDs', 'Embedded LED indicators for each room, two LEDs per room'], ['Mounting', 'Vertical mounting arrangement, two-column display layout'], ['Indication', 'Individual room-wise call indication'],
    ['One call active', 'Both LEDs display the corresponding colour'], ['Two different calls', 'Separate LEDs display their respective colours'],
    ['Code Blue', 'Highest visual priority: both LEDs turn blue, overriding the other call indications']]],
  door: ['Door indicator', { head: ['Call / event', 'Door indicator indication'], rows: DOOR.map(([, e, x]) => [e, x]),   // 2.2
    note: 'A four-section LED door indicator is installed above the entrance of each patient room. The corresponding call colours are also displayed on the nurse station.' }],
  lcd: ['LCD nurse station', [   // 2.3 B
    ['Consists of', 'LCD monitor (provided separately / as per project requirement), dedicated Display Driver Unit, pre-installed Nurse Call application, local application and data storage'],
    ['Display Driver Unit', 'The independent operational control unit for its nurse station'], ['Display capacity', '30 bed tiles simultaneously'],
    ['Each bed tile can show', 'Patient name, room number, bed number, doctor name, patient gender, call timer, bathroom icon, housekeeping icon']]],
  tiles: ['LCD bed tile colours', { head: ['Event', 'Tile colour', 'Behaviour'], rows: [   // 2.3 B
    ['Default', 'White / grey', 'Normal state'], ['Nurse Call', 'Red', 'Timer starts'], ['Nurse Attend', 'Green', 'Timer continues'], ['Call Clear', 'White / grey', 'Call and timer reset'],
    ['Bathroom Call', 'Red', 'Bathroom icon highlighted'], ['Housekeeping Call', 'Orange', 'Housekeeping icon highlighted'], ['Additional Nurse Help', 'Pink', 'Additional assistance required'], ['Code Blue', 'Blue', 'Highest-priority indication']],
    note: 'Additional nurse help: when a nurse acknowledges an initial call and the patient generates another Nurse Call, the system identifies it as an additional assistance requirement and the tile turns pink.' }],
  pulls: ['Bathroom pull cord models', [   // 3
    ['Basic', 'Economical. Connected directly to the bed switch; no separate bathroom calling unit; the call is associated with the connected bed number and shows on the corresponding bed tile / nurse station. For hospitals where separate bathroom identification is not required'],
    ['Advanced', 'Independent bathroom identification. Dedicated bathroom calling unit; independent room / bathroom number; independent bathroom tile on the LCD nurse station; not associated with a particular bed number. For shared bathrooms serving multiple beds']]],
  comms: ['Communication', [   // 7.2
    ['Wi-Fi based wireless', 'Wireless communication between supported system components; requires a Wi-Fi router / network infrastructure'],
    ['RS485 wired', 'Wired communication architecture, for installations requiring dedicated communication cabling'],
    ['Availability', 'Both are available for the supported configurations, subject to hardware compatibility and project design']]],
  std: ['Standard Reporting Server', [   // 4.1
    ['Licence', 'Single user licence'], ['Designed for', 'Small and medium hospitals requiring centralized patient information and call reporting'],
    ['Features', 'Single admin login; patient name, doctor name and patient gender entry; room / bed mapping; call generation, nurse attendance and call closing records; response time reports; basic staff performance reports; historical call records'],
    ['Not included', 'Multi-user hierarchy, automatic call escalation, SMS / WhatsApp escalation, inter-station call forwarding, Enterprise mobile applications, centralized device health monitoring map'],
    ['Bed activation', 'Beds without patient information can be configured as inactive. Without a reporting server, all configured bed tiles can remain active for standalone operation']]],
  ent: ['Enterprise Reporting Server', [   // 4.2
    ['Licence', 'Multi-user enterprise licence'], ['Designed for', 'Large hospitals and multi-floor healthcare facilities'],
    ['User hierarchy', 'Hospital Admin, Nursing Manager, Housekeeping Manager, Nursing Staff, Housekeeping Staff; access and permissions configured by role'],
    ['Notifications', 'SMS gateway and WhatsApp integration; staff and management mobile numbers must be configured'],
    ['Call forwarding', 'An authorized manager can forward a call from one nurse station to another, which receives a popup notification'],
    ['Dashboard', 'Total active, generated and closed calls; pending, escalated and forwarded calls; station-wise call status; staff performance'],
    ['Analytics', 'Staff-wise call response time, call attendance records, call closure time, pending calls, unattended calls, department-wise and nurse station-wise performance']]],
  escalation: ['Automatic call escalation', { head: ['Escalation level', 'Trigger', 'Notification'], rows: [['Level 1', '5 minutes unattended', 'Nursing Manager'], ['Level 2', '10 minutes unattended', 'Hospital Admin']],   // 4.2 B
    note: 'Escalation workflows are configurable.' }],
  apps: ['Staff mobile applications', { head: ['Application', 'Intended users'], rows: [['Nursing Staff App', 'Nursing team'], ['Housekeeping Staff App', 'Housekeeping team'], ['Code Blue Staff App', 'Emergency response team']] }],   // 5
  codeBlue: ['Code Blue mobile application', [   // 5.1
    ['Requirement', 'Internet connectivity at the Reporting Server is mandatory'], ['Alert', 'Registered devices vibrate and display a visual alert'],
    ['Information displayed', 'Emergency type, floor number, room number, bed number, nurse station identification'],
    ['Without internet', 'Code Blue mobile notifications will not work; the local nurse station Code Blue indication remains available']]],
  map: ['Device health monitoring map', { head: ['Status', 'Colour', 'Meaning'], rows: [['Active / connected', 'Green', 'Device operational'], ['Disconnected / fault', 'Red', 'Connectivity issue']],   // 6
    note: 'Hierarchy: Hospital, floors, nurse stations, rooms, devices. Devices monitored: bed switches, door indicators, bathroom switches, nurse stations. Available exclusively with the Enterprise Reporting Server.' }],
};

// ---------------------------------------------------------------- the detail section of each model (8)
// tag: market positioning (10). sub: product differentiation (10). para: target segment and configuration (8).
// steps: how a call works [drawing, opts, title, text, alt]; parts: [PART key or a part, status]; features: the model's
// own feature list in the document (Model 1 has none); notes: the model's own further lines; blocks: Enterprise's
// functions (4.2, 5.1, 6); specs: [group...]
const DETAIL = {
  basic: {
    title: 'Basic Nurse Call System', sub: 'Affordable patient-to-nurse communication.',
    para: 'For small clinics, nursing homes and 10–16 bed hospitals. The lowest-budget configuration: a single call pendant or two-call bed switch calls an 8, 16 or 24 bed LED nurse station, with an optional door indicator. No reporting server is required.',
    steps: [   // 2.1 A, B; 2.3 A; 2.2
      ['pendant', null, 'The patient calls', 'The patient presses Nurse Call on the single call pendant or the two-call bed switch.', 'handheld pendant with a Call button'],
      ['ledStation', { rooms: 8, lit: { 2: ['#d92d20', '#d92d20'] } }, 'The nurse station shows the room', "The room's two LEDs on the LED nurse station light up in the call's colour.", 'LED nurse station with one room lit red'],
      ['door', { state: 'call' }, 'The door shows it too', 'With the optional door indicator, its first section lights red above the room entrance.', 'door indicator with its first section red'],
      ['switch2', null, 'A nurse attends', 'On the two-call bed switch, the nurse presses Attend / Acknowledge.', 'two-call bed switch'],
      ['pendant', null, 'The call is cleared', 'Call Clear on the pendant, or Clear on the two-call bed switch, ends the call.', 'handheld pendant with a Clear key'],
    ],
    parts: [['pendant', 'Bed switch option'], ['switch2', 'Bed switch option'], ['led', '8 / 16 / 24 bed'], ['door', 'Optional'],
      [connect('Basic is offered with Wi-Fi based wireless or RS485 wired connectivity.'), 'Your choice']],   // 8, Model 1
    notes: ['Bathroom pull cord: not included in the base configuration.', 'Capacity selection: up to 16 beds, the 16 bed LED nurse station; 17–24 beds, the 24 bed LED nurse station.'],   // 8, Model 1
    specs: [
      ['Configuration', [['Bed switch', 'Single call pendant / two-call'], ['Nurse station', '8 / 16 / 24 bed LED'], ['Door indicator', 'Optional'], ['Bathroom pull cord', 'Not included in base configuration'],
        ['Reporting server', 'Not required'], ['Connectivity', 'Wi-Fi based wireless; RS485 wired']]],
      ['Capacity selection', { head: ['Hospital capacity', 'Recommended station'], rows: [['Up to 16 beds', '16 bed LED'], ['17–24 beds', '24 bed LED']] }],
      ['Bed switches', [['Single call pendant', 'Handheld pendant-type device, connected through a cable, RJ-11 connector for the telephone-type socket. Nurse Call, Call Clear'],
        ['Two-call', 'Bed head panel-mounted. Nurse Call, Attend / Acknowledge, Clear. An additional handheld pendant can be connected']]],
      SPEC.ledModels, SPEC.ledLogic, SPEC.door, SPEC.comms,
    ],
  },
  'advanced-led': {
    title: 'Advanced LED Nurse Call System', sub: 'Multi-functional calling with Nurse, Housekeeping, Code Blue and Bathroom indications.',
    para: 'For hospitals of approximately 15–50 beds. Four-call bed switches, the basic bathroom pull cord and door indicators work with an 8, 16 or 24 bed LED nurse station. No reporting server is required.',
    steps: [   // 2.1 C; 3 A; 2.2; 2.3 A
      ['switch4', null, 'A call is made', 'Nurse Call, Housekeeping Call or Code Blue Call on the four-call bed switch, or the bathroom pull cord.', 'four-call bed switch'],
      ['door', { state: 'hk' }, 'The door shows the call', 'Red for a nurse call, yellow for housekeeping, all four sections blinking red for the bathroom and blinking blue for Code Blue.', 'door indicator with its third section yellow'],
      ['ledStation', { rooms: 8, lit: { 5: ['#d92d20', '#fbbf24'] } }, 'The nurse station shows the room', "The room's two LEDs take the call's colour. Two different calls show one colour each; Code Blue turns both blue.", 'LED nurse station with one room lit red and yellow'],
      ['door', { state: 'attend' }, 'A nurse attends', 'The nurse presses Attend / Acknowledge on the bed switch, and the second section of the door indicator shows green.', 'door indicator with its second section green'],
    ],
    parts: [['switch4', 'Bed switch'], ['pullBasic', 'Basic'], ['door', 'Included'], ['led', '8 / 16 / 24 bed'], [connect(BOTH), 'Wired or wireless']],
    features: ['Nurse calling', 'Housekeeping calling', 'Code Blue calling', 'Bathroom emergency calling', 'Room-wise visual indication', 'Local nurse station operation'],   // 8, Model 2
    notes: ['For installations exceeding 24 beds on a floor, multiple nurse stations can be deployed.', 'Multi-floor hospitals can have independent nurse stations on each floor.'],   // 8, Model 2
    specs: [
      ['Configuration', [['Bed switch', 'Four-call'], ['Nurse station', '8 / 16 / 24 bed LED'], ['Bathroom pull cord', 'Basic'], ['Door indicator', 'Included'], ['Reporting server', 'Not required']]],
      ['Four-call bed switch', [['Mounting', 'Bed head panel'], ['Functions', 'Nurse Call, Attend / Acknowledge, Code Blue Call, Housekeeping Call'], ['Pendant', 'An additional handheld pendant can be connected']]],
      SPEC.ledModels, SPEC.ledLogic, SPEC.door, SPEC.pulls, SPEC.comms,
    ],
  },
  'standard-lcd': {
    title: 'Standard LCD Nurse Call System', sub: 'Digital patient management and centralized call reporting.',
    para: 'For hospitals that need patient information management and centralized reporting. Two-call or four-call bed switches, basic or advanced bathroom pull cords and door indicators work with a 30 bed LCD nurse station, and a Standard Reporting Server with a single admin user keeps the call records.',
    steps: [   // 2.3 B (tile colour logic), 4.1
      ['switch2', null, 'The patient calls', 'The patient presses Nurse Call on the two-call or four-call bed switch.', 'two-call bed switch'],
      ['tile', { state: 'call' }, 'The bed tile turns red', "On the LCD nurse station, the bed's tile turns red and its call timer starts.", 'red bed tile with its call timer'],
      ['tile', { state: 'attend' }, 'A nurse attends', 'Attend turns the tile green, and the timer continues.', 'green bed tile'],
      ['tile', { state: 'help' }, 'More help, if needed', 'If the patient calls again after the nurse has acknowledged, the tile turns pink: additional nurse help.', 'pink bed tile'],
      ['server', null, 'Cleared and recorded', 'Call Clear resets the tile and its timer. The Standard Reporting Server keeps the call generation, attendance and closing records.', 'reporting server with report charts'],
    ],
    parts: [['switch2', 'Bed switch option'], ['switch4', 'Bed switch option'], ['pullBasic', 'Pull cord option'], ['pullAdv', 'Pull cord option'], ['door', 'Included'], ['lcd', '30 bed LCD'], ['serverStd', 'Single admin user'], [connect(BOTH), 'Wired or wireless']],
    features: ['Patient information management', 'Room / bed mapping', 'Doctor and gender details', 'Call history', 'Nurse response time', 'Call closure reports', 'Basic staff performance reports'],   // 8, Model 3
    notes: ['Example deployment: a 50-bed hospital distributed across four floors can deploy LCD nurse stations on each floor, with the operational logs consolidated through a Standard Reporting Server.',   // 8, Model 3
      'The Standard Reporting Server does not include a multi-user hierarchy, automatic call escalation, SMS / WhatsApp escalation, inter-station call forwarding, the Enterprise mobile applications or the centralized device health monitoring map.',   // 4.1 limitations
      'With the Standard Reporting Server, beds without patient information can be configured as inactive.'],   // 4.1 bed activation
    specs: [
      ['Configuration', [['Bed switch', 'Two-call / four-call'], ['Nurse station', '30 bed LCD'], ['Bathroom pull cord', 'Basic / advanced'], ['Door indicator', 'Included'], ['Reporting server', 'Standard'], ['Licence', 'Single admin user']]],
      SPEC.lcd, SPEC.tiles, SPEC.std, SPEC.pulls, SPEC.door, SPEC.comms,
    ],
  },
  'enterprise-lcd': {
    title: 'Enterprise LCD Nurse Call System', sub: 'Complete hospital-wide communication management with staff mobility, emergency escalation, centralized monitoring and analytics.',
    para: 'For large hospitals, multi-floor hospitals and premium healthcare facilities. Multiple 30 bed LCD nurse stations connect to an Enterprise Reporting Server with a multi-user licence, with staff mobile apps, automatic call escalation, inter-station call forwarding and a centralized device health monitoring map.',
    steps: [   // 4.2 B and C: the document's example
      ['forward', null, 'A call waits', 'A call is generated at Nurse Station 5 and remains unattended.', 'Nurse Station 5 with a red call tile'],
      ['escalation', null, 'It escalates', 'After 5 minutes unattended the Nursing Manager is notified, after 10 minutes the Hospital Admin, by SMS or WhatsApp.', 'escalation after 5 and 10 minutes'],
      ['dashboard', null, 'The manager finds it', 'The Nursing Manager logs into the Enterprise Server and identifies the unattended call.', 'monitoring dashboard'],
      ['forward', null, 'The call is forwarded', 'The manager forwards the call to Nurse Station 6, which receives a popup notification.', 'call forwarded from Nurse Station 5 to Nurse Station 6'],
      ['tile', { state: 'attend' }, 'Another station attends', 'Staff at Nurse Station 6 acknowledge and attend the call.', 'green bed tile'],
    ],
    parts: [['switch2', 'Bed switch option'], ['switch4', 'Bed switch option'], ['pullBasic', 'Pull cord option'], ['pullAdv', 'Pull cord option'], ['door', 'Included'], ['lcd', '30 bed LCD'], ['serverEnt', 'Multi-user'], ['apps', 'Three apps'], [connect(BOTH), 'Wired or wireless']],
    features: ['Hierarchical user management', 'Nursing and housekeeping management', 'Automatic call escalation', 'SMS / WhatsApp notifications', 'Inter-station call forwarding', 'Nursing Staff mobile application',
      'Housekeeping Staff mobile application', 'Code Blue Staff mobile application', 'Centralized Code Blue alerts', 'Centralized device health monitoring map', 'Advanced performance analytics'],   // 8, Model 4
    notes: ['Multiple LCD nurse stations can be connected to support large hospital deployments.'],   // 8, Model 4
    // [drawing, opts, title, lead, list, ordered, alt, after]
    blocks: [
      [null, null, 'Multi-level user hierarchy', 'User access and permissions can be configured according to roles.',   // 4.2 A
        ['Hospital Admin', 'Nursing Manager', 'Housekeeping Manager', 'Nursing Staff', 'Housekeeping Staff'], true],
      ['escalation', null, 'Automatic call escalation', 'Configurable escalation workflows. Staff and management mobile numbers must be configured.',   // 4.2 B
        ['Level 1: 5 minutes unattended, the Nursing Manager is notified', 'Level 2: 10 minutes unattended, the Hospital Admin is notified', 'Notifications through an SMS gateway or WhatsApp integration'], false, 'escalation to the Nursing Manager after 5 minutes and the Hospital Admin after 10 minutes'],
      ['dashboard', null, 'Centralized monitoring dashboard', 'Consolidated monitoring of all connected nurse stations.',   // 4.2 D
        ['Total active calls', 'Total generated calls', 'Total closed calls', 'Pending calls', 'Escalated calls', 'Forwarded calls', 'Station-wise call status', 'Staff performance'], false, 'monitoring dashboard with cards and a chart'],
      [null, null, 'Staff performance analytics', 'Performance monitoring of the nursing and housekeeping teams.',   // 4.2 E
        ['Staff-wise call response time', 'Call attendance records', 'Call closure time', 'Pending calls', 'Unattended calls', 'Department-wise performance', 'Nurse station-wise performance'], false],
      ['phoneAlert', null, 'Code Blue mobile alerts', 'When a Code Blue call is generated, the Code Blue Response Team is notified at once.',   // 5.1
        ['The Code Blue event is received by the Enterprise Server', 'Connected nurse stations display the Code Blue notification', 'All registered Code Blue staff mobile applications receive an emergency notification', 'Registered devices vibrate and display a visual alert',
          'Emergency location details are displayed: emergency type, floor number, room number, bed number and nurse station identification'], true, 'staff phone with a Code Blue alert',
        'Internet connectivity at the Reporting Server is mandatory for this. Without it, Code Blue mobile notifications will not work; the local nurse station Code Blue indication remains available.'],
      ['deviceMap', null, 'Centralized device health monitoring map', 'A graphical view of the complete hospital nurse call infrastructure: hospital, floors, nurse stations, rooms, devices. Available exclusively with the Enterprise Reporting Server.',   // 6
        ['Monitors bed switches, door indicators, bathroom switches and nurse stations', 'Green: active / connected, the device is operational', 'Red: disconnected / fault, a connectivity issue', 'Floor-wise infrastructure visibility and room-wise device identification',
          'Identifies disconnected or malfunctioning devices, for faster troubleshooting by the Service Support Team'], false, 'device map from hospital to floors, nurse stations, rooms and devices, one device red'],
    ],
    specs: [
      ['Configuration', [['Bed switch', 'Two-call / four-call'], ['Nurse station', '30 bed LCD'], ['Bathroom pull cord', 'Basic / advanced'], ['Door indicator', 'Included'], ['Reporting server', 'Enterprise'], ['Licence', 'Multi-user']]],
      SPEC.ent, SPEC.escalation, SPEC.apps, SPEC.codeBlue, SPEC.map, SPEC.lcd, SPEC.tiles, SPEC.pulls, SPEC.door, SPEC.comms,
    ],
  },
};

// switches for special rooms (2.1 D, E and the accessory): [drawing, name, line, points, alt]
const SPECIAL = [
  ['attend', 'Attend / Acknowledge switch', 'An additional switch near the room entrance or the bedside, depending on hospital requirements.',
    ['Separate Nurse Acknowledge button', 'Separate Housekeeping Acknowledge button', 'Can be associated with a specific bed number', 'Can be connected alongside the corresponding bed switch', 'Commonly used in VIP rooms, suite rooms and single-occupancy rooms'],
    'switch with a nurse button and a housekeeping button'],
  ['codeBlue', 'Standalone Code Blue switch', 'A dedicated emergency calling device.',
    ['Separate Code Blue Call button', 'Separate Code Blue Clear button', 'For operation theatres, casualty, temporary ICUs and special treatment areas', 'Assigned an independent room number', 'Does not require a bed number'],
    'switch with a large Code Blue button and a Clear button'],
  ['pendant', 'Handheld pendant', 'An additional accessory for the bed switches.',
    ['Can be connected to the two-call and four-call bed switch models'], 'handheld pendant on a cable'],
];

// the distributed architecture (7.1) and the reporting server's place in it (4)
const ARCH = {
  line: 'The Nurse Call System follows a distributed operational architecture: each nurse station acts as an independent operational unit.',
  points: ['Each LCD nurse station stores its own application and operational data locally.', 'Local calls are processed at the respective nurse station.', "Failure of another floor's nurse station should not affect the remaining floors.",
    'A central reporting server is optional for basic operations.', 'The reporting server receives logs and provides centralized management and reporting.', 'Enterprise features such as cross-station Code Blue notification and call forwarding require the appropriate central infrastructure.'],
  after: 'This architecture minimizes single points of failure in critical healthcare communication.',
};

// questions: answers only from the document. [question, [[model or '', text]]]
const FAQ = [
  ['Is the system wired or wireless?', [['', 'Both are offered. Wi-Fi based wireless communication needs a Wi-Fi router / network infrastructure. RS485 wired communication suits installations that need dedicated communication cabling. Both are available for the supported configurations, subject to hardware compatibility and project design.']]],   // 7.2
  ['Which model suits the size of my hospital?', [   // 8
    ['Basic', 'Small clinics, nursing homes and 10–16 bed hospitals. Up to 16 beds: the 16 bed LED nurse station; 17–24 beds: the 24 bed LED nurse station.'],
    ['Advanced LED', 'Hospitals of approximately 15–50 beds. Above 24 beds on a floor, multiple nurse stations can be deployed.'],
    ['Standard LCD', 'Hospitals that need patient information management and centralized reporting. For example, a 50-bed hospital across four floors can have an LCD nurse station on each floor.'],
    ['Enterprise LCD', 'Large hospitals, multi-floor hospitals and premium healthcare facilities. Multiple LCD nurse stations can be connected.'],
  ]],
  ['Do I need a reporting server?', [   // 4, 8
    ['Basic and Advanced LED', 'Not required.'], ['Standard LCD', 'The Standard Reporting Server, with a single user licence.'], ['Enterprise LCD', 'The Enterprise Reporting Server, with a multi-user enterprise licence.'],
    ['', 'The system does not depend on a central reporting server to operate: operational actions are processed locally, and the reporting server receives the operational logs for reporting and centralized management.'],
  ]],
  ['What if one nurse station stops working?', [['', "Each nurse station acts as an independent operational unit, and local calls are processed at the respective nurse station. Failure of another floor's nurse station should not affect the remaining floors."]]],   // 7.1
  ['How many beds does one nurse station show?', [['', 'An LED nurse station comes in 8, 16 and 24 bed models, with two LEDs per room. An LCD nurse station shows 30 bed tiles at once.']]],   // 2.3
  ['How is a Code Blue shown?', [   // 2.1 C, E; 2.2; 2.3; 5.1
    ['', 'A Code Blue call comes from the four-call bed switch or a standalone Code Blue switch. The door indicator blinks blue in all four sections, both LEDs of the room turn blue on an LED nurse station, and the bed tile turns blue on an LCD nurse station. Code Blue has the highest priority.'],
    ['Enterprise LCD', 'The Code Blue Staff App also alerts the emergency response team on their phones, with the floor, room, bed and nurse station. This needs internet at the Reporting Server; without it, the local nurse station indication still works.'],
  ]],
  ['What happens if a call is not attended?', [   // 4.2 B, C; 9
    ['Enterprise LCD', 'Automatic escalation: after 5 minutes unattended the Nursing Manager is notified, after 10 minutes the Hospital Admin, by SMS or WhatsApp. A manager can forward the call to another nurse station, which receives a popup notification.'],
    ['Basic, Advanced LED and Standard LCD', 'Call escalation and call forwarding are not included.'],
  ]],
  ['Can a bathroom have its own call?', [   // 3, 8
    ['', 'The basic bathroom pull cord connects to the bed switch, and its call shows against that bed. The advanced bathroom pull cord has its own bathroom calling unit, its own room / bathroom number and its own tile on the LCD nurse station, so it suits a bathroom shared by several beds.'],
    ['Basic', 'Not included in the base configuration.'], ['Advanced LED', 'The basic pull cord.'], ['Standard LCD and Enterprise LCD', 'The basic or the advanced pull cord.'],
  ]],
  ['What does an LCD bed tile show?', [['', 'Each bed tile can show the patient name, room number, bed number, doctor name, patient gender, a call timer, and a bathroom and a housekeeping icon. With the Standard Reporting Server, beds without patient information can be configured as inactive; without a reporting server, all configured bed tiles can remain active.']]],   // 2.3 B, 4.1
];

// the comparison (9), with the positioning rows of section 10 first
const COMPARE = [
  ['Market positioning', ['Economy', 'Mid-range', 'Standard reporting', 'Enterprise healthcare communication']],
  ['Primary customer', ['Small clinics and nursing homes', 'Small and medium hospitals', 'Multi-floor hospitals', 'Large and premium hospitals']],
  ['LED nurse station', ['Yes', 'Yes', 'No', 'No']],
  ['LCD nurse station', ['No', 'No', 'Yes', 'Yes']],
  ['Bed switch', ['Single call pendant / two-call', 'Four-call', 'Two-call / four-call', 'Two-call / four-call']],
  ['Bathroom pull cord', ['—', 'Basic', 'Basic / advanced', 'Basic / advanced']],
  ['Door indicator', ['Optional', 'Yes', 'Yes', 'Yes']],
  ['Patient management', ['No', 'No', 'Yes', 'Yes']],
  ['Reporting server', ['No', 'No', 'Standard', 'Enterprise']],
  ['Call history', ['Local', 'Local', 'Centralized', 'Centralized']],
  ['Performance reports', ['No', 'No', 'Basic', 'Advanced']],
  ['Multi-user hierarchy', ['No', 'No', 'No', 'Yes']],
  ['Call escalation', ['No', 'No', 'No', 'Yes']],
  ['SMS / WhatsApp', ['No', 'No', 'No', 'Yes']],
  ['Call forwarding', ['No', 'No', 'No', 'Yes']],
  ['Staff mobile apps', ['No', 'No', 'No', 'Yes']],
  ['Code Blue mobile alerts', ['No', 'No', 'No', 'Yes']],
  ['Device health map', ['No', 'No', 'No', 'Yes']],
];

// ---------------------------------------------------------------- markup
const sectionHead = (id, h, muted, p) => `<div class="np-head"><h2 id="${id}-h">${esc(h)}${muted ? ` <span class="muted">${esc(muted)}</span>` : ''}</h2>${p ? `<p>${esc(p)}</p>` : ''}</div>`;
const sec = (id, cls, inner) => `<section class="section np-sec ${cls}" id="${id}" aria-labelledby="${id}-h"><div class="wrap">${inner}</div></section>`;
const HEX = '<svg class="np-hex" viewBox="0 0 28 32" aria-hidden="true"><polygon points="14,1 27,8.5 27,23.5 14,31 1,23.5 1,8.5"/></svg>';
const num = k => `<span class="np-num">${HEX}<b>${k}</b></span>`;
const ticks = list => `<ul class="np-ticks">${list.map(x => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul>`;
// four door sections in HTML (a swatch beside each event)
const swatch = s => `<span class="np-sw np-sw--${s}" aria-hidden="true">${DOOR_LIT[s].map(on => `<i${on ? ' class="on"' : ''}></i>`).join('')}</span>`;

// ---------------------------------------------------------------- 1. hero: text left, four drawn bubbles right (one a model)
const BUBBLES = [
  ['basic', 'pendant', null, 'handheld pendant with a Call button'],
  ['advanced-led', 'switch4', null, 'four-call bed switch'],
  ['standard-lcd', 'lcdStation', null, 'LCD nurse station with bed tiles'],
  ['enterprise-lcd', 'phoneAlert', null, 'staff phone with a Code Blue alert'],
];
const bubble = ([id, a, o, alt], i) => { const m = MODELS.find(x => x.id === id);
  return `<a class="np-bub np-bub--${i + 1}" href="#${id}" style="--i: ${i}">
      <span class="np-bub__pic">${art(a, `${m.name}: ${alt}`, { opts: o })}</span>
      <span class="np-bub__pill"><b>${esc(m.name)}</b></span>
    </a>`; };
const hero = () => `<section class="section np-hero hero--brand" aria-labelledby="hero-h"><div class="wrap np-hero__in">
  <div class="np-hero__txt">
    <p class="np-chip">${HEX}<span>${esc(HERO.chip)}</span></p>
    <h1 id="hero-h">${HERO.h1.map(l => `<span>${esc(l)}</span>`).join(' ')}</h1>
    <span class="np-hero__rule" aria-hidden="true"></span>
    <p class="np-hero__lead">${esc(HERO.lead)}</p>
    <div class="btn-row">${btn(DEMO, 'Request a demo')}${brochureBtn()}</div>
    <ul class="np-facts">${HERO.facts.map(([k, c]) => `<li><b>${k.split(' / ').map((s, i, all) => `<span class="np-nw">${esc(s)}${i < all.length - 1 ? ' /' : ''}</span>`).join(' ')}</b><span class="np-facts__c">${esc(c)}</span></li>`).join('')}</ul>
  </div>
  <figure class="np-orbit" aria-label="The four configurations">
    <svg class="np-orbit__ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/></svg>
    ${BUBBLES.map(bubble).join('\n    ')}
    ${TAG}
  </figure>
</div></section>`;

// ---------------------------------------------------------------- 2. what is it: the three layers
const what = () => sec('what', 'np-what', `${sectionHead('what', 'What is in a nurse call system?', 'Three layers', WHAT.line)}
  <ol class="np-three">${WHAT.layers.map(([a, h, list, alt], i) => `<li><div class="np-step">
    ${fig(art(a, `Layer ${i + 1}, ${h.toLowerCase()}: ${alt}`))}
    <h3>${num(i + 1)}<span>${esc(h)}</span></h3>${ticks(list)}</div></li>`).join('')}</ol>`);

// ---------------------------------------------------------------- 3. the call colours: the door indicator on the Indigo band
const calls = () => sec('calls', 'np-calls', `${sectionHead('calls', 'Every call has its own colour.', 'Door indicator', 'A four-section LED door indicator is installed above the entrance of each patient room. It shows the calls generated from that room, and the same colours show on the nurse station.')}
  <div class="np-calls__row">
    ${fig(art('door', 'Door indicator above a patient room door, stepping through nurse call, attend, housekeeping, bathroom and Code Blue', { opts: { cycle: true } }), 'np-calls__fig')}
    <ul class="np-calls__list">${DOOR.map(([s, e, x]) => `<li>${swatch(s)}<span><b>${esc(e)}</b><span>${esc(x)}</span></span></li>`).join('')}</ul>
  </div>`);

// ---------------------------------------------------------------- 4. the four model cards, then one detail section a model
const CHECK = '<span class="np-mcard__check" aria-hidden="true"><svg viewBox="0 0 28 32"><polygon points="14,1 27,8.5 27,23.5 14,31 1,23.5 1,8.5"/><path d="M8.5 16.5l4 4 7-8"/></svg></span>';
const card = m => `<a class="np-mcard" href="#${m.id}" id="tab-${m.id}" data-np-tab="${m.id}" aria-labelledby="tab-${m.id}-n tab-${m.id}-k tab-${m.id}-b" aria-describedby="tab-${m.id}-l tab-${m.id}-f">
      ${CHECK}
      <span class="np-mcard__art"><span class="np-mcard__scene">${art(m.art, m.artAlt)}</span>${TAG}</span>
      <span class="np-mcard__code">${esc(m.code)}</span>
      <span class="np-mcard__top"><span class="np-mcard__name" id="tab-${m.id}-n">${esc(m.name)}</span><span class="np-mcard__kind" id="tab-${m.id}-k">${esc(m.kind)}</span></span>
      <span class="np-mcard__line" id="tab-${m.id}-l">${esc(m.line)}</span>
      <span class="np-mcard__fit" id="tab-${m.id}-f"><span class="np-mcard__fitl">Best for:</span>${m.fit.map(s => `<span>${esc(s)}</span>`).join('')}</span>
      <span class="btn btn--secondary np-mcard__btn" id="tab-${m.id}-b">View full details${icon('chevron-down')}</span>
    </a>`;

// How a call works: the QMS page's winding path (copied), the steps' drawings in circles
const SEG = { up: 'M0 0C50 0 50 100 100 100', down: 'M0 100C50 100 50 0 100 0' };
const seg = d => `<svg class="np-path__seg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/><path class="np-path__run" d="${d}" pathLength="100"/></svg>`;
const flow = (m, D) => `<figure class="np-path" style="--n: ${D.steps.length}">${TAG}
      <ol>${D.steps.map(([a, o, h, x, alt], i, all) => { const up = i % 2 === 0; return `<li class="np-path__step np-path__step--${up ? 'up' : 'down'}">
        <span class="np-path__node">${i === 0 ? '<span class="np-path__in" aria-hidden="true"></span>' : ''}${i < all.length - 1 ? seg(up ? SEG.up : SEG.down) : '<span class="np-path__out" aria-hidden="true"></span>'}
          <span class="np-path__dot"><span class="np-path__draw">${art(a, `${m.name}, step ${i + 1}: ${alt}`, { opts: o })}</span>${num(i + 1)}</span></span>
        <span class="np-path__txt"><b>${esc(h)}</b><span>${esc(x)}</span></span>
      </li>`; }).join('')}</ol>
    </figure>`;
// What you get (after the QMS page's What you get, at the user's request on 2026-12-22): a scroll story. Each part is one
// item: the text on the left (its number, name, status, what it is and its points from the document), its drawing large on
// the right. With ncs-page.js from 768px the list is pinned and scrolling steps through the items, the text and the drawing
// changing together; without it, and on phones, the items simply stand one under the other, drawing first, every line
// visible (no fold, no inner scroll box). A list over four lines is set compact; when its lines are short it takes two
// columns on a desktop (long sentences, as on the LCD nurse station, stay in one column, where they take fewer lines).
const two = k => String(k).padStart(2, '0');
const gets = (m, D) => { const n = D.parts.length; return `<div class="np-get" data-np-get style="--n: ${n}"><div class="np-get__pin">
      <ol class="np-get__list">${D.parts.map(([p, status], i) => { const [a, o, name, line, points, alt] = typeof p === 'string' ? PART[p] : p; return `<li class="np-get__item">
        <div class="np-get__txt">
          <p class="np-get__n" aria-hidden="true"><b>${two(i + 1)}</b><span>/ ${two(n)}</span></p>
          <h5 id="${m.id}-part-${i}">${esc(name)}</h5>
          <p class="np-part__st">${esc(status)}</p>
          <p class="np-get__p">${esc(line)}</p>
          <div class="np-get__sub"><h6>Key features</h6><ul class="np-ticks${points.length > 4 ? ` np-get__long${points.some(x => x.length > 56) ? '' : ' np-get__cols'}` : ''}">${points.map(x => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul></div>
        </div>
        <div class="np-get__pic"><span class="np-get__ghost" aria-hidden="true">${two(i + 1)}</span>${fig(art(a, `${m.name}: ${alt}`, { opts: o }))}</div>
      </li>`; }).join('')}</ol>
      </div></div>`; };
const block = (m, [a, o, h, lead, list, ordered, alt, after], i) => `<li class="np-fn${a ? '' : ' np-fn--txt'}">
        ${a ? fig(art(a, `${m.name}: ${alt}`, { opts: o })) : ''}
        <div class="np-fn__txt">
          <h5 id="${m.id}-fn-${i}">${esc(h)}</h5>
          <p class="np-part__p">${esc(lead)}</p>
          ${ordered ? `<ol class="np-steps">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ticks(list)}
          ${after ? `<p class="np-note">${esc(after)}</p>` : ''}
        </div>
      </li>`;
const wide = (label, t) => `<table class="np-wide" aria-labelledby="${label}"><thead><tr>${t.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(([l, ...v]) => `<tr><th scope="row">${esc(l)}</th>${v.map((x, k) => `<td data-label="${esc(t.head[k + 1])}">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>${t.note ? `<p class="np-note">${esc(t.note)}</p>` : ''}`;
const specTable = (id, k, rows) => Array.isArray(rows)
  ? `<table class="np-kv" aria-labelledby="${id}-g${k}"><tbody>${rows.map(([l, v]) => `<tr><th scope="row">${esc(l)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`
  : wide(`${id}-g${k}`, rows);
const specs = (m, D) => `<details class="np-spec" id="spec-${m.id}">
      <summary><span class="np-spec__t"><h4 id="spec-${m.id}-h">Technical specifications</h4><span>${esc(m.name)}: configuration and specification tables</span></span><span class="np-pm" aria-hidden="true"></span></summary>
      <div class="np-spec__body">${D.specs.map(([g, rows], k) => `<div class="np-spec__grp"><h5 id="spec-${m.id}-g${k}">${esc(g)}</h5>${specTable(`spec-${m.id}`, k, rows)}</div>`).join('')}</div>
    </details>`;
const model = m => { const D = DETAIL[m.id]; return `<section class="np-model" id="${m.id}" data-np-panel="${m.id}" aria-labelledby="${m.id}-h">
    <div class="np-model__head">
      <div class="np-model__txt">
      <p class="np-model__k">${esc(m.code)} · ${esc(m.kind)}</p>
      <h3 id="${m.id}-h">${esc(D.title)}</h3>
      <p class="np-model__sum">${esc(D.sub)}</p>
      <p class="np-model__p">${esc(D.para)}</p>
      </div>
      <figure class="np-fig np-model__art" aria-hidden="true">${art(m.art, m.artAlt)}${TAG}</figure>
    </div>
    <div class="np-block"><h4 id="${m.id}-how">How a call works</h4>${flow(m, D)}</div>
    <div class="np-block np-block--get"><h4 id="${m.id}-get">What you get</h4>
      ${gets(m, D)}
      ${D.notes ? `<ul class="np-notes">${D.notes.map(x => `<li>${icon('info')}<span>${esc(x)}</span></li>`).join('')}</ul>` : ''}
    </div>
    ${D.features ? `<div class="np-block"><h4 id="${m.id}-feat">Features</h4>${ticks(D.features).replace('class="np-ticks"', 'class="np-ticks np-ticks--cols"')}</div>` : ''}
    ${D.blocks ? `<div class="np-block"><h4 id="${m.id}-ent">Enterprise functions</h4><ul class="np-fns">${D.blocks.map((b, i) => block(m, b, i)).join('')}</ul></div>` : ''}
    <div class="np-block">${specs(m, D)}</div>
    <div class="btn-row np-model__cta">${btn(DEMO, `Request ${/^[AEIOU]/.test(m.name) ? 'an' : 'a'} ${m.name} demo`)}</div>
  </section>`; };

const tiers = () => `<section class="section np-sec np-tiers-sec" id="tiers" aria-labelledby="tiers-h"><div class="wrap">
  ${sectionHead('tiers', 'Pick your configuration.', 'Four models', 'Choose a model to see everything it includes.')}
  <div class="np-tiers" data-np-tiers>
    <nav class="np-mcards" aria-label="Choose a model">
    ${MODELS.map(card).join('\n    ')}
    </nav>
    <div class="np-stage">
  ${MODELS.map(model).join('\n  ')}
    </div>
  </div>
</div></section>`;

// ---------------------------------------------------------------- 5. switches for special rooms
const special = () => sec('switches', 'np-switches', `${sectionHead('switches', 'Switches for special rooms.', 'Patient communication', 'For room entrances, VIP and single-occupancy rooms, operation theatres and other special treatment areas, depending on hospital requirements.')}
  <ul class="np-parts np-parts--3">${SPECIAL.map(([a, h, line, points, alt], i) => `<li class="np-part">
        ${fig(art(a, alt))}
        <div class="np-part__txt"><h3 class="np-part__h" id="sw-${i}">${esc(h)}</h3><p class="np-part__p">${esc(line)}</p>${ticks(points)}</div>
      </li>`).join('')}</ul>`);

// ---------------------------------------------------------------- 6. the distributed architecture and communication
const arch = () => sec('architecture', 'np-arch', `${sectionHead('architecture', 'Each nurse station works on its own.', 'Distributed architecture', ARCH.line)}
  <div class="np-arch__row">
    ${fig(art('floors', 'Three hospital floors, each with its own nurse station, linked by dashed lines to an optional reporting server'), 'np-arch__fig')}
    <div class="np-arch__txt">
      <ol class="np-steps np-steps--big">${ARCH.points.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <p class="np-arch__after">${esc(ARCH.after)}</p>
    </div>
  </div>
  <div class="np-arch__row np-arch__row--comm">
    ${fig(art('wiring', 'Devices joined by an RS485 cable, and devices joined over Wi-Fi through a router'), 'np-arch__fig')}
    <div class="np-arch__txt">
      <h3 class="np-part__h" id="comm-h">Two communication options</h3>
      <ul class="np-comm">
        <li><b>Wi-Fi based wireless</b><span>Wireless communication between supported system components. Requires a Wi-Fi router / network infrastructure.</span></li>
        <li><b>RS485 wired</b><span>A wired communication architecture, for installations requiring dedicated communication cabling.</span></li>
      </ul>
      <p class="np-note">${esc(BOTH)}</p>
    </div>
  </div>`);

const faq = () => sec('faq', 'np-faq', `${sectionHead('faq', 'Questions.', 'Plain answers')}
  <div class="np-faq__list">${FAQ.map(([q, a]) => `<details>
    <summary><span>${esc(q)}</span><span class="np-pm" aria-hidden="true"></span></summary>
    <div class="np-faq__a">${a.map(([k, x]) => `<p>${k ? `<b>${esc(k)}:</b> ` : ''}${esc(x)}</p>`).join('')}</div>
  </details>`).join('\n  ')}</div>`);

// the comparison: a table from 768px; on a phone each row stands as a small block (every cell labelled by its model),
// so nothing scrolls sideways
const yesNo = x => x === 'Yes' ? `<span class="np-yes">${icon('check')}</span>` : x === 'No' ? `<span class="np-no">${icon('minus')}</span>` : '';
const compare = () => sec('compare', 'np-compare', `${sectionHead('compare', 'Compare the four models.', 'Side by side')}
  <div class="np-cmp"><table aria-labelledby="compare-h">
  <thead><tr><th scope="col">Feature</th>${MODELS.map(m => `<th scope="col" data-np-col="${m.id}"><a class="np-cmp__h" href="#${m.id}"><b>${esc(m.name)}</b><span>${esc(m.code)}</span></a></th>`).join('')}</tr></thead>
  <tbody>${COMPARE.map(([f, v]) => `<tr><th scope="row">${esc(f)}</th>${v.map((x, k) => `<td data-np-col="${MODELS[k].id}" data-label="${esc(MODELS[k].name)}">${yesNo(x)}<span>${esc(x)}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="btn-row np-compare__cta">${btn(DEMO, 'Request a demo')}${brochureBtn()}</div>`);

export function ncsPage(p = productBySlug[SLUG]) {
  const body = [hero(), what(), calls(), tiers(), special(), arch(), faq(), compare()].join('\n');
  const html = page({ path: `/products/${SLUG}/`, nav: 'products', title: TITLE, desc: DESC, body,
    close: { h2: 'See Sygnet nurse call on your ward.', line: 'Reliable patient communication. Intelligent nursing operations. Connected healthcare management.', label: 'Request a demo', href: DEMO } });
  return html.replace('</head>', '<link rel="stylesheet" href="/assets/ncs-page/ncs-page.css">\n<script src="/assets/ncs-page/ncs-page.js" defer></script>\n</head>')
    .replace('<main id="top">', `<main id="top" class="np-page">\n${DEFS}`);
}
