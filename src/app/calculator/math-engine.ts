export type AngleUnit = 'DEG' | 'RAD';

export type MathErrorCode = 'SYNTAX' | 'DIV_ZERO' | 'DOMAIN' | 'OVERFLOW';

export class MathEngineError extends Error {
  readonly code: MathErrorCode;

  constructor(code: MathErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
    this.name = 'MathEngineError';
  }
}

type TokenType =
  | 'NUMBER'
  | 'CONST'
  | 'FUNC'
  | 'OP'
  | 'LPAREN'
  | 'RPAREN'
  | 'POSTFIX';

interface Token {
  type: TokenType;
  value: string;
}

const FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'sinh',
  'cosh',
  'tanh',
  'log',
  'ln',
  'sqrt',
  'abs',
  'exp',
]);

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  'π': Math.PI,
  e: Math.E,
};

export function tokenize(input: string): Token[] {
  const normalized = input
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('√', 'sqrt')
    .replaceAll(',', '')
    .trim();

  if (!normalized) {
    throw new MathEngineError('SYNTAX', 'Empty expression');
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < normalized.length) {
    const ch = normalized[i];

    if (ch === ' ' || ch === '\t' || ch === '\n') {
      i++;
      continue;
    }

    // Number (with optional decimal and scientific e+/- notation)
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let hasDot = false;
      while (
        i < normalized.length &&
        ((normalized[i] >= '0' && normalized[i] <= '9') || normalized[i] === '.')
      ) {
        if (normalized[i] === '.') {
          if (hasDot) throw new MathEngineError('SYNTAX', 'Invalid decimal');
          hasDot = true;
        }
        numStr += normalized[i];
        i++;
      }

      if (numStr === '.') {
        throw new MathEngineError('SYNTAX', 'Standalone decimal point');
      }

      // Check scientific exponent (e.g., 1.5e-4 or 2e+10), only if followed by digit or +/- digit
      if (
        i < normalized.length &&
        (normalized[i] === 'e' || normalized[i] === 'E')
      ) {
        const next1 = normalized[i + 1];
        const next2 = normalized[i + 2];
        const isSignedExp =
          (next1 === '+' || next1 === '-') &&
          next2 !== undefined &&
          next2 >= '0' &&
          next2 <= '9';
        const isPlainExp = next1 !== undefined && next1 >= '0' && next1 <= '9';

        if (isSignedExp || isPlainExp) {
          numStr += normalized[i];
          i++;
          if (normalized[i] === '+' || normalized[i] === '-') {
            numStr += normalized[i];
            i++;
          }
          while (
            i < normalized.length &&
            normalized[i] >= '0' &&
            normalized[i] <= '9'
          ) {
            numStr += normalized[i];
            i++;
          }
        }
      }

      tokens.push({type: 'NUMBER', value: numStr});
      continue;
    }

    if (ch === 'π') {
      tokens.push({type: 'CONST', value: 'π'});
      i++;
      continue;
    }

    // Identifiers (functions or constants like pi, e)
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      let ident = '';
      while (
        i < normalized.length &&
        ((normalized[i] >= 'a' && normalized[i] <= 'z') ||
          (normalized[i] >= 'A' && normalized[i] <= 'Z'))
      ) {
        ident += normalized[i].toLowerCase();
        i++;
      }

      if (FUNCTIONS.has(ident)) {
        tokens.push({type: 'FUNC', value: ident});
      } else if (ident in CONSTANTS) {
        tokens.push({type: 'CONST', value: ident});
      } else {
        throw new MathEngineError('SYNTAX', `Unknown symbol: ${ident}`);
      }
      continue;
    }

    if (ch === '(') {
      tokens.push({type: 'LPAREN', value: '('});
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({type: 'RPAREN', value: ')'});
      i++;
      continue;
    }

    if (ch === '!' || ch === '%') {
      tokens.push({type: 'POSTFIX', value: ch});
      i++;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({type: 'OP', value: ch});
      i++;
      continue;
    }

    throw new MathEngineError('SYNTAX', `Unexpected character: ${ch}`);
  }

  return insertImplicitMultiplication(tokens);
}

function isValueEnding(token: Token): boolean {
  return (
    token.type === 'NUMBER' ||
    token.type === 'CONST' ||
    token.type === 'RPAREN' ||
    token.type === 'POSTFIX'
  );
}

function isValueStarting(token: Token): boolean {
  return (
    token.type === 'NUMBER' ||
    token.type === 'CONST' ||
    token.type === 'FUNC' ||
    token.type === 'LPAREN'
  );
}

function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const result: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const current = tokens[i];
    if (i > 0) {
      const prev = tokens[i - 1];
      if (isValueEnding(prev) && isValueStarting(current)) {
        result.push({type: 'OP', value: '*'});
      }
    }
    result.push(current);
  }
  return result;
}

class Parser {
  private pos = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly angleUnit: AngleUnit,
  ) {}

  parse(): number {
    const value = this.parseAddSub();
    if (this.pos < this.tokens.length) {
      throw new MathEngineError('SYNTAX', 'Unexpected trailing tokens');
    }
    if (!Number.isFinite(value)) {
      throw new MathEngineError('OVERFLOW', 'Result is not finite');
    }
    return value;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    const tok = this.tokens[this.pos];
    this.pos++;
    return tok;
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (true) {
      const tok = this.peek();
      if (tok?.type === 'OP' && (tok.value === '+' || tok.value === '-')) {
        this.consume();
        const right = this.parseMulDiv();
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parseUnary();
    while (true) {
      const tok = this.peek();
      if (tok?.type === 'OP' && (tok.value === '*' || tok.value === '/')) {
        this.consume();
        const right = this.parseUnary();
        if (tok.value === '/') {
          if (right === 0) {
            throw new MathEngineError('DIV_ZERO', 'Division by zero');
          }
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  private parseUnary(): number {
    const tok = this.peek();
    if (tok?.type === 'OP' && (tok.value === '+' || tok.value === '-')) {
      this.consume();
      const val = this.parseUnary();
      return tok.value === '-' ? -val : val;
    }
    return this.parsePower();
  }

  // Right-associative exponentiation: 2^3^2 = 2^(3^2) = 512
  private parsePower(): number {
    const base = this.parsePostfix();
    const tok = this.peek();
    if (tok?.type === 'OP' && tok.value === '^') {
      this.consume();
      const exp = this.parseUnary();
      const res = Math.pow(base, exp);
      if (Number.isNaN(res)) {
        throw new MathEngineError('DOMAIN', 'Invalid power domain');
      }
      if (!Number.isFinite(res)) {
        throw new MathEngineError('OVERFLOW', 'Power overflow');
      }
      return res;
    }
    return base;
  }

  private parsePostfix(): number {
    let val = this.parsePrimary();
    while (this.peek()?.type === 'POSTFIX') {
      const op = this.consume();
      if (op.value === '%') {
        val = val / 100;
      } else if (op.value === '!') {
        val = factorial(val);
      }
    }
    return val;
  }

  private parsePrimary(): number {
    const tok = this.peek();
    if (!tok) {
      throw new MathEngineError('SYNTAX', 'Unexpected end of expression');
    }

    if (tok.type === 'NUMBER') {
      this.consume();
      const num = Number(tok.value);
      if (!Number.isFinite(num)) {
        throw new MathEngineError('OVERFLOW', 'Number too large');
      }
      return num;
    }

    if (tok.type === 'CONST') {
      this.consume();
      return CONSTANTS[tok.value];
    }

    if (tok.type === 'LPAREN') {
      this.consume();
      const val = this.parseAddSub();
      const closing = this.peek();
      if (closing?.type !== 'RPAREN') {
        throw new MathEngineError('SYNTAX', 'Missing closing parenthesis');
      }
      this.consume();
      return val;
    }

    if (tok.type === 'FUNC') {
      this.consume();
      let arg: number;
      if (this.peek()?.type === 'LPAREN') {
        this.consume();
        arg = this.parseAddSub();
        const closing = this.peek();
        if (closing?.type !== 'RPAREN') {
          throw new MathEngineError('SYNTAX', 'Missing closing parenthesis');
        }
        this.consume();
      } else {
        arg = this.parseUnary();
      }
      return applyFunction(tok.value, arg, this.angleUnit);
    }

    throw new MathEngineError('SYNTAX', `Unexpected token: ${tok.value}`);
  }
}

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) {
    throw new MathEngineError('DOMAIN', 'Factorial requires non-negative integer');
  }
  if (n > 170) {
    throw new MathEngineError('OVERFLOW', 'Factorial overflow');
  }
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res *= i;
  }
  return res;
}

function toRadians(val: number, unit: AngleUnit): number {
  return unit === 'DEG' ? (val * Math.PI) / 180 : val;
}

function fromRadians(val: number, unit: AngleUnit): number {
  return unit === 'DEG' ? (val * 180) / Math.PI : val;
}

function cleanTrigZero(val: number): number {
  return Math.abs(val) < 1e-13 ? 0 : val;
}

function applyFunction(fn: string, arg: number, unit: AngleUnit): number {
  switch (fn) {
    case 'sin':
      return cleanTrigZero(Math.sin(toRadians(arg, unit)));
    case 'cos':
      return cleanTrigZero(Math.cos(toRadians(arg, unit)));
    case 'tan': {
      const cosVal = cleanTrigZero(Math.cos(toRadians(arg, unit)));
      if (cosVal === 0) {
        throw new MathEngineError('DOMAIN', 'Tangent undefined');
      }
      return cleanTrigZero(Math.tan(toRadians(arg, unit)));
    }
    case 'asin':
      if (arg < -1 || arg > 1) {
        throw new MathEngineError('DOMAIN', 'asin domain is [-1, 1]');
      }
      return fromRadians(Math.asin(arg), unit);
    case 'acos':
      if (arg < -1 || arg > 1) {
        throw new MathEngineError('DOMAIN', 'acos domain is [-1, 1]');
      }
      return fromRadians(Math.acos(arg), unit);
    case 'atan':
      return fromRadians(Math.atan(arg), unit);
    case 'sinh':
      return Math.sinh(arg);
    case 'cosh':
      return Math.cosh(arg);
    case 'tanh':
      return Math.tanh(arg);
    case 'log':
      if (arg <= 0) {
        throw new MathEngineError('DOMAIN', 'Logarithm requires positive input');
      }
      return Math.log10(arg);
    case 'ln':
      if (arg <= 0) {
        throw new MathEngineError('DOMAIN', 'Natural log requires positive input');
      }
      return Math.log(arg);
    case 'sqrt':
      if (arg < 0) {
        throw new MathEngineError('DOMAIN', 'Square root of negative number');
      }
      return Math.sqrt(arg);
    case 'abs':
      return Math.abs(arg);
    case 'exp': {
      const res = Math.exp(arg);
      if (!Number.isFinite(res)) {
        throw new MathEngineError('OVERFLOW', 'Exponential overflow');
      }
      return res;
    }
    default:
      throw new MathEngineError('SYNTAX', `Unknown function: ${fn}`);
  }
}

export function evaluateExpression(
  expression: string,
  angleUnit: AngleUnit = 'DEG',
): number {
  const tokens = tokenize(expression);
  const parser = new Parser(tokens, angleUnit);
  const raw = parser.parse();
  // Clean tiny IEEE-754 inaccuracies
  if (Math.abs(raw) < 1e-15) return 0;
  return Number(raw.toPrecision(12));
}

export function formatRawNumber(value: number): string {
  if (Object.is(value, -0) || value === 0) return '0';
  const cleaned = Number(value.toPrecision(12));
  if (Math.abs(cleaned) >= 1e12 || (Math.abs(cleaned) > 0 && Math.abs(cleaned) < 1e-8)) {
    return cleaned.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return cleaned.toString();
}

export function formatDisplayNumber(value: number): string {
  if (Object.is(value, -0) || value === 0) return '0';
  const raw = formatRawNumber(value);
  if (raw.includes('e') || raw.includes('E')) {
    return raw;
  }
  const [intPart, decPart] = raw.split('.');
  const isNeg = intPart.startsWith('-');
  const digits = isNeg ? intPart.slice(1) : intPart;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const signed = isNeg ? `-${grouped}` : grouped;
  return decPart !== undefined ? `${signed}.${decPart}` : signed;
}

export function autoCloseParentheses(expression: string): string {
  let open = 0;
  let close = 0;
  for (const ch of expression) {
    if (ch === '(') open++;
    if (ch === ')') close++;
  }
  if (open > close) {
    return expression + ')'.repeat(open - close);
  }
  return expression;
}
