const ORDER_KEY = "esp-open-order";
const SELLER_MAIL = "boaz65sa@gmail.com";

function pad(n) {
  return String(n).padStart(2, "0");
}

function newOrderId() {
  const d = new Date();
  const r = Math.floor(1000 + Math.random() * 9000);
  return `ESP-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${r}`;
}

function nowStamp() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function saveOrder(order) {
  localStorage.setItem(ORDER_KEY, JSON.stringify(order));
}

function loadOrder() {
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function orderMailto(order) {
  const subject = `הזמנה פתוחה ${order.id} — Event Studio Pro`;
  const body = [
    `הזמנה: ${order.id}`,
    `תאריך: ${order.createdAt}`,
    `שם: ${order.fullName}`,
    `אימייל: ${order.email}`,
    `טלפון: ${order.phone}`,
    `עיר: ${order.city || "-"}`,
    `תשלום: ${order.payMethod}`,
    `סטטוס תשלום: ${order.paid}`,
    `אסמכתא: ${order.payRef || "-"}`,
    `קרא הצהרה: כן`,
    `אישר הזמנה: כן`,
    `מוצר: Event Studio Pro · 100 שקל · רישיון לכל החיים`,
    `סטטוס: פתוחה — ממתין לסיריאל מהמוכר`,
  ].join("\n");
  return `mailto:${SELLER_MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function sendOrderToSeller(order) {
  const payload = {
    _subject: `הזמנה פתוחה ${order.id} — Event Studio Pro`,
    _template: "table",
    _captcha: "false",
    name: order.fullName,
    email: order.email,
    phone: order.phone,
    city: order.city || "-",
    order_id: order.id,
    created_at: order.createdAt,
    pay_method: order.payMethod,
    paid: order.paid,
    pay_ref: order.payRef || "-",
    read_terms: "כן",
    confirmed: "כן",
    product: "Event Studio Pro · 100 שקל · רישיון לכל החיים",
    status: "פתוחה — ממתין לסיריאל",
  };
  const res = await fetch(`https://formsubmit.co/ajax/${SELLER_MAIL}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("send-failed");
  return res.json();
}
