// كل قاعدة: النمط، النقاط، السبب
const rules = [
  [/رمز التحقق|كلمه المرور|الرقم السري|otp|password/, 40, "يطلب رمز أو كلمة مرور، والجهات الرسمية ما تطلبها برسالة"],
  [/بيانات البطاقه|رقم البطاقه|cvv|حدث بياناتك|تحديث بياناتك/, 35, "يطلب بياناتك البنكية أو الشخصية"],
  [/مبروك|ربحت|جايزه|فزت|هديه/, 30, "يغريك بجائزة أو هدية"],
  [/فورا|عاجل|خلال \d+|سيتم ايقاف|سيتم اغلاق|اخر فرصه/, 20, "يستعجلك أو يهددك عشان ما تفكر"],
  [/سدد|رسوم|حول مبلغ|ادفع/, 20, "يطلب منك دفع أو تحويل"]
];

const normalize = t => t.toLowerCase()
  .replace(/[\u064B-\u0652]/g, "")
  .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ئ/g, "ي")
  .replace(/لا (تشارك|تعطي|ترسل)[^.،\n]*/g, "");

function analyze(text) {
  const t = normalize(text);
  const found = rules.filter(r => r[0].test(t)).map(r => [r[1], r[2]]);
  const links = text.match(/(https?:\/\/)?([a-z0-9-]+\.)+[a-z0-9]+[^\s]*/gi) || [];
  links.forEach(link => {
    let url;
    try { url = new URL(/^https?:/i.test(link) ? link : "https://" + link); }
    catch { return; }
    const host = url.hostname;
    if (/absher|nafath|spl|rajhi|snb/.test(host) && !host.endsWith(".sa"))
      found.push([35, "اسم الرابط يشبه جهة سعودية لكنه ما ينتهي بـ sa: " + host]);
    if (url.protocol === "http:") found.push([15, "الرابط غير مشفر (http)"]);
    if (/^(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|is\.gd)$/.test(host)) found.push([30, "رابط مختصر يخفي الوجهة الحقيقية"]);
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) found.push([30, "الرابط عنوان أرقام بدل اسم موقع"]);
    if (/\.(xyz|top|click|icu|shop)$/.test(host)) found.push([25, "نهاية الموقع يكثر استغلالها: " + host]);
    if (/ابشر|نفاذ|البريد|سبل|البنك|مصرف/.test(t) && !host.endsWith(".sa"))
      found.push([30, "يذكر جهة سعودية والرابط ما ينتهي بـ sa: " + host]);
  });
  return found;
}

function show() {
  const box = document.getElementById("result");
  const text = document.getElementById("msg").value.trim();
  box.innerHTML = "";
  if (!text) return;
  const found = analyze(text);
  const score = Math.min(100, found.reduce((sum, f) => sum + f[0], 0));
  const type = score >= 60 ? "bad" : score >= 20 ? "" : "ok";
  const title = score >= 60 ? "خطر: غالباً احتيال" : score >= 20 ? "انتبه: فيها علامات مشبوهة" : "ما ظهرت علامات واضحة";

  const head = document.createElement("div");
  head.className = "card " + type;
  head.innerHTML = `<b>${title}</b> (درجة الخطر ${score} من 100)<div class="bar"><div style="width:${score}%"></div></div>`;
  box.appendChild(head);

  const reasons = found.map(f => f[1]);
  reasons.push(score >= 20 ? "نصيحة: لا تضغط الرابط، وتواصل مع الجهة من موقعها الرسمي." : "هذا لا يعني إنها آمنة 100%، تأكد من مصدر الرابط.");
  reasons.forEach(r => {
    const d = document.createElement("div");
    d.className = "card " + type;
    d.textContent = r;
    box.appendChild(d);
  });
}

document.getElementById("check").onclick = show;
document.getElementById("clear").onclick = () => {
  document.getElementById("msg").value = "";
  document.getElementById("result").innerHTML = "";
};