const SECURITY_ANSWER_QUERY_KEYS = [
  'security_answer',
  'answerSecurity',
  'securityAnswer',
  'answer'
];

const normalizeSecurityAnswer = (answer) => String(answer).trim().toLowerCase();

const getSecurityAnswerFromQuery = (query) => {
  const key = SECURITY_ANSWER_QUERY_KEYS.find((queryKey) => query[queryKey]);

  return query[key]?.trim();
};

const toPositiveNumber = (value, defaultValue, maxValue) => {
  const number = Number(value);

  if (!Number.isInteger(number) || number < 1) {
    return defaultValue;
  }

  return maxValue ? Math.min(number, maxValue) : number;
};

const removeSensitiveUserFields = (user) => ({
  id: user.id,
  username: user.username,
  security_question: user.security_question,
  created_at: user.created_at,
  updated_at: user.updated_at
});

module.exports = {
  getSecurityAnswerFromQuery,
  normalizeSecurityAnswer,
  removeSensitiveUserFields,
  toPositiveNumber
};
