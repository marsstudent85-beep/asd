import { useState, useEffect } from "react";

export default function App() {
  const [user, setUser] = useState({ name: "", age: "", phone: "+998", id: "" });
  const [loggedIn, setLoggedIn] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [adminPass, setAdminPass] = useState("");
  const [adminId, setAdminId] = useState("");
  const [adminDose, setAdminDose] = useState({ time: "", text: "" });
  const [takenList, setTakenList] = useState({});
  const [note, setNote] = useState("");
  const [mood, setMood] = useState("");
  const [bloodPressure, setBloodPressure] = useState("");

  // Xatolik to'g'rilandi: Massiv qavslari olib tashlandi
  const botToken = import.meta.env.VITE_BOT_TOKEN;
  const chatId = import.meta.env.VITE_CHAT_ID;

  const [doseList, setDoseList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const APP_NAME = "SanoCardio";
  const SUPPORT_PHONE = "103";
  const ADMIN_SECRET = "sardor123";

  useEffect(() => {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const doses = JSON.parse(localStorage.getItem("doses") || "[]");
    const currentId = localStorage.getItem("currentId");
    if (currentId) {
      const me = users.find(u => u.id === currentId);
      if (me) { setUser(me); setLoggedIn(true); }
    }
    setDoseList(doses);
  }, []);

  const generateId = () => "#" + Math.floor(1000 + Math.random() * 9000);

  const register = () => {
    let newErrors = {};
    if (!user.name) newErrors.name = "Ismni kiriting.";
    if (!user.age) newErrors.age = "Yoshni kiriting.";
    if (!user.phone || user.phone.length !== 13) newErrors.phone = "Telefon raqamni to'liq kiriting.";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const newUser = { ...user, id: generateId() };
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentId", newUser.id);
    setUser(newUser);
    setLoggedIn(true);
  };

  const checkAdmin = () => {
    if (adminPass === ADMIN_SECRET) setAdminMode(true);
    else alert("Noto‘g‘ri parol");
  };

  const sendToTelegram = async () => {
    const takenText = Object.values(takenList).some(v => v) ? "✅" : "❌";
    const text = `👤 <b>Foydalanuvchi:</b> ${user.name} (${user.id})\n📱 <b>Tel:</b> ${user.phone}\n💊 <b>Dori:</b> ${takenText}\n🩸 <b>Bosim:</b> ${bloodPressure}\n😊 <b>Kayfiyat:</b> ${mood}\n📝 <b>Izoh:</b> ${note}`;

    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: text, parse_mode: "HTML" })
    });
  };

  const save = async () => {
    let newErrors = {};
    if (!bloodPressure) newErrors.bp = "Iltimos, qon bosimini kiriting.";
    if (!mood) newErrors.mood = "Iltimos, kayfiyatingizni tanlang.";
    if (!note.trim()) newErrors.note = "Iltimos, qo'shimcha izoh yozing.";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      setLoading(true);
      await sendToTelegram();
      alert("Ma'lumotlar muvaffaqiyatli yuborildi! ✅");
      setNote(""); setBloodPressure(""); setMood(""); setTakenList({}); setErrors({});
    } catch (e) {
      alert("Xatolik yuz berdi ❌");
    } finally {
      setLoading(false);
    }
  };

  if (adminMode) {
    return (
      <div className="min-h-screen bg-indigo-50 flex justify-center p-4">
        <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h1 className="font-bold text-indigo-900 text-xl">⚙️ Admin Panel</h1>
            <button onClick={() => setAdminMode(false)} className="bg-gray-800 text-white px-4 py-2 rounded-xl text-sm hover:bg-black transition-colors">Chiqish</button>
          </div>
          <div className="space-y-4">
            <input placeholder="Foydalanuvchi ID (#1234)" className="p-3.5 w-full border border-gray-200 rounded-2xl outline-none focus:border-indigo-500 transition-all" onChange={(e) => setAdminId(e.target.value)} />
            <input placeholder="Vaqt (08:00)" className="p-3.5 w-full border border-gray-200 rounded-2xl outline-none focus:border-indigo-500 transition-all" value={adminDose.time} onChange={(e) => setAdminDose({ ...adminDose, time: e.target.value })} />
            <input placeholder="Dori nomi" className="p-3.5 w-full border border-gray-200 rounded-2xl outline-none focus:border-indigo-500 transition-all" value={adminDose.text} onChange={(e) => setAdminDose({ ...adminDose, text: e.target.value })} />
            <button onClick={() => {
               if(!adminId || !adminDose.time || !adminDose.text) return alert("Hamma maydonni to'ldiring");
               const newDose = { uid: Date.now(), id: adminId, time: adminDose.time, text: adminDose.text };
               const updated = [...doseList, newDose];
               setDoseList(updated);
               localStorage.setItem("doses", JSON.stringify(updated));
               setAdminDose({ time: "", text: "" });
               alert("Qo'shildi!");
            }} className="w-full bg-emerald-600 text-white p-4 rounded-2xl font-bold shadow-lg hover:bg-emerald-700 transition-all">Qo‘shish</button>
          </div>
        </div>
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-indigo-50 p-4">
        <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md space-y-5 border border-gray-100">
          <h1 className="font-black text-3xl text-indigo-900 text-center tracking-tight">{APP_NAME}</h1>
          <div className="space-y-4">
            <input placeholder="Ism familiya" className="p-4 w-full border border-gray-200 rounded-2xl outline-none focus:border-indigo-500 transition-all" value={user.name} onChange={(e) => setUser({ ...user, name: e.target.value })} />
            {errors.name && <p className="text-red-500 text-xs ml-2">{errors.name}</p>}
            <input placeholder="Yosh" type="number" className="p-4 w-full border border-gray-200 rounded-2xl outline-none focus:border-indigo-500 transition-all" value={user.age} onChange={(e) => setUser({ ...user, age: e.target.value })} />
            {errors.age && <p className="text-red-500 text-xs ml-2">{errors.age}</p>}
            <input placeholder="Telefon (+998...)" type="tel" className="p-4 w-full border border-gray-200 rounded-2xl outline-none focus:border-indigo-500 transition-all" value={user.phone} onChange={(e) => {
              const val = e.target.value;
              if (val.startsWith("+998")) {
                const nums = val.slice(4);
                if (/^\d{0,9}$/.test(nums)) setUser({ ...user, phone: "+998" + nums });
              } else if (val === "") setUser({ ...user, phone: "+998" });
            }} />
            {errors.phone && <p className="text-red-500 text-xs ml-2">{errors.phone}</p>}
          </div>
          <button onClick={register} className="w-full bg-indigo-600 text-white p-4 rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition-all">Ro‘yxatdan o‘tish</button>
          <div className="pt-6 border-t border-gray-100 mt-4">
            <input placeholder="Admin parol" type="password" className="p-3 w-full border border-gray-200 rounded-xl mb-3 outline-none focus:border-indigo-500 transition-all" onChange={(e) => setAdminPass(e.target.value)} />
            <button onClick={checkAdmin} className="w-full bg-gray-100 text-gray-600 p-3 rounded-xl font-semibold hover:bg-gray-200 transition-all">Admin bo'limi</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-indigo-50 flex justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl p-6 border border-gray-50">
        <div className="p-5 bg-indigo-900 text-white rounded-2xl mb-8 shadow-inner flex justify-between items-center">
          <div>
            <p className="font-bold text-lg">{user.name}</p>
            <p className="text-xs opacity-60">ID: {user.id} | {user.phone}</p>
          </div>
          <button onClick={() => { localStorage.removeItem("currentId"); setLoggedIn(false); }} className="text-xs bg-white/10 hover:bg-white/20 px-3 py-2 rounded-xl transition-all border border-white/20">Chiqish</button>
        </div>

        <div className="space-y-4 mb-8">
          <h2 className="font-bold text-gray-800 ml-1">Dori qabul qilish:</h2>
          {doseList.filter(d => d.id === user.id).length === 0 && <p className="text-sm text-gray-400 text-center py-4 italic">Hozircha dorilar belgilanmagan</p>}
          {doseList.filter(d => d.id === user.id).map((d) => (
            <div key={d.uid} className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex justify-between items-center hover:bg-white transition-all hover:shadow-md">
              <div>
                <p className="text-xs text-indigo-500 font-bold">{d.time}</p>
                <p className="font-bold text-gray-800">{d.text}</p>
              </div>
              <button onClick={() => setTakenList(prev => ({ ...prev, [d.uid]: !prev[d.uid] }))} className={`px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-all ${takenList[d.uid] ? "bg-emerald-600 text-white scale-95" : "bg-white text-gray-500 border border-gray-200 hover:border-emerald-500"}`}>
                {takenList[d.uid] ? "✓ Qabul qilindi" : "Ichish"}
              </button>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-bold text-gray-700 block mb-3 ml-1">Bugun o'zingizni qanday his qilyapsiz?</label>
            <div className="flex gap-3">
              {[
                { e: "😊", c: "border-emerald-500 bg-emerald-50 text-emerald-700" },
                { e: "😐", c: "border-amber-400 bg-amber-50 text-amber-700" },
                { e: "😞", c: "border-red-500 bg-red-50 text-red-700" }
              ].map(m => (
                <button 
                  key={m.e} 
                  onClick={() => setMood(m.e)} 
                  className={`flex-1 p-4 text-3xl border-2 rounded-2xl transition-all duration-300 transform hover:scale-105 ${mood === m.e ? m.c : "border-gray-100 bg-gray-50 opacity-50 hover:opacity-100"}`}
                >
                  {m.e}
                </button>
              ))}
            </div>
            {errors.mood && <p className="text-red-500 text-xs mt-2 ml-1">{errors.mood}</p>}
          </div>

          <div>
            <label className="text-sm font-bold text-gray-700 block mb-2 ml-1">Qon bosimi</label>
            <input placeholder="Masalan: 120/80" value={bloodPressure} onChange={(e) => setBloodPressure(e.target.value)} className="p-4 w-full border border-gray-200 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 transition-all" />
            {errors.bp && <p className="text-red-500 text-xs mt-1 ml-1">{errors.bp}</p>}
          </div>

          <div>
            <label className="text-sm font-bold text-gray-700 block mb-2 ml-1">Qo'shimcha izoh (shart)</label>
            <textarea placeholder="Ahvolingiz haqida yozing..." value={note} onChange={(e) => setNote(e.target.value)} className="p-4 w-full border border-gray-200 rounded-2xl h-32 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 transition-all resize-none" />
            {errors.note && <p className="text-red-500 text-xs mt-1 ml-1">{errors.note}</p>}
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <button onClick={save} disabled={loading} className="w-full bg-indigo-900 text-white p-5 rounded-2xl font-bold text-lg shadow-xl hover:bg-black hover:-translate-y-1 transition-all active:translate-y-0 disabled:bg-gray-400">
              {loading ? "Yuborilmoqda..." : "Ma'lumotlarni yuborish"}
            </button>
            <a href={`tel:${SUPPORT_PHONE}`} className="w-full bg-red-600 text-white p-4 rounded-2xl font-bold text-center block shadow-lg hover:bg-red-700 transition-all">
              📞 Shifokor bilan bog'lanish ({SUPPORT_PHONE})
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}