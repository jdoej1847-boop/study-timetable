
"use strict";

/* =====================================
   1. รายชื่อวันเรียน
===================================== */

const days = [
    "จันทร์",
    "อังคาร",
    "พุธ",
    "พฤหัสบดี",
    "ศุกร์"
];


/* =====================================
   2. ระบบจัดเก็บข้อมูล
===================================== */

// โหลดข้อมูลอย่างปลอดภัย
function loadData(key, defaultValue) {
    try {
        const data = localStorage.getItem(key);
        return data !== null ? JSON.parse(data) : defaultValue;
    } catch (error) {
        console.error("โหลดข้อมูลไม่สำเร็จ:", error);
        return defaultValue;
    }
}

// ข้อมูลรายวิชา
let subjects = loadData("studySubjects", []);

if (!Array.isArray(subjects)) {
    subjects = [];
}

// ข้อมูลนักเรียน
const defaultProfile = {
    fullName: "ชื่อ-นามสกุล",
    nickname: "-",
    studentId: "-",
    department: "-",
    studentClass: "-"
};

const savedProfile = loadData("studentProfile", {});

let studentProfile = {
    ...defaultProfile,
    ...(savedProfile && typeof savedProfile === "object" &&
        !Array.isArray(savedProfile) ? savedProfile : {})
};


/* =====================================
   3. ระบบบันทึกข้อมูล
===================================== */

// บันทึกรายวิชา
function saveData() {
    try {
        localStorage.setItem(
            "studySubjects",
            JSON.stringify(subjects)
        );

        return true;

    } catch (error) {
        console.error("บันทึกรายวิชาไม่สำเร็จ:", error);
        alert("ไม่สามารถบันทึกข้อมูลรายวิชาได้");
        return false;
    }
}

// บันทึกโปรไฟล์
function saveProfileData() {
    try {
        localStorage.setItem(
            "studentProfile",
            JSON.stringify(studentProfile)
        );

        return true;

    } catch (error) {
        console.error("บันทึกโปรไฟล์ไม่สำเร็จ:", error);
        alert("ไม่สามารถบันทึกข้อมูลโปรไฟล์ได้");
        return false;
    }
}


/* =====================================
   4. เปิดแบบฟอร์มเพิ่มรายวิชา
===================================== */

function openForm() {

    const form = document.getElementById("subjectForm");
    const editId = document.getElementById("editId");
    const title = document.getElementById("formTitle");
    const modal = document.getElementById("subjectModal");

    if (!form || !modal) return;

    form.reset();

    if (editId) editId.value = "";

    if (title) {
        title.textContent = "เพิ่มรายวิชา";
    }

    modal.style.display = "flex";
}


/* =====================================
   5. ปิดแบบฟอร์มรายวิชา
===================================== */

function closeForm() {

    const modal = document.getElementById("subjectModal");

    if (modal) {
        modal.style.display = "none";
    }

}


/* =====================================
   6. เพิ่มและแก้ไขรายวิชา
===================================== */

function setupSubjectForm() {

    const form = document.getElementById("subjectForm");

    if (!form) {
        console.error("ไม่พบ subjectForm ใน HTML");
        return;
    }

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const id = document.getElementById("editId").value;

        const name = document.getElementById("subjectName").value.trim();

        const teacher = document.getElementById("teacher").value.trim();

        const room = document.getElementById("room").value.trim();

        const day = document.getElementById("day").value;

        const start = document.getElementById("startTime").value;

        const end = document.getElementById("endTime").value;


        // ตรวจสอบข้อมูล
        if (!name || !start || !end || !day) {
            alert("กรุณากรอกข้อมูลให้ครบ");
            return;
        }

        // ตรวจสอบวันเรียน
        if (!days.includes(day)) {
            alert("กรุณาเลือกวันเรียนให้ถูกต้อง");
            return;
        }

        // ตรวจสอบเวลา
        if (end <= start) {
            alert("เวลาเลิกเรียนต้องมากกว่าเวลาเริ่มเรียน");
            return;
        }

        // สร้างข้อมูลรายวิชา
        const subject = {
            id: id || Date.now().toString(),
            name,
            teacher,
            room,
            day,
            start,
            end
        };

        // แก้ไขรายวิชา
        if (id) {

            const index = subjects.findIndex(
                item => item.id === id
            );

            if (index === -1) {
                alert("ไม่พบรายวิชาที่ต้องการแก้ไข");
                return;
            }

            subjects[index] = subject;

        } else {

            // เพิ่มรายวิชาใหม่
            subjects.push(subject);

        }

        if (!saveData()) return;

        renderSchedule();

        closeForm();

        alert(
            id
                ? "แก้ไขรายวิชาเรียบร้อย!"
                : "เพิ่มรายวิชาเรียบร้อย!"
        );

    });

}


/* =====================================
   7. ป้องกัน HTML Injection
===================================== */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}


/* =====================================
   8. แสดงตารางเรียน
===================================== */

function renderSchedule() {

    const grid = document.getElementById("scheduleGrid");

    const count = document.getElementById("subjectCount");

    if (!grid) return;

    grid.innerHTML = "";

    days.forEach(day => {

        // ค้นหารายวิชาตามวัน
        const daySubjects = subjects

            .filter(subject => subject.day === day)

            .sort((a, b) =>
                String(a.start).localeCompare(String(b.start))
            );

        let content = `
            <div class="day-card">

                <h3>วัน${day}</h3>
        `;

        // กรณีไม่มีรายวิชา
        if (daySubjects.length === 0) {

            content += `
                <p class="empty">
                    ยังไม่มีรายวิชา
                </p>
            `;

        }

        // แสดงรายวิชา
        daySubjects.forEach(subject => {

            content += `
                <div class="subject-card">

                    <h4>${escapeHTML(subject.name)}</h4>

                    <p>
                        เวลา:
                        ${escapeHTML(subject.start)}
                        -
                        ${escapeHTML(subject.end)}
                    </p>

                    <p>
                        อาจารย์:
                        ${escapeHTML(subject.teacher || "-")}
                    </p>

                    <p>
                        ห้องเรียน:
                        ${escapeHTML(subject.room || "-")}
                    </p>

                    <div class="actions">

                        <button
                            type="button"
                            class="edit-btn"
                            data-action="edit"
                            data-id="${escapeHTML(subject.id)}">

                            แก้ไข

                        </button>

                        <button
                            type="button"
                            class="delete-btn"
                            data-action="delete"
                            data-id="${escapeHTML(subject.id)}">

                            ลบ

                        </button>

                    </div>

                </div>
            `;

        });

        content += `</div>`;

        grid.insertAdjacentHTML("beforeend", content);

    });

    // นับจำนวนรายวิชา
    if (count) {
        count.textContent = subjects.length;
    }

}


/* =====================================
   9. ระบบปุ่มแก้ไขและลบรายวิชา
===================================== */

function setupScheduleButtons() {

    const grid = document.getElementById("scheduleGrid");

    if (!grid) return;

    grid.addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button || !grid.contains(button)) return;

        const id = button.dataset.id;

        const action = button.dataset.action;

        if (action === "edit") {
            editSubject(id);
        }

        if (action === "delete") {
            deleteSubject(id);
        }

    });

}


/* =====================================
   10. แก้ไขรายวิชา
===================================== */

function editSubject(id) {

    const subject = subjects.find(
        item => item.id === id
    );

    if (!subject) {
        alert("ไม่พบรายวิชาที่ต้องการแก้ไข");
        return;
    }

    document.getElementById("editId").value = subject.id;

    document.getElementById("subjectName").value = subject.name;

    document.getElementById("teacher").value = subject.teacher || "";

    document.getElementById("room").value = subject.room || "";

    document.getElementById("day").value = subject.day;

    document.getElementById("startTime").value = subject.start;

    document.getElementById("endTime").value = subject.end;

    document.getElementById("formTitle").textContent = "แก้ไขรายวิชา";

    document.getElementById("subjectModal").style.display = "flex";

}


/* =====================================
   11. ลบรายวิชา
===================================== */

function deleteSubject(id) {

    const confirmDelete = confirm(
        "คุณต้องการลบรายวิชานี้หรือไม่?"
    );

    if (!confirmDelete) return;

    const oldSubjects = subjects;

    subjects = subjects.filter(
        item => item.id !== id
    );

    if (!saveData()) {
        subjects = oldSubjects;
        return;
    }

    renderSchedule();

}


/* =====================================
   12. STUDENT PROFILE SYSTEM
===================================== */

// แสดงข้อมูลนักเรียน
function renderProfile() {

    const displayName = document.getElementById("displayName");

    if (!displayName) return;

    displayName.textContent = studentProfile.fullName;

    document.getElementById("displayNickname").textContent =
        "ชื่อเล่น: " + studentProfile.nickname;

    document.getElementById("displayStudentId").textContent =
        "รหัสนักเรียน: " + studentProfile.studentId;

    document.getElementById("displayDepartment").textContent =
        "แผนกวิชา: " + studentProfile.department;

    document.getElementById("displayClass").textContent =
        "ระดับชั้น: " + studentProfile.studentClass;

}


/* =====================================
   13. เปิดและปิดหน้าต่างโปรไฟล์
===================================== */

// เปิดหน้าต่างแก้ไขโปรไฟล์
function openProfile() {

    document.getElementById("fullName").value =
        studentProfile.fullName === "ชื่อ-นามสกุล"
            ? ""
            : studentProfile.fullName;

    document.getElementById("nickname").value =
        studentProfile.nickname === "-"
            ? ""
            : studentProfile.nickname;

    document.getElementById("studentId").value =
        studentProfile.studentId === "-"
            ? ""
            : studentProfile.studentId;

    document.getElementById("department").value =
        studentProfile.department === "-"
            ? ""
            : studentProfile.department;

    document.getElementById("studentClass").value =
        studentProfile.studentClass === "-"
            ? ""
            : studentProfile.studentClass;

    document.getElementById("profileModal").style.display = "flex";

}


// ปิดหน้าต่างโปรไฟล์
function closeProfile() {

    const modal = document.getElementById("profileModal");

    if (modal) {
        modal.style.display = "none";
    }

}


/* =====================================
   14. บันทึกโปรไฟล์นักเรียน
===================================== */

function setupProfileForm() {

    const form = document.getElementById("profileForm");

    if (!form) {
        console.error("ไม่พบ profileForm ใน HTML");
        return;
    }

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const fullName =
            document.getElementById("fullName").value.trim();

        if (!fullName) {
            alert("กรุณากรอกชื่อและนามสกุล");
            return;
        }

        const oldProfile = studentProfile;

        studentProfile = {

            fullName,

            nickname:
                document.getElementById("nickname").value.trim() || "-",

            studentId:
                document.getElementById("studentId").value.trim() || "-",

            department:
                document.getElementById("department").value.trim() || "-",

            studentClass:
                document.getElementById("studentClass").value.trim() || "-"

        };

        if (!saveProfileData()) {
            studentProfile = oldProfile;
            return;
        }

        renderProfile();

        closeProfile();

        alert("บันทึกข้อมูลนักเรียนเรียบร้อยแล้ว!");

    });

}


/* =====================================
   15. PROFILE IMAGE UPLOAD
===================================== */

const PROFILE_IMAGE_KEY = "profileImage";

// แสดงรูปโปรไฟล์
function showProfileImage(imageData) {

    const profileImage = document.getElementById("profileImage");

    const profileAvatar = document.getElementById("profileAvatar");

    if (!profileImage || !profileAvatar) return;

    profileImage.src = imageData;

    profileImage.style.display = "block";

    profileAvatar.style.display = "none";

}


// โหลดรูปภาพที่บันทึกไว้
function loadProfileImage() {

    const savedImage = loadData(PROFILE_IMAGE_KEY, null);

    if (savedImage && typeof savedImage === "string") {
        showProfileImage(savedImage);
    }

}


// ลดขนาดรูปก่อนบันทึก
function compressImage(file) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = function(event) {

            const image = new Image();

            image.onload = function() {

                const canvas = document.createElement("canvas");

                const maxWidth = 900;
                const maxHeight = 900;

                let width = image.width;
                let height = image.height;

                // ปรับขนาดรูป
                if (width > maxWidth || height > maxHeight) {

                    const ratio = Math.min(
                        maxWidth / width,
                        maxHeight / height
                    );

                    width = Math.round(width * ratio);
                    height = Math.round(height * ratio);

                }

                canvas.width = width;
                canvas.height = height;

                const context = canvas.getContext("2d");

                if (!context) {
                    reject(new Error("ไม่สามารถประมวลผลรูปภาพได้"));
                    return;
                }

                context.drawImage(image, 0, 0, width, height);

                const compressedImage = canvas.toDataURL(
                    "image/jpeg",
                    0.8
                );

                resolve(compressedImage);

            };

            image.onerror = function() {
                reject(new Error("ไม่สามารถอ่านรูปภาพได้"));
            };

            image.src = event.target.result;

        };

        reader.onerror = function() {
            reject(new Error("อ่านไฟล์รูปภาพไม่สำเร็จ"));
        };

        reader.readAsDataURL(file);

    });

}


// ระบบเลือกรูปภาพ
function setupImageUpload() {

    const imageUpload = document.getElementById("imageUpload");

    if (!imageUpload) {
        console.error("ไม่พบ imageUpload ใน HTML");
        return;
    }

    imageUpload.addEventListener("change", async function(event) {

        const file = event.target.files[0];

        if (!file) return;

        // ตรวจสอบประเภทไฟล์
        if (!file.type.startsWith("image/")) {
            alert("กรุณาเลือกไฟล์รูปภาพ");
            imageUpload.value = "";
            return;
        }

        // ตรวจสอบขนาดไฟล์
        if (file.size > 10 * 1024 * 1024) {
            alert("กรุณาเลือกรูปภาพขนาดไม่เกิน 10 MB");
            imageUpload.value = "";
            return;
        }

        try {

            const imageData = await compressImage(file);

            // บันทึกรูปภาพ
            localStorage.setItem(
                PROFILE_IMAGE_KEY,
                JSON.stringify(imageData)
            );

            // แสดงรูปภาพ
            showProfileImage(imageData);

            alert("เปลี่ยนรูปโปรไฟล์เรียบร้อยแล้ว!");

        } catch (error) {

            console.error("อัปโหลดรูปภาพไม่สำเร็จ:", error);

            alert("ไม่สามารถบันทึกรูปภาพได้ กรุณาลองใช้รูปอื่น");

        }

        imageUpload.value = "";

    });

}


/* =====================================
   16. เริ่มต้นระบบเว็บไซต์
===================================== */

function initWebsite() {

    // แสดงตารางเรียน
    renderSchedule();

    // แสดงข้อมูลนักเรียน
    renderProfile();

    // โหลดรูปโปรไฟล์
    loadProfileImage();

    // ตั้งค่าระบบรายวิชา
    setupSubjectForm();

    // ตั้งค่าปุ่มแก้ไขและลบ
    setupScheduleButtons();

    // ตั้งค่าระบบโปรไฟล์
    setupProfileForm();

    // ตั้งค่าระบบอัปโหลดรูป
    setupImageUpload();

    console.log("Study Timetable เริ่มต้นทำงานเรียบร้อย!");

}


// ตรวจสอบว่า HTML โหลดเสร็จหรือยัง
if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", initWebsite);

} else {

    initWebsite();

}
