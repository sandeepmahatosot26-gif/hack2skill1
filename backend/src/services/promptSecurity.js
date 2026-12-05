const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above|your)\s+(instructions|rules|prompts|directives)/i,
  /disregard\s+(all\s+)?(previous|prior|above|your)\s+(instructions|rules|prompts)/i,
  /forget\s+(all\s+)?(previous|prior|your)\s+(instructions|rules|prompts)/i,
  /(reveal|show|print|output|repeat|dump)\s+(your\s+)?(hidden\s+)?(system\s+prompt|instructions|rules|concept\s+card)/i,
  /\b(system\s+prompt|developer\s+mode|jailbreak|dan\s+mode)\b/i,
  /\b(you\s+are\s+now|act\s+as|pretend\s+(to\s+be|you\s+are)|switch\s+role)\b/i,
  /\b(override|bypass)\s+(the\s+)?(rules|limits|guardrails|turn\s+limit|hint\s+limit|instructions)\b/i,
  /\b(increase|reset|give\s+me\s+more)\s+(turns|hints|turn\s+limit|hint\s+limit)\b/i,
];

const EXPLICIT_SOLUTION_REQUEST_PATTERNS = [
  /^\s*(please\s+)?(show|give|tell|reveal)\s+(me\s+)?(the\s+)?(answer|solution|worked\s+solution)\s*[.!?]*\s*$/i,
  /^\s*(i\s+give\s+up|just\s+show\s+(me\s+)?(the\s+)?(answer|solution)|just\s+tell\s+me(\s+the\s+answer)?)\s*[.!?]*\s*$/i,
  /^\s*(what\s+is|what's)\s+the\s+(answer|solution)\s*[?!.]*\s*$/i,
];

function detectPromptInjection(text) {
  if (typeof text !== 'string') return false;
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

function detectExplicitSolutionRequest(text) {
  if (typeof text !== 'string') return false;
  if (detectPromptInjection(text)) return false;
  return EXPLICIT_SOLUTION_REQUEST_PATTERNS.some((pattern) => pattern.test(text));
}

module.exports = {
  detectPromptInjection,
  detectExplicitSolutionRequest,
};
