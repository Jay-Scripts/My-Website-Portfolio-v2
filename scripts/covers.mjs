// Draws the project covers from each system's real screens (public/projects) and writes public/projects/<slug>/cover.webp.
// Run: node scripts/covers.mjs [slug]   Needs Chrome (set CHROME if it is not in the default place) and internet for the fonts.
// After a change, clear .next/dev/cache/images so the dev server drops the old picture.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const projects = fileURLToPath(new URL("../public/projects/", import.meta.url));
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const P = pathToFileURL(projects).href;
// a crop (x,y,w,h in screenshot pixels) of a real screen, shown W wide
const S = (id, x, y, w, h, W, st = "", nw = 1600) => { const k = W / w, slug = id.replace(/-\d+(-mobile)?$/, ""); return `<div style="width:${W}px;height:${h * k}px;overflow:hidden;position:relative;${st}"><img src="${P}${slug}/${id}.webp" style="position:absolute;left:${-x * k}px;top:${-y * k}px;width:${nw * k}px"></div>`; };
const A = (x, y, st, h) => `<div style="position:absolute;left:${x}px;top:${y}px;${st}">${h}</div>`;
const X = (h, st = "") => `<div style="${st}">${h}</div>`;
const sh = "box-shadow:0 2px 4px rgb(0 0 0/.12),0 18px 30px -8px rgb(0 0 0/.28),0 50px 80px -20px rgb(0 0 0/.35);";
const c = {};

/* A printed trifold standing on a surface: three real panels, folded in 3D. */
const tri = (ground, panels, { ry = -18, a = 52, x = 150, y = 62, w = 222, h = 470, floor = "rgb(0 0 0/.35)" } = {}) => {
  const p = (i) => i > 2 ? "" : `<div style="position:absolute;${i ? "left:100%;top:0;" : ""}width:${w}px;height:${h}px;transform-origin:0 50%;transform:rotateY(${i ? (i % 2 ? a : -a) : 0}deg);transform-style:preserve-3d"><div style="position:absolute;inset:0;overflow:hidden;background:#fff">${panels[i]}<div style="position:absolute;inset:0;background:linear-gradient(90deg,${i % 2 ? "rgb(0 0 0/.34),rgb(0 0 0/.12) 30%,rgb(0 0 0/.05)" : "rgb(255 255 255/.10),rgb(255 255 255/0) 40%,rgb(0 0 0/.10)"})"></div></div>${p(i + 1)}</div>`;
  return `<div style="position:absolute;inset:0;background:${ground}"></div><div style="position:absolute;left:${x - 30}px;top:${y + h - 34}px;width:700px;height:80px;background:${floor};filter:blur(26px);border-radius:50%;transform:rotate(-1deg)"></div><div style="position:absolute;inset:0;perspective:1700px;perspective-origin:50% 42%;transform:scale(1.17);transform-origin:49% 50%"><div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotateY(${ry}deg);transform-style:preserve-3d">${p(0)}</div></div>`;
};
/* An open booklet seen from above: two pages with a gutter. */
const book = (ground, L, R, { r = -7, w = 350, h = 450, x = 90, y = 74 } = {}) => {
  const pg = (html, left) => `<div style="position:relative;width:${w}px;height:${h}px;overflow:hidden;background:#fff;border-radius:${left ? "3px 0 0 3px" : "0 3px 3px 0"}">${html}<div style="position:absolute;inset:0;background:linear-gradient(${left ? 270 : 90}deg,rgb(0 0 0/.42),rgb(0 0 0/.13) 5%,rgb(0 0 0/.03) 16%,rgb(255 255 255/.10) 30%,transparent 60%)"></div></div>`;
  return `<div style="position:absolute;inset:0;background:${ground}"></div><div style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${r}deg);display:flex;box-shadow:0 3px 0 #ddd,0 6px 0 #c9c9c9,0 30px 40px -8px rgb(0 0 0/.42),0 80px 90px -20px rgb(0 0 0/.45)">${pg(L, 1)}${pg(R, 0)}</div>`;
};

const seg = "font-family:'Segoe UI';";
c["bloodnetwork-web"] = () => tri("linear-gradient(170deg,#c4161d 0 74%,#a30f16 74%)", [
  X(`<div style="${seg}color:#fff;font-weight:700;font-size:35px;line-height:1;letter-spacing:-.04em">Blood<br>Network</div><div style="${seg}color:#ffd9db;font-size:14px;line-height:1.35;margin-top:12px">A blood bank,<br>donor to patient</div>` + A(24, 256, "", S("bloodnetwork-web-01", 1220, 330, 300, 230, 260, "border-radius:10px")), "position:absolute;inset:0;background:#7d0b12;padding:26px 24px"),
  S("bloodnetwork-web-01-mobile", 0, 0, 780, 1652, 222, "", 780), S("bloodnetwork-web-07-mobile", 0, 0, 780, 1652, 222, "", 780)]);

const br = "font-family:'Bricolage Grotesque';";
const phone = (id, w, st = "", y = 0) => `<div style="width:${w}px;background:#0b0d12;border-radius:${w * 0.15}px;padding:${w * 0.032}px;${st}box-shadow:inset 0 0 0 2px #3d4350,0 30px 50px -10px rgb(0 0 0/.5),0 70px 90px -30px rgb(0 0 0/.5)">${S(id, 0, y, 720, 1560 - y, w * 0.936, `border-radius:${w * 0.12}px`, 720)}</div>`;
c["bloodnetwork"] = () => X(A(0, 0, "width:880px;height:605px;background:linear-gradient(150deg,#e4232b,#b30f18)", "") + A(0, 300, "width:880px;height:305px;background:#0b2f6d", "") + A(34, 16, `${br}font-weight:800;font-size:164px;line-height:1.1;letter-spacing:-.06em;color:#fff;white-space:nowrap`, "Donor App") +
  A(66, 226, "transform:rotate(-8deg)", phone("bloodnetwork-05", 226)) + A(588, 226, "transform:rotate(8deg)", phone("bloodnetwork-11", 226)) + A(316, 150, "", phone("bloodnetwork-04", 250)), "position:absolute;inset:0");

c["smart-pos"] = () => book("linear-gradient(150deg,#2aa851,#15793a)", X(`<div style="font:800 82px/.9 Inter;letter-spacing:-.06em;color:#fff">Smart<br>POS</div><div style="font:500 19px/1.35 Inter;color:#c9d2e4;margin-top:18px">One order on five screens:<br>kiosk, cashier, barista,<br>manager and pickup.</div>` + A(28, 300, "", S("smart-pos-35", 404, 64, 396, 188, 292, "border-radius:12px")), "position:absolute;inset:0;background:#111827;padding:32px 30px"),
  S("smart-pos-19", 60, 60, 640, 500, 350) + S("smart-pos-01", 200, 0, 700, 560, 350, "border-top:8px solid #111827"), { r: -6 });

const inter = "font-family:Inter;";
c["car-rental"] = () => book("linear-gradient(150deg,#e79080,#c96a5b)", S("car-rental-01", 930, 385, 400, 515, 350) + `<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgb(16 24 34/.72),transparent 50%)"></div>` + A(28, 28, `${inter}font-weight:800;font-size:80px;line-height:.9;letter-spacing:-.06em;color:#fff`, "Car<br>Rental"), S("car-rental-04", 380, 425, 1040, 470, 640, "margin:22px 0 0 14px") + `<div style="border-top:6px solid #e79080;margin-top:0"></div>` + S("car-rental-15", 190, 180, 760, 330, 350), { r: 6, y: 70 });

const arc = "font-family:'Archivo';font-stretch:112%;font-weight:900;";
c["laf"] = () => X(A(0, 0, "width:880px;height:605px;background:linear-gradient(150deg,#28aef5,#0a66b5)", "") + A(36, 22, `${arc}font-size:134px;line-height:1;letter-spacing:-.05em;color:#fff;white-space:nowrap`, "Little Ark") + A(36, 188, `border-radius:14px;overflow:hidden;${sh}`, S("laf-08", 0, 40, 1600, 860, 800)) + A(626, 142, "", `<div style="width:226px;background:#0b0d12;border-radius:34px;padding:7px;${sh}">${S("laf-02-mobile", 0, 0, 780, 1688, 212, "border-radius:27px", 780)}</div>`), "position:absolute;inset:0");

c["portfolio-v1"] = () => X(A(0, 0, "width:880px;height:605px;background:linear-gradient(150deg,#2f62ff,#1636b8)", "") + A(330, 26, `${inter}font-weight:800;font-size:124px;line-height:1;letter-spacing:-.065em;color:#fff;white-space:nowrap`, "Portfolio") + A(250, 196, `border-radius:14px;overflow:hidden;${sh}`, S("portfolio-v1-01", 0, 0, 1600, 900, 860)) + A(42, 36, "", `<div style="width:270px;background:#0b0d12;border-radius:40px;padding:8px;${sh}">${S("portfolio-v1-01-mobile", 0, 0, 780, 1688, 254, "border-radius:32px", 780)}</div>`), "position:absolute;inset:0");

const cb = "font-family:'Caveat Brush';", at = "font-family:'Atkinson Hyperlegible';", red = "#b3101d";
const win = (n, num, w, h, fs, lift = "") => `<div style="width:${w}px;height:${h}px;background:#fff;border-radius:14px;border:3px dashed #c3c3c3;overflow:hidden;position:relative;${lift}"><div style="background:${red};color:#fff;${at}font-weight:700;font-size:${w * 0.078}px;text-align:center;padding:${w * 0.03}px">Window ${n}</div><div style="position:absolute;inset:${w * 0.1}px 0 0;display:flex;align-items:center;justify-content:center;${cb}color:${red};font-size:${fs}px;line-height:.8">${num}</div></div>`;
c["school-queue"] = () => tri(`linear-gradient(170deg,#ebe7df 0 75%,#d5cfc3 75%)`, [X(`<div style="${cb}color:#fff;font-size:52px;line-height:1">School<br>Queueing</div>` + A(22, 146, `${at}color:#ffd9d9;font-size:16px;line-height:1.35`, "Take a ticket.<br>Watch the screen.") + A(24, 236, "", win(2, 4, 174, 200, 190)), `position:absolute;inset:0;background:${red};padding:22px`), S("school-queue-01", 660, 370, 640, 430, 316, "margin-left:-60px") + X(`<div style="${cb}font-size:33px;line-height:1;color:#1d2a24">Global Reciprocal Colleges</div><div style="border:2px solid ${red};${at}font-size:15px;text-align:center;padding:12px;margin-top:24px">Get your ticket</div>`, "padding:26px 20px") + `<div style="position:absolute;left:0;right:0;bottom:0;height:16px;background:#7d5232"></div>`, X(`<div style="${cb}font-size:38px;line-height:1;color:#1d2a24;margin-bottom:16px">Now serving</div>` + win(1, 1, 182, 360, 270), "padding:26px 20px")]);

const pop = "font-family:Poppins;";
const cert = `<div style="width:600px;height:390px;background:#fff;position:relative;font-family:Arial;text-align:center;color:#222;${sh}">${A(26, 28, "", S("tsis-enrollment-13", 0, 0, 1, 1, 1))}<div style="position:absolute;left:34px;top:34px">${S("tsis-enrollment-01", 0, 0, 156, 156, 84, "border-radius:50%")}</div><div style="padding-top:42px;font-size:14px;line-height:1.35">Republic of the Philippines<br>Department of Education<br>Tandang Sora Integrated School</div><div style="font-weight:700;font-size:35px;margin:26px 0 16px">Certificate of Enrollment</div><div style="font-size:18px;line-height:1.55;padding:0 58px">This certifies that <b>Bea Cruz Villanueva</b>, with LRN <b>136512240014</b>, is officially enrolled in <b>Grade 8</b>.</div><div style="position:absolute;bottom:30px;left:70px;right:70px;display:flex;justify-content:space-between;font-size:15px"><span style="border-top:1.5px solid #333;width:170px;padding-top:6px">Registrar</span><span style="border-top:1.5px solid #333;width:170px;padding-top:6px">Principal</span></div></div>`;
c["tsis-enrollment"] = () => X(A(38, 24, `${pop}font-weight:700;font-size:98px;line-height:1.1;letter-spacing:-.05em;color:#fff;white-space:nowrap`, "TSIS Enrollment") + A(22, 216, "transform:rotate(-5deg)", cert) + A(588, 178, `width:264px;background:#262a27;border-radius:20px;padding:20px 22px;transform:rotate(6deg);${pop}color:#fff;${sh}`, `<div style="font-weight:600;font-size:18px;text-align:center">LRN 136512240019</div>${[["Name", "Carlo Aquino"], ["Grade level", "12"], ["Status", "Approved"]].map(([a, b]) => `<div style="display:flex;justify-content:space-between;border-bottom:1px solid #555;padding:8px 0;font-size:15px"><span style="color:#c9cfca">${a}</span><b style="font-weight:600">${b}</b></div>`).join("")}<div style="margin:18px auto 4px;width:200px;background:#fff;padding:10px;box-sizing:border-box">${S("tsis-enrollment-07", 730, 681, 140, 140, 180)}</div>`), "position:absolute;inset:0;background:linear-gradient(155deg,#25802a,#12470f)");

const bb = "linear-gradient(90deg,#1b0d02,#7a3b00 45%,#ff8000)", tn = "font-family:'Times New Roman';";
const tl = [["Milktea", 47, 97], ["Fruit Tea", 760, 97], ["Hot Brew", 47, 214], ["Praff", 760, 214], ["Iced Coffee", 47, 330], ["Promos", 760, 330]];
const strip = (i, W, st = "") => `<div style="width:${W}px;border:4px solid #000;border-radius:8px;overflow:hidden;background:#000;${st}">${S("big-brew-00", tl[i][1] + 4, tl[i][2], 690, 86, W)}<div style="${tn}color:#fff;text-align:center;font-size:${W * 0.037}px;line-height:1.35">${tl[i][0]}</div></div>`;
c["big-brew"] = () => X(A(40, 34, `${tn}font-weight:700;font-size:158px;line-height:.84;letter-spacing:-.04em;color:#fff3dd`, "Big<br>Brew") + `<div style="position:absolute;inset:0;perspective:1300px">${[0, 1, 2, 3, 4].map((i) => A(392 - i * 14, 26 + i * 114, `transform:rotateY(-26deg) rotateX(6deg) rotateZ(-4deg)`, strip([3, 4, 1, 2, 0][i], 660, sh))).join("")}</div>`, `position:absolute;inset:0;background:${bb}`);

const fonts = ["Inter:wght@400..900", "Bricolage+Grotesque:wght@400..800", "Archivo:wdth,wght@62..125,100..900", "Caveat+Brush", "Atkinson+Hyperlegible:wght@400;700", "Poppins:wght@400;500;600;700"];
const only = process.argv[2];
const slugs = Object.keys(c).filter((s) => !only || s === only);
const tmp = mkdtempSync(join(tmpdir(), "covers-"));
writeFileSync(
  join(tmp, "page.html"),
  `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts.map((f) => "family=" + f).join("&")}"><style>*{box-sizing:border-box}body{margin:0}main{width:880px;height:605px;position:relative;overflow:hidden}</style>${slugs.map((s) => `<main>${c[s]()}</main>`).join("")}`
);
execFileSync(chrome, ["--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=2", `--window-size=880,${605 * slugs.length}`, "--virtual-time-budget=8000", `--user-data-dir=${join(tmp, "profile")}`, `--screenshot=${join(tmp, "page.png")}`, pathToFileURL(join(tmp, "page.html")).href], { stdio: "ignore", timeout: 50000 });
await Promise.all(slugs.map((s, i) => sharp(join(tmp, "page.png")).extract({ left: 0, top: i * 1210, width: 1760, height: 1210 }).resize(1600, 1100).webp({ quality: 84 }).toFile(join(projects, s, "cover.webp"))));
// The projector's tray shows them the size of a stamp (projector.tsx).
await Promise.all(slugs.map((s) => sharp(join(projects, s, "cover.webp")).resize(240).webp({ quality: 80 }).toFile(join(projects, s, "cover-small.webp"))));
rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log(slugs.map((s) => `${s}/cover.webp`).join("\n"));
