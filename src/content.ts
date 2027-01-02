// Every word on the site lives here, and the SEO metadata reads from it too.
// Sources: résumé (public/resume.pdf), v1 site (cornelio-portfolio.vercel.app), github.com/Jay-Scripts.

// GitHub Pages serves the site under /<repo>. next/link adds that by itself; images, videos and files don't.
const asset = (path: string) => (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + path;

export const site = {
  name: "Cornelio A. Gatbonton Jr",
  // How the name breaks in the hero headline.
  nameLines: ["Cornelio A.", "Gatbonton Jr"],
  role: "Full-Stack Software Engineer",
  // Deployed address, no trailing slash. Canonical URL, sitemap and social cards use it.
  url: "https://jay-scripts.github.io/My-Website-Portfolio-v2",
  location: "Manila, PH",
  year: "2026",
  // The hero's two sentences: the role on its own line, then what it means in practice.
  pitch: {
    role: "Full-stack software engineer in Manila.",
    text: "I design and build responsive web and mobile apps, from the UI/UX to the database.",
  },
  // ~155 characters, shown under the name in Google results.
  description:
    "Cornelio Gatbonton Jr, full-stack software engineer in Manila building responsive web and mobile apps with Next.js, React, TypeScript and Supabase.",
  email: "corneliogatbontonjr21@gmail.com",
  resume: asset("/resume.pdf"),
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
    "Playwright",
    "Responsive web design",
    "REST APIs",
  ],
};

// The letter in Contact (contact-letter.tsx): what the visitor may want, and what it says once their email app has it.
export const contact = {
  title: "Hiring? The letter is half written.",
  text: "Fill in the blanks and it opens in your email, ready to send.",
  role: "full-stack engineer",
  asks: ["set up a call", "send you the details", "ask about your work"],
  sent: "Your email app should be open. If it is not, copy the letter instead.",
};

// The flight a visitor takes to the email, GitHub, LinkedIn or résumé (link-flight.tsx). `stuck` shows when no email app came up.
export const flight = {
  opening: {
    email: "Opening your email",
    github: "Opening GitHub",
    linkedin: "Opening LinkedIn",
    view: "Opening the résumé",
    download: "Downloading the résumé",
  },
  stuck: "Your email app is not open yet.",
  open: "Open email",
  back: "Back to the page",
};

// `mobile`: the same screen captured on a 390 px phone, shown beside the desktop one.
// `access`: every role that can open the module (role-based apps); the gallery filters by it. Defaults to `role`.
export type Module = { src: string; mobile?: string; role: string; access?: string[]; title: string; text: string };

export type Cover = {
  // The Work cover's fixed colours, the same in light and dark theme (like a printed cover).
  ground: string;
  accent: string;
  // browser: stacked app windows; phone: three handsets.
  device: "browser" | "phone";
  // The label's first line, before the year; defaults to "Web app" or "Mobile app" from the device.
  label?: string;
  // Indexes into the gallery shown on the Work cover.
  frames?: number[];
  // The light cover.webp throws into the room when the hero projects it.
  glow: string;
};

/** The cover picture in the hero's slide show and on the climb, drawn from the system's own screens by scripts/covers.mjs. `small` is 240 px wide, for the projector's tray. */
export const coverSrc = (slug: string, small = false) => asset(`/projects/${slug}/cover${small ? "-small" : ""}.webp`);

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
  // Walkthrough: a file in /public/videos or a YouTube embed address ending in ?rel=0. Loads when its pop-up opens.
  video?: string;
  // The Work cover says "Preview coming soon" and its gallery stays shut. Remove it to show the screens again.
  soon?: true;
};

// `phone: true` adds the "-mobile" capture of the same screen.
const shots = (slug: string, items: (Omit<Module, "src" | "mobile"> & { phone?: boolean })[]): Module[] =>
  items.map(({ phone, ...m }, i) => {
    const base = asset(`/projects/${slug}/${slug}-${String(i + 1).padStart(2, "0")}`);
    return { ...m, src: `${base}.webp`, ...(phone && { mobile: `${base}-mobile.webp` }) };
  });

// In the order the hero shows them.
export const projects: Project[] = [
  {
    slug: "bloodnetwork-web",
    title: "BloodNetwork.net",
    kind: "Little Ark Foundation",
    problem: "Blood banks needed one record of every unit, from the donor's screening to the patient's transfusion, shared by every staff role.",
    built:
      "A multi-tenant blood-bank system in Next.js and Supabase, built with a small team: donor registration and eligibility, health screening, collection, component processing, barcoded inventory with expiry alerts, hospital requests with crossmatching, billing and transfusion records. Admins build staff sub-roles from permission keys (Medical Doctor, MBD Nurse, Phlebotomist, BloodBank Staff and more), a request proxy checks them on every route, every change lands in a tenant-scoped audit log, and every screen works from a 390 px phone up to a desktop monitor.",
    result: "Donor to transfusion in one system, live at bloodnetwork.net",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS", "Vitest & Playwright"],
    year: "2026",
    href: "https://www.bloodnetwork.net/",
    cover: { ground: "#2b0b10", accent: "#ff9b9b", device: "browser", frames: [0, 6, 11], glow: "#d8232c" },
    soon: true,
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
    slug: "laf",
    title: "LAF Website Modernization",
    kind: "Little Ark Foundation",
    problem: "The foundation's WordPress site was slow, hard to maintain and could not take donations online.",
    built:
      "A rebuild in Next.js and TypeScript with online giving through PayPal and Xendit (one-time, monthly and annual), payment webhooks stored in Postgres, a contact form sent through Resend, a live Facebook feed and impact numbers read from a Google Sheet. Every page works from a 390 px phone up to a desktop monitor.",
    result: "WordPress replaced by a Next.js site that takes donations, live at littlearkfoundation.org",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "PayPal & Xendit"],
    year: "2026",
    href: "https://www.littlearkfoundation.org/",
    cover: { ground: "#0f2a1d", accent: "#9fe8bf", device: "browser", label: "Website", glow: "#1f9be8" },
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
    slug: "bloodnetwork",
    title: "BloodNetwork.net Donor App",
    kind: "Little Ark Foundation",
    problem: "Blood donors had no simple way to book donation events or see their own history on a phone.",
    built:
      "An Expo React Native app on the same Supabase backend as the BloodNetwork.net web system: donor sign-in, blood drive booking, a health questionnaire, step-by-step donation progress, donation history, milestone badges and shareable donation photos, in light and dark themes.",
    result: "The donor side of BloodNetwork.net, in production with a real NPO",
    stack: ["Expo React Native", "TypeScript", "Supabase", "PostgreSQL"],
    year: "2026",
    cover: { ground: "#4a0d12", accent: "#ff8a8a", device: "phone", frames: [2, 1, 4], glow: "#c3283c" },
    gallery: shots("bloodnetwork", [
      { role: "Donor", title: "Sign in", text: "Donors sign in with email and password or with Google." },
      { role: "Donor", title: "Home", text: "Blood type, units donated and the next booked drive, with the one step to do before it." },
      { role: "Donor", title: "Events", text: "Upcoming blood drives filtered by day, city and hospital, with requirements and open slots. Donors register here." },
      { role: "Donor", title: "Donations", text: "Lifetime units, patients helped and every visit, flowing from one drop into the donor's next drive." },
      { role: "Donor", title: "Badges", text: "Milestones for units donated, lives saved and special moments, with progress to the next one." },
      { role: "Donor", title: "Donation journey", text: "Five stops from registration to blood collection, showing the donor which one they are at." },
      { role: "Donor", title: "Health questionnaire", text: "The hospital's medical checklist, open from the day before the drive. The server works out eligibility from the answers." },
      { role: "Donor", title: "My BNN Moment", text: "Donors frame a donation photo and share it to get friends to sign up." },
      { role: "Donor", title: "Our impact", text: "Network totals for units, donors and drives, with supply by blood type. The figures here are sample data." },
      { role: "Donor", title: "Why donate blood?", text: "What happens in a one-hour visit, and answers to common questions." },
      { role: "Donor", title: "Profile", text: "Personal, contact, emergency and address details, each on its own plaster. The donor shown is made up." },
      { role: "Donor", title: "Settings", text: "Day and night themes, blood drive reminders and signed-in devices." },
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
    cover: { ground: "#2a1b12", accent: "#f3c58f", device: "browser", frames: [18, 34, 0], glow: "#27a552" },
    video: "https://www.youtube-nocookie.com/embed/VxaRG_Mjj7c?rel=0",
    gallery: shots("smart-pos", [
      { role: "Manager", title: "Overview", text: "Daily sales, transactions and products sold, with the sales trend, payment methods, top sellers and order sources." },
      { role: "Manager", title: "Register staff", text: "A new staff member gets a name and one or more roles: Barista, Cashier or Manager." },
      { role: "Manager", title: "Staff roles", text: "Managers give each staff member one or more roles, and each station's login checks for its role." },
      { role: "Manager", title: "Staff status", text: "Any staff account can be set active or inactive from one form." },
      { role: "Manager", title: "Staff logs", text: "Every staff login with the role used and the time, searchable by name." },
      { role: "Manager", title: "Add product", text: "A new drink with its category, a price per size, a photo, its ingredient recipe and opening stock." },
      { role: "Manager", title: "Adjust prices", text: "Medio and grande prices for every drink, grouped by category, with each drink switched on or off." },
      { role: "Manager", title: "Product analytics", text: "Units sold per category and per drink, and which add-ons sell most." },
      { role: "Manager", title: "Sales reports", text: "Daily cashier reports, weekly and monthly summaries, and receipt reprints." },
      { role: "Manager", title: "Refund", text: "A refund is linked to its transaction ID and logged with a reason." },
      { role: "Manager", title: "Log waste", text: "Wasted drinks are logged against a transaction with a reason, such as a wrong order or an expired item." },
      { role: "Manager", title: "Stock reports", text: "The staff's Excel stock count is uploaded and compared with stock on record to build a variance report." },
      { role: "Manager", title: "Stock control", text: "Ingredients and add-ons with quantity and expiry status, plus restock, edit and delete." },
      { role: "Manager", title: "Stock alerts", text: "Items that are out of stock, expired or close to expiry, flagged in one list." },
      { role: "Manager", title: "Stock history", text: "Every stock change is logged, including the automatic FIFO deductions made by each order." },
      { role: "Manager", title: "Satisfaction dashboard", text: "Average ratings for staff, product, cleanliness and speed, and today's overall score." },
      { role: "Manager", title: "Customer feedback", text: "Every rating by transaction, with the score for each question." },
      { role: "Manager", title: "Discounts", text: "Every senior citizen and PWD discount given, with the amount and the date." },
      { role: "Kiosk", title: "Self-service menu", text: "Customers browse drinks by category and build their own order without queuing at the counter." },
      { role: "Kiosk", title: "Drink builder", text: "Each drink takes a size, add-ons, ice and sugar level, and the price updates with every option." },
      { role: "Kiosk", title: "Order placed", text: "The order is saved as a kiosk transaction and its number is shown to the customer." },
      { role: "Kiosk", title: "Order slip", text: "A printed slip with a QR code and barcode, which the customer pays for at the counter." },
      { role: "Cashier", title: "Milk tea", text: "The cashier's menu opens on milk tea, with the current order on the right." },
      { role: "Cashier", title: "Fruit tea", text: "Every category is one tap away, so the cashier never leaves the order screen." },
      { role: "Cashier", title: "Hot brew", text: "Hot drinks have their own tab, ordered the same way as the rest of the menu." },
      { role: "Cashier", title: "Iced coffee", text: "Iced coffees, each opening the same size and add-on picker." },
      { role: "Cashier", title: "Praf", text: "The blended Praf drinks, with their own sizes and add-ons." },
      { role: "Cashier", title: "Promos", text: "Promo drinks at their fixed promo prices, kept apart from the regular menu." },
      { role: "Cashier", title: "Brosty", text: "The Brosty line, the last of the menu's seven categories." },
      { role: "Cashier", title: "Recall order", text: "A kiosk order is loaded by scanning its slip or typing its number, then paid at the counter." },
      { role: "Cashier", title: "Drink builder", text: "Size, add-ons, ice and sugar level for each drink, with the total updated as options change." },
      { role: "Cashier", title: "Current order", text: "Each line can be edited or removed before the cashier moves to checkout." },
      { role: "Cashier", title: "Payment", text: "The cashier takes cash or e-payment on a keypad, applies discounts once a manager approves them, and sees the change due." },
      { role: "Cashier", title: "Receipt", text: "A printed receipt with the VAT breakdown and a QR code that leads to the rating form." },
      { role: "Barista", title: "Order queue", text: "Live tickets for every paid order. The barista marks each one served as it leaves the bar." },
      { role: "Barista", title: "Serve order", text: "Serving asks for confirmation, then moves the number to Now serving on the customer display." },
      { role: "Customer display", title: "Now serving", text: "A screen in the store shows which order numbers are being prepared and which are ready." },
      { role: "Customer display", title: "Pickup scan", text: "Staff scan the pick slip's QR code to mark an order completed when the customer collects it." },
      { role: "Customer", title: "Rating", text: "Customers rate staff attitude, order accuracy, cleanliness and speed from their phone." },
    ]),
  },
  {
    slug: "car-rental",
    title: "Car Rental System",
    kind: "Freelance project",
    problem: "Bookings, vehicles and payments were tracked apart, so rental records clashed.",
    built:
      "Role-based system for customers, admins and rental agents with live vehicle availability, an admin analytics dashboard and email confirmations through PHPMailer.",
    result: "Three role-based apps sharing one booking lifecycle",
    stack: ["PHP", "MySQL", "JavaScript", "Tailwind CSS", "PHPMailer", "Dompdf"],
    year: "2025",
    cover: { ground: "#13212b", accent: "#f2996b", device: "browser", frames: [0, 3, 14], glow: "#b9604e" },
    video: "https://www.youtube-nocookie.com/embed/grvAROVZjJE?rel=0",
    gallery: shots("car-rental", [
      { role: "Customer", title: "Landing page", text: "The public site where customers learn about the service and start a booking." },
      { role: "Customer", title: "Create account", text: "Sign-up takes contact details, a birthdate and an uploaded ID, and the account waits for an admin to approve it." },
      { role: "Customer", title: "Log in", text: "Customers sign in with the email and password they registered with." },
      { role: "Customer", title: "Book a vehicle", text: "Pick pickup and drop-off dates, then choose from the cars that are actually free." },
      { role: "Customer", title: "Terms and conditions", text: "Customers accept the rental terms on fuel, extra hours, no-shows, cleaning and damage before booking." },
      { role: "Customer", title: "Confirm reservation", text: "A summary of the car, dates and total cost before the booking is placed." },
      { role: "Customer", title: "My bookings", text: "Every booking with its dates, price, status and invoice." },
      { role: "Customer", title: "Pending bookings", text: "A booking waits here until it is paid or cancelled." },
      { role: "Customer", title: "Pay by QR", text: "Pending bookings are paid through a GCash QR code; the total includes a ₱1,000 deposit." },
      { role: "Customer", title: "Account", text: "Customers update their name, phone, address and password. Contact details are blurred here." },
      { role: "Customer", title: "Help and FAQs", text: "Answers on booking, extending, late returns, payment and deposits." },
      { role: "Customer", title: "About", text: "What the company offers and why customers rent from it." },
      { role: "Customer", title: "Contact", text: "Address, email and phone, with a form to send a message." },
      { role: "Customer", title: "Privacy policy", text: "What customer data is collected, how it is used and the customer's rights over it." },
      { role: "Admin", title: "Dashboard", text: "Active reservations, available cars, monthly income and the most-rented cars." },
      { role: "Admin", title: "Fleet", text: "Every vehicle with its live status, plus add, edit and delete for the fleet." },
      { role: "Admin", title: "Add car", text: "A new car with its name, colour, capacity, daily price, plate number and photo." },
      { role: "Admin", title: "Edit car", text: "Any car's details and daily price, edited in place." },
      { role: "Admin", title: "Delete car", text: "Removing a car from the fleet asks for confirmation first." },
      { role: "Admin", title: "Reservations", text: "Every booking with customer, car, trip, dates, price and status, searchable." },
      { role: "Admin", title: "Reports", text: "Penalty, maintenance and monthly sales reports, ready to print." },
      { role: "Admin", title: "Accounts approval", text: "New customer accounts stay inactive until an admin checks the uploaded ID and sets them active or declines them." },
      { role: "Admin", title: "Booking logs", text: "Every booking status change, from which status to which, and whether a user or the system made it." },
      { role: "Admin", title: "Active accounts", text: "Every approved account with its contact details and the ID it was verified with." },
      { role: "Admin", title: "Booking verification", text: "The admin checks each new booking and its payment receipt before approving it." },
      { role: "Rental agent", title: "Dashboard", text: "How many cars are due for pickup, out on rent and waiting for inspection." },
      { role: "Rental agent", title: "Pickup", text: "On pickup day the agent hands over the car and marks the booking as ongoing." },
      { role: "Rental agent", title: "Mark as ongoing", text: "Handing over a car takes a status note and a photo of its condition." },
      { role: "Rental agent", title: "Return check", text: "Returned cars wait here for the agent's exterior check." },
      { role: "Rental agent", title: "Inspection", text: "The agent records notes, any penalty and photo proof of the car's condition." },
      { role: "Rental agent", title: "Penalty payments", text: "Penalties from inspections, marked paid once the customer settles them." },
      { role: "Rental agent", title: "Turnover", text: "Cars under maintenance, returned to the fleet when done or marked as salvage." },
    ]),
  },
  {
    slug: "portfolio-v1",
    title: "Portfolio v1",
    kind: "Personal project",
    problem: "My projects, certificates and experience sat in separate places, with no single page a recruiter could open on a phone.",
    built:
      "A mobile-first site in Next.js and TypeScript, laid out for a 390 px phone and then opened up for desktop: the menu becomes a full navigation bar, two-column cards become rows, and stacked project cards sit beside their previews. Project screens, flowcharts and certificates open in place, so visitors never leave the page. It has light and dark themes and a Ctrl + K search.",
    result: "The first version of this site, designed for the phone first",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "Framer Motion"],
    year: "2026",
    href: "https://github.com/Jay-Scripts/My-Website-Portfolio",
    cover: { ground: "#101a3a", accent: "#a9c1ff", device: "browser", label: "Website", frames: [0, 7, 1], glow: "#3f66ff" },
    gallery: shots("portfolio-v1", [
      { phone: true, role: "Visitor", title: "Home", text: "On a phone the portrait comes first and the buttons run full width; on desktop the name and portrait sit side by side." },
      { phone: true, role: "Visitor", title: "Dark theme and menu", text: "The second theme is one tap away. The seven links in the desktop bar fold into a menu on a phone." },
      { role: "Visitor", title: "Quick search", text: "Ctrl + K opens a search over every section, project and certificate." },
      { phone: true, role: "Visitor", title: "Services", text: "Five areas of work, two to a row on a phone and all five in one row on desktop." },
      { phone: true, role: "Visitor", title: "About", text: "Background and goals in two cards that stay side by side at every width." },
      { phone: true, role: "Visitor", title: "Skills", text: "Tools in five groups, each a row of its own that scrolls sideways." },
      { phone: true, role: "Visitor", title: "Skill group", text: "Tapping a group opens all its tools in one grid, so nobody has to scroll the row to see them." },
      { phone: true, role: "Visitor", title: "Projects", text: "Projects filtered by type. The preview stacks above the details on a phone and sits beside them on desktop." },
      { phone: true, role: "Visitor", title: "Project screens", text: "Each system's real screens in a viewer, grouped by module." },
      { phone: true, role: "Visitor", title: "Flowcharts", text: "The Smart POS system flowcharts, eight diagrams with zoom and full screen." },
      { phone: true, role: "Visitor", title: "Experience", text: "A timeline of jobs. Desktop shows a reel of photos beside each one; a phone keeps them behind a button." },
      { phone: true, role: "Visitor", title: "Certificates", text: "Fourteen certificates, filtered by type, two to a row on a phone and three on desktop." },
      { phone: true, role: "Visitor", title: "Certificate preview", text: "Each certificate opens in place with its date, issuer and credential ID." },
      { phone: true, role: "Visitor", title: "Contact", text: "LinkedIn, GitHub, email and the résumé, each a full-width button that is easy to tap." },
    ]),
  },
  {
    slug: "school-queue",
    title: "School Queueing System",
    kind: "Global Reciprocal Colleges",
    problem: "Students waited in long, unordered lines at the registrar, cashier, admission and student affairs offices with no idea when they would be served.",
    built:
      "A queueing system with a visitor kiosk, a clerk window that calls the next number, and a now-serving display with a chime. Each department has its own line that starts again at 1 every day; the kiosk takes a database lock before it gives out a number, so two students never get the same one. Super-admins manage departments, windows, staff accounts and filterable reports with Excel export.",
    result: "Four offices, each with its own live line, from kiosk to display",
    stack: ["PHP", "MySQL", "JavaScript", "Tailwind CSS"],
    year: "2025",
    cover: { ground: "#24261b", accent: "#e9d68c", device: "browser", frames: [4, 3, 8], glow: "#7d7462" },
    video: "https://www.youtube-nocookie.com/embed/77rdua0QfbI?rel=0",
    gallery: shots("school-queue", [
      { role: "Visitor", title: "Kiosk", text: "The welcome screen students see before they join a queue." },
      { role: "Visitor", title: "Choose department", text: "Registrar, Cashier or Admission, read from the departments the admin set up." },
      { role: "Visitor", title: "Ticket", text: "The student's number in that department's line, given out the moment they pick it." },
      { role: "Clerk", title: "Service window", text: "The clerk starts a session, then moves to the next student waiting or calls the current number again." },
      { role: "Display", title: "Now serving", text: "A screen in the office shows each window's current number, refreshes every second and chimes on a call." },
      { role: "Admin", title: "Windows", text: "Every service window with its department and the clerk assigned to it." },
      { role: "Admin", title: "Departments", text: "Offices with their ticket batch size and the image shown on the kiosk." },
      { role: "Admin", title: "Staff accounts", text: "Super-admin and clerk accounts with hashed passwords, a department and an active status." },
      { role: "Admin", title: "Reports", text: "Every ticket, waiting or served, filterable by window, batch, date and department, with Excel export." },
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
    cover: { ground: "#262019", accent: "#9fd99a", device: "browser", frames: [8, 3, 6], glow: "#3d9a42" },
    video: "https://www.youtube-nocookie.com/embed/sjbkBwjbNRQ?rel=0",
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
  {
    slug: "big-brew",
    title: "Big Brew POS",
    kind: "Personal project",
    problem: "A milk-tea counter sells dozens of drinks in two sizes, so the cashier needs every one of them a tap or two away.",
    built:
      "A counter screen in plain HTML, CSS and JavaScript: six drink categories with photo buttons, a medium and grande switch, prices shown or hidden, and a running order list where any line can be removed. I rebuilt it version after version in 2024, and the last one with code also fits a phone.",
    result: "The first counter, and the start of what became Smart POS",
    stack: ["HTML", "CSS", "JavaScript"],
    year: "2024",
    cover: { ground: "#331800", accent: "#ffb35c", device: "browser", frames: [0, 1, 6], glow: "#d97b1e" },
    gallery: shots("big-brew", [
      { phone: true, role: "Cashier", title: "Main menu", text: "Six drink categories as photo buttons, three to a row on desktop and two on a phone." },
      { phone: true, role: "Cashier", title: "Milk tea", text: "Tapping a drink adds it to the order with its size and price. The first button switches between medium and grande." },
      { phone: true, role: "Cashier", title: "Fruit tea", text: "The fruit teas by photo, with the same buttons and order list in the same place." },
      { phone: true, role: "Cashier", title: "Hot brew", text: "Hot drinks with names and prices switched on by the price button." },
      { phone: true, role: "Cashier", title: "Iced coffee", text: "The iced coffee line, each drink recognisable from its photo." },
      { phone: true, role: "Cashier", title: "Praff", text: "The blended Praff drinks on the same layout." },
      { phone: true, role: "Cashier", title: "Promos", text: "Promo drinks, with the price printed on each photo." },
      { phone: true, role: "Cashier", title: "Log in", text: "The way in to the counter, with a box to tick to see the password." },
    ]),
  },
];

export const about = {
  text: "Hi, I'm Cornelio, a full-stack software engineer from Manila. I specialize in responsive web apps with clean, easy-to-use UI/UX, shaped by years of using different systems at work. I also use AI tools in my daily work to build faster, while the design decisions and final checks stay with me.",
  portrait: asset("/portrait.webp"),
  stackTitle: "The stack I keep reaching for",
  stack: [
    // Only what a shipped project uses (see each project's `stack`).
    {
      group: "Frontend",
      items: ["TypeScript", "JavaScript", "React", "Next.js", "Expo React Native", "Tailwind CSS", "shadcn/ui", "HTML & CSS", "Chart.js & Recharts"],
    },
    {
      group: "Backend",
      items: ["Node.js", "PHP", "REST APIs", "Supabase Auth", "Role-based access", "PayPal & Xendit", "Resend & PHPMailer", "Dompdf"],
    },
    { group: "Database", items: ["PostgreSQL", "Supabase", "MySQL", "Schema design"] },
    {
      group: "Tools",
      items: ["Git & GitHub", "VS Code", "Vercel", "Vitest & Playwright", "ESLint & Prettier", "Android Studio", "Claude Code", "Codex", "Agile sprints"],
    },
  ],
  education: {
    degree: "BS Information Technology",
    school: "Global Reciprocal Colleges",
    place: "Caloocan City",
    dates: "2022 — 2026",
  },
};

export type Tool = { name: string; used: { slug: string; title: string }[] };

// "Resend & PHPMailer" counts where a project lists either one. Next.js and Expo are React.
const uses = (tool: string, listed: string) =>
  [tool, ...tool.split(" & ")].includes(listed) || (tool === "React" && ["Next.js", "Expo React Native"].includes(listed));

/** The stack with the projects each tool is in, read from the projects' own lists. */
export const stack = about.stack.map(({ group, items }) => ({
  group,
  tools: items.map((name): Tool => ({
    name,
    used: projects.filter((p) => p.stack.some((s) => uses(name, s))).map(({ slug, title }) => ({ slug, title })),
  })),
}));

export const experienceTitle = "I worked the counter before I wrote the code";

// Months as YYYY-MM; no `to` means the job is current. `better` is what this job added to the one before.
const jobs: { role: string; company: string; from: string; to?: string; text: string; better: string }[] = [
  {
    role: "Service Crew",
    company: "Jollibee",
    from: "2018-09",
    to: "2019-09",
    text: "At the cashier most days, taking orders and talking with customers.",
    better: "Learned to listen.",
  },
  {
    role: "Bagger",
    company: "Shopwise",
    from: "2020-06",
    to: "2020-11",
    text: "Bagging at checkout, and seeing how a supermarket keeps stock.",
    better: "Learned to solve problems.",
  },
  {
    role: "Stock Clerk",
    company: "Bench",
    from: "2021-06",
    to: "2022-07",
    text: "Ordering and tracking stock, and looking after the computers.",
    better: "Learned how stock moves.",
  },
  {
    role: "Service Crew",
    company: "McDonald's",
    from: "2022-08",
    to: "2026-10",
    text: "Every order, from the kiosk to the kitchen.",
    better: "Learned how a store runs.",
  },
  {
    role: "Software Developer & IT Support",
    company: "Global Reciprocal Colleges",
    from: "2022-07",
    to: "2026-07",
    text: "Its queueing system, and two new labs.",
    better: "Started building.",
  },
  {
    role: "Software Developer",
    company: "Freelance",
    from: "2024-07",
    text: "An enrollment system first, then one for car rentals.",
    better: "Clients of my own.",
  },
  {
    role: "Developer Intern",
    company: "Little Ark Foundation",
    from: "2025-11",
    to: "2026-04",
    text: "700+ software tests, and building features two months in.",
    better: "Earned a bigger role.",
  },
  {
    role: "Software Engineer",
    company: "Little Ark Foundation",
    from: "2026-04",
    text: "A system that follows blood from donor to patient.",
    better: "All of it, in one job.",
  },
];

const monthNumber = (d: Date) => d.getUTCFullYear() * 12 + d.getUTCMonth();
/** `months`: how long the job lasted; the current one counts up to the day the site was built. */
export const experience = jobs.map((job) => ({
  ...job,
  months: monthNumber(job.to ? new Date(job.to) : new Date()) - monthNumber(new Date(job.from)) + 1,
}));
export type Job = (typeof experience)[number];

export const certificatesTitle = "Framed, every one of them";
// In the order they hang on the wall (certificate-wall.tsx). `label` is the short name under the frame.
export const certificates = [
  { label: "React", title: "Learn React by Building the Simplest App from Scratch", issuer: "Udemy, Pierre Henry", date: "Apr 2026", file: "/certificates/udemy-react.webp", width: 1600, height: 1190 },
  { label: "Standout performer", title: "Standout Performer", issuer: "McDonald's (Golden Arches)", date: "Jun 2025", file: "/certificates/mcdo-standout-performer.webp", width: 1210, height: 1600 },
  { label: "AI and IT careers", title: "AI Leveling: How AI Is Shaping IT Careers", issuer: "GRC College of Computer Studies", date: "Feb 2026", file: "/certificates/seminar-ai-leveling.webp", width: 1600, height: 1131 },
  { label: "Presented my capstone", title: "CCS Research Colloquium 2026 Presenter", issuer: "GRC College of Computer Studies", date: "Mar 2026", file: "/certificates/school-research-colloquium.webp", width: 1600, height: 1142 },
  { label: "2nd place, programming battle", title: "2nd Place, Programming Battle", issuer: "GRC College of Computer Studies", date: "Jun 2023", file: "/certificates/school-programming-battle.webp", width: 1120, height: 1600 },
  { label: "Champion, promo video contest", title: "Champion, CCS Promotional Video Contest", issuer: "GRC College of Computer Studies", date: "Jun 2023", file: "/certificates/school-promo-video-champion.webp", width: 1141, height: 1600 },
  { label: "Breakthrough conference", title: "Breakthrough: Unleashing Your Potential 2026", issuer: "Global Reciprocal Colleges", date: "Mar 2026", file: "/certificates/school-breakthrough-2026.webp", width: 1600, height: 1219 },
  { label: "JavaScript, Bootstrap and PHP", title: "JavaScript, Bootstrap & PHP for Beginners", issuer: "Udemy, YouAccel Training", date: "Apr 2026", file: "/certificates/udemy-js-bootstrap-php.webp", width: 1600, height: 1190 },
  { label: "AWS and tech interviews", title: "Breaking into Tech: AWS Fundamentals & Technical Interviews", issuer: "GRC College of Computer Studies", date: "Feb 2026", file: "/certificates/seminar-aws-interviews.webp", width: 1600, height: 1131 },
  { label: "Data design, from Minecraft", title: "What Minecraft Taught Me About Data Architecture", issuer: "GRC College of Computer Studies", date: "Feb 2026", file: "/certificates/seminar-minecraft-data.webp", width: 1600, height: 1131 },
  { label: "Your first year of work", title: "From Student to Professional: Your First Year of Work", issuer: "GRC College of Computer Studies", date: "Feb 2026", file: "/certificates/seminar-student-to-professional.webp", width: 1600, height: 1131 },
  { label: "Chicken McDo master", title: "Station Champion: Chicken McDo Master", issuer: "McDonald's (Golden Arches)", date: "Jun 2025", file: "/certificates/mcdo-chicken-mcdo-master.webp", width: 1228, height: 1600 },
  { label: "Service sunshine", title: "Station Champion: Service Sunshine", issuer: "McDonald's (Golden Arches)", date: "Sep 2023", file: "/certificates/mcdo-service-sunshine.webp", width: 1262, height: 1600 },
  { label: "CSS", title: "Learn CSS for Beginners", issuer: "Udemy, YouAccel Training", date: "Apr 2026", file: "/certificates/udemy-css.webp", width: 1600, height: 1190 },
].map((c) => ({ ...c, file: asset(c.file) }));
export type Certificate = (typeof certificates)[number];

// The climb: what it all stands on, then what each project taught, in the order the owner chose.
export const journey = {
  ground: {
    year: "2022",
    title: "Showing up",
    text: "BS Information Technology, an IT support desk and a McDonald's counter, all begun in 2022 and carried together for four years. Everything I built stands on that.",
  },
  steps: [
    {
      year: "2024",
      title: "Getting a screen right",
      name: "Big Brew POS",
      text: "An ordering screen for a milk tea shop. It later grew into my capstone.",
      image: { src: coverSrc("big-brew"), alt: "Big Brew cover: its six drink menu buttons in a stack" },
    },
    {
      year: "2024",
      title: "Keeping records",
      name: "TSIS Enrollment",
      text: "Students enroll online, up to the printed certificate. My first freelance build.",
      image: { src: coverSrc("tsis-enrollment"), alt: "TSIS Enrollment cover: an enrollment certificate and a student's QR status" },
    },
    {
      year: "2025",
      title: "Keeping the line in order",
      name: "School Queueing",
      text: "Gives students a number and shows who is next, across four offices.",
      image: { src: coverSrc("school-queue"), alt: "School Queueing cover: a brochure with the ticket kiosk and the now-serving display" },
    },
    {
      year: "2025",
      title: "Serving both sides",
      name: "Car Rental",
      text: "Customers book an available car online, and the business tracks every booking.",
      image: { src: coverSrc("car-rental"), alt: "Car Rental cover: a booklet with the landing page and the fleet" },
    },
    {
      year: "2025",
      title: "Keeping everyone in sync",
      name: "Smart POS",
      text: "My capstone: cashier, barista and manager all see the same order right away.",
      image: { src: coverSrc("smart-pos"), alt: "Smart POS cover: a booklet with the kiosk menu, a barista ticket and the sales page" },
    },
    {
      year: "2026",
      title: "Starting from the phone",
      name: "Portfolio v1",
      text: "My projects and certificates on one page, designed for phones first.",
      image: { src: coverSrc("portfolio-v1"), alt: "Portfolio v1 cover: the home page on a phone, in front of the same page on desktop" },
    },
    {
      year: "2026",
      title: "Earning trust with real data",
      name: "Blood Network",
      text: "Follows every unit of blood from donor to patient, and warns staff before it expires.",
      image: { src: coverSrc("bloodnetwork-web"), alt: "BloodNetwork cover: a brochure with the dashboard and blood inventory" },
    },
    {
      year: "2026",
      title: "Fitting it in one hand",
      name: "Blood Network Donor App",
      text: "Donors book a blood drive, answer the health questions and follow their donations.",
      image: { src: coverSrc("bloodnetwork"), alt: "Donor App cover: three phones with badges, donations and a donor's profile" },
    },
    {
      year: "2026",
      title: "Giving an old site new life",
      name: "Little Ark Foundation",
      text: "Moved to modern tools, with a better design that fits any screen and is easier to find on Google.",
      image: { src: coverSrc("laf"), alt: "Little Ark cover: the foundation's site on a desktop and a phone" },
    },
  ],
};

const climbed = (p: Project) => journey.steps.findIndex((s) => s.image.src === coverSrc(p.slug));
/** The Work section's order: the climb from the top down, latest first. */
export const work = [...projects].sort((a, b) => climbed(b) - climbed(a));
