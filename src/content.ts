// Every word on the site lives here, and the SEO metadata reads from it too.
// Sources: résumé (public/resume.pdf), v1 site (cornelio-portfolio.vercel.app), github.com/Jay-Scripts.

export const site = {
  name: "Cornelio A. Gatbonton Jr",
  // How the name breaks in the hero headline.
  nameLines: ["Cornelio A.", "Gatbonton Jr"],
  role: "Full-Stack Software Engineer",
  // Deployed address, no trailing slash. Canonical URL, sitemap and social cards use it.
  url: "https://cornelio-portfolio.vercel.app",
  location: "Manila, PH",
  year: "2026",
  status: "Open to full-stack roles",
  // The *asterisks* become the serif accent.
  tagline:
    "I build *responsive, easy-to-use* web and mobile apps end to end, from the database to the last breakpoint.",
  // ~155 characters, shown under the name in Google results.
  description:
    "Cornelio Gatbonton Jr, full-stack developer in Manila building responsive, user-friendly web and mobile apps with Next.js, React, TypeScript and Supabase.",
  facts: ["Shipping web & mobile apps since 2024", "95 public repositories", "Next.js · TypeScript · Supabase"],
  email: "corneliogatbontonjr21@gmail.com",
  resume: "/resume.pdf",
  github: "https://github.com/Jay-Scripts",
  links: [
    { label: "GitHub", href: "https://github.com/Jay-Scripts" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/corneliogatbonton" },
  ],
  // Skills search engines and recruiters match on (also used in structured data).
  skills: [
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Supabase",
    "PostgreSQL",
    "PHP",
    "MySQL",
    "Expo React Native",
    "Tailwind CSS",
    "Responsive web design",
    "REST APIs",
  ],
};

// `mobile`: the same screen captured on a 390 px phone, shown beside the desktop one.
// `access`: every role that can open the module (role-based apps); the gallery filters by it. Defaults to `role`.
export type Module = { src: string; mobile?: string; role: string; access?: string[]; title: string; text: string };

export type Cover = {
  // Fixed colours, the same in light and dark theme (like a printed cover).
  ground: string;
  accent: string;
  // browser: stacked app windows; phone: three handsets.
  device: "browser" | "phone";
  // Top-left label before the year; defaults to "Web app" or "Mobile app" from the device.
  label?: string;
  // Indexes into the gallery shown on the cover.
  frames?: number[];
};

export type Project = {
  slug: string;
  title: string;
  kind: string;
  problem: string;
  built: string;
  result: string;
  stack: string[];
  year: string;
  href?: string;
  cover: Cover;
  gallery?: Module[];
  // Walkthrough video in /public/videos. Loads only when played.
  video?: string;
};

// `phone: true` adds the "-mobile" capture of the same screen.
const shots = (slug: string, items: (Omit<Module, "src" | "mobile"> & { phone?: boolean })[]): Module[] =>
  items.map(({ phone, ...m }, i) => {
    const base = `/projects/${slug}/${slug}-${String(i + 1).padStart(2, "0")}`;
    return { ...m, src: `${base}.webp`, ...(phone && { mobile: `${base}-mobile.webp` }) };
  });

export const projects: Project[] = [
  {
    slug: "bloodnetwork-web",
    title: "BloodNetwork.net",
    kind: "Internship · Little Ark Foundation",
    problem: "Blood banks needed one record of every unit, from the donor's screening to the patient's transfusion, shared by every staff role.",
    built:
      "A multi-tenant blood-bank system in Next.js and Supabase, built with a small team: donor registration and eligibility, health screening, collection, component processing, barcoded inventory with expiry alerts, hospital requests with crossmatching, billing and transfusion records. Admins build staff sub-roles from permission keys (Medical Doctor, MBD Nurse, Phlebotomist, BloodBank Staff and more), a request proxy checks them on every route, every change lands in a tenant-scoped audit log, and every screen works from a 390 px phone up to a desktop monitor.",
    result: "Donor to transfusion in one system, live at bloodnetwork.net",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS", "Vitest & Playwright"],
    year: "2026",
    href: "https://www.bloodnetwork.net/",
    cover: { ground: "#2b0b10", accent: "#ff9b9b", device: "browser", frames: [0, 6, 11] },
    // Roles and grants from the app's Settings → Staff sub-roles. Admin and Full access (every module) and Default are left out.
    gallery: shots("bloodnetwork-web", [
      { phone: true, role: "Management", access: ["BloodBank Staff", "MBD Nurse", "Blood Screening Technician"], title: "Dashboard", text: "Donors, available units, expiring stock and pending requests, with donation-versus-request trends and units by blood type." },
      { phone: true, role: "Management", access: ["Phlebotomist", "MBD Nurse"], title: "Donors", text: "Every donor with blood type, eligibility and contact details, searchable and filterable. Names and contacts are blurred here." },
      { phone: true, role: "Operations", access: ["Phlebotomist", "MBD Nurse"], title: "Events", text: "Blood drives with registration rate, completion and attendance, top locations and a monthly trend." },
      { phone: true, role: "Operations", access: ["Medical Doctor", "Phlebotomist", "MBD Nurse"], title: "Health screenings", text: "Vital signs and an eligibility decision for every donor before collection; the Medical Doctor role opens only this module." },
      { phone: true, role: "Operations", access: ["MBD Medtech", "Phlebotomist", "MBD Nurse"], title: "Collection", text: "Each donation from a donor cleared at blood testing, logged as completed, low volume or unsuccessful, with who screened, tested and collected." },
      { phone: true, role: "Operations", access: ["Phlebotomist", "Blood Screening Technician"], title: "Processing", text: "Each collected unit split into components, with reactive and damaged units held back from stock." },
      { phone: true, role: "Operations", access: ["BloodBank Staff", "MBD Nurse", "Blood Screening Technician"], title: "Inventory", text: "Unit-level stock by component and blood type, with barcodes, storage locations and expiry alerts." },
      { phone: true, role: "Operations", access: ["BloodBank Staff", "MBD Nurse", "Blood Screening Technician"], title: "Blood requests", text: "Hospital requests from pending through crossmatch, release and transfusion, with stock checked against each one." },
      { phone: true, role: "Operations", access: ["BloodBank Staff", "MBD Nurse", "Blood Screening Technician"], title: "Transfusion record", text: "Each patient's reserved, transfused and incompatible units in one place." },
      { phone: true, role: "Operations", access: ["BloodBank Staff"], title: "Billing ledger", text: "Crossmatch charges batched per request, marked ready and approved for billing; only BloodBank Staff hold both billing grants." },
      { phone: true, role: "Management", access: ["BloodBank Staff", "MBD Nurse", "Blood Screening Technician"], title: "Reports", text: "Monthly donation and blood drive reports, with donor records and questionnaire PDFs to download." },
      { phone: true, role: "Administration", access: [], title: "Staff sub-roles", text: "The access panel: admins build sub-roles from permission keys, and every page and API checks them in a request proxy." },
    ]),
  },
  {
    slug: "bloodnetwork",
    title: "BloodNetwork.net Donor App",
    kind: "Internship · Little Ark Foundation",
    problem: "Blood donors had no simple way to book donation events or see their own history on a phone.",
    built:
      "An Expo React Native app on the same Supabase backend as the BloodNetwork.net web system: donor sign-in, event booking, donation history and milestone badges.",
    result: "The donor side of BloodNetwork.net, in production with a real NPO",
    stack: ["Expo React Native", "TypeScript", "Supabase", "PostgreSQL"],
    year: "2026",
    cover: { ground: "#4a0d12", accent: "#ff8a8a", device: "phone", frames: [2, 1, 4] },
    video: "/videos/bloodnetwork.mp4",
    gallery: shots("bloodnetwork", [
      { role: "Donor", title: "Sign in", text: "Donors sign in with the email and password they registered with." },
      { role: "Donor", title: "Home", text: "Blood type, units donated and lifetime donation total, synced from donor records." },
      { role: "Donor", title: "Events", text: "Upcoming blood drives with requirements and open slots. Donors register or re-register here." },
      { role: "Donor", title: "Donation timeline", text: "Every completed donation and its latest status, kept in one history." },
      { role: "Donor", title: "Badges", text: "Milestone badges earned by gallons donated, to bring donors back." },
    ]),
  },
  {
    slug: "smart-pos",
    title: "Smart POS System",
    kind: "Capstone project",
    problem: "Ordering, payment and preparation lived in separate steps, so queues grew and records drifted.",
    built:
      "Client-server POS with cashier, self-service kiosk, customer display, barista and manager modules, real-time queue tracking, QR staff login and a Chart.js sales dashboard.",
    result: "Five interfaces kept in sync on one live order flow",
    stack: ["PHP", "MySQL", "JavaScript", "Tailwind CSS", "Chart.js"],
    year: "2025",
    cover: { ground: "#2a1b12", accent: "#f3c58f", device: "browser", frames: [0, 4, 7] },
    video: "/videos/smart-pos.mp4",
    gallery: shots("smart-pos", [
      { role: "Kiosk", title: "Self-service menu", text: "Customers browse drinks by category and build their own order without queuing at the counter." },
      { role: "Kiosk", title: "Drink builder", text: "Each drink takes a size, add-ons, ice and sugar level, and the price updates with every option." },
      { role: "Cashier", title: "Payment", text: "The cashier takes cash or e-payment on a keypad, applies discounts once a manager approves them, and sees the change due." },
      { role: "Cashier", title: "Receipt", text: "A printed receipt with the VAT breakdown and a QR code that leads to the rating form." },
      { role: "Barista", title: "Order queue", text: "Live tickets for every paid order. The barista marks each one served as it leaves the bar." },
      { role: "Customer display", title: "Now serving", text: "A screen in the store shows which order numbers are being prepared and which are ready." },
      { role: "Customer", title: "Rating", text: "Customers rate staff attitude, order accuracy, cleanliness and speed from their phone." },
      { role: "Manager", title: "Overview", text: "Daily sales, transaction count, payment methods and top-selling products at a glance." },
      { role: "Manager", title: "Stock control", text: "Ingredients and add-ons with quantity and expiry status, plus restock, edit and delete." },
      { role: "Manager", title: "Stock history", text: "Every stock change is logged, including the automatic FIFO deductions made by each order." },
      { role: "Manager", title: "Staff roles", text: "Managers give each staff member one or more roles (Barista, Cashier, Manager), and each station's login checks for its role." },
    ]),
  },
  {
    slug: "car-rental",
    title: "Car Rental System",
    kind: "Freelance project",
    problem: "Bookings, vehicles and payments were tracked apart, so rental records clashed.",
    built:
      "Role-based system for customers, admins and rental agents with live vehicle availability, an admin analytics dashboard and email confirmations through Nodemailer.",
    result: "Three role-based apps sharing one booking lifecycle",
    stack: ["PHP", "MySQL", "JavaScript", "Tailwind CSS", "Nodemailer"],
    year: "2025",
    cover: { ground: "#13212b", accent: "#f2996b", device: "browser", frames: [0, 1, 9] },
    video: "/videos/car-rental.mp4",
    gallery: shots("car-rental", [
      { role: "Public", title: "Landing page", text: "The public site where customers learn about the service and start a booking." },
      { role: "Customer", title: "Book a vehicle", text: "Pick pickup and drop-off dates, then choose from the cars that are actually free." },
      { role: "Customer", title: "Confirm reservation", text: "A summary of the car, dates and total cost before the booking is placed." },
      { role: "Customer", title: "Pay by QR", text: "Pending bookings are paid through a GCash QR code; the total includes a ₱1,000 deposit." },
      { role: "Admin", title: "Booking verification", text: "The admin checks each new booking and its payment receipt before approving it." },
      { role: "Rental agent", title: "Pickup", text: "On pickup day the agent hands over the car and marks the booking as ongoing." },
      { role: "Rental agent", title: "Return check", text: "When the car comes back, the agent inspects it, uploads proof and records any penalty." },
      { role: "Admin", title: "Fleet", text: "Every vehicle with its live status, plus add, edit and delete for the fleet." },
      { role: "Admin", title: "Reports", text: "Penalty, maintenance and monthly sales reports, ready to print." },
      { role: "Admin", title: "Dashboard", text: "Active reservations, available cars, monthly income and the most-rented cars." },
      { role: "Admin", title: "Accounts approval", text: "New customer accounts stay inactive until an admin checks the uploaded ID and sets them active or declines them." },
    ]),
  },
  {
    slug: "laf",
    title: "LAF Website Modernization",
    kind: "Little Ark Foundation",
    problem: "The foundation's WordPress site was slow, hard to maintain and could not take donations online.",
    built:
      "A rebuild in Next.js and TypeScript with online giving through PayPal and Xendit (one-time, monthly and annual), payment webhooks stored in Postgres, a contact form sent through Resend, a live Facebook feed and impact numbers read from a Google Sheet. Every page works from a 390 px phone up to a desktop monitor.",
    result: "WordPress replaced by a Next.js site that takes donations, live at littlearkfoundation.org",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "Drizzle ORM", "PayPal & Xendit"],
    year: "2026",
    href: "https://www.littlearkfoundation.org/",
    cover: { ground: "#0f2a1d", accent: "#9fe8bf", device: "browser", label: "Website" },
    gallery: shots("laf", [
      { phone: true, role: "Public", title: "Home", text: "A full-bleed hero with the foundation's promise and a Give Hope button in every header." },
      { phone: true, role: "Donor", title: "Give Hope", text: "The donation start page, with bed nights, rides and meals pulled live from the foundation's Google Sheet." },
      { phone: true, role: "Donor", title: "Donate from the Philippines", text: "One-time, monthly or annual gifts through Xendit checkout, with bank transfer and GCash QR beside it." },
      { phone: true, role: "Public", title: "Facebook feed", text: "The foundation's latest Facebook posts, fetched from the Graph API so the page never goes stale." },
      { phone: true, role: "Public", title: "Video library", text: "News features and stories from YouTube, embedded so they load only when played." },
      { phone: true, role: "Public", title: "Contact", text: "A validated contact form that emails the team's shared inbox through Resend." },
      { phone: true, role: "Public", title: "The Ark", text: "The story of how one family's fight with illness became the foundation's mission." },
      { phone: true, role: "Public", title: "Our Voyage", text: "The foundation's work with children in cancer treatment, told through its own families." },
      { phone: true, role: "Public", title: "Get on Board", text: "Every way to help in one place: give, volunteer, partner or advocate." },
      { phone: true, role: "Public", title: "Transparency", text: "Registration details and reports that show donors and partners where support goes." },
    ]),
  },
  {
    slug: "grc-queue",
    title: "GRC Queuing System",
    kind: "Global Reciprocal Colleges",
    problem: "Students waited in long, unordered lines at the registrar, cashier and admission offices with no idea when they would be served.",
    built:
      "A queuing system with a visitor kiosk, a clerk window that calls the next number, and a now-serving display with a chime. Each department gets numbered tickets in batches; the next ticket is assigned inside a locked database transaction so two windows never take the same number. Super-admins manage departments, windows, staff accounts and filterable reports with Excel export.",
    result: "Three offices on one live queue, from kiosk to display",
    stack: ["PHP", "MySQL", "JavaScript", "jQuery", "Tailwind CSS"],
    year: "2025",
    cover: { ground: "#24261b", accent: "#e9d68c", device: "browser", frames: [4, 3, 8] },
    gallery: shots("grc-queue", [
      { role: "Visitor", title: "Kiosk", text: "The welcome screen students see before they join a queue." },
      { role: "Visitor", title: "Choose department", text: "Registrar, Cashier or Admission, read from the departments the admin set up." },
      { role: "Visitor", title: "Ticket", text: "The ticket screen design a student sees once they have joined a department's line." },
      { role: "Clerk", title: "Service window", text: "The clerk starts a session, then moves to the next number or calls the current one again." },
      { role: "Display", title: "Now serving", text: "A screen in the office shows each window's current number, refreshes every second and chimes on a call." },
      { role: "Admin", title: "Windows", text: "Every service window with its department and the clerk assigned to it." },
      { role: "Admin", title: "Departments", text: "Offices with their ticket batch size and the image shown on the kiosk." },
      { role: "Admin", title: "Staff accounts", text: "Super-admin and clerk accounts with hashed passwords, a department and an active status." },
      { role: "Admin", title: "Reports", text: "Every served ticket, filterable by window, batch, date and department, with Excel export." },
    ]),
  },
  {
    slug: "tsis-enrollment",
    title: "TSIS Enrollment System",
    kind: "Freelance project",
    problem: "A classmate's systems architecture project needed a working enrollment system for a public high school: online forms, document uploads and a registrar side to review them.",
    built:
      "A three-step enrollment wizard (student details, contacts, scanned requirements) that carries the LRN between steps in the session and files each student's uploads in their own folder. Students check their status by LRN and get a QR code once approved. The registrar moves applicants from pending to approved to enrolled, closes the school year in one action, promotes or repeats returning students and prints a certificate of enrollment. Every student and registrar screen works from a 390 px phone up to a desktop monitor.",
    result: "My first freelance build: a whole school year, from application to certificate",
    stack: ["PHP", "MySQL", "JavaScript", "HTML", "CSS"],
    year: "2024",
    cover: { ground: "#262019", accent: "#9fd99a", device: "browser", frames: [8, 3, 6] },
    gallery: shots("tsis-enrollment", [
      { phone: true, role: "Student", title: "Home", text: "The school's landing page and the way in to enrollment." },
      { phone: true, role: "Student", title: "Sign in as", text: "One screen splits students from the registrar." },
      { phone: true, role: "Student", title: "New or returning", text: "Returning students check their status; new students start the enrollment form." },
      { phone: true, role: "Student", title: "Enrollment form", text: "LRN, name, birthday and grade level; the age fills in from the birthday." },
      { phone: true, role: "Student", title: "Contacts", text: "Address, phone, email and a guardian to reach, saved against the LRN from the step before." },
      { phone: true, role: "Student", title: "Requirements", text: "Photo, Form 137, Form 138, good moral and birth certificate, uploaded into the student's own folder." },
      { phone: true, role: "Student", title: "Check status", text: "Search by LRN to see the application; an approved student gets a QR code to show the registrar." },
      { phone: true, role: "Registrar", title: "Admin menu", text: "Pending, approved, enrolled and un-enrolled students, one list each." },
      { phone: true, role: "Registrar", title: "Pending", text: "Each new application with its details and uploaded documents, approved or declined in one click." },
      { phone: true, role: "Registrar", title: "Approved", text: "Approved students, searchable by LRN, waiting to be marked enrolled." },
      { phone: true, role: "Registrar", title: "Enrolled", text: "This year's enrolled students, with certificate printing and an end-of-school-year reset." },
      { phone: true, role: "Registrar", title: "Un-enrolled", text: "After the school year closes, each returning student is promoted a grade or repeats it." },
      { role: "Registrar", title: "Certificate", text: "A certificate of enrollment generated from the student's record, ready to sign and print." },
    ]),
  },
];

export const about = {
  text: "I'm a full-stack developer from Manila. I build the whole feature: the schema, the API, and an interface that works as well on a budget phone as on a wide monitor. Four years at a support desk is why I design screens that don't need one.",
  portrait: "/portrait.png",
  stack: [
    { group: "Frontend", items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "shadcn/ui"] },
    { group: "Backend & data", items: ["Supabase", "PostgreSQL", "Node.js", "REST APIs", "PHP & MySQL"] },
    { group: "Mobile", items: ["Expo", "React Native", "Mobile-first CSS"] },
    { group: "Workflow", items: ["Git & GitHub", "Agile sprints", "Vercel", "Claude Code"] },
  ],
  education: {
    degree: "BS Information Technology",
    school: "Global Reciprocal Colleges",
    place: "Caloocan City",
    dates: "2022 — 2026",
  },
};

export const experience = [
  {
    role: "Full-Stack Developer Intern",
    company: "Little Ark Foundation Inc.",
    dates: "Nov 2025 — Aug 2026",
    result:
      "Built responsive web and mobile features in Next.js, Expo and Supabase: auth and role-based access, donor booking, analytics dashboards and auto-generated reports, in sprints with stakeholders.",
  },
  {
    role: "IT Support Assistant",
    company: "Global Reciprocal Colleges",
    dates: "Jul 2022 — Jul 2026",
    result:
      "Set up and maintained 2 computer labs, repaired hardware, installed systems, and solved network, printer and access issues for faculty and staff.",
  },
  {
    role: "Service Crew",
    company: "McDonald's",
    dates: "Aug 2022 — Aug 2026",
    result:
      "Worked through university in a fast-paced store and handled first-line fixes on POS terminals and peripherals. Standout Performer, June 2025.",
  },
  {
    role: "Earlier roles",
    company: "Bench · Shopwise · Jollibee",
    dates: "Sep 2018 — Jul 2022",
    result: "Stock clerk, bagger and service crew: inventory, teamwork and customer service.",
  },
];

export const certificates = [
  {
    group: "Technical",
    items: [
      { title: "Learn React by Building the Simplest App from Scratch", issuer: "Udemy · Pierre Henry", date: "Apr 2026", file: "/certificates/udemy-react.jpg" },
      { title: "JavaScript, Bootstrap & PHP for Beginners", issuer: "Udemy · YouAccel Training", date: "Apr 2026", file: "/certificates/udemy-js-bootstrap-php.jpg" },
      { title: "Learn CSS for Beginners", issuer: "Udemy · YouAccel Training", date: "Apr 2026", file: "/certificates/udemy-css.jpg" },
    ],
  },
  {
    group: "Awards",
    items: [
      { title: "2nd Place, Programming Battle", issuer: "GRC College of Computer Studies", date: "Jun 2023", file: "/certificates/school-programming-battle.jpeg" },
      { title: "CCS Research Colloquium 2026 Presenter", issuer: "GRC College of Computer Studies", date: "Mar 2026", file: "/certificates/school-research-colloquium.jpg" },
      { title: "Champion, CCS Promotional Video Contest", issuer: "GRC College of Computer Studies", date: "Jun 2023", file: "/certificates/school-promo-video-champion.jpeg" },
      { title: "Breakthrough: Unleashing Your Potential 2026", issuer: "Global Reciprocal Colleges", date: "Mar 2026", file: "/certificates/school-breakthrough-2026.jpeg" },
    ],
  },
  {
    group: "Seminars",
    items: [
      { title: "Breaking into Tech: AWS Fundamentals & Technical Interviews", issuer: "GRC College of Computer Studies", date: "Feb 2026", file: "/certificates/seminar-aws-interviews.png" },
      { title: "What Minecraft Taught Me About Data Architecture", issuer: "GRC College of Computer Studies", date: "Feb 2026", file: "/certificates/seminar-minecraft-data.png" },
      { title: "From Student to Professional: Your First Year of Work", issuer: "GRC College of Computer Studies", date: "Feb 2026", file: "/certificates/seminar-student-to-professional.png" },
      { title: "AI Leveling: How AI Is Shaping IT Careers", issuer: "GRC College of Computer Studies", date: "Feb 2026", file: "/certificates/seminar-ai-leveling.png" },
    ],
  },
  {
    group: "Work recognition",
    items: [
      { title: "Standout Performer", issuer: "McDonald's (Golden Arches)", date: "Jun 2025", file: "/certificates/mcdo-standout-performer.jpeg" },
      { title: "Station Champion: Chicken McDo Master", issuer: "McDonald's (Golden Arches)", date: "Jun 2025", file: "/certificates/mcdo-chicken-mcdo-master.jpeg" },
      { title: "Station Champion: Service Sunshine", issuer: "McDonald's (Golden Arches)", date: "Sep 2023", file: "/certificates/mcdo-service-sunshine.jpeg" },
    ],
  },
];

// How the work gets built. Each line is backed by a project above or the résumé.
export const practices = [
  { title: "Mobile-first, every time", text: "Layouts start at a 320 px phone and grow. Drag the frame above to check this one." },
  { title: "Component-driven UI", text: "Reusable components with shadcn/ui and Tailwind, shared across web dashboards and screens." },
  { title: "Typed end to end", text: "TypeScript from the Supabase schema to the button that saves the form." },
  { title: "Roles and auth built in", text: "Role-based access in BloodNetwork, Smart POS and the car rental system, not bolted on later." },
  { title: "Git and sprints", text: "Version control on everything and Agile sprints with an NPO team and its stakeholders." },
  { title: "AI-assisted, human-reviewed", text: "Claude Code and Cursor to move faster; every change still read and run before it ships." },
];

// The GitHub history, year by year: proof of the climb, not just the summit.
const gh = (repo: string) => `https://github.com/Jay-Scripts/${repo}`;
export const journey = [
  {
    year: "2024",
    title: "One POS, nine versions",
    text: "A milk-tea shop point of sale in plain HTML, CSS and JavaScript, rebuilt version after version from August to October.",
    stack: ["HTML", "CSS", "JavaScript", "Dart"],
    repos: [
      { name: "BIG-BREW-V3.3", href: gh("BIG-BREW-V3.3") },
      { name: "BBPOS-V5", href: gh("BBPOS-V5") },
    ],
  },
  {
    year: "2025",
    title: "Databases, roles, real users",
    text: "The POS grew into the Smart POS capstone, plus a freelance car rental system and a QR library inventory, all on PHP and MySQL.",
    stack: ["PHP", "MySQL", "Tailwind CSS", "Chart.js"],
    repos: [
      { name: "SMART-POSV1", href: gh("SMART-POSV1") },
      { name: "CAPSTONE-SMART-POS", href: gh("CAPSTONE-SMART-POS") },
      { name: "LIBRARY-INVENTORY-SYSTEM", href: gh("LIBRARY-INVENTORY-SYSTEM") },
    ],
  },
  {
    year: "2026",
    title: "Typed, component-driven, shipped",
    text: "TypeScript, Next.js and Supabase in a real product: BloodNetwork.net on web and mobile, the LAF site rebuild, and this portfolio.",
    stack: ["TypeScript", "Next.js", "Supabase", "Expo"],
    repos: [
      { name: "LAF-Website-Modernization", href: gh("LAF-Website-Modernization") },
      { name: "My-Website-Portfolio", href: gh("My-Website-Portfolio") },
    ],
  },
];
