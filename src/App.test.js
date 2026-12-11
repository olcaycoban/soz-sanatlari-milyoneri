import { render, screen } from "@testing-library/react";
import App from "./App";
import { STAGES, earnedForStage, formatPoints, stageMax, standings } from "./gameData";

beforeEach(() => {
  sessionStorage.clear();
});

test("başlığı gösterir", () => {
  render(<App />);
  expect(
    screen.getByRole("heading", { name: "Söz Sanatları Milyoneri" })
  ).toBeInTheDocument();
});

test("her aşamada üç soru vardır", () => {
  expect(STAGES).toHaveLength(4);
  STAGES.forEach((stage) => {
    expect(stage.questions).toHaveLength(3);
  });
});

test("aşama puanları birbirine karışmaz", () => {
  const records = [
    { stageIndex: 0, earned: 1000, correct: true },
    { stageIndex: 0, earned: 0, correct: false },
    { stageIndex: 1, earned: 10000, correct: true },
  ];
  expect(earnedForStage(records, 0)).toBe(1000);
  expect(earnedForStage(records, 1)).toBe(10000);
  expect(earnedForStage(records, 2)).toBe(0);
  expect(earnedForStage(records, 3)).toBe(0);
  expect(stageMax(STAGES[0])).toBe(8000);
  expect(stageMax(STAGES[3])).toBe(2250000);
  expect(formatPoints(1000000)).toBe("1.000.000");
});

test("kazanan doğru sayısına göre belirlenir", () => {
  const names = ["Ayşe", "Berk", "Cem", "Deniz"];
  const records = [
    { stageIndex: 0, earned: 1000, correct: true },
    { stageIndex: 0, earned: 2000, correct: true },
    { stageIndex: 0, earned: 5000, correct: true },
    { stageIndex: 3, earned: 1000000, correct: true },
  ];
  const board = standings(names, records);
  expect(board.winners.map((row) => row.name)).toEqual(["Ayşe"]);
  expect(board.ranked[0].correct).toBe(3);
  expect(board.ranked.map((row) => row.name)).toEqual(["Ayşe", "Deniz", "Berk", "Cem"]);
});

test("dört yarışmacı alanı vardır", () => {
  render(<App />);
  expect(screen.getAllByPlaceholderText(/yarışmacı/)).toHaveLength(4);
});

test("her sorunun tek doğru şıkkı ve açıklaması vardır", () => {
  const arts = new Set();
  STAGES.forEach((stage) => {
    stage.questions.forEach((question) => {
      expect(question.choices.map((choice) => choice.id)).toEqual(["A", "B", "C", "D"]);
      const answer = question.choices.find((choice) => choice.id === question.answer);
      expect(answer).toBeTruthy();
      expect(question.explanation.length).toBeGreaterThan(30);
      arts.add(question.art);
      if (question.kind === "identify") {
        expect(answer.text).toBe(question.art);
      }
    });
  });
  expect(arts).toEqual(
    new Set(["Benzetme", "Kişileştirme", "Konuşturma", "Tezat", "Abartma"])
  );
});
