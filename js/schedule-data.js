/* ==========================================
   JD SMART PHYSICS - SCHEDULE & FEES DATA
   පසුව Time Table සහ Fees පහසුවෙන් මෙතනින් Update කරන්න
========================================== */

const SCHEDULE_DATA = {
    timetable: [
        {
            batch: "2026 A/L",
            type: {
                si: "[පන්ති වර්ගය ඇතුළත් කරන්න]",
                en: "[Enter Class Type]"
            },
            institute: {
                si: "Sakya - ගම්පහ",
                en: "Sakya - Gampaha"
            },
            day: {
                si: "[දිනය ඇතුළත් කරන්න]",
                en: "[Enter Day]"
            },
            time: {
                si: "[වේලාව ඇතුළත් කරන්න]",
                en: "[Enter Time]"
            },
            isPlaceholder: true
        },
        {
            batch: "2027 A/L",
            type: {
                si: "[පන්ති වර්ගය ඇතුළත් කරන්න]",
                en: "[Enter Class Type]"
            },
            institute: {
                si: "Sahethra - දොම්පේ",
                en: "Sahethra - Dompe"
            },
            day: {
                si: "[දිනය ඇතුළත් කරන්න]",
                en: "[Enter Day]"
            },
            time: {
                si: "[වේලාව ඇතුළත් කරන්න]",
                en: "[Enter Time]"
            },
            isPlaceholder: true
        },
        {
            batch: "2028 A/L",
            type: {
                si: "[පන්ති වර්ගය ඇතුළත් කරන්න]",
                en: "[Enter Class Type]"
            },
            institute: {
                si: "Online (Zoom Live)",
                en: "Online (Zoom Live)"
            },
            day: {
                si: "[දිනය ඇතුළත් කරන්න]",
                en: "[Enter Day]"
            },
            time: {
                si: "[වේලාව ඇතුළත් කරන්න]",
                en: "[Enter Time]"
            },
            isPlaceholder: true
        },
        {
            batch: "All Batches",
            type: {
                si: "[පන්ති වර්ගය ඇතුළත් කරන්න]",
                en: "[Enter Class Type]"
            },
            institute: {
                si: "Physical & Online",
                en: "Physical & Online"
            },
            day: {
                si: "[දිනය ඇතුළත් කරන්න]",
                en: "[Enter Day]"
            },
            time: {
                si: "[වේලාව ඇතුළත් කරන්න]",
                en: "[Enter Time]"
            },
            isPlaceholder: true
        }
    ],

    fees: [
        {
            id: "theory",
            title: {
                si: "සිද්ධාන්ත පන්ති (Theory)",
                en: "Theory Class"
            },
            badge: "Monthly",
            badgeColor: "neon-green-text",
            featured: false,
            currency: "Rs.",
            amount: "---- /=",
            features: {
                si: [
                    "මුද්‍රිත නිබන්ධන (Printed Tutes)",
                    "විෂය ඒකක ආවරණය",
                    "විස්තර පසුව එක් කරන්න"
                ],
                en: [
                    "Printed Tutes Included",
                    "Full Unit Coverage",
                    "Add details later"
                ]
            }
        },
        {
            id: "revision-paper",
            title: {
                si: "පුනරීක්ෂණ + ප්‍රශ්න පත්‍ර (Revision + Paper)",
                en: "Revision + Paper Class"
            },
            badge: "Monthly",
            badgeColor: "neon-red-text",
            featured: true,
            currency: "Rs.",
            amount: "---- /=",
            features: {
                si: [
                    "සම්පූර්ණ පුනරීක්ෂණ නිබන්ධන",
                    "ඉලක්කගත ප්‍රශ්න පත්‍ර (Model Papers)",
                    "විස්තර පසුව එක් කරන්න"
                ],
                en: [
                    "Complete Revision Tutes",
                    "Targeted Model Papers",
                    "Add details later"
                ]
            }
        },
        {
            id: "paper-only",
            title: {
                si: "ප්‍රශ්න පත්‍ර පන්තිය (Paper Class Only)",
                en: "Paper Class Only"
            },
            badge: "Monthly",
            badgeColor: "neon-green-text",
            featured: false,
            currency: "Rs.",
            amount: "---- /=",
            features: {
                si: [
                    "MCQ, Structured & Essay සාකච්ඡාව",
                    "කාල කළමනාකරණ පුහුණුව",
                    "විස්තර පසුව එක් කරන්න"
                ],
                en: [
                    "MCQ, Structured & Essay Discussion",
                    "Time Management Training",
                    "Add details later"
                ]
            }
        }
    ]
};

/* ==========================================
   RENDER FUNCTIONS (Time Table & Fees)
========================================== */
function renderScheduleAndFees(lang = "si") {
    renderTimetable(lang);
    renderFees(lang);
}

function renderTimetable(lang = "si") {
    const tbody = document.getElementById("timetableBody");
    if (!tbody || !Array.isArray(SCHEDULE_DATA.timetable)) return;

    tbody.innerHTML = SCHEDULE_DATA.timetable
        .map((row) => {
            const pClass = row.isPlaceholder ? 'class="placeholder-cell"' : "";
            const typeText = row.type[lang] || row.type.si;
            const instText = row.institute[lang] || row.institute.si;
            const dayText = row.day[lang] || row.day.si;
            const timeText = row.time[lang] || row.time.si;

            return `
                <tr>
                    <td><span class="batch-tag">${escapeHtml(row.batch)}</span></td>
                    <td ${pClass}>${escapeHtml(typeText)}</td>
                    <td>${escapeHtml(instText)}</td>
                    <td ${pClass}>${escapeHtml(dayText)}</td>
                    <td ${pClass}>${escapeHtml(timeText)}</td>
                </tr>
            `;
        })
        .join("");
}

function renderFees(lang = "si") {
    const feesGrid = document.querySelector(".fees-grid");
    if (!feesGrid || !Array.isArray(SCHEDULE_DATA.fees)) return;

    feesGrid.innerHTML = SCHEDULE_DATA.fees
        .map((fee) => {
            const titleText = fee.title[lang] || fee.title.si;
            const featureList = fee.features[lang] || fee.features.si;
            const featuredClass = fee.featured ? "featured-fee" : "";

            const itemsHtml = featureList
                .map(
                    (feat) =>
                        `<li><i class="fa-solid fa-circle-check"></i> <span>${escapeHtml(feat)}</span></li>`
                )
                .join("");

            return `
                <div class="glass-card fee-card ${featuredClass}">
                    <div class="fee-header">
                        <h4>${escapeHtml(titleText)}</h4>
                        <span class="fee-badge ${fee.badgeColor}">${escapeHtml(fee.badge)}</span>
                    </div>
                    <div class="fee-amount">
                        <span class="currency">${escapeHtml(fee.currency)}</span>
                        <span class="amount">${escapeHtml(fee.amount)}</span>
                    </div>
                    <ul class="fee-details">
                        ${itemsHtml}
                    </ul>
                </div>
            `;
        })
        .join("");
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// Initial render on load
document.addEventListener("DOMContentLoaded", () => {
    const savedLang = localStorage.getItem("jd_site_lang") || "si";
    renderScheduleAndFees(savedLang);
});