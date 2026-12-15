import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-analytics.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithPhoneNumber,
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
let phoneConfirmationResult = null;
let recaptchaVerifier = null;

// Invisible reCAPTCHA setup for Send OTP button
function ensureRecaptcha() {
  const sendBtn = document.getElementById("sendOtpBtn");
  if (!sendBtn) return null;

  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(auth, "sendOtpBtn", {
      size: "invisible",
      callback: () => {},
      "expired-callback": () => {
        showStatus(
          "reCAPTCHA කාලය ඉකුත් විය. නැවත උත්සාහ කරන්න.",
          "reCAPTCHA expired. Please try again.",
          "error"
        );
      }
    });
  }
  return recaptchaVerifier;
}

// Move Register UI from Step 1 (Google) -> Step 2 (Phone OTP)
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

// Save student record and redirect to Dashboard
async function completeStudentSession(user, phoneE164, batch) {
  const studentRecord = {
    uid: user.uid,
    name: user.displayName || "Student",
    email: user.email || "",
    phone: phoneE164 || user.phoneNumber || "",
    batch: batch || "2027",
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
    console.warn("Firestore save notice:", err);
  }

  showStatus(
    "සාර්ථකව තහවුරු විය! Student Dashboard වෙත යොමු කෙරේ...",
    "Verified! Redirecting to Student Dashboard...",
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
      "Google ගිණුම සම්බන්ධ විය. දැන් ඔබගේ දුරකථන අංකයට OTP එවන්න.",
      "Google connected. Now send OTP to your mobile number.",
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

    if (!existingData.phone && !user.phoneNumber) {
      document.getElementById("tabRegister")?.click();
      openRegisterStep2(user);
      showStatus(
        "කරුණාකර පළමුව ඔබගේ දුරකථන අංකය තහවුරු කරන්න.",
        "Please verify your mobile number first.",
        "error"
      );
      return;
    }

    await completeStudentSession(
      user,
      existingData.phone || user.phoneNumber,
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

// 3. Send SMS OTP (+94 format)
document.getElementById("sendOtpBtn")?.addEventListener("click", async () => {
  const rawPhone = (document.getElementById("regPhoneInput")?.value || "").replace(/\D/g, "");
  const nineDigits = rawPhone.length === 10 && rawPhone.startsWith("0")
    ? rawPhone.slice(1)
    : rawPhone;

  if (!/^7\d{8}$/.test(nineDigits)) {
    showStatus(
      "නිවැරදි ශ්‍රී ලංකා දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 712345678).",
      "Enter a valid Sri Lankan mobile number (e.g., 712345678).",
      "error"
    );
    return;
  }

  const phoneE164 = `+94${nineDigits}`;

  try {
    const verifier = ensureRecaptcha();
    showStatus(
      `${phoneE164} අංකයට OTP කේතය යවමින් පවතී...`,
      `Sending OTP to ${phoneE164}...`,
      "info"
    );

    if (auth.currentUser) {
      phoneConfirmationResult = await linkWithPhoneNumber(auth.currentUser, phoneE164, verifier);
    } else {
      phoneConfirmationResult = await signInWithPhoneNumber(auth, phoneE164, verifier);
    }

    const otpBox = document.getElementById("otpVerifyBox");
    if (otpBox) otpBox.style.display = "block";
    document.querySelector(".otp-box")?.focus();

    showStatus(
      `${phoneE164} වෙත SMS OTP කේතය යවන ලදී.`,
      `6-digit OTP sent to ${phoneE164}.`,
      "info"
    );
  } catch (error) {
    showStatus(
      `OTP යැවීමට නොහැකි විය: ${error.code || error.message}`,
      `Failed to send OTP: ${error.code || error.message}`,
      "error"
    );
  }
});

// 4. Verify 6-Digit OTP & Finish Registration
document.getElementById("verifyOtpBtn")?.addEventListener("click", async () => {
  const otpBoxes = document.querySelectorAll(".otp-box");
  const code = Array.from(otpBoxes).map((b) => b.value.trim()).join("");

  if (code.length < 6) {
    showStatus(
      "කරුණාකර ඉලක්කම් 6ක OTP කේතය ඇතුළත් කරන්න.",
      "Please enter all 6 OTP digits.",
      "error"
    );
    return;
  }

  if (!phoneConfirmationResult) {
    showStatus(
      "මුලින්ම OTP කේතය යවන්න.",
      "Please request an OTP code first.",
      "error"
    );
    return;
  }

  try {
    showStatus("OTP කේතය තහවුරු කරමින් පවතී...", "Verifying OTP code...", "info");
    const cred = await phoneConfirmationResult.confirm(code);
    const activeUser = cred.user || pendingGoogleUser || auth.currentUser;
    const batch = document.getElementById("studentBatchSelect")?.value || "2027";
    const phoneE164 = activeUser?.phoneNumber || "";

    await completeStudentSession(activeUser, phoneE164, batch);
  } catch (error) {
    showStatus(
      `වැරදි OTP කේතයකි හෝ කාලය ඉකුත් වී ඇත (${error.code || ""}).`,
      `Invalid or expired OTP (${error.code || ""}).`,
      "error"
    );
  }
});

onAuthStateChanged(auth, () => {});