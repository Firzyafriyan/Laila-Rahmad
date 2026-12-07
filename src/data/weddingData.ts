export interface EventItem {
  id: string;
  title: string;
  badgeNote?: string;
  dayName: string;
  dateDisplay: string;
  timeDisplay: string;
  venue: string;
  address: string;
  mapsUrl: string;
  calendarStartUtc: string;
  calendarEndUtc: string;
  calendarDetails: string;
}

export interface DigitalWallet {
  id: string;
  provider: string;
  type: "bank" | "ewallet";
  accountName: string;
  accountNumber: string;
  username?: string;
  accentGradient: string;
}

export interface WishItem {
  id: string;
  name: string;
  attendance: "Hadir" | "Tidak Hadir";
  message: string;
  createdAt: string;
}

const EVENT_MAPS_URL =
  "https://www.google.com/maps/place/8%C2%B022'23.0%22S+113%C2%B028'33.4%22E/@-8.3730507,113.4733772,17z/data=!3m1!4b1!4m4!3m3!8m2!3d-8.3730507!4d113.4759521";

export const WEDDING_DATA = {
  shortTitle: "Laila & Rahmad",
  fullTitle: "The Wedding of Laila & Rahmad",
  bride: {
    fullName: "Lailatul Fitria",
    shortName: "Laila",
    initial: "L",
    parentLabel: "Putri dari",
    father: "Bapak Moh. Sholeh",
    mother: "Ibu Suriati",
  },
  groom: {
    fullName: "Rahmad Dony Suliyanto",
    shortName: "Rahmad",
    initial: "R",
    parentLabel: "Putra dari",
    father: "Bapak Nur Hamid",
    mother: "Ibu Selly Marcellina",
  },
  highlightDates: "10 & 15 . 12 . 2026",
  akadTargetIso: "2026-12-10T10:00:00+07:00",
  resepsiTargetIso: "2026-12-15T08:00:00+07:00",
  audioUrl: "/audio/asmalibrasi.mp3",
  quote: {
    text: "“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.”",
    source: "Q.S. Ar-Rum : 21",
  },
  introMessage:
    "Dengan memohon rahmat dan ridho Allah SWT, tanpa mengurangi rasa hormat kami mengundang Bapak/Ibu/Saudara/i serta kerabat sekalian untuk menghadiri dan memberikan doa restu pada acara pernikahan kami.",
  countdownNote:
    "Dan kami bersyukur, dipertemukan Allah di waktu terbaik. Kini kami menanti hari istimewa kami bersama doa restu Anda.",
  events: [
    {
      id: "akad",
      title: "Akad Nikah",
      badgeNote: "Tamu khusus dari mempelai pria",
      dayName: "Kamis",
      dateDisplay: "10 Desember 2026",
      timeDisplay: "10.00 WIB - Selesai",
      venue: "Kediaman Bapak Moh. Sholeh",
      address: "Dsn. Kauman, Puger Kulon, Puger, Kab. Jember",
      mapsUrl: EVENT_MAPS_URL,
      calendarStartUtc: "20261210T030000Z",
      calendarEndUtc: "20261210T060000Z",
      calendarDetails:
        "Akad Nikah Lailatul Fitria & Rahmad Dony Suliyanto (Tamu khusus dari mempelai pria) di Kediaman Bapak Moh. Sholeh, Dsn. Kauman, Puger Kulon, Puger.",
    },
    {
      id: "resepsi",
      title: "Resepsi",
      dayName: "Selasa",
      dateDisplay: "15 Desember 2026",
      timeDisplay: "08.00 WIB - Selesai",
      venue: "Kediaman Bapak Moh. Sholeh",
      address: "Dsn. Kauman, Puger Kulon, Puger, Jember",
      mapsUrl: EVENT_MAPS_URL,
      calendarStartUtc: "20261215T010000Z",
      calendarEndUtc: "20261215T140000Z",
      calendarDetails:
        "Resepsi Pernikahan Lailatul Fitria & Rahmad Dony Suliyanto di Kediaman Bapak Moh. Sholeh, Dsn. Kauman, Puger Kulon, Jember.",
    },
  ] satisfies EventItem[],
  giftIntro:
    "Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat mengirimkannya secara cashless melalui dompet digital di bawah ini.",
  wallets: [
    {
      id: "mandiri",
      provider: "BANK MANDIRI",
      type: "bank",
      accountName: "LAILATUL FITRIA",
      accountNumber: "1430027638996",
      accentGradient: "from-[#0E2444] via-[#1B3B6B] to-[#2B4C7E]",
    },
    {
      id: "shopeepay",
      provider: "SHOPEEPAY",
      type: "ewallet",
      accountName: "fitriaella_",
      username: "fitriaella_",
      accountNumber: "082330669329",
      accentGradient: "from-[#1A355B] via-[#274B7D] to-[#3A659E]",
    },
  ] satisfies DigitalWallet[],
  closingMessage:
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Atas kehadiran serta doa restunya, kami ucapkan terima kasih.",
};
