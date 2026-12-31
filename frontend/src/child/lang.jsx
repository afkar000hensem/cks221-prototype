import { useSyncExternalStore } from "react";

const TEXT = {
  en: {
    speech: "en-US",
    hello: "Hello", read: "Read to me", choose: "Choose one",
    bigger: "A+ Bigger text", smaller: "A− Smaller text",
    who: "Who are you?", tap: "Tap your 3 pictures", back: "Back",
    retry: "Let’s try again", picked: "of 3 picked",
    audiobook: "Audiobooks", phonics: "Phonics Match", quiz: "Quiz", rewards: "My Rewards", counting: "Count the Stars",
    cat: "cat", fish: "fish", apple: "apple", ball: "ball", car: "car", star: "star", dog: "dog", sun: "sun",
    wrong: "Let’s try again", offline: "Cannot reach the server",
    first: "First Star", bright: "Bright Star", champion: "Champion", earnedBadge: "Earned",
    myStars: (n) => `You have ${n} ${n === 1 ? "star" : "stars"}`,
    needMore: (n) => `${n} more to go`,
    listen: "Listen", listenStory: "Listen to story", wellDone: "Well done!", backActivities: "Back to activities",
    questionOf: (i, n) => `Question ${i} of ${n}`,
    earned: (s, n) => `You earned ${s} ${s === 1 ? "star" : "stars"} out of ${n}.`,

    logout: "Log out", staffLink: "Teacher / Admin", goBack: "Go back",
    loginTitle: "Teacher / Admin Login", username: "Username", password: "Password", login: "Log in",
    teacherGreeting: (name) => `Hello Teacher ${name}! Welcome to your Dashboard!`,
    adminGreeting: (name) => `Hello Admin ${name}! Welcome to your Panel!`,
    reports: "Individual reports", loadError: "Could not load results. Log in as a teacher.",
    overview: "Class overview", common: "Most common mistake", none: "none yet",
    child: "Child", teacher: "Teacher", admin: "Admin", answers: "Answers", correct: "Correct", stars: "Stars",
    summary: (a, c, s) => `${a} answers, ${c}% correct, ${s} stars`,
    reportOf: (name) => `${name}’s report`, activities: "Activities", mistakes: "Mistakes",
    noMistakes: "No mistakes recorded.", practice: "(needs practice)",
    activityLine: (c, n) => `${c}% of ${n} correct`,
    times: (n) => `${n} ${n === 1 ? "time" : "times"}`,
    users: "Users", classes: "Classes", content: "Content",
    addUser: "Add user", addClass: "Add class", addChild: "Add child", addQuestion: "Add question",
    edit: "Edit", delete: "Delete", rename: "Rename", deleteClass: "Delete class", remove: "Remove",
    name: "Name", className: "Class name", question: "Question", options: "Options: b,d",
    answer: "Correct answer", errorType: "Error type", passwordHint: "Password (8+)",
    newPassword: "New password (leave empty to keep)", editOptions: "Options, separated by commas",
    reportsTab: "Reports", myChildren: "My children", newChild: "Add new child",
    speakText: "Read-aloud text (optional)", story: "Story (audiobooks only)",
    saved: "Saved", adminLogin: "Please log in as admin at /login",
    confirmDelete: (x) => `Delete ${x}?`,
    fromClass: (x) => `${x} from this class`,
  },
  ms: {
    speech: "ms-MY",
    hello: "Hai", read: "Bacakan", choose: "Pilih satu",
    bigger: "A+ Besarkan", smaller: "A− Kecilkan",
    who: "Siapa awak?", tap: "Tekan 3 gambar awak", back: "Kembali",
    retry: "Jom cuba lagi", picked: "daripada 3 dipilih",
    audiobook: "Buku Audio", phonics: "Padan Bunyi", quiz: "Kuiz", rewards: "Ganjaran Saya", counting: "Kira Bintang",
    cat: "kucing", fish: "ikan", apple: "epal", ball: "bola", car: "kereta", star: "bintang", dog: "anjing", sun: "matahari",
    wrong: "Jom cuba lagi", offline: "Server tidak dapat dihubungi",
    first: "Bintang Pertama", bright: "Bintang Terang", champion: "Juara", earnedBadge: "Dapat",
    myStars: (n) => `Awak ada ${n} bintang`,
    needMore: (n) => `Lagi ${n} bintang`,
    listen: "Dengar", listenStory: "Dengar cerita", wellDone: "Syabas!", backActivities: "Kembali ke aktiviti",
    questionOf: (i, n) => `Soalan ${i} daripada ${n}`,
    earned: (s, n) => `Awak dapat ${s} bintang daripada ${n}.`,

    logout: "Log keluar", staffLink: "Guru / Pentadbir", goBack: "Kembali",
    loginTitle: "Log Masuk Guru / Pentadbir", username: "Nama pengguna", password: "Kata laluan", login: "Log masuk",
    teacherGreeting: (name) => `Hai Cikgu ${name}! Selamat datang ke papan pemuka anda!`,
    adminGreeting: (name) => `Hai Pentadbir ${name}! Selamat datang ke panel anda!`,
    reports: "Laporan individu", loadError: "Keputusan tidak dapat dimuatkan. Sila log masuk sebagai guru.",
    overview: "Ringkasan kelas", common: "Kesilapan paling kerap", none: "tiada lagi",
    child: "Kanak-kanak", teacher: "Guru", admin: "Pentadbir", answers: "Jawapan", correct: "Betul", stars: "Bintang",
    summary: (a, c, s) => `${a} jawapan, ${c}% betul, ${s} bintang`,
    reportOf: (name) => `Laporan ${name}`, activities: "Aktiviti", mistakes: "Kesilapan",
    noMistakes: "Tiada kesilapan direkodkan.", practice: "(perlu latihan)",
    activityLine: (c, n) => `${c}% daripada ${n} betul`,
    times: (n) => `${n} kali`,
    users: "Pengguna", classes: "Kelas", content: "Kandungan",
    addUser: "Tambah pengguna", addClass: "Tambah kelas", addChild: "Tambah kanak-kanak", addQuestion: "Tambah soalan",
    edit: "Sunting", delete: "Padam", rename: "Tukar nama", deleteClass: "Padam kelas", remove: "Keluarkan",
    name: "Nama", className: "Nama kelas", question: "Soalan", options: "Pilihan: b,d",
    answer: "Jawapan betul", errorType: "Jenis kesilapan", passwordHint: "Kata laluan (8+)",
    newPassword: "Kata laluan baharu (biarkan kosong untuk kekal)", editOptions: "Pilihan, dipisahkan dengan koma",
    reportsTab: "Laporan", myChildren: "Kanak-kanak saya", newChild: "Tambah kanak-kanak baharu",
    speakText: "Teks untuk dibaca (pilihan)", story: "Cerita (buku audio sahaja)",
    saved: "Disimpan",
    "A child needs 3 pictures": "Kanak-kanak perlukan 3 gambar",
    "Choose a child who has no class": "Pilih kanak-kanak yang tiada kelas",
    "This activity already has that question": "Aktiviti ini sudah ada soalan itu", adminLogin: "Sila log masuk sebagai pentadbir di /login",
    confirmDelete: (x) => `Padam ${x}?`,
    fromClass: (x) => `${x} daripada kelas ini`,

    // Error types
    "b/d mix-up": "keliru b/d", "p/q mix-up": "keliru p/q", "m/w mix-up": "keliru m/w",
    abc: "abjad", colour: "warna", shape: "bentuk", rhyme: "rima", listening: "mendengar",

    // Messages sent by the server
    "Wrong username or password": "Nama pengguna atau kata laluan salah",
    "Too many attempts. Try again later.": "Terlalu banyak cubaan. Cuba lagi nanti.",
    "Access denied": "Akses ditolak", "Please log in": "Sila log masuk",
    "Username already taken": "Nama pengguna sudah digunakan",
    "Cannot delete: it still has classes or results": "Tidak boleh dipadam: masih ada kelas atau keputusan",
    "You cannot delete yourself": "Anda tidak boleh memadam akaun sendiri",
    "That already exists": "Sudah wujud",
    "Password needs 8+ characters": "Kata laluan perlu 8 aksara atau lebih",
  },
};

// One shared choice: every component that uses it updates together
const listeners = new Set();
const read = () => (localStorage.getItem("lang") === "ms" ? "ms" : "en");
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function toggle() {
  localStorage.setItem("lang", read() === "en" ? "ms" : "en");
  listeners.forEach((listener) => listener());
}

export function useLanguage() {
  const lang = useSyncExternalStore(subscribe, read);
  return { t: TEXT[lang], toggle, button: lang === "en" ? "Bahasa Melayu" : "English" };
}