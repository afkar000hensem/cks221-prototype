import { useState } from "react";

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
  },
};

// The choice is remembered on the device, so every child screen shares it
export function useLanguage() {
  const [lang, setLang] = useState(() => localStorage.getItem("lang") === "ms" ? "ms" : "en");

  function toggle() {
    const next = lang === "en" ? "ms" : "en";
    localStorage.setItem("lang", next);
    setLang(next);
  }

  return { t: TEXT[lang], toggle, button: lang === "en" ? "Bahasa Melayu" : "English" };
}
