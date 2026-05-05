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

  // Qon bosimi uchun state
  const [bloodPressure, setBloodPressure] = useState("");

  // ===== SIZNING MA'LUMOTLARINGIZ (TOKEN VA CHAT ID) =====
  const [botToken] = useState("8618813700:AAHVFeKGmatjVUx56WF6-M_gaGwqMMuqTyU");
  const [chatId] = useState("6954373608");

  const [doseList, setDoseList] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Xatoliklar uchun state
  const [errors, setErrors] = useState({});

  // Qo'shimcha o'zgaruvchilar
  const APP_NAME = "SanoCardio";
  const SUPPORT_PHONE = "102";
  const ADMIN_SECRET = "sardor123"; // Parol o'zgartirildi

  // ===== SAFE LOAD =====
  useEffect(() => {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const doses = JSON.parse(localStorage.getItem("doses") || "[]");
    const currentId = localStorage.getItem("currentId");

    // LocalStorage dan saqlangan ma'lumotlarni tiklash
    const savedNote = localStorage.getItem("savedNote");
    const savedMood = localStorage.getItem("savedMood");
    const savedBp = localStorage.getItem("savedBp");
    const savedTaken = JSON.parse(localStorage.getItem("savedTaken") || "{}");

    if (savedNote) setNote(savedNote);
    if (savedMood) setMood(savedMood);
    if (savedBp) setBloodPressure(savedBp);
    if (savedTaken) setTakenList(savedTaken);

    if (currentId) {
      const me = users.find(u => u.id === currentId);
      if (me) {
        setUser(me);
        setLoggedIn(true);
      }
    }
    setDoseList(doses);
  }, []);

  // Har bir o'zgarishda ma'lumotlarni saqlash
  useEffect(() => {
    localStorage.setItem("savedNote", note);
  }, [note]);

  useEffect(() => {
    localStorage.setItem("savedMood", mood);
  }, [mood]);

  useEffect(() => {
    localStorage.setItem("savedBp", bloodPressure);
  }, [bloodPressure]);

  useEffect(() => {
    localStorage.setItem("savedTaken", JSON.stringify(takenList));
  }, [takenList]);

  const generateId = () => "#" + Math.floor(1000 + Math.random() * 9000);

  // ===== REGISTER =====
  const register = () => {
    let newErrors = {};
    if (!user.name) newErrors.name = "Ismni kiriting.";
    if (!user.age) newErrors.age = "Yoshni kiriting.";
    
    if (!user.phone || user.phone.length !== 13) {
      newErrors.phone = "Telefon raqamni to'liq kiriting.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const newUser = { ...user, id: generateId() };
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentId", newUser.id);
    setUser(newUser);
    setLoggedIn(true);
  };

  // ===== ADMIN LOGIN =====
  const checkAdmin = () => {
    if (adminPass === ADMIN_SECRET) {
      setAdminMode(true);
    } else {
      alert("Noto‘g‘ri parol");
    }
  };

  // ===== ADD DOSE =====
  const addDose = () => {
    if (!adminId || !adminDose.time || !adminDose.text) return;
    const newDose = {
      uid: Date.now(),
      id: adminId,
      time: adminDose.time,
      text: adminDose.text
    };
    const updated = [...doseList, newDose];
    setDoseList(updated);
    localStorage.setItem("doses", JSON.stringify(updated));
    setAdminDose({ time: "", text: "" });
    alert("Dori muvaffaqiyatli qo'shildi!");
  };

  // ===== TELEGRAM =====
  const sendToTelegram = async () => {
    const takenText = Object.values(takenList).some(v => v) ? "✔" : "❌";
    const text = `👤 ${user.name} (${user.id})\n📱 ${user.phone}\n💊 DORI: ${takenText}\n🩸 QON BOSIMI: ${bloodPressure || "Kiritilmagan"}\n😊 MOOD: ${mood}\n📝 NOTE: ${note}`;

    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        chat_id: chatId,
        text
      })
    });
    if (!res.ok) throw new Error("Xatolik");
  };

  const save = async () => {
    let newErrors = {};

    if (!bloodPressure) {
      newErrors.bp = "Iltimos, qon bosimini kiriting.";
    }

    if (!mood) {
      newErrors.mood = "Iltimos, kayfiyatingizni tanlang.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);
      await sendToTelegram();
      alert("Ma'lumotlar muvaffaqiyatli yuborildi! ✅");
      
      // Xatoliklarni tozalash
      setErrors({});
      localStorage.removeItem("savedNote");
      localStorage.removeItem("savedMood");
      localStorage.removeItem("savedBp");
      localStorage.removeItem("savedTaken");
      setNote("");
      setMood("");
      setBloodPressure("");
      setTakenList({});
    } catch (e) {
      alert("Internet yoki server xatosi yuz berdi ❌");
    } finally {
      setLoading(false);
    }
  };

  // ===== ADMIN MODE PANEL =====
  if (adminMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex justify-center p-4">
        <div className="w-full max-w-xl bg-white/80 backdrop-blur-lg border border-white/40 rounded-3xl shadow-2xl p-6">
          <div className="flex justify-between items-center mb-6 border-b border-gray-300/50 pb-4">
            <h1 className="font-extrabold text-indigo-900 text-2xl">⚙️ Admin Panel</h1>
            <button
              onClick={() => setAdminMode(false)}
              className="bg-gray-800 text-white px-4 py-2 rounded-xl font-bold hover:bg-gray-900 transition-all text-sm shadow-md"
            >
              Chiqish
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">User ID (#1234):</label>
              <input
                placeholder="Foydalanuvchi ID raqami"
                className="p-3.5 w-full bg-white border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                onChange={(e) => setAdminId(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Vaqt:</label>
              <input
                placeholder="Vaqt (08:00)"
                className="p-3.5 w-full bg-white border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                value={adminDose.time}
                onChange={(e) =>
                  setAdminDose({ ...adminDose, time: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Dori nomi:</label>
              <input
                placeholder="Dori nomi"
                className="p-3.5 w-full bg-white border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                value={adminDose.text}
                onChange={(e) =>
                  setAdminDose({ ...adminDose, text: e.target.value })
                }
              />
            </div>

            <button
              onClick={addDose}
              className="w-full mt-4 bg-emerald-600 text-white p-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg"
            >
              Qo‘shish
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===== LOGIN PAGE =====
  if (!loggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-100 p-4">
        <div className="bg-white/80 backdrop-blur-lg p-6 rounded-3xl shadow-2xl w-full max-w-md space-y-4 border border-white/30">
          <h1 className="font-extrabold text-2xl text-indigo-900 text-center mb-2">👤 {APP_NAME}</h1>
          <p className="text-sm text-center text-gray-500 mb-6">Tizimga kirish uchun ma'lumotlarni to'ldiring.</p>
          
          <div>
            <input
              placeholder="Ism"
              className="p-3.5 text-base w-full bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
              value={user.name}
              onChange={(e) => {
                const val = e.target.value;
                if (/^[a-zA-Z\s]*$/.test(val)) {
                  setUser({ ...user, name: val });
                }
              }}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1 ml-2">{errors.name}</p>}
          </div>

          <div>
            <input
              placeholder="Yosh"
              type="number"
              className="p-3.5 text-base w-full bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
              value={user.age}
              onChange={(e) => {
                const val = e.target.value;
                if (/^\d*$/.test(val)) {
                  setUser({ ...user, age: val });
                }
              }}
            />
            {errors.age && <p className="text-red-500 text-xs mt-1 ml-2">{errors.age}</p>}
          </div>

          <div>
            <input
              placeholder="Telefon raqam"
              type="tel"
              className="p-3.5 text-base w-full bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
              value={user.phone}
              onChange={(e) => {
                const val = e.target.value;
                if (val.startsWith("+998")) {
                  const numbers = val.slice(4);
                  if (/^\d{0,9}$/.test(numbers)) {
                    setUser({ ...user, phone: "+998" + numbers });
                  }
                } else if (val === "") {
                  setUser({ ...user, phone: "+998" });
                }
              }}
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1 ml-2">{errors.phone}</p>}
          </div>

          <button
            onClick={register}
            className="w-full bg-indigo-600 text-white p-3.5 rounded-2xl font-bold shadow-lg hover:bg-indigo-700 active:scale-95 transition-all"
          >
            Ro‘yxatdan o‘tish
          </button>

          {/* ADMIN LOGIN */}
          <div className="pt-4 border-t border-gray-200/50 mt-6">
            <input
              placeholder="Admin parol"
              type="password"
              className="p-3.5 w-full bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-gray-600 focus:border-gray-600 outline-none transition-all shadow-sm mb-2"
              onChange={(e) => setAdminPass(e.target.value)}
            />
            <button
              onClick={checkAdmin}
              className="w-full bg-gray-800 text-white p-3.5 rounded-2xl font-medium hover:bg-gray-900 active:scale-95 transition-all"
            >
              Admin kirish
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex justify-center p-4">
      <div className="w-full max-w-xl bg-white/80 backdrop-blur-lg border border-white/40 rounded-3xl shadow-2xl p-6">
        
        {/* User Card */}
        <div className="p-4 bg-indigo-900 text-white rounded-2xl shadow-lg flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">👤</span>
              <span className="font-bold text-lg">{user.name}</span>
            </div>
            <button 
              onClick={() => {
                localStorage.removeItem("currentId");
                setLoggedIn(false);
                setUser({ name: "", age: "", phone: "+998", id: "" });
              }} 
              className="text-xs bg-red-700 hover:bg-red-800 px-2.5 py-1 rounded-md font-medium"
            >
              Chiqish
            </button>
          </div>
          <div className="text-xs text-indigo-300">ID: {user.id}</div>
          <div className="flex items-center gap-2 mt-1">
            <span>📱</span>
            <span className="text-sm">{user.phone}</span>
          </div>
        </div>
        
        <h1 className="text-2xl font-extrabold text-indigo-900 mt-6 mb-3">🧠 {APP_NAME}</h1>

        {/* DOSE LIST */}
        <div className="mt-2 max-h-60 overflow-y-auto space-y-3 pr-1">
          {doseList
            .filter(d => d.id === user.id)
            .map((d) => (
              <div key={d.uid} className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl shadow-sm flex flex-col gap-2">
                <div className="flex justify-between items-center text-sm text-gray-600">
                  <span className="font-semibold text-emerald-800 flex items-center gap-1">
                    ⏰ {d.time}
                  </span>
                </div>
                <div className="text-gray-800 font-medium">💊 {d.text}</div>
                <button
                  onClick={() =>
                    setTakenList(prev => ({ ...prev, [d.uid]: !prev[d.uid] }))
                  }
                  className={`w-full p-2.5 rounded-xl font-bold transition-all active:scale-98 ${
                    takenList[d.uid] 
                      ? "bg-emerald-600 text-white shadow-md" 
                      : "bg-gray-200/70 text-gray-700 hover:bg-gray-300/70"
                  }`}
                >
                  {takenList[d.uid] ? "✔ Qabul qilindi" : "💊 Qabul qilish"}
                </button>
              </div>
            ))}
        </div>

        {/* MOOD */}
        <div className="mt-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Bugungi kayfiyatingiz qanday?
          </label>
          <div className="flex justify-between gap-3 text-4xl">
            <button
              onClick={() => setMood("😊")}
              className={`p-3 w-1/3 rounded-2xl border transition-all ${
                mood === "😊"
                  ? "bg-green-50 border-green-500 shadow-md scale-105"
                  : "bg-white border-gray-200/70 opacity-60 hover:opacity-100"
              }`}
            >
              😊
            </button>
            <button
              onClick={() => setMood("😐")}
              className={`p-3 w-1/3 rounded-2xl border transition-all ${
                mood === "😐"
                  ? "bg-yellow-50 border-yellow-500 shadow-md scale-105"
                  : "bg-white border-gray-200/70 opacity-60 hover:opacity-100"
              }`}
            >
              😐
            </button>
            <button
              onClick={() => setMood("😞")}
              className={`p-3 w-1/3 rounded-2xl border transition-all ${
                mood === "😞"
                  ? "bg-red-50 border-red-500 shadow-md scale-105"
                  : "bg-white border-gray-200/70 opacity-60 hover:opacity-100"
              }`}
            >
              😞
            </button>
          </div>
          {errors.mood && <p className="text-red-500 text-sm mt-1 ml-1">{errors.mood}</p>}
        </div>

        {/* QON BOSIMI */}
        <div className="mt-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Qon bosimini kiriting
          </label>
          <input
            type="text"
            placeholder="120/80"
            value={bloodPressure}
            onChange={(e) => setBloodPressure(e.target.value)}
            className="p-3.5 w-full bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
          />
          {errors.bp && <p className="text-red-500 text-sm mt-1 ml-1">{errors.bp}</p>}
        </div>

        <textarea
          placeholder="Qo'shimcha izoh yozish..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full mt-4 p-3.5 text-base bg-white border border-gray-200 rounded-2xl h-24 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm resize-none"
        />

        <div className="flex flex-col gap-3 mt-6">
          <button
            onClick={save}
            disabled={loading}
            className="w-full bg-indigo-900 text-white p-4 rounded-2xl font-bold shadow-xl hover:bg-indigo-950 active:scale-98 transition-all"
          >
            {loading ? "Yuborilmoqda..." : "Yuborish"}
          </button>

          {/* Shifokor bilan aloqa tugmasi */}
          <a
            href={`tel:${SUPPORT_PHONE}`}
            className="w-full bg-red-600 text-white p-4 rounded-2xl font-bold text-center flex justify-center items-center gap-2 shadow-lg hover:bg-red-700 active:scale-98 transition-all"
          >
            📞 Shifokor bilan aloqa ({SUPPORT_PHONE})
          </a>
        </div>
      </div>
    </div>
  );
}