import type { CodeLanguage } from "../types/tutor";

export interface PresetProblem {
  id: string;
  label: string;
  codeLanguage: CodeLanguage;
  problemStatement: string;
  userCode: string;
}

export const PRESET_PROBLEMS: PresetProblem[] = [
  {
    id: "binary-search",
    label: "Binary Search Bug",
    codeLanguage: "Java",
    problemStatement:
      "Given a sorted array of integers nums and an integer target, return the index of target if it exists, otherwise return -1.",
    userCode: `public int search(int[] nums, int target) {
    int left = 0;
    int right = nums.length - 1;

    while (left < right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;
        else if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
  },
  {
    id: "sliding-window",
    label: "Sliding Window Bug",
    codeLanguage: "JavaScript",
    problemStatement:
      "Find the length of the longest substring without repeating characters in a given string s.",
    userCode: `function lengthOfLongestSubstring(s) {
  const seen = new Set();
  let left = 0;
  let maxLen = 0;

  for (let right = 0; right < s.length; right++) {
    if (seen.has(s[right])) {
      seen.delete(s[left]);
      left++;
    }
    seen.add(s[right]);
    maxLen = Math.max(maxLen, right - left + 1);
  }
  return maxLen;
}`,
  },
  {
    id: "two-sum",
    label: "Two Sum Bug",
    codeLanguage: "Java",
    problemStatement:
      "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may not use the same element twice.",
    userCode: `public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> map = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        map.put(nums[i], i);
    }
    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i];
        if (map.containsKey(complement)) {
            return new int[] { i, map.get(complement) };
        }
    }
    return new int[] {};
}`,
  },
];
