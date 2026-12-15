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

const firebaseConfig = {
  apiKey: "AIzaSyBj51Myb0uuR3nwGsrGGtYn1um3XrCnQok",
  authDomain: "jd-smart-physics.firebaseapp.com",
  projectId: "jd-smart-physics",
  storageBucket: "jd-smart-physics.firebasestorage.app",
  messagingSenderId: "1028776723975",
  appId: "1:1028776723975:web:a83ec3675bf2d8a51b8ca2",
  measurementId: "G-71LNL4QQ3P"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

const isEn = () => (document.documentElement.getAttribute("lang") || "si") === "en";

const toastEl = document.getElementById("authStatusToast");
function showStatus(msgSi, msgEn, type = "info") {
  if (!toastEl) return;
  toastEl.textContent = isEn() ? msgEn : msgSi;
  toastEl.className = `status-toast ${type}`;
}

let pendingGoogleUser = null;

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

  const displayName = user.displayName || "";
  const initialEl = document.getElementById("googleUserInitial");
  const nameEl = document.getElementById("googleUserName");
  const emailEl = document.getElementById("googleUserEmail");
  const fullNameInput = document.getElementById("studentFullNameInput");

  if (initialEl) initialEl.textContent = (displayName || "S").charAt(0).toUpperCase();
  if (nameEl) nameEl.textContent = displayName || "Google Account";
  if (emailEl) {
    emailEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${user.email || "Google Connected"}`;
  }
  if (fullNameInput && !fullNameInput.value) {
    fullNameInput.value = displayName;
  }
}

async function completeStudentSession(user, data) {
  const cleanDigits = (data.phone || "").replace(/\D/g, "");
  const studentRecord = {
    uid: user.uid,
    studentCode: `JD-${user.uid.slice(0, 6).toUpperCase()}`,
    name: data.name || user.displayName || "Student",
    email: user.email || "",
    photoURL: user.photoURL || "",
    phone: data.phone || "",
    whatsappLink: cleanDigits ? `https://wa.me/${cleanDigits}` : "",
    batch: data.batch || "2027",
    school: data.school || "",
    role: "student",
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
    "ලියාපදිංචිය සාර්ථකයි! ඔබගේ Student Dashboard වෙත යොමු කෙරේ...",
    "Success! Redirecting to your Student Dashboard...",
    "info"
  );

  setTimeout(() => {
    window.location.href = "portal/dashboard.html";
  }, 700);
}

// 1. Google Register (Step 1 -> Step 2)
document.getElementById("googleRegisterBtn")?.addEventListener("click", async () => {
  try {
    showStatus("Google ගිණුම සම්බන්ධ කරමින් පවතී...", "Connecting Google account...", "info");
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    const snap = await getDoc(doc(db, "students", user.uid));
    if (snap.exists() && snap.data().phone && snap.data().name) {
      await completeStudentSession(user, snap.data());
      return;
    }

    openRegisterStep2(user);
    showStatus(
      "Google ගිණුම සම්බන්ධ විය. දැන් ඔබගේ විස්තර පුරවා ලියාපදිංචිය අවසන් කරන්න.",
      "Google connected. Now fill in your details to finish registration.",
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
        "කරුණාකර පළමුව ඔබගේ නම සහ WhatsApp අංකය ඇතුළත් කර ලියාපදිංචිය සම්පූර්ණ කරන්න.",
        "Please complete your name and WhatsApp number first.",
        "error"
      );
      return;
    }

    await completeStudentSession(user, existingData);
  } catch (error) {
    showStatus(
      `පිවිසීම අසාර්ථකයි: ${error.code || error.message}`,
      `Login failed: ${error.code || error.message}`,
      "error"
    );
  }
});

// 3. Complete Registration Form Submit
document.getElementById("completeRegisterBtn")?.addEventListener("click", async () => {
  const activeUser = pendingGoogleUser || auth.currentUser;
  if (!activeUser) {
    showStatus(
      "කරුණාකර පළමුව Google ගිණුම සම්බන්ධ කරන්න.",
      "Please connect your Google account first.",
      "error"
    );
    return;
  }

  const fullName = (document.getElementById("studentFullNameInput")?.value || "").trim();
  const batch = document.getElementById("studentBatchSelect")?.value || "2027";
  const school = (document.getElementById("studentSchoolInput")?.value || "").trim();
  const rawPhone = (document.getElementById("regPhoneInput")?.value || "").replace(/\D/g, "");
  const nineDigits = rawPhone.length === 10 && rawPhone.startsWith("0")
    ? rawPhone.slice(1)
    : rawPhone;

  if (fullName.length < 2) {
    showStatus(
      "කරුණාකර ශිෂ්‍යයාගේ සම්පූර්ණ නම ඇතුළත් කරන්න.",
      "Please enter the student's full name.",
      "error"
    );
    return;
  }

  if (!/^7[01245678]\d{7}$/.test(nineDigits)) {
    showStatus(
      "නිවැරදි ශ්‍රී ලංකා WhatsApp / Mobile අංකයක් ඇතුළත් කරන්න (උදා: 712345678).",
      "Enter a valid Sri Lankan WhatsApp / Mobile number (e.g., 712345678).",
      "error"
    );
    return;
  }

  const btn = document.getElementById("completeRegisterBtn");
  if (btn) btn.disabled = true;

  showStatus("ඔබගේ ගිණුම සකසමින් පවතී...", "Creating your student account...", "info");

  await completeStudentSession(activeUser, {
    name: fullName,
    batch,
    school,
    phone: `+94${nineDigits}`
  });

  if (btn) btn.disabled = false;
});

onAuthStateChanged(auth, () => {});
