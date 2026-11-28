import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { getOutcome } from '../../js/content/outcomes.js';

const seedSql = readFileSync(new URL('../../sql/seed_outcomes.sql', import.meta.url), 'utf8');

function parseSqlStrings(arrayBody) {
  return [...arrayBody.matchAll(/'([^']*)'/g)].map((match) => match[1]);
}

function evaluateSqlExpression(expression, variables) {
  return expression.split('+').reduce((sum, term) => {
    const product = term.trim().split('*').reduce((value, factor) => {
      const name = factor.trim();
      const operand = name in variables ? variables[name] : Number(name);
      assert.ok(Number.isFinite(operand), `Unsupported SQL expression term: ${name}`);
      return value * operand;
    }, 1);
    return sum + product;
  }, 0);
}

function parseSeedOutcomes(sql) {
  const series = [...sql.matchAll(/generate_series\((\d+),\s*(\d+)\)/g)]
    .map((match) => [Number(match[1]), Number(match[2])]);
  assert.deepEqual(series, [[1, 5], [0, 3], [0, 3]]);

  const derivedColumns = [...sql.matchAll(
    /\(array\[([^\]]+)\]\)\s*\[\s*1\s*\+\s*mod\(\s*([^,]+),\s*(\d+)\s*\)\s*\]/g,
  )].map((match) => ({
    values: parseSqlStrings(match[1]),
    expression: match[2],
    modulus: Number(match[3]),
  }));
  assert.equal(derivedColumns.length, 2);

  const rows = [];
  for (let mission = series[0][0]; mission <= series[0][1]; mission += 1) {
    for (let captainChoice = series[1][0]; captainChoice <= series[1][1]; captainChoice += 1) {
      for (let copilotChoice = series[2][0]; copilotChoice <= series[2][1]; copilotChoice += 1) {
        const variables = { mission_number: mission, captain_choice: captainChoice, copilot_choice: copilotChoice };
        const values = derivedColumns.map(({ values: choices, expression, modulus }) => (
          choices[evaluateSqlExpression(expression, variables) % modulus]
        ));
        rows.push({
          mission,
          captainChoice,
          copilotChoice,
          outcomeCategory: values[0],
          collectibleCode: values[1],
        });
      }
    }
  }
  return rows;
}

function outcomeKey(outcome) {
  return `${outcome.mission}:${outcome.captainChoice}:${outcome.copilotChoice}`;
}

const sqlOutcomes = parseSeedOutcomes(seedSql);
const allSqlOutcomes = fc.uniqueArray(fc.constantFrom(...sqlOutcomes), {
  minLength: sqlOutcomes.length,
  maxLength: sqlOutcomes.length,
  selector: outcomeKey,
});

// Feature: two-strangers-one-spaceship, Property 2: JS outcome mapping equals seed SQL
// **Validates: Requirements 5.5, 10.1**
test('Property 2: JS outcome mapping equals seed SQL for all 80 combinations and fields', () => {
  fc.assert(fc.property(allSqlOutcomes, (rows) => {
    assert.equal(rows.length, 80);
    assert.equal(new Set(rows.map(outcomeKey)).size, 80);

    for (const sqlOutcome of rows) {
      const jsOutcome = getOutcome(
        sqlOutcome.mission,
        sqlOutcome.captainChoice,
        sqlOutcome.copilotChoice,
      );
      assert.deepEqual(jsOutcome, sqlOutcome);
    }
  }), { numRuns: 100 });
});
