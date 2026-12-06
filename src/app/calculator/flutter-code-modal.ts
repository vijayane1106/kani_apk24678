import {ChangeDetectionStrategy, Component, computed, input, output, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {FLUTTER_MAIN_DART, FLUTTER_PUBSPEC_YAML} from './flutter-source';
import {AppStrings} from './i18n';
import {ToneScheme} from './themes';

@Component({
  selector: 'app-flutter-code-modal',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown.escape)': 'closed.emit()',
  },
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        tabindex="-1"
        (click)="closed.emit()"
        [attr.aria-label]="strings().closeModal"
        class="fixed inset-0 bg-black/60 backdrop-blur-sm cursor-default"
      ></button>
      <div
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="strings().flutterModalTitle"
        class="relative z-10 w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden"
        [style.background-color]="scheme().chassis"
        [style.border-color]="scheme().chassisBorder"
        [style.color]="scheme().textPrimary"
      >
        <!-- Modal Header -->
        <div
          class="flex items-start justify-between gap-4 px-6 py-5 border-b"
          [style.border-color]="scheme().chassisBorder"
        >
          <div class="min-w-0">
            <h2 class="text-lg font-bold tracking-tight">
              {{ strings().flutterModalTitle }}
            </h2>
            <p class="text-sm mt-1" [style.color]="scheme().textSecondary">
              {{ strings().flutterModalSubtitle }}
            </p>
          </div>
          <button
            type="button"
            (click)="closed.emit()"
            [attr.aria-label]="strings().closeModal"
            class="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center border cursor-pointer shrink-0 transition-colors"
            [style.background-color]="scheme().fnKeyBg"
            [style.border-color]="scheme().chassisBorder"
            [style.color]="scheme().textPrimary"
          >
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <!-- Tabs & Actions -->
        <div
          class="flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-b"
          [style.background-color]="scheme().displayBg"
          [style.border-color]="scheme().chassisBorder"
        >
          <div
            class="inline-flex items-center p-1 rounded-xl"
            [style.background-color]="scheme().segBg"
          >
            <button
              type="button"
              (click)="activeTab.set('dart')"
              class="px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors"
              [style.background-color]="activeTab() === 'dart' ? scheme().segActiveBg : 'transparent'"
              [style.color]="activeTab() === 'dart' ? scheme().segActiveText : scheme().textSecondary"
            >
              lib/main.dart
            </button>
            <button
              type="button"
              (click)="activeTab.set('yaml')"
              class="px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer transition-colors"
              [style.background-color]="activeTab() === 'yaml' ? scheme().segActiveBg : 'transparent'"
              [style.color]="activeTab() === 'yaml' ? scheme().segActiveText : scheme().textSecondary"
            >
              pubspec.yaml
            </button>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="downloadDart()"
              class="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              [style.background-color]="scheme().chassis"
              [style.border-color]="scheme().chassisBorder"
              [style.color]="scheme().textPrimary"
            >
              <mat-icon class="text-[18px]">download</mat-icon>
              <span>{{ strings().downloadDart }}</span>
            </button>

            <button
              type="button"
              (click)="copyCode()"
              class="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              [style.background-color]="scheme().accentBg"
              [style.color]="scheme().accentText"
            >
              <mat-icon class="text-[18px]">{{ copied() ? 'check' : 'content_copy' }}</mat-icon>
              <span>{{ copied() ? strings().copiedCode : strings().copyCode }}</span>
            </button>
          </div>
        </div>

        <!-- Source Code View -->
        <div class="flex-1 overflow-auto p-5 font-mono-tabular text-xs leading-relaxed">
          <pre
            class="p-4 rounded-2xl border overflow-x-auto"
            [style.background-color]="scheme().canvas"
            [style.border-color]="scheme().chassisBorder"
            [style.color]="scheme().textPrimary"
          ><code>{{ activeSource() }}</code></pre>
        </div>
      </div>
    </div>
  `,
})
export class FlutterCodeModal {
  readonly scheme = input.required<ToneScheme>();
  readonly strings = input.required<AppStrings>();
  readonly closed = output<void>();

  readonly activeTab = signal<'dart' | 'yaml'>('dart');
  readonly copied = signal(false);

  readonly activeSource = computed(() =>
    this.activeTab() === 'dart' ? FLUTTER_MAIN_DART : FLUTTER_PUBSPEC_YAML,
  );

  async copyCode(): Promise<void> {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(this.activeSource());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1800);
    }
  }

  downloadDart(): void {
    if (typeof document === 'undefined') return;
    const blob = new Blob([FLUTTER_MAIN_DART], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'main.dart';
    a.click();
    URL.revokeObjectURL(url);
  }
}
