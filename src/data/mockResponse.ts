import type { ExplanationLanguage, TutorResponse } from "../types/tutor";

export function getMockTutorResponse(lang: ExplanationLanguage): TutorResponse {
  const isHinglish = lang === "hinglish";

  return {
    status: "bug",
    conceptName: "Binary Search Boundaries",
    misconceptionTitle: isHinglish
      ? "Loop last element check karne se pehle hi ruk raha hai"
      : "Loop exits one step too early when left meets right",
    problematicSnippet: "while (left < right) {",
    explanation: isHinglish
      ? "Jab array mein sirf ek hi element bachta hai, tab left aur right dono same index par hote hain. Tumhara loop sirf tab tak chalta hai jab left chhota ho right se, isliye woh aakhiri element kabhi check hi nahi hota."
      : "When the search space shrinks down to a single remaining element, left and right point to the exact same index. Because your loop stops as soon as left equals right, that final element is never checked.",
    additionalIssues: [],
    analogyExplanation: isHinglish
      ? 'Socho tum ek book mein page dhoondh rahe ho aur tumne ek-ek karke saare pages hata diye jab tak sirf 1 page bacha. Tumhara rule bolta hai "agar 1 se zyada page bache hain tabhi check karo"—toh tum uss aakhiri page ko bina dekhe hi book band kar dete ho!'
      : 'Imagine narrowing down a physical dictionary until only 1 page is left. Your rule says "only keep looking if there is more than 1 page left"—so you slam the book shut without ever checking that final page.',
    debugWalkthrough: {
      sampleInput: "nums = [2, 5, 9], target = 9",
      expectedOutput: "2",
      actualOutput: "-1",
      steps: [
        {
          step: 1,
          state: "left = 0, right = 2, mid = 1",
          action: isHinglish
            ? "nums[1] = 5 hai jo 9 se chhota hai, toh left = mid + 1 (2) ban gaya."
            : "nums[1] is 5 (< 9), so left moves to mid + 1 (2).",
          isBugPoint: false,
        },
        {
          step: 2,
          state: "left = 2, right = 2",
          action: isHinglish
            ? "Loop condition (left < right) → (2 < 2) FALSE ho gayi!"
            : "Loop check (left < right) → (2 < 2) evaluates to FALSE.",
          isBugPoint: true,
        },
        {
          step: 3,
          state: "return -1",
          action: isHinglish
            ? "Loop exit ho gaya aur -1 return hua, jabki 9 index 2 par hai."
            : "Loop exits and returns -1 even though 9 is at index 2.",
          isBugPoint: false,
        },
      ],
    },
    proofGate: [
      {
        id: "q1",
        type: "dry-run",
        question: isHinglish
          ? "Array [2, 5, 9] aur target = 9 ke liye, jab loop exit hota hai tab left aur right ki values kya hoti hain?"
          : "For array [2, 5, 9] and target = 9, what are left and right right when your loop exits?",
        options: [
          "left = 0, right = 2",
          "left = 2, right = 2",
          "left = 1, right = 2",
          "left = 3, right = 2",
        ],
        correctIndex: 1,
        hint: isHinglish
          ? "First iteration mein mid = 1 (value 5) aayega, jo 9 se chhota hai. Ab left update hoga."
          : "On iteration 1, mid = 1 (value 5 < 9), so left moves to mid + 1.",
        wrongFeedback: isHinglish
          ? "Dobara trace karo: mid = 1 par nums[1] = 5 hai, toh left = 1 + 1 = 2 ban jayega."
          : "Trace iteration 1 again: nums[1] is 5, which is less than 9, so left becomes 2.",
      },
      {
        id: "q2",
        type: "fix",
        question: isHinglish
          ? "Kaunsi loop condition ensure karegi ki last single element bhi check ho?"
          : "Which loop condition guarantees the final single element is checked?",
        options: [
          "while (left <= right)",
          "while (left < right - 1)",
          "while (left != right)",
          "while (left > right)",
        ],
        correctIndex: 0,
        hint: isHinglish
          ? "Humein loop tab bhi chalana hai jab left aur right barabar hon."
          : "We still need the loop body to run when left and right are equal.",
        wrongFeedback: isHinglish
          ? "Is condition mein bhi left == right wala case skip ho jayega."
          : "That condition still skips the case where left equals right.",
      },
    ],
    unlockedSolution: {
      optimalCode: `public int search(int[] nums, int target) {
            int left = 0;
            int right = nums.length - 1;

            while (left <= right) {
                int mid = left + (right - left) / 2;
                if (nums[mid] == target) return mid;
                else if (nums[mid] < target) left = mid + 1;
                else right = mid - 1;
            }
            return -1;
        }`,
      timeComplexity: "O(log n)",
      spaceComplexity: "O(1)",
      keyTakeaway: isHinglish
        ? "Jab search space inclusive [left, right] ho, toh hamesha left <= right use karo."
        : "When using an inclusive [left, right] search space, always loop while left <= right.",
      relatedTopics: ["Binary Search Boundaries", "Loop Invariants"],
      practiceProblems: [
        {
          title: "Search Insert Position",
          difficulty: "Easy",
          focus:
            "Drills inclusive binary search boundaries and handling elements that may not exist in the array.",
        },
      ],
    },
  };
}
