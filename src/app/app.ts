import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {CalcMode, CalculatorKeypad, MemoryOp} from './calculator/calculator-keypad';
import {FlutterCodeModal} from './calculator/flutter-code-modal';
import {Language, STRINGS} from './calculator/i18n';
import {
  AngleUnit,
  MathEngineError,
  MathErrorCode,
  autoCloseParentheses,
  evaluateExpression,
  formatDisplayNumber,
  formatRawNumber,
} from './calculator/math-engine';
import {COLOR_TONES, ToneId, getToneById} from './calculator/themes';

export type LayoutMode = 'desktop' | 'mobile';

interface HistoryEntry {
  id: number;
  expression: string;
  resultDisplay: string;
  resultRaw: string;
}

@Component({
  selector: 'app-root',
  imports: [MatIconModule, CalculatorKeypad, FlutterCodeModal],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'onWindowKeydown($event)',
  },
})
export class App {
  private readonly platformId = inject(PLATFORM_ID);
  private nextHistoryId = 1;

  readonly tones = COLOR_TONES;
  readonly mode = signal<CalcMode>('basic');
  readonly lang = signal<Language>('en');
  readonly isNight = signal<boolean>(false);
  readonly layoutMode = signal<LayoutMode>('desktop');
  readonly toneId = signal<ToneId>('saffron');
  readonly angleUnit = signal<AngleUnit>('DEG');
  readonly isSecond = signal<boolean>(false);

  readonly expression = signal<string>('');
  readonly displayValue = signal<string>('0');
  readonly errorCode = signal<MathErrorCode | null>(null);
  readonly justEvaluated = signal<boolean>(false);
  readonly memory = signal<number>(0);
  readonly history = signal<HistoryEntry[]>([]);
  readonly showMobileHistory = signal<boolean>(false);
  readonly showFlutterModal = signal<boolean>(false);
  readonly copiedResult = signal<boolean>(false);

  readonly strings = computed(() => STRINGS[this.lang()]);
  readonly currentTone = computed(() => getToneById(this.toneId()));
  readonly scheme = computed(() =>
    this.isNight() ? this.currentTone().night : this.currentTone().day,
  );

  readonly livePreview = computed<string | null>(() => {
    const expr = this.expression().trim();
    if (!expr || this.justEvaluated() || this.errorCode() !== null) {
      return null;
    }
    // Only show preview if expression actually performs an operation or function
    if (!/[+\-×÷*/^%!√(πe]|sin|cos|tan|log|ln|abs|exp/.test(expr)) {
      return null;
    }
    try {
      const closed = autoCloseParentheses(expr);
      const val = evaluateExpression(closed, this.angleUnit());
      return formatDisplayNumber(val);
    } catch {
      return null;
    }
  });

  readonly formattedMemory = computed(() => formatDisplayNumber(this.memory()));

  constructor() {
    effect(() => {
      const night = this.isNight();
      const language = this.lang();
      if (isPlatformBrowser(this.platformId)) {
        document.documentElement.classList.toggle('dark', night);
        document.documentElement.lang = language === 'ta' ? 'ta' : 'en';
      }
    });
  }

  setMode(next: CalcMode): void {
    this.mode.set(next);
  }

  toggleLanguage(): void {
    this.lang.update((prev) => (prev === 'en' ? 'ta' : 'en'));
  }

  setLanguage(next: Language): void {
    this.lang.set(next);
  }

  toggleNight(): void {
    this.isNight.update((prev) => !prev);
  }

  setLayoutMode(next: LayoutMode): void {
    this.layoutMode.set(next);
    if (next === 'desktop') {
      this.showMobileHistory.set(false);
    }
  }

  toggleAngleUnit(): void {
    this.angleUnit.update((prev) => (prev === 'DEG' ? 'RAD' : 'DEG'));
  }

  onKeyPress(token: string): void {
    this.errorCode.set(null);

    if (token === 'AC') {
      this.expression.set('');
      this.displayValue.set('0');
      this.justEvaluated.set(false);
      return;
    }

    if (token === 'DEL') {
      if (this.justEvaluated()) {
        this.expression.set('');
        this.displayValue.set('0');
        this.justEvaluated.set(false);
        return;
      }
      const cur = this.expression();
      if (cur.length > 0) {
        const next = cur.slice(0, -1);
        this.expression.set(next);
        this.displayValue.set(next.length > 0 ? next : '0');
      }
      return;
    }

    if (token === '=') {
      this.evaluate();
      return;
    }

    if (token === '±') {
      const cur = this.justEvaluated()
        ? this.displayValue().replaceAll(',', '')
        : this.expression();
      if (!cur) {
        this.expression.set('-');
        this.displayValue.set('-');
      } else if (cur.startsWith('-')) {
        const next = cur.slice(1);
        this.expression.set(next);
        this.displayValue.set(next || '0');
      } else {
        const next = cur.includes('+') || cur.includes('×') || cur.includes('÷')
          ? `-(${cur})`
          : `-${cur}`;
        this.expression.set(next);
        this.displayValue.set(next);
      }
      this.justEvaluated.set(false);
      return;
    }

    const binaryOrPostfix = new Set(['+', '-', '×', '÷', '^', '%', '!', '^2', '^3', '^(-1)']);
    if (this.justEvaluated()) {
      if (binaryOrPostfix.has(token)) {
        const base = this.displayValue().replaceAll(',', '');
        const next = base + token;
        this.expression.set(next);
        this.displayValue.set(next);
      } else {
        this.expression.set(token);
        this.displayValue.set(token);
      }
      this.justEvaluated.set(false);
      return;
    }

    // Prevent consecutive binary operators (except minus after operator or open paren)
    const cur = this.expression();
    const simpleBinary = new Set(['+', '×', '÷', '^']);
    if (
      simpleBinary.has(token) &&
      cur.length > 0 &&
      simpleBinary.has(cur[cur.length - 1])
    ) {
      const next = cur.slice(0, -1) + token;
      this.expression.set(next);
      this.displayValue.set(next);
      return;
    }

    const next = cur + token;
    this.expression.set(next);
    this.displayValue.set(next);
  }

  onMemoryAction(op: MemoryOp): void {
    if (op === 'MC') {
      this.memory.set(0);
      return;
    }
    if (op === 'MR') {
      const raw = formatRawNumber(this.memory());
      if (this.justEvaluated() || this.expression() === '') {
        this.expression.set(raw);
        this.displayValue.set(raw);
        this.justEvaluated.set(false);
      } else {
        const next = this.expression() + raw;
        this.expression.set(next);
        this.displayValue.set(next);
      }
      return;
    }

    // M+ or M-: evaluate current display or expression first
    let currentVal = 0;
    try {
      const target = this.expression() || this.displayValue();
      currentVal = evaluateExpression(
        autoCloseParentheses(target),
        this.angleUnit(),
      );
    } catch {
      return;
    }
    this.memory.update((m) => (op === 'M+' ? m + currentVal : m - currentVal));
  }

  evaluate(): void {
    const rawExpr = this.expression().trim();
    if (!rawExpr) return;
    try {
      const closed = autoCloseParentheses(rawExpr);
      const value = evaluateExpression(closed, this.angleUnit());
      const formatted = formatDisplayNumber(value);
      const raw = formatRawNumber(value);

      this.history.update((items) => [
        {
          id: this.nextHistoryId++,
          expression: closed,
          resultDisplay: formatted,
          resultRaw: raw,
        },
        ...items.slice(0, 29),
      ]);

      this.expression.set(closed);
      this.displayValue.set(formatted);
      this.errorCode.set(null);
      this.justEvaluated.set(true);
    } catch (err) {
      if (err instanceof MathEngineError) {
        this.errorCode.set(err.code);
      } else {
        this.errorCode.set('SYNTAX');
      }
    }
  }

  loadHistoryItem(item: HistoryEntry): void {
    this.expression.set(item.expression);
    this.displayValue.set(item.resultDisplay);
    this.errorCode.set(null);
    this.justEvaluated.set(true);
    this.showMobileHistory.set(false);
  }

  clearHistory(): void {
    this.history.set([]);
  }

  insertConstant(token: string): void {
    this.onKeyPress(token);
  }

  async copyDisplayValue(): Promise<void> {
    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      await navigator.clipboard.writeText(this.displayValue().replaceAll(',', ''));
      this.copiedResult.set(true);
      setTimeout(() => this.copiedResult.set(false), 1500);
    }
  }

  onWindowKeydown(event: KeyboardEvent): void {
    if (this.showFlutterModal()) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.showFlutterModal.set(false);
      }
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const key = event.key;
    if (key >= '0' && key <= '9') {
      event.preventDefault();
      this.onKeyPress(key);
    } else if (key === '.') {
      event.preventDefault();
      this.onKeyPress('.');
    } else if (key === '+') {
      event.preventDefault();
      this.onKeyPress('+');
    } else if (key === '-') {
      event.preventDefault();
      this.onKeyPress('-');
    } else if (key === '*') {
      event.preventDefault();
      this.onKeyPress('×');
    } else if (key === '/') {
      event.preventDefault();
      this.onKeyPress('÷');
    } else if (key === '(' || key === ')' || key === '^' || key === '%' || key === '!') {
      event.preventDefault();
      this.onKeyPress(key);
    } else if (key === 'Enter' || key === '=') {
      event.preventDefault();
      this.onKeyPress('=');
    } else if (key === 'Backspace') {
      event.preventDefault();
      this.onKeyPress('DEL');
    } else if (key === 'Escape') {
      event.preventDefault();
      this.onKeyPress('AC');
    } else if (key === 'm' || key === 'M') {
      event.preventDefault();
      this.mode.update((m) => (m === 'basic' ? 'scientific' : 'basic'));
    }
  }
}
