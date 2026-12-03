import { questionBank, type Item } from "@/data/questions";
import { satDomains } from "@/data/satDomains";

export type TestDifficulty = "easy" | "medium" | "hard";
export type TestQuestion = Item & {
  difficulty: TestDifficulty;
  domainName: string;
};

export type SATReadingTest = {
  id: number;
  title: string;
  subtitle: string;
  moduleOne: TestQuestion[];
  moduleTwoStandard: TestQuestion[];
  moduleTwoAdvanced: TestQuestion[];
};

const skillOrder = [
  "Central ideas and details",
  "Inferences",
  "Command of evidence",
  "Words in context",
  "Text structure and purpose",
  "Cross-text connections",
  "Rhetorical synthesis",
  "Transitions",
  "Boundaries",
  "Form, structure, and sense",
];

const difficultyRank: Record<TestDifficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};

const bySkill = new Map(
  skillOrder.map((skill) => [
    skill,
    questionBank.filter((question) => question.skill === skill),
  ]),
);

function makeTestQuestion(question: Item, scenarioIndex: number): TestQuestion {
  const difficulty: TestDifficulty =
    scenarioIndex < 12 ? "easy" : scenarioIndex < 24 ? "medium" : "hard";
  const domainName =
    satDomains.find((domain) =>
      (domain.skills as readonly string[]).includes(question.skill),
    )?.shortName ?? "Reading & Writing";

  return { ...question, difficulty, domainName };
}

function interleaveBySkill(items: TestQuestion[]): TestQuestion[] {
  const grouped = new Map<string, TestQuestion[]>();
  for (const skill of skillOrder) grouped.set(skill, []);
  for (const item of items) grouped.get(item.skill)?.push(item);

  const mixed: TestQuestion[] = [];
  let round = 0;
  while (mixed.length < items.length) {
    let added = false;
    for (const skill of skillOrder) {
      const item = grouped.get(skill)?.[round];
      if (item) {
        mixed.push(item);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }
  return mixed;
}

function evenlySpaced(items: TestQuestion[], count: number): TestQuestion[] {
  if (count >= items.length) return [...items];
  if (count === 2) return [items[0], items[items.length - 1]];
  if (count === 3) {
    return [items[0], items[Math.floor((items.length - 1) / 2)], items[items.length - 1]];
  }
  return items.slice(0, count);
}

function buildTest(testIndex: number): SATReadingTest {
  const testSkillGroups = skillOrder.map((skill, skillIndex) => {
    const source = bySkill.get(skill) ?? [];
    const assigned = source
      .map((question, scenarioIndex) => ({ question, scenarioIndex }))
      .filter(({ scenarioIndex }) => (scenarioIndex + skillIndex) % 5 === testIndex)
      .map(({ question, scenarioIndex }) =>
        makeTestQuestion(question, scenarioIndex),
      );
    return assigned;
  });

  // Seven skills contribute three questions and three skills contribute two:
  // this gives exactly 27 questions in Module 1.
  const moduleOneItems = testSkillGroups.flatMap((items, skillIndex) => {
    const count = ((skillIndex + testIndex * 3) % 10) < 7 ? 3 : 2;
    return evenlySpaced(items, count);
  });

  const moduleOneIds = new Set(moduleOneItems.map((item) => item.id));
  const moduleTwoPool = testSkillGroups.flatMap((items) =>
    items.filter((item) => !moduleOneIds.has(item.id)),
  );

  // Nine shared questions appear in either Module 2 route. The remaining
  // questions are split into a standard route and a more challenging route.
  const common: TestQuestion[] = [];
  for (let skillIndex = 0; skillIndex < skillOrder.length && common.length < 9; skillIndex += 1) {
    const skill = skillOrder[skillIndex];
    const candidates = testSkillGroups[skillIndex].filter(
      (item) => !moduleOneIds.has(item.id),
    );
    const chosen =
      candidates.find((item) => item.difficulty === "medium") ??
      candidates[0];
    if (chosen) common.push(chosen);
  }

  const commonIds = new Set(common.map((item) => item.id));
  const routeSpecific = moduleTwoPool
    .filter((item) => !commonIds.has(item.id))
    .sort((a, b) => {
      const difference =
        difficultyRank[a.difficulty] - difficultyRank[b.difficulty];
      return difference || a.id - b.id;
    });

  const standardOnly = routeSpecific.slice(0, 18);
  const advancedOnly = routeSpecific.slice(-18);

  const moduleOne = interleaveBySkill(moduleOneItems);
  const moduleTwoStandard = interleaveBySkill([...common, ...standardOnly]);
  const moduleTwoAdvanced = interleaveBySkill([...common, ...advancedOnly]);

  if (
    moduleOne.length !== 27 ||
    moduleTwoStandard.length !== 27 ||
    moduleTwoAdvanced.length !== 27
  ) {
    throw new Error("SAT practice test modules must contain exactly 27 questions.");
  }

  return {
    id: testIndex + 1,
    title: `Practice Test ${testIndex + 1}`,
    subtitle:
      testIndex === 0
        ? "A complete Reading & Writing benchmark"
        : "A fresh full-length Reading & Writing challenge",
    moduleOne,
    moduleTwoStandard,
    moduleTwoAdvanced,
  };
}

export const satReadingTests = Array.from({ length: 5 }, (_, index) =>
  buildTest(index),
);
