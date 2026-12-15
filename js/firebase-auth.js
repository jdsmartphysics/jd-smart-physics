import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-analytics.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

// JD SMART PHYSICS Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyBj51Myb0uuR3nwGsrGGtYn1um3XrCnQok",
  authDomain: "jd-smart-physics.firebaseapp.com",
  projectId: "jd-smart-physics",
  storageBucket: "jd-smart-physics.firebasestorage.app",
  messagingSenderId: "1028776723975",
  appId: "1:1028776723975:web:a83ec3675bf2d8a51b8ca2",
  measurementId: "G-71LNL4QQ3P"
};

// Initialize Firebase & Services
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Language-aware helper
const isEn = () => (document.documentElement.getAttribute("lang") || "si") === "en";

const toastEl = document.getElementById("authStatusToast");
function showStatus(msgSi, msgEn, type = "info") {
  if (!toastEl) return;
  toastEl.textContent = isEn() ? msgEn : msgSi;
  toastEl.className = `status-toast ${type}`;
}

let pendingGoogleUser = null;

// Move Register UI from Step 1 (Google) -> Step 2 (WhatsApp / Mobile Details)
function openRegisterStep2(user) {
  pendingGoogleUser = user;

  const step1 = document.getElementById("registerStep1");
  const step2 = document.getElementById("registerStep2");
  const step1Pill = document.getElementById("step1Pill");
  const step2Pill = document.getElementById("step2Pill");

  if (step1) step1.style.display = "none";
  if (step2) step2.style.display = "block";
  step1Pill?.classList.remove("active");
  step1Pill?.classList.add("done");
  step2Pill?.classList.add("active");

  const displayName = user.displayName || "Student";
  const initialEl = document.getElementById("googleUserInitial");
  const nameEl = document.getElementById("googleUserName");
  const emailEl = document.getElementById("googleUserEmail");

  if (initialEl) initialEl.textContent = displayName.charAt(0).toUpperCase();
  if (nameEl) nameEl.textContent = displayName;
  if (emailEl) {
    emailEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${user.email || "Google Connected"}`;
  }
}

// Save student record to Firestore & redirect to Dashboard
async function completeStudentSession(user, phoneE164, batch) {
  const cleanDigits = phoneE164.replace(/\D/g, "");
  const whatsappLink = cleanDigits ? `https://wa.me/${cleanDigits}` : "";

  const studentRecord = {
    uid: user.uid,
    name: user.displayName || "Student",
    email: user.email || "",
    phone: phoneE164,
    whatsappLink: whatsappLink,
    batch: batch || "2027",
    verifiedVia: "google+whatsapp",
    updatedAt: new Date().toISOString()
  };

  localStorage.setItem("jd_student_profile", JSON.stringify(studentRecord));
  localStorage.setItem("jd_selected_batch", studentRecord.batch);

  try {
    await setDoc(
      doc(db, "students", user.uid),
      {
        ...studentRecord,
        verifiedAt: serverTimestamp()
      },
      { merge: true }
    );
  } catch (err) {
    console.error("Firestore save error:", err);
    showStatus(
      `දත්ත සුරැකීමේ දෝෂයකි: ${err.code || err.message}`,
      `Database save error: ${err.code || err.message}`,
      "error"
    );
    return;
  }

  showStatus(
    "ලියාපදිංචිය සාර්ථකයි! Student Dashboard වෙත යොමු කෙරේ...",
    "Registration complete! Redirecting to Student Dashboard...",
    "info"
  );

  setTimeout(() => {
    window.location.href = "portal/dashboard.html";
  }, 800);
}

// 1. Google Register (Step 1 -> Step 2)
document.getElementById("googleRegisterBtn")?.addEventListener("click", async () => {
  try {
    showStatus("Google ගිණුම සම්බන්ධ කරමින් පවතී...", "Connecting Google account...", "info");
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    const snap = await getDoc(doc(db, "students", user.uid));
    if (snap.exists() && snap.data().phone) {
      await completeStudentSession(user, snap.data().phone, snap.data().batch || "2027");
      return;
    }

    openRegisterStep2(user);
    showStatus(
      "Google ගිණුම සම්බන්ධ විය. දැන් ඔබගේ WhatsApp අංකය ඇතුළත් කර තහවුරු කරන්න.",
      "Google connected. Now enter and confirm your WhatsApp number.",
      "info"
    );
  } catch (error) {
    showStatus(
      `Google Sign-In දෝෂයකි: ${error.code || error.message}`,
      `Google Sign-In error: ${error.code || error.message}`,
      "error"
    );
  }
});

// 2. Google Login
document.getElementById("googleLoginBtn")?.addEventListener("click", async () => {
  try {
    showStatus("Google මගින් පිවිසෙමින් පවතී...", "Signing in with Google...", "info");
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    const snap = await getDoc(doc(db, "students", user.uid));
    const existingData = snap.exists() ? snap.data() : {};

    if (!existingData.phone) {
      document.getElementById("tabRegister")?.click();
      openRegisterStep2(user);
      showStatus(
        "කරුණාකර පළමුව ඔබගේ WhatsApp දුරකථන අංකය ඇතුළත් කරන්න.",
        "Please enter your WhatsApp mobile number first.",
        "error"
      );
      return;
    }

    await completeStudentSession(
      user,
      existingData.phone,
      existingData.batch || "2027"
    );
  } catch (error) {
    showStatus(
      `පිවිසීම අසාර්ථකයි: ${error.code || error.message}`,
      `Login failed: ${error.code || error.message}`,
      "error"
    );
  }
});

// 3. Confirm WhatsApp / Mobile Number & Complete Registration
document.getElementById("sendOtpBtn")?.addEventListener("click", async () => {
  const activeUser = pendingGoogleUser || auth.currentUser;
  if (!activeUser) {
    showStatus(
      "කරුණාකර පළමුව Google ගිණුම සම්බන්ධ කරන්න.",
      "Please connect your Google account first.",
      "error"
    );
    return;
  }

  const rawPhone = (document.getElementById("regPhoneInput")?.value || "").replace(/\D/g, "");
  const nineDigits = rawPhone.length === 10 && rawPhone.startsWith("0")
    ? rawPhone.slice(1)
    : rawPhone;

  // Validate Sri Lankan mobile prefix (070, 071, 072, 074, 075, 076, 077, 078)
  if (!/^7[01245678]\d{7}$/.test(nineDigits)) {
    showStatus(
      "නිවැරදි ශ්‍රී ලංකා WhatsApp / Mobile අංකයක් ඇතුළත් කරන්න (උදා: 712345678).",
      "Enter a valid Sri Lankan WhatsApp / Mobile number (e.g., 712345678).",
      "error"
    );
    return;
  }

  const phoneE164 = `+94${nineDigits}`;
  const batch = document.getElementById("studentBatchSelect")?.value || "2027";

  const btn = document.getElementById("sendOtpBtn");
  if (btn) btn.disabled = true;

  showStatus(
    `${phoneE164} WhatsApp අංකය සුරකිමින් පවතී...`,
    `Saving ${phoneE164} WhatsApp number...`,
    "info"
  );

  await completeStudentSession(activeUser, phoneE164, batch);
  if (btn) btn.disabled = false;
});

onAuthStateChanged(auth, () => {});
