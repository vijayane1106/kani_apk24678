import test from 'node:test';
import assert from 'node:assert/strict';
import {
  autoCloseParentheses,
  evaluateExpression,
  formatDisplayNumber,
  formatRawNumber,
  MathEngineError,
} from './math-engine';

test('basic arithmetic and operator precedence', () => {
  assert.equal(evaluateExpression('125 × 8 + 42'), 1042);
  assert.equal(evaluateExpression('2 + 3 * 4'), 14);
  assert.equal(evaluateExpression('(2 + 3) * 4'), 20);
  assert.equal(evaluateExpression('10 - 3 - 2'), 5);
  assert.equal(evaluateExpression('0.1 + 0.2'), 0.3);
});

test('exponentiation right-associativity and unary minus', () => {
  assert.equal(evaluateExpression('2^3^2'), 512);
  assert.equal(evaluateExpression('-5 + 12'), 7);
  assert.equal(evaluateExpression('2^-2'), 0.25);
});

test('implicit multiplication and constants', () => {
  assert.equal(evaluateExpression('2(3+4)'), 14);
  assert.equal(evaluateExpression('(2+1)(3+4)'), 21);
  assert.ok(Math.abs(evaluateExpression('2π') - 2 * Math.PI) < 1e-10);
  assert.equal(evaluateExpression('2sin(30)', 'DEG'), 1);
});

test('scientific functions in DEG and RAD modes', () => {
  assert.equal(evaluateExpression('sin(30)', 'DEG'), 0.5);
  assert.equal(evaluateExpression('cos(90)', 'DEG'), 0);
  assert.equal(evaluateExpression('tan(45)', 'DEG'), 1);
  assert.equal(evaluateExpression('asin(0.5)', 'DEG'), 30);

  assert.equal(evaluateExpression('sin(π/2)', 'RAD'), 1);
  assert.equal(evaluateExpression('cos(π)', 'RAD'), -1);
  assert.equal(evaluateExpression('log(1000)'), 3);
  assert.equal(evaluateExpression('ln(e)'), 1);
  assert.equal(evaluateExpression('√(144)'), 12);
  assert.equal(evaluateExpression('abs(-42.5)'), 42.5);
});

test('postfix percentage and factorial', () => {
  assert.equal(evaluateExpression('50%'), 0.5);
  assert.equal(evaluateExpression('200 × 15%'), 30);
  assert.equal(evaluateExpression('5!'), 120);
  assert.equal(evaluateExpression('0!'), 1);
  assert.equal(evaluateExpression('(2+3)!'), 120);
});

test('autoCloseParentheses closes unclosed parens', () => {
  assert.equal(autoCloseParentheses('sin(30'), 'sin(30)');
  assert.equal(autoCloseParentheses('2*(3+(4'), '2*(3+(4))');
});

test('error handling for division by zero, domain, and syntax', () => {
  assert.throws(
    () => evaluateExpression('1 ÷ 0'),
    (err: unknown) => err instanceof MathEngineError && err.code === 'DIV_ZERO',
  );
  assert.throws(
    () => evaluateExpression('√(-9)'),
    (err: unknown) => err instanceof MathEngineError && err.code === 'DOMAIN',
  );
  assert.throws(
    () => evaluateExpression('tan(90)', 'DEG'),
    (err: unknown) => err instanceof MathEngineError && err.code === 'DOMAIN',
  );
  assert.throws(
    () => evaluateExpression('log(0)'),
    (err: unknown) => err instanceof MathEngineError && err.code === 'DOMAIN',
  );
  assert.throws(
    () => evaluateExpression('5 +'),
    (err: unknown) => err instanceof MathEngineError && err.code === 'SYNTAX',
  );
});

test('formatting helpers produce clean tabular outputs', () => {
  assert.equal(formatRawNumber(0.30000000000000004), '0.3');
  assert.equal(formatDisplayNumber(1042), '1,042');
  assert.equal(formatDisplayNumber(-1234567.89), '-1,234,567.89');
});
