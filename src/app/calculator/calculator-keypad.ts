import {ChangeDetectionStrategy, Component, computed, input, output} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {AppStrings} from './i18n';
import {AngleUnit} from './math-engine';
import {ToneScheme} from './themes';

export type CalcMode = 'basic' | 'scientific';
export type MemoryOp = 'MC' | 'MR' | 'M+' | 'M-';

interface SciKey {
  label: string;
  token: string;
  ariaLabel: string;
  isAction?: 'second' | 'angle';
}

interface BasicKey {
  label: string;
  token: string;
  ariaLabel: string;
  kind: 'num' | 'fn' | 'op' | 'equal';
}

@Component({
  selector: 'app-calculator-keypad',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-2 select-none">
      @if (mode() === 'scientific') {
        <!-- Memory & Angle Bar -->
        <div class="grid grid-cols-5 gap-1.5">
          <button
            type="button"
            (click)="toggleAngle.emit()"
            [attr.aria-label]="angleUnit() === 'DEG' ? 'Switch to Radians' : 'Switch to Degrees'"
            class="calc-key min-h-[38px] rounded-xl text-xs font-semibold tracking-wide border flex items-center justify-center whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            [style.background-color]="scheme().accentSoft"
            [style.color]="scheme().opKeyText"
            [style.border-color]="scheme().chassisBorder"
            [style.outline-color]="scheme().accentRing"
          >
            {{ angleUnit() === 'DEG' ? strings().angleDeg : strings().angleRad }}
          </button>

          @for (mem of memoryButtons; track mem) {
            <button
              type="button"
              (click)="memoryAction.emit(mem)"
              [attr.aria-label]="'Memory ' + mem"
              class="calc-key min-h-[38px] rounded-xl text-xs font-semibold border flex items-center justify-center whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              [style.background-color]="scheme().fnKeyBg"
              [style.color]="mem === 'MR' && memoryActive() ? scheme().opKeyText : scheme().fnKeyText"
              [style.border-color]="scheme().chassisBorder"
              [style.outline-color]="scheme().accentRing"
            >
              {{ mem }}
            </button>
          }
        </div>

        <!-- Scientific Function Grid -->
        <div class="grid grid-cols-5 gap-1.5" data-testid="scientific-keys">
          @for (sk of sciKeys(); track sk.ariaLabel) {
            <button
              type="button"
              (click)="onSciClick(sk)"
              [attr.aria-label]="sk.ariaLabel"
              class="calc-key min-h-[40px] rounded-xl text-sm font-semibold border flex items-center justify-center whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              [style.background-color]="
                sk.isAction === 'second' && isSecond()
                  ? scheme().accentBg
                  : scheme().fnKeyBg
              "
              [style.color]="
                sk.isAction === 'second' && isSecond()
                  ? scheme().accentText
                  : scheme().fnKeyText
              "
              [style.border-color]="scheme().chassisBorder"
              [style.outline-color]="scheme().accentRing"
            >
              {{ sk.label }}
            </button>
          }
        </div>
      }

      <!-- Basic 4x5 Tactile Grid -->
      <div class="grid grid-cols-4 gap-2" data-testid="basic-keys">
        @for (bk of basicKeys; track bk.ariaLabel) {
          <button
            type="button"
            (click)="keyPress.emit(bk.token)"
            [attr.aria-label]="bk.ariaLabel"
            class="calc-key rounded-2xl flex items-center justify-center font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            [class]="
              mode() === 'scientific'
                ? 'min-h-[46px] text-lg'
                : isCompact()
                  ? 'min-h-[54px] text-xl'
                  : 'min-h-[60px] text-xl'
            "
            [class.font-mono-tabular]="bk.kind === 'num'"
            [class.border]="bk.kind !== 'equal'"
            [class.shadow-sm]="bk.kind === 'equal'"
            [style.background-color]="
              bk.kind === 'equal'
                ? scheme().accentBg
                : bk.kind === 'op'
                  ? scheme().opKeyBg
                  : bk.kind === 'fn'
                    ? scheme().fnKeyBg
                    : scheme().numKeyBg
            "
            [style.color]="
              bk.kind === 'equal'
                ? scheme().accentText
                : bk.kind === 'op'
                  ? scheme().opKeyText
                  : bk.kind === 'fn'
                    ? scheme().fnKeyText
                    : scheme().numKeyText
            "
            [style.border-color]="
              bk.kind === 'num' ? scheme().numKeyBorder : scheme().chassisBorder
            "
            [style.outline-color]="scheme().accentRing"
          >
            @if (bk.token === 'DEL') {
              <mat-icon class="text-[22px] leading-none">backspace</mat-icon>
            } @else {
              <span>{{ bk.label }}</span>
            }
          </button>
        }
      </div>
    </div>
  `,
})
export class CalculatorKeypad {
  readonly mode = input.required<CalcMode>();
  readonly scheme = input.required<ToneScheme>();
  readonly isSecond = input.required<boolean>();
  readonly angleUnit = input.required<AngleUnit>();
  readonly strings = input.required<AppStrings>();
  readonly isCompact = input<boolean>(false);
  readonly memoryActive = input<boolean>(false);

  readonly keyPress = output<string>();
  readonly toggleSecond = output<void>();
  readonly toggleAngle = output<void>();
  readonly memoryAction = output<MemoryOp>();

  readonly memoryButtons: MemoryOp[] = ['MC', 'MR', 'M+', 'M-'];

  readonly sciKeys = computed<SciKey[]>(() => {
    const second = this.isSecond();
    return [
      {
        label: this.strings().inverseOn,
        token: 'SECOND',
        ariaLabel: 'Toggle inverse functions',
        isAction: 'second',
      },
      {
        label: second ? 'sin⁻¹' : 'sin',
        token: second ? 'asin(' : 'sin(',
        ariaLabel: second ? 'Arcsine' : 'Sine',
      },
      {
        label: second ? 'cos⁻¹' : 'cos',
        token: second ? 'acos(' : 'cos(',
        ariaLabel: second ? 'Arccosine' : 'Cosine',
      },
      {
        label: second ? 'tan⁻¹' : 'tan',
        token: second ? 'atan(' : 'tan(',
        ariaLabel: second ? 'Arctangent' : 'Tangent',
      },
      {
        label: second ? '1/x' : '|x|',
        token: second ? '^(-1)' : 'abs(',
        ariaLabel: second ? 'Reciprocal' : 'Absolute value',
      },
      {
        label: second ? 'x³' : 'x²',
        token: second ? '^3' : '^2',
        ariaLabel: second ? 'Cube' : 'Square',
      },
      {
        label: second ? 'eˣ' : '√',
        token: second ? 'exp(' : '√(',
        ariaLabel: second ? 'Exponential' : 'Square root',
      },
      {
        label: 'xʸ',
        token: '^',
        ariaLabel: 'Power',
      },
      {
        label: second ? '10ˣ' : 'log',
        token: second ? '10^' : 'log(',
        ariaLabel: second ? 'Ten to power' : 'Logarithm base 10',
      },
      {
        label: 'ln',
        token: 'ln(',
        ariaLabel: 'Natural logarithm',
      },
      {
        label: '(',
        token: '(',
        ariaLabel: 'Open parenthesis',
      },
      {
        label: ')',
        token: ')',
        ariaLabel: 'Close parenthesis',
      },
      {
        label: 'π',
        token: 'π',
        ariaLabel: 'Pi constant',
      },
      {
        label: 'e',
        token: 'e',
        ariaLabel: 'Euler constant',
      },
      {
        label: 'n!',
        token: '!',
        ariaLabel: 'Factorial',
      },
    ];
  });

  readonly basicKeys: BasicKey[] = [
    {label: 'AC', token: 'AC', ariaLabel: 'Clear all', kind: 'fn'},
    {label: 'DEL', token: 'DEL', ariaLabel: 'Backspace', kind: 'fn'},
    {label: '%', token: '%', ariaLabel: 'Percent', kind: 'fn'},
    {label: '÷', token: '÷', ariaLabel: 'Divide', kind: 'op'},
    {label: '7', token: '7', ariaLabel: 'Digit 7', kind: 'num'},
    {label: '8', token: '8', ariaLabel: 'Digit 8', kind: 'num'},
    {label: '9', token: '9', ariaLabel: 'Digit 9', kind: 'num'},
    {label: '×', token: '×', ariaLabel: 'Multiply', kind: 'op'},
    {label: '4', token: '4', ariaLabel: 'Digit 4', kind: 'num'},
    {label: '5', token: '5', ariaLabel: 'Digit 5', kind: 'num'},
    {label: '6', token: '6', ariaLabel: 'Digit 6', kind: 'num'},
    {label: '−', token: '-', ariaLabel: 'Subtract', kind: 'op'},
    {label: '1', token: '1', ariaLabel: 'Digit 1', kind: 'num'},
    {label: '2', token: '2', ariaLabel: 'Digit 2', kind: 'num'},
    {label: '3', token: '3', ariaLabel: 'Digit 3', kind: 'num'},
    {label: '+', token: '+', ariaLabel: 'Add', kind: 'op'},
    {label: '±', token: '±', ariaLabel: 'Toggle sign', kind: 'num'},
    {label: '0', token: '0', ariaLabel: 'Digit 0', kind: 'num'},
    {label: '.', token: '.', ariaLabel: 'Decimal point', kind: 'num'},
    {label: '=', token: '=', ariaLabel: 'Equals', kind: 'equal'},
  ];

  onSciClick(key: SciKey): void {
    if (key.isAction === 'second') {
      this.toggleSecond.emit();
      return;
    }
    this.keyPress.emit(key.token);
  }
}
