import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Shuffle,
  CheckCircle2,
  XCircle,
  Trophy,
  Users,
  Timer,
  Play,
} from 'lucide-react';
import wordMatchImg from '../assets/images/game_word_match_1796819866865.jpg';
import quizArenaImg from '../assets/images/game_quiz_arena_1796819867720.jpg';
import mathLogicImg from '../assets/images/game_math_logic_1796819869544.jpg';
import { Student } from '../types';

interface GamesViewProps {
  classes: string[];
  students: Student[];
}

type ActiveGame = null | 'word-match' | 'quiz' | 'math' | 'wheel';

const CARD_DECKS: Record<string, { term: string; match: string }[]> = {
  'Fen Bilimleri': [
    { term: 'Nükleotid', match: 'DNA’nın en küçük yapı birimi' },
    { term: 'Pascal Prensibi', match: 'Sıvılar basıncı her yöne iletir' },
    { term: 'Ekinoks', match: 'Gece ve gündüz süresinin eşitliği' },
    { term: 'Katı Basıncı', match: 'Kuvvet bölü temas yüzey alanı' },
    { term: 'Kromozom', match: 'DNA ve özel protein kılıf yapısı' },
    { term: 'Asitler', match: 'Mavi turnusolu kırmızıya çevirir' },
  ],
  Matematik: [
    { term: 'Asal Sayı', match: 'Yalnızca 1 ve kendisine bölünür' },
    { term: 'EBOB', match: 'En büyük ortak bölen' },
    { term: 'EKOK', match: 'En küçük ortak kat' },
    { term: 'Tam Kare', match: 'Karekökü tam sayı olan sayı' },
    { term: 'Hipotenüs', match: 'Dik üçgende en uzun kenar' },
    { term: 'Oran', match: 'İki çokluğun birbirine bölümü' },
  ],
  Türkçe: [
    { term: 'Teşhis', match: 'İnsan dışı varlığa kişilik verme' },
    { term: 'Mübalağa', match: 'Durumu olduğundan fazla abartma' },
    { term: 'Fiilimsi', match: 'Eylemden türeyen yan cümle sözcüğü' },
    { term: 'Öznel Yargı', match: 'Kişisel görüş içeren kanıtlanamaz ifade' },
    { term: 'Deyim', match: 'Kalıplaşmış mecazlı söz öbeği' },
    { term: 'Zarf', match: 'Fiilin zamanını veya durumunu belirtir' },
  ],
};

interface QuizQuestion {
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUIZ_BANK: QuizQuestion[] = [
  {
    subject: 'Fen Bilimleri',
    question: 'Kuzey Yarım Küre’de yaz mevsiminin başlangıcı olarak kabul edilen tarih hangisidir?',
    options: ['21 Mart', '21 Haziran', '23 Eylül', '21 Aralık'],
    correctIndex: 1,
    explanation: '21 Haziran’da Güneş ışınları Yengeç Dönencesi’ne dik gelir ve Kuzey Yarım Küre’de yaz başlar.',
  },
  {
    subject: 'Fen Bilimleri',
    question: 'Bir DNA molekülünde Adenin nükleotidinin karşısına daima hangi organik baz gelir?',
    options: ['Guanin', 'Sitozin', 'Timin', 'Urasil'],
    correctIndex: 2,
    explanation: 'DNA çift zincirinde Adenin (A) ile Timin (T), Guanin (G) ile Sitozin (S) eşleşir.',
  },
  {
    subject: 'Fen Bilimleri',
    question: 'Karda yürürken geniş tabanlı kar ayakkabısı giymemizin temel sebebi nedir?',
    options: [
      'Ağırlığı azaltmak',
      'Yüzey alanını artırarak basıncı azaltmak',
      'Sürtünmeyi tamamen sıfırlamak',
      'Sıvı basıncını artırmak',
    ],
    correctIndex: 1,
    explanation: 'Temas yüzey alanı arttıkça katı basıncı azalır ve kara batma önlenir.',
  },
  {
    subject: 'Matematik',
    question: 'İki basamaklı en küçük asal sayı ile en küçük asal sayının toplamı kaçtır?',
    options: ['11', '12', '13', '15'],
    correctIndex: 2,
    explanation: 'En küçük asal sayı 2, iki basamaklı en küçük asal sayı 11’dir. Toplamları 13 eder.',
  },
  {
    subject: 'Matematik',
    question: 'Bir kenarı 12 cm ve diğer kenarı 18 cm olan dikdörtgen karton, hiç artmayacak şekilde en büyük eş karelere bölünürse bir karenin kenarı kaç cm olur?',
    options: ['3 cm', '4 cm', '6 cm', '9 cm'],
    correctIndex: 2,
    explanation: '12 ve 18 sayılarının EBOB’u 6 olduğundan eş karelerin kenar uzunluğu 6 cm’dir.',
  },
  {
    subject: 'Türkçe',
    question: '“Güneş bugün tüm sınıfa gülümsüyordu.” cümlesinde hangi söz sanatı kullanılmıştır?',
    options: ['Benzetme', 'Kişileştirme', 'Konuşturma', 'Abartma'],
    correctIndex: 1,
    explanation: 'İnsana özgü olan gülümseme özelliği Güneş’e verilerek kişileştirme yapılmıştır.',
  },
  {
    subject: 'Türkçe',
    question: 'Aşağıdaki cümlelerin hangisinde “karşılaştırma” anlamı vardır?',
    options: [
      'Kitapları masanın üzerine özenle yerleştirdi.',
      'Deney düzeneğini kurmak için malzeme bekliyoruz.',
      'Bu yılki bilim şenliği geçen yıla göre daha verimli geçti.',
      'Ders zili çalınca herkes sınıfına geçti.',
    ],
    correctIndex: 2,
    explanation: 'Bu yılki ve geçen yılki bilim şenlikleri verimlilik yönünden karşılaştırılmıştır.',
  },
  {
    subject: 'Sosyal Bilgiler',
    question: 'Yazıyı tarihte ilk kez icat ederek Tarih Çağları’nı başlatan uygarlık hangisidir?',
    options: ['Sümerler', 'Hititler', 'Frigler', 'Urartular'],
    correctIndex: 0,
    explanation: 'Mezopotamya uygarlığı Sümerler çivi yazısını bularak yazılı tarihi başlatmıştır.',
  },
];

export function GamesView({ classes, students }: GamesViewProps) {
  const [activeGame, setActiveGame] = useState<ActiveGame>(null);

  if (activeGame === 'word-match') {
    return <WordMatchGame onBack={() => setActiveGame(null)} />;
  }
  if (activeGame === 'quiz') {
    return <QuizArenaGame onBack={() => setActiveGame(null)} />;
  }
  if (activeGame === 'math') {
    return <MathSprintGame onBack={() => setActiveGame(null)} />;
  }
  if (activeGame === 'wheel') {
    return (
      <ClassroomWheelTool
        classes={classes}
        students={students}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  return (
    <section aria-labelledby="games-heading" className="space-y-6">
      <div>
        <h1
          id="games-heading"
          className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900"
        >
          Eğitsel Sınıf Oyunları
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Akıllı tahtada veya öğrenci cihazlarında doğrudan oynanabilen etkileşimli pekiştirme etkinlikleri.
        </p>
      </div>

      {/* 3 Illustrated Game Cards + 1 Typographic Classroom Tool Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
            <img
              src={wordMatchImg}
              alt="Kavram eşleştirme oyunu kartları"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between">
            <div>
              <div className="text-xs text-slate-500">
                <span>Hafıza ve Kavram</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>Fen / Matematik / Türkçe</span>
              </div>
              <h2 className="mt-1.5 font-display text-xl font-semibold text-slate-900">
                Kavram Eşleştirme Oyunu
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Ders kavramlarını doğru tanımlarıyla en az hamlede eşleştirin. Ünite sonu tekrarları için idealdir.
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-500 tabular-nums">6 Çift · Süreli</span>
              <button
                type="button"
                onClick={() => setActiveGame('word-match')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Oyunu Başlat</span>
              </button>
            </div>
          </div>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
            <img
              src={quizArenaImg}
              alt="Sınıf bilgi yarışması kürsüsü"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between">
            <div>
              <div className="text-xs text-slate-500">
                <span>Çoktan Seçmeli Yarışma</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>Anlık Açıklamalı</span>
              </div>
              <h2 className="mt-1.5 font-display text-xl font-semibold text-slate-900">
                Sınıf Bilgi Yarışması
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Branş soruları ile sınıf içi takım yarışması düzenleyin; her cevaptan sonra kazanım açıklamasını inceleyin.
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {QUIZ_BANK.length} Soru · Seri Puanı
              </span>
              <button
                type="button"
                onClick={() => setActiveGame('quiz')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Yarışmayı Aç</span>
              </button>
            </div>
          </div>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
            <img
              src={mathLogicImg}
              alt="Geometrik cisimler ve abaküs"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between">
            <div>
              <div className="text-xs text-slate-500">
                <span>Zihinden İşlem</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>3 Zorluk Seviyesi</span>
              </div>
              <h2 className="mt-1.5 font-display text-xl font-semibold text-slate-900">
                Matematik ve Mantık Maratonu
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                60 saniyelik hızlı işlem ve sayı örüntüsü yarışması. Öğrencilerin işlem akıcılığını ölçün.
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-500 tabular-nums">60 sn · Hızlı Tur</span>
              <button
                type="button"
                onClick={() => setActiveGame('math')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Maratonu Başlat</span>
              </button>
            </div>
          </div>
        </article>

        {/* 4th Card: Custom typographic/editorial interactive classroom picker card */}
        <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
          <div className="aspect-[4/3] bg-slate-900 text-white p-8 flex flex-col justify-between">
            <div className="text-xs font-mono text-slate-300 tabular-nums">
              {students.length} Kayıtlı Öğrenci · {classes.length} Şube
            </div>
            <div className="space-y-2">
              <div className="font-display text-3xl font-semibold tracking-tight text-white">
                Söz Hakkı ve Grup Dağıtıcı
              </div>
              <p className="text-sm text-slate-300 max-w-md">
                Yoklama listenizdeki şubelerden adil, tekrarsız öğrenci seçimi yapın veya dengeli çalışma grupları kurun.
              </p>
            </div>
            <div className="flex items-center gap-6 font-mono text-xs text-slate-400 tabular-nums">
              <span>Tekrarsız Çekiliş</span>
              <span aria-hidden="true">/</span>
              <span>2–4 Takım Oluşturma</span>
            </div>
          </div>
          <div className="p-6 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Rastgele Öğrenci Seçici
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Öğrenci Takibi menüsündeki sınıflarla doğrudan senkronize çalışır.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveGame('wheel')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" aria-hidden="true" />
              <span>Aracı Aç</span>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}

/* ---------------- 1. Word Match Game ---------------- */

interface MatchCard {
  uid: string;
  pairId: number;
  text: string;
  kind: 'term' | 'match';
}

function WordMatchGame({ onBack }: { onBack: () => void }) {
  const deckNames = Object.keys(CARD_DECKS);
  const [deckName, setDeckName] = useState(deckNames[0]);
  const [cards, setCards] = useState<MatchCard[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);

  const initDeck = (name: string) => {
    const pairs = CARD_DECKS[name];
    const raw: MatchCard[] = [];
    pairs.forEach((p, idx) => {
      raw.push({ uid: `${idx}-t`, pairId: idx, text: p.term, kind: 'term' });
      raw.push({ uid: `${idx}-m`, pairId: idx, text: p.match, kind: 'match' });
    });
    for (let i = raw.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [raw[i], raw[j]] = [raw[j], raw[i]];
    }
    setCards(raw);
    setFlipped([]);
    setMatchedPairs([]);
    setMoves(0);
    setSeconds(0);
  };

  useEffect(() => {
    initDeck(deckName);
  }, [deckName]);

  const isCompleted = cards.length > 0 && matchedPairs.length === CARD_DECKS[deckName].length;

  useEffect(() => {
    if (isCompleted) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isCompleted]);

  const handleFlip = (index: number) => {
    if (flipped.length === 2) return;
    if (flipped.includes(index)) return;
    if (matchedPairs.includes(cards[index].pairId)) return;

    const next = [...flipped, index];
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const first = cards[next[0]];
      const second = cards[next[1]];
      if (first.pairId === second.pairId) {
        setMatchedPairs((prev) => [...prev, first.pairId]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 850);
      }
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Oyunlara Dön</span>
          </button>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
            Kavram Eşleştirme
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {deckNames.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setDeckName(name)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  deckName === name ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => initDeck(deckName)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Karıştır</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between text-sm">
        <div className="font-mono tabular-nums text-slate-700">
          Eşleşme: <strong className="text-slate-900">{matchedPairs.length}</strong> /{' '}
          {CARD_DECKS[deckName].length}
        </div>
        <div className="flex items-center gap-6 font-mono tabular-nums text-slate-700">
          <span>
            Hamle: <strong className="text-slate-900">{moves}</strong>
          </span>
          <span>
            Süre: <strong className="text-slate-900">{seconds} sn</strong>
          </span>
        </div>
      </div>

      {isCompleted ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <Trophy className="w-10 h-10 text-amber-600 mx-auto" />
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Tebrikler, tüm kavramlar eşleşti
          </h2>
          <p className="text-sm text-slate-600 font-mono tabular-nums">
            {deckName} destesi · {moves} hamle · {seconds} saniye
          </p>
          <button
            type="button"
            onClick={() => initDeck(deckName)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Tekrar Oyna</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {cards.map((card, index) => {
            const isFlipped = flipped.includes(index);
            const isMatched = matchedPairs.includes(card.pairId);
            const revealed = isFlipped || isMatched;
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(index)}
                disabled={isMatched}
                className={`min-h-[124px] p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : isFlipped
                      ? 'bg-blue-50 border-blue-400 text-slate-900'
                      : 'bg-white border-slate-200 hover:border-blue-400 text-slate-400'
                }`}
              >
                <span className="text-[11px] font-mono uppercase tracking-wider">
                  {revealed ? (card.kind === 'term' ? 'Kavram' : 'Tanım') : `Kart ${index + 1}`}
                </span>
                <span
                  className={`text-sm leading-snug ${
                    revealed
                      ? card.kind === 'term'
                        ? 'font-display font-semibold text-base text-slate-900'
                        : 'font-medium text-slate-800'
                      : 'text-slate-300 font-medium'
                  }`}
                >
                  {revealed ? card.text : 'Açmak için tıklayın'}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ---------------- 2. Quiz Arena Game ---------------- */

function QuizArenaGame({ onBack }: { onBack: () => void }) {
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = QUIZ_BANK[index];

  const handleAnswer = (optIndex: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIndex);
    if (optIndex === current.correctIndex) {
      setScore((s) => s + 10);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (index + 1 >= QUIZ_BANK.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const restart = () => {
    setIndex(0);
    setSelectedOption(null);
    setScore(0);
    setStreak(0);
    setFinished(false);
  };

  return (
    <section className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Oyunlara Dön</span>
        </button>

        <div className="flex items-center gap-5 font-mono text-sm tabular-nums text-slate-700">
          <span>
            Puan: <strong className="text-blue-700">{score}</strong>
          </span>
          <span>
            Seri: <strong className="text-amber-700">{streak}</strong>
          </span>
        </div>
      </div>

      {finished ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <Trophy className="w-10 h-10 text-amber-600 mx-auto" />
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Bilgi Yarışması Tamamlandı
          </h1>
          <p className="text-sm text-slate-600 font-mono tabular-nums">
            Toplam Puan: {score} / {QUIZ_BANK.length * 10}
          </p>
          <button
            type="button"
            onClick={restart}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Yarışmayı Sıfırla</span>
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{current.subject}</span>
            <span className="font-mono tabular-nums">
              Soru {index + 1} / {QUIZ_BANK.length}
            </span>
          </div>

          <h2 className="font-display text-xl font-semibold text-slate-900 leading-snug">
            {current.question}
          </h2>

          <div className="grid grid-cols-1 gap-3">
            {current.options.map((opt, optIdx) => {
              const isChosen = selectedOption === optIdx;
              const isCorrect = optIdx === current.correctIndex;
              let btnStyle =
                'bg-white border-slate-200 text-slate-800 hover:border-blue-400 hover:bg-slate-50';
              if (selectedOption !== null) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                } else if (isChosen) {
                  btnStyle = 'bg-red-50 border-red-400 text-red-950';
                } else {
                  btnStyle = 'bg-white border-slate-200 text-slate-400';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={selectedOption !== null}
                  onClick={() => handleAnswer(optIdx)}
                  className={`w-full px-4 py-3.5 rounded-lg border text-left text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer ${btnStyle}`}
                >
                  <span>
                    <strong className="font-mono mr-2.5">
                      {String.fromCharCode(65 + optIdx)}.
                    </strong>
                    {opt}
                  </span>
                  {selectedOption !== null && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  )}
                  {selectedOption !== null && isChosen && !isCorrect && (
                    <XCircle className="w-5 h-5 text-red-700 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-slate-700">{current.explanation}</p>
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                {index + 1 >= QUIZ_BANK.length ? 'Sonucu Gör' : 'Sonraki Soru'}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/* ---------------- 3. Math Sprint Game ---------------- */

type Difficulty = 'kolay' | 'orta' | 'zor';

function generateMathProblem(diff: Difficulty) {
  let a = 0;
  let b = 0;
  let op = '+';
  let answer = 0;

  if (diff === 'kolay') {
    a = Math.floor(Math.random() * 25) + 5;
    b = Math.floor(Math.random() * 20) + 3;
    op = Math.random() > 0.4 ? '+' : '-';
    if (op === '-' && a < b) [a, b] = [b, a];
    answer = op === '+' ? a + b : a - b;
  } else if (diff === 'orta') {
    const mode = Math.floor(Math.random() * 3);
    if (mode === 0) {
      a = Math.floor(Math.random() * 14) + 3;
      b = Math.floor(Math.random() * 12) + 3;
      op = '×';
      answer = a * b;
    } else {
      a = Math.floor(Math.random() * 80) + 20;
      b = Math.floor(Math.random() * 45) + 12;
      op = Math.random() > 0.5 ? '+' : '-';
      if (op === '-' && a < b) [a, b] = [b, a];
      answer = op === '+' ? a + b : a - b;
    }
  } else {
    const mode = Math.floor(Math.random() * 2);
    if (mode === 0) {
      a = Math.floor(Math.random() * 18) + 11;
      b = Math.floor(Math.random() * 9) + 4;
      op = '×';
      answer = a * b;
    } else {
      b = Math.floor(Math.random() * 12) + 4;
      answer = Math.floor(Math.random() * 18) + 6;
      a = b * answer;
      op = '÷';
    }
  }

  const wrongSet = new Set<number>([answer]);
  while (wrongSet.size < 4) {
    const offset = (Math.floor(Math.random() * 9) + 1) * (Math.random() > 0.5 ? 1 : -1);
    const candidate = Math.max(0, answer + offset);
    wrongSet.add(candidate);
  }
  const choices = Array.from(wrongSet).sort(() => Math.random() - 0.5);
  return { prompt: `${a} ${op} ${b} = ?`, answer, choices };
}

function MathSprintGame({ onBack }: { onBack: () => void }) {
  const [difficulty, setDifficulty] = useState<Difficulty>('orta');
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(true);
  const [problem, setProblem] = useState(() => generateMathProblem('orta'));
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    if (!running) return;
    if (timeLeft <= 0) {
      setRunning(false);
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [running, timeLeft]);

  const restart = (nextDiff: Difficulty = difficulty) => {
    setDifficulty(nextDiff);
    setTimeLeft(60);
    setRunning(true);
    setScore(0);
    setSolved(0);
    setFeedback(null);
    setProblem(generateMathProblem(nextDiff));
  };

  const handlePick = (choice: number) => {
    if (!running) return;
    if (choice === problem.answer) {
      setScore((s) => s + 10);
      setSolved((c) => c + 1);
      setFeedback('correct');
    } else {
      setScore((s) => Math.max(0, s - 3));
      setFeedback('wrong');
    }
    setTimeout(() => {
      setFeedback(null);
      setProblem(generateMathProblem(difficulty));
    }, 220);
  };

  return (
    <section className="space-y-6 max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Oyunlara Dön</span>
        </button>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(['kolay', 'orta', 'zor'] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => restart(d)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer ${
                difficulty === d ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 font-mono text-sm tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <Timer className="w-4 h-4 text-blue-700" />
            Kalan Süre: <strong className="text-slate-900">{timeLeft} sn</strong>
          </span>
          <span className="text-slate-700">
            Doğru: <strong className="text-emerald-700">{solved}</strong> · Puan:{' '}
            <strong className="text-blue-700">{score}</strong>
          </span>
        </div>

        {!running ? (
          <div className="py-8 text-center space-y-4">
            <Trophy className="w-10 h-10 text-amber-600 mx-auto" />
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Süre Doldu
            </h2>
            <p className="text-sm text-slate-600 font-mono tabular-nums">
              {solved} doğru işlem · Toplam {score} puan
            </p>
            <button
              type="button"
              onClick={() => restart(difficulty)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Yeniden Başlat</span>
            </button>
          </div>
        ) : (
          <>
            <div
              className={`py-8 text-center rounded-xl border transition-colors ${
                feedback === 'correct'
                  ? 'bg-emerald-50 border-emerald-300'
                  : feedback === 'wrong'
                    ? 'bg-red-50 border-red-300'
                    : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="font-mono text-4xl sm:text-5xl font-semibold text-slate-900 tabular-nums">
                {problem.prompt}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {problem.choices.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handlePick(c)}
                  className="py-4 text-xl font-mono font-semibold tabular-nums bg-white border border-slate-200 hover:border-blue-600 hover:bg-blue-50/40 rounded-xl text-slate-900 transition-colors cursor-pointer"
                >
                  {c}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ---------------- 4. Classroom Wheel & Group Maker ---------------- */

function ClassroomWheelTool({
  classes,
  students,
  onBack,
}: {
  classes: string[];
  students: Student[];
  onBack: () => void;
}) {
  const [selectedClass, setSelectedClass] = useState(classes[0] || '8-A');
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [currentWinner, setCurrentWinner] = useState<Student | null>(null);
  const [groupCount, setGroupCount] = useState(2);
  const [groups, setGroups] = useState<Student[][]>([]);

  const roster = useMemo(
    () => students.filter((s) => s.className === selectedClass),
    [students, selectedClass]
  );

  const remaining = useMemo(
    () => roster.filter((s) => !pickedIds.includes(s.id)),
    [roster, pickedIds]
  );

  const pickRandomStudent = () => {
    const pool = remaining.length > 0 ? remaining : roster;
    if (pool.length === 0) return;
    if (remaining.length === 0) {
      setPickedIds([]);
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setCurrentWinner(chosen);
    setPickedIds((prev) =>
      remaining.length === 0 ? [chosen.id] : [...prev, chosen.id]
    );
  };

  const buildGroups = () => {
    const shuffled = [...roster].sort(() => Math.random() - 0.5);
    const result: Student[][] = Array.from({ length: groupCount }, () => []);
    shuffled.forEach((student, idx) => {
      result[idx % groupCount].push(student);
    });
    setGroups(result);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Oyunlara Dön</span>
          </button>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
            Söz Hakkı ve Grup Dağıtıcı
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {classes.map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => {
                setSelectedClass(cls);
                setPickedIds([]);
                setCurrentWinner(null);
                setGroups([]);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                selectedClass === cls ? 'bg-blue-700 text-white' : 'text-slate-600'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Random Student Picker */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Tekrarsız Öğrenci Seçimi
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Kalan: {remaining.length} / {roster.length}
            </span>
          </div>

          <div className="py-10 px-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
            {currentWinner ? (
              <div>
                <div className="font-mono text-xs text-slate-500 tabular-nums">
                  Okul No #{currentWinner.number} · {currentWinner.className}
                </div>
                <div className="mt-2 font-display text-3xl font-semibold text-slate-900">
                  {currentWinner.fullName}
                </div>
              </div>
            ) : (
              <div className="text-sm text-slate-500">
                Sınıftan rastgele bir öğrenci seçmek için aşağıdaki butona tıklayın.
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={pickRandomStudent}
              disabled={roster.length === 0}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              <span>Rastgele Öğrenci Seç</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPickedIds([]);
                setCurrentWinner(null);
              }}
              className="px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Sıfırla
            </button>
          </div>
        </div>

        {/* Team / Group Builder */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Dengeli Grup Oluşturucu
            </h2>
            <select
              aria-label="Grup Sayısı"
              value={groupCount}
              onChange={(e) => setGroupCount(Number(e.target.value))}
              className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg"
            >
              <option value={2}>2 Grup</option>
              <option value={3}>3 Grup</option>
              <option value={4}>4 Grup</option>
            </select>
          </div>

          <button
            type="button"
            onClick={buildGroups}
            disabled={roster.length === 0}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span>{selectedClass} Sınıfını Gruplara Ayır</span>
          </button>

          {groups.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {groups.map((grp, i) => (
                <div key={i} className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
                  <div className="text-xs font-semibold text-blue-700 mb-2">
                    {i + 1}. Grup ({grp.length} kişi)
                  </div>
                  <ul className="space-y-1 text-sm text-slate-700">
                    {grp.map((st) => (
                      <li key={st.id} className="truncate">
                        <span className="font-mono text-xs text-slate-400 mr-1.5">
                          {st.number}
                        </span>
                        {st.fullName}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
