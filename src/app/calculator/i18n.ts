import {MathErrorCode} from './math-engine';

export type Language = 'en' | 'ta';

export interface AppStrings {
  brandName: string;
  brandTag: string;
  basicMode: string;
  scientificMode: string;
  dayMode: string;
  nightMode: string;
  mobileView: string;
  desktopView: string;
  flutterCode: string;
  colorToneLabel: string;
  historyTitle: string;
  clearHistory: string;
  emptyHistoryTitle: string;
  emptyHistoryHint: string;
  reuseHint: string;
  angleDeg: string;
  angleRad: string;
  inverseOn: string;
  inverseOff: string;
  copyResult: string;
  copiedResult: string;
  memoryClear: string;
  memoryRecall: string;
  memoryAdd: string;
  memorySub: string;
  memoryLabel: string;
  constantsTitle: string;
  shortcutsTitle: string;
  shortcutEval: string;
  shortcutClear: string;
  shortcutBackspace: string;
  shortcutMode: string;
  flutterModalTitle: string;
  flutterModalSubtitle: string;
  copyCode: string;
  copiedCode: string;
  downloadDart: string;
  closeModal: string;
  errors: Record<MathErrorCode, string>;
}

export const STRINGS: Record<Language, AppStrings> = {
  en: {
    brandName: 'Kani',
    brandTag: 'Expressive Tone Calculator',
    basicMode: 'Basic',
    scientificMode: 'Scientific',
    dayMode: 'Day',
    nightMode: 'Night',
    mobileView: 'Mobile',
    desktopView: 'Desktop',
    flutterCode: 'Flutter Code',
    colorToneLabel: 'Color Tone',
    historyTitle: 'Calculation Tape',
    clearHistory: 'Clear',
    emptyHistoryTitle: 'No calculations yet',
    emptyHistoryHint: 'Enter an expression and press = to record it here.',
    reuseHint: 'Tap an entry to load it',
    angleDeg: 'DEG',
    angleRad: 'RAD',
    inverseOn: '2nd',
    inverseOff: '2nd',
    copyResult: 'Copy value',
    copiedResult: 'Copied',
    memoryClear: 'MC',
    memoryRecall: 'MR',
    memoryAdd: 'M+',
    memorySub: 'M-',
    memoryLabel: 'Memory',
    constantsTitle: 'Quick Constants',
    shortcutsTitle: 'Keyboard',
    shortcutEval: 'Enter → Evaluate',
    shortcutClear: 'Esc → Clear all',
    shortcutBackspace: 'Backspace → Delete',
    shortcutMode: 'M → Basic / Scientific',
    flutterModalTitle: 'Offline Flutter App Source',
    flutterModalSubtitle:
      'Complete self-contained Dart implementation with color tones, Basic & Scientific modes, Tamil/English switch, Day/Night themes, and Mobile/Desktop views.',
    copyCode: 'Copy Code',
    copiedCode: 'Copied!',
    downloadDart: 'Download main.dart',
    closeModal: 'Close',
    errors: {
      DIV_ZERO: 'Cannot divide by zero',
      DOMAIN: 'Math domain error',
      OVERFLOW: 'Number too large',
      SYNTAX: 'Check expression',
    },
  },
  ta: {
    brandName: 'கணி',
    brandTag: 'வண்ணத் தொனி கணிப்பான்',
    basicMode: 'அடிப்படை',
    scientificMode: 'அறிவியல்',
    dayMode: 'பகல்',
    nightMode: 'இரவு',
    mobileView: 'கைபேசி',
    desktopView: 'கணினி',
    flutterCode: 'Flutter நிரல்',
    colorToneLabel: 'வண்ணத் தொனி',
    historyTitle: 'கணக்கீட்டுப் பதிவு',
    clearHistory: 'அழி',
    emptyHistoryTitle: 'கணக்கீடுகள் இல்லை',
    emptyHistoryHint: 'சமன்பாட்டை உள்ளிட்டு = அழுத்தினால் இங்கே சேமிக்கப்படும்.',
    reuseHint: 'மீண்டும் பயன்படுத்தத் தொடவும்',
    angleDeg: 'பாகை',
    angleRad: 'ரேடி',
    inverseOn: '2ம்',
    inverseOff: '2ம்',
    copyResult: 'நகலெடு',
    copiedResult: 'நகலெடுக்கப்பட்டது',
    memoryClear: 'MC',
    memoryRecall: 'MR',
    memoryAdd: 'M+',
    memorySub: 'M-',
    memoryLabel: 'நினைவகம்',
    constantsTitle: 'நிலையான மதிப்புகள்',
    shortcutsTitle: 'விசைப்பலகை',
    shortcutEval: 'Enter → கணக்கிடு',
    shortcutClear: 'Esc → அனைத்தையும் அழி',
    shortcutBackspace: 'Backspace → நீக்கு',
    shortcutMode: 'M → அடிப்படை / அறிவியல்',
    flutterModalTitle: 'இணையமில்லா Flutter செயலி நிரல்',
    flutterModalSubtitle:
      'வண்ணத் தொனிகள், அடிப்படை/அறிவியல் முறை, தமிழ்/ஆங்கிலம், பகல்/இரவு மற்றும் கைபேசி/கணினி வடிவமைப்பு கொண்ட முழுமையான Dart நிரல்.',
    copyCode: 'நிரலை நகலெடு',
    copiedCode: 'நகலெடுக்கப்பட்டது!',
    downloadDart: 'main.dart பதிவிறக்கு',
    closeModal: 'மூடு',
    errors: {
      DIV_ZERO: 'பூஜ்ஜியத்தால் வகுக்க முடியாது',
      DOMAIN: 'கணித வரம்புப் பிழை',
      OVERFLOW: 'மிகப் பெரிய எண்',
      SYNTAX: 'சமன்பாட்டைச் சரிபார்க்கவும்',
    },
  },
};
