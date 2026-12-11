export const QUESTION_SECONDS = 30;

export function pointsFor(correct, secondsLeft) {
  if (!correct) return 0;
  const seconds = Math.round(Number(secondsLeft) || 0);
  return Math.max(0, Math.min(QUESTION_SECONDS, seconds));
}

export const ARTS = [
  {
    name: "Benzetme",
    hint: "Bir varlık, başka bir varlığa genellikle “gibi” ya da “kadar” ile benzetilir.",
  },
  {
    name: "Kişileştirme",
    hint: "İnsan dışındaki varlığa insan özelliği verilir. Konuşma yoksa sanat kişileştirmedir.",
  },
  {
    name: "Konuşturma",
    hint: "İnsan dışındaki varlık söz söyler. Cümle kurup konuşuyorsa cevap konuşturmadır.",
  },
  {
    name: "Tezat",
    hint: "Birbirine zıt kavramlar aynı cümlede karşı karşıya getirilir.",
  },
  {
    name: "Abartma",
    hint: "Bir durum, olduğundan çok daha büyük ya da çok daha küçük gösterilir.",
  },
];

export const STAGES = [
  {
    id: 1,
    name: "Hilalin Işığı",
    eyebrow: "Aşama 1",
    intro: "İlk basamak. Cümledeki en belirgin söz sanatını bul.",
    questions: [
      {
        id: "q1",
        kind: "identify",
        art: "Benzetme",
        points: 30,
        prompt: "Bu cümlede hangi söz sanatı vardır?",
        sentence: "Mehmetçik, karanlıkta bir hilal gibi parlıyordu.",
        choices: [
          { id: "A", text: "Kişileştirme" },
          { id: "B", text: "Benzetme" },
          { id: "C", text: "Tezat" },
          { id: "D", text: "Abartma" },
        ],
        answer: "B",
        explanation:
          "Mehmetçik, hilale “gibi” edatıyla benzetilmiştir. Benzeyen Mehmetçik, kendisine benzetilen hilaldir. Bu söz sanatı benzetmedir.",
      },
      {
        id: "q2",
        kind: "identify",
        art: "Abartma",
        points: 30,
        prompt: "Bu cümlede hangi söz sanatı vardır?",
        sentence: "Mehmetçik'in sesi, o gece bütün şehirlerde aynı anda yankılandı.",
        choices: [
          { id: "A", text: "Kişileştirme" },
          { id: "B", text: "Konuşturma" },
          { id: "C", text: "Tezat" },
          { id: "D", text: "Abartma" },
        ],
        answer: "D",
        explanation:
          "Bir insanın sesinin aynı anda bütün şehirlerde yankılanması gerçekte mümkün değildir. Söz, etkisini büyütmek için abartılmıştır.",
      },
      {
        id: "q3",
        kind: "identify",
        art: "Tezat",
        points: 30,
        prompt: "Bu cümlede hangi söz sanatı vardır?",
        sentence: "O gece hem hüzün hem sevinç vardı.",
        choices: [
          { id: "A", text: "Benzetme" },
          { id: "B", text: "Abartma" },
          { id: "C", text: "Tezat" },
          { id: "D", text: "Kişileştirme" },
        ],
        answer: "C",
        explanation:
          "Hüzün ve sevinç birbirine zıttır. Bu iki duygu aynı cümlede karşı karşıya getirildiği için tezata başvurulmuştur.",
      },
    ],
  },
  {
    id: 2,
    name: "Siperdeki Söz",
    eyebrow: "Aşama 2",
    intro: "İkinci basamak. Özellikle kişileştirme ile konuşturmayı karıştırma.",
    questions: [
      {
        id: "q4",
        kind: "identify",
        art: "Kişileştirme",
        points: 30,
        prompt: "Bu cümlede hangi söz sanatı vardır?",
        sentence: "Yaşlı çınar, şehitliğin başında yıllardır nöbet tutuyordu.",
        choices: [
          { id: "A", text: "Kişileştirme" },
          { id: "B", text: "Konuşturma" },
          { id: "C", text: "Benzetme" },
          { id: "D", text: "Tezat" },
        ],
        answer: "A",
        explanation:
          "Çınar bir ağaçtır; nöbet tutmak ise insana özgü bir davranıştır. Ağaca insan özelliği verilmiş ama konuşturulmamıştır. Bu yüzden sanat kişileştirmedir.",
      },
      {
        id: "q5",
        kind: "identify",
        art: "Konuşturma",
        points: 30,
        prompt: "Bu cümlede hangi söz sanatı vardır?",
        sentence: "Bayrak, rüzgârda doğrulup “Bu toprak benim yurdum.” dedi.",
        choices: [
          { id: "A", text: "Kişileştirme" },
          { id: "B", text: "Konuşturma" },
          { id: "C", text: "Abartma" },
          { id: "D", text: "Tezat" },
        ],
        answer: "B",
        explanation:
          "Bayrak hem doğrulmuş hem de söz söylemiştir. İnsan dışı bir varlık konuşturulduğunda sanatın adı konuşturmadır. Yalnızca insan özelliği verilseydi kişileştirme olurdu.",
      },
      {
        id: "q6",
        kind: "identify",
        art: "Benzetme",
        points: 30,
        prompt: "Bu cümlede hangi söz sanatı vardır?",
        sentence: "Askerlerin azmi, kayalara tutunan kartallar gibi dimdikti.",
        choices: [
          { id: "A", text: "Kişileştirme" },
          { id: "B", text: "Abartma" },
          { id: "C", text: "Konuşturma" },
          { id: "D", text: "Benzetme" },
        ],
        answer: "D",
        explanation:
          "Askerlerin azmi, kartallara “gibi” edatıyla benzetilmiştir. Bu söz sanatı benzetmedir.",
      },
    ],
  },
  {
    id: 3,
    name: "Destanın Dili",
    eyebrow: "Aşama 3",
    intro: "Üçüncü basamak. Zıtlığı, abartıyı ve insan özelliği yüklemeyi ayır.",
    questions: [
      {
        id: "q7",
        kind: "identify",
        art: "Tezat",
        points: 30,
        prompt: "Bu cümlede hangi söz sanatı vardır?",
        sentence: "Mehmetçik, en karanlık anda en aydınlık kararını verdi.",
        choices: [
          { id: "A", text: "Tezat" },
          { id: "B", text: "Benzetme" },
          { id: "C", text: "Abartma" },
          { id: "D", text: "Kişileştirme" },
        ],
        answer: "A",
        explanation:
          "“Karanlık” ile “aydınlık” zıt anlamlı sözcüklerdir. Karşıt iki durum aynı cümlede bir araya getirilmiştir. Bu söz sanatı tezattır.",
      },
      {
        id: "q8",
        kind: "identify",
        art: "Abartma",
        points: 30,
        prompt: "Bu cümlede hangi söz sanatı vardır?",
        sentence: "Bir hilal uğruna tek nefeste üç günlük yolu aldı.",
        choices: [
          { id: "A", text: "Konuşturma" },
          { id: "B", text: "Tezat" },
          { id: "C", text: "Abartma" },
          { id: "D", text: "Benzetme" },
        ],
        answer: "C",
        explanation:
          "Üç günlük yolun tek nefeste alınması olağanüstü bir büyütmedir. Anlatımı güçlendirmek için abartma yapılmıştır.",
      },
      {
        id: "q9",
        kind: "identify",
        art: "Kişileştirme",
        points: 30,
        prompt: "Bu cümlede hangi söz sanatı vardır?",
        sentence: "Rüzgâr, şehitliğin üstünde usulca dolaşıp yaprakları okşuyordu.",
        choices: [
          { id: "A", text: "Konuşturma" },
          { id: "B", text: "Kişileştirme" },
          { id: "C", text: "Abartma" },
          { id: "D", text: "Tezat" },
        ],
        answer: "B",
        explanation:
          "Rüzgâra, insana özgü bir eylem olan okşamak yüklenmiştir. Söz söyletilmediği için bu kişileştirmedir, konuşturma değildir.",
      },
    ],
  },
  {
    id: 4,
    name: "Milyonerlik",
    eyebrow: "Aşama 4",
    intro: "Zirve. Birbirine benzeyen sanatları ayır ve doğru cümleyi seç.",
    reminder:
      "İnsan dışı varlık yalnızca insan gibi davranıyorsa kişileştirme, söz söylüyorsa konuşturmadır.",
    questions: [
      {
        id: "q10",
        kind: "identify",
        art: "Konuşturma",
        points: 30,
        prompt: "Bu cümlede hangi söz sanatı vardır?",
        sentence:
          "Toprak, eğilip Mehmetçik'in kulağına “Rahat uyu, ben buradayım.” diye fısıldadı.",
        choices: [
          { id: "A", text: "Konuşturma" },
          { id: "B", text: "Kişileştirme" },
          { id: "C", text: "Benzetme" },
          { id: "D", text: "Abartma" },
        ],
        answer: "A",
        explanation:
          "Toprak eğilmiş ve cümle kurarak konuşmuştur. İnsan dışı varlık söz söylediği için sanat konuşturmadır.",
      },
      {
        id: "q11",
        kind: "which",
        art: "Tezat",
        points: 30,
        prompt: "Aşağıdaki cümlelerin hangisinde tezat vardır?",
        sentence: "",
        choices: [
          { id: "A", text: "Vatan, evlatlarını bağrına bastı." },
          { id: "B", text: "Gözleri gülüyor, içi ağlıyordu." },
          { id: "C", text: "Bir narası yedi gün boyunca yankılandı." },
          { id: "D", text: "Hilal, bir kalkan gibi duruyordu ufukta." },
        ],
        answer: "B",
        explanation:
          "B seçeneğinde gülmek ve ağlamak zıt durumlardır; bu tezattır. A kişileştirme, C abartma, D ise “gibi” ile yapılmış benzetmedir.",
      },
      {
        id: "q12",
        kind: "which",
        art: "Konuşturma",
        points: 30,
        prompt: "Aşağıdaki cümlelerin hangisinde konuşturma vardır?",
        sentence: "",
        choices: [
          { id: "A", text: "Tarih, bu kahramanlığın önünde eğildi." },
          { id: "B", text: "O bakış, düşmanı kilometrelerce uzağa savurdu." },
          { id: "C", text: "Yürekleri, çelikten kalkanlar gibi sağlamdı." },
          {
            id: "D",
            text: "Ay, siperlere bakıp “Işığım bu gece size emanet.” dedi.",
          },
        ],
        answer: "D",
        explanation:
          "D seçeneğinde ay konuşturulmuştur. A kişileştirmedir; tarih yalnızca eğilmiş, konuşmamıştır. B abartma, C benzetmedir.",
      },
    ],
  },
];

export function formatPoints(value) {
  return new Intl.NumberFormat("tr-TR").format(value);
}

export function stageMax(stage) {
  return stage.questions.length * QUESTION_SECONDS;
}

export function earnedForStage(records, stageIndex) {
  return records
    .filter((record) => record.stageIndex === stageIndex)
    .reduce((sum, record) => sum + record.earned, 0);
}

export function correctCount(records, stageIndex) {
  return records.filter(
    (record) => record.stageIndex === stageIndex && record.correct
  ).length;
}

export function artSummary(records) {
  return ARTS.map((art) => {
    const rows = records.filter((record) => record.art === art.name);
    return {
      name: art.name,
      hint: art.hint,
      correct: rows.filter((record) => record.correct).length,
      total: rows.length,
    };
  });
}

export function standings(names, records) {
  const rows = STAGES.map((stage, index) => {
    const earned = earnedForStage(records, index);
    const max = stageMax(stage);
    const correct = correctCount(records, index);
    return {
      index,
      name: (names[index] || "").trim() || `${index + 1}. yarışmacı`,
      stage: stage.name,
      eyebrow: stage.eyebrow,
      earned,
      max,
      correct,
      ratio: max ? earned / max : 0,
    };
  });
  const ranked = [...rows].sort((a, b) => {
    if (b.earned !== a.earned) return b.earned - a.earned;
    if (b.correct !== a.correct) return b.correct - a.correct;
    return a.index - b.index;
  });
  const leader = ranked[0];
  const winners = ranked.filter((row) => row.earned === leader.earned);
  return { rows, ranked, winners };
}

export function buildReport(names, records) {
  const board = standings(names, records);
  const lines = [
    "Söz Sanatları Milyoneri",
    "7. sınıf Türkçe · Bir Hilal Uğruna",
    "Her aşamayı ayrı bir yarışmacı çözdü. Her soru 30 saniyedir. Doğru cevap, kalan saniye kadar puan getirir.",
    "",
  ];

  board.ranked.forEach((row, place) => {
    lines.push(
      `${place + 1}. ${row.name} · ${row.eyebrow} ${row.stage}: ${row.correct}/3 doğru · ${formatPoints(row.earned)} puan`
    );
  });

  lines.push(
    "",
    board.winners.length === 1
      ? `Kazanan: ${board.winners[0].name}`
      : `Berabere: ${board.winners.map((row) => row.name).join(", ")}`
  );

  lines.push("", "Söz sanatları:");
  artSummary(records).forEach((art) => {
    lines.push(`${art.name}: ${art.correct}/${art.total}`);
  });

  return lines.join("\n");
}
