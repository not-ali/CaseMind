const ID_PATTERN = /^[a-z0-9-]{1,40}$/;

export class CaseValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "CaseValidationError";
  }
}

function fail(message) {
  throw new CaseValidationError(message);
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readId(value, label) {
  if (typeof value !== "string" || !ID_PATTERN.test(value)) {
    fail(`${label} must use 1-40 lowercase letters, numbers, or hyphens.`);
  }

  return value;
}

function readText(value, label, maxLength, { required = true } = {}) {
  if (value === undefined || value === null || value === "") {
    if (required) {
      fail(`${label} is required.`);
    }

    return "";
  }

  if (typeof value !== "string") {
    fail(`${label} must be text.`);
  }

  const trimmed = value.trim();

  if (required && !trimmed) {
    fail(`${label} is required.`);
  }

  if (trimmed.length > maxLength) {
    fail(`${label} must be ${maxLength} characters or fewer.`);
  }

  return trimmed;
}

function readList(value, label, min, max) {
  if (!Array.isArray(value) || value.length < min || value.length > max) {
    fail(`${label} must contain ${min} to ${max} items.`);
  }

  return value;
}

function readSuspects(value) {
  const items = readList(value, "Suspects", 1, 12);
  const ids = new Set();

  return items.map((item, index) => {
    const label = `Suspect ${index + 1}`;

    if (!isPlainObject(item)) {
      fail(`${label} must be an object.`);
    }

    const id = readId(item.id, `${label} id`);

    if (ids.has(id)) {
      fail(`Suspect id "${id}" is used more than once.`);
    }

    ids.add(id);

    return {
      id,
      name: readText(item.name, `${label} name`, 100),
      role: readText(item.role, `${label} role`, 100),
      description: readText(item.description, `${label} description`, 500, {
        required: false,
      }),
      background: readText(item.background, `${label} background`, 2000, {
        required: false,
      }),
    };
  });
}

function readEvidence(value, label) {
  const items = value ?? [];

  if (!Array.isArray(items) || items.length > 20) {
    fail(`${label} evidence must contain up to 20 items.`);
  }

  const ids = new Set();

  return items.map((item, index) => {
    const itemLabel = `${label} evidence ${index + 1}`;

    if (!isPlainObject(item)) {
      fail(`${itemLabel} must be an object.`);
    }

    const id = readId(item.id, `${itemLabel} id`);

    if (ids.has(id)) {
      fail(`${label} evidence id "${id}" is used more than once.`);
    }

    ids.add(id);

    return {
      id,
      name: readText(item.name, `${itemLabel} name`, 120),
      description: readText(item.description, `${itemLabel} description`, 1000),
    };
  });
}

function readQuestions(value, suspectIds, label) {
  if (value === undefined || value === null) {
    return {};
  }

  if (!isPlainObject(value)) {
    fail(`${label} questions must be an object keyed by suspect id.`);
  }

  const questions = {};

  for (const [suspectId, items] of Object.entries(value)) {
    if (!suspectIds.has(suspectId)) {
      fail(`${label} has questions for unknown suspect "${suspectId}".`);
    }

    if (!Array.isArray(items) || items.length > 10) {
      fail(`${label} questions for "${suspectId}" must contain up to 10 items.`);
    }

    questions[suspectId] = items.map((item, index) => {
      const itemLabel = `${label} question ${index + 1} for "${suspectId}"`;

      if (!isPlainObject(item)) {
        fail(`${itemLabel} must be an object.`);
      }

      return {
        question: readText(item.question, `${itemLabel} question`, 300),
        answer: readText(item.answer, `${itemLabel} answer`, 1000),
      };
    });
  }

  return questions;
}

function readVariations(value, suspectIds) {
  const items = readList(value, "Variations", 1, 10);

  return items.map((item, index) => {
    const label = `Variation ${index + 1}`;

    if (!isPlainObject(item)) {
      fail(`${label} must be an object.`);
    }

    if (typeof item.culprit !== "string" || !suspectIds.has(item.culprit)) {
      fail(`${label} culprit must match one of the suspect ids.`);
    }

    return {
      culprit: item.culprit,
      solution: readText(item.solution, `${label} solution`, 4000),
      evidence: readEvidence(item.evidence, label),
      questions: readQuestions(item.questions, suspectIds, label),
    };
  });
}

export const CASE_STATUSES = ["draft", "published"];

const CASE_STATUS_SET = new Set(CASE_STATUSES);

export const ALLOWED_STATUS_TRANSITIONS = {
  draft: new Set(["draft", "published"]),
  published: new Set(["published", "draft"]),
};

export function validateCaseStatus(value, { defaultStatus = "draft" } = {}) {
  if (value === undefined || value === null || value === "") {
    return defaultStatus;
  }

  if (typeof value !== "string" || !CASE_STATUS_SET.has(value)) {
    fail("Case status must be draft or published.");
  }

  return value;
}

export function assertValidStatusTransition(currentStatus, nextStatus) {
  const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus];

  if (!allowed || !allowed.has(nextStatus)) {
    fail(`Cannot change case status from ${currentStatus} to ${nextStatus}.`);
  }
}

export function validateStatusPatchPayload(input) {
  if (!isPlainObject(input)) {
    fail("Status update payload must be an object.");
  }

  if (typeof input.status !== "string" || !CASE_STATUS_SET.has(input.status)) {
    fail("Case status must be draft or published.");
  }

  return input.status;
}

// Returns only the allowlisted fields, so unknown keys from the client are dropped.
export function validateCasePayload(input, { defaultStatus = "draft" } = {}) {
  if (!isPlainObject(input)) {
    fail("Case data must be an object.");
  }

  const suspects = readSuspects(input.suspects);
  const suspectIds = new Set(suspects.map((suspect) => suspect.id));

  return {
    title: readText(input.title, "Title", 200),
    description: readText(input.description, "Description", 2000),
    suspects,
    variations: readVariations(input.variations, suspectIds),
    status: validateCaseStatus(input.status, { defaultStatus }),
  };
}
