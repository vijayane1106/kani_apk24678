export const FLUTTER_PUBSPEC_YAML = `name: kani_calculator
description: Expressive color-tone offline calculator with Basic/Scientific modes, Tamil/English switch, Day/Night themes, and Mobile/Desktop layouts.
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.3.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^4.0.0

flutter:
  uses-material-design: true
`;

export const FLUTTER_MAIN_DART = `import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

void main() {
  runApp(const KaniCalculatorApp());
}

enum CalcMode { basic, scientific }
enum AppLang { en, ta }
enum LayoutMode { mobile, desktop }
enum AngleUnit { deg, rad }

class TonePalette {
  final String id;
  final String nameEn;
  final String nameTa;
  final Color swatch;
  final Color dayCanvas;
  final Color dayChassis;
  final Color dayDisplay;
  final Color dayOpBg;
  final Color dayOpText;
  final Color dayAccent;
  final Color nightCanvas;
  final Color nightChassis;
  final Color nightDisplay;
  final Color nightOpBg;
  final Color nightOpText;
  final Color nightAccent;

  const TonePalette({
    required this.id,
    required this.nameEn,
    required this.nameTa,
    required this.swatch,
    required this.dayCanvas,
    required this.dayChassis,
    required this.dayDisplay,
    required this.dayOpBg,
    required this.dayOpText,
    required this.dayAccent,
    required this.nightCanvas,
    required this.nightChassis,
    required this.nightDisplay,
    required this.nightOpBg,
    required this.nightOpText,
    required this.nightAccent,
  });
}

const List<TonePalette> kColorTones = [
  TonePalette(
    id: 'saffron',
    nameEn: 'Saffron',
    nameTa: 'குங்குமம்',
    swatch: Color(0xFFD97706),
    dayCanvas: Color(0xFFFAF6EE),
    dayChassis: Color(0xFFFFFFFF),
    dayDisplay: Color(0xFFF6EFE1),
    dayOpBg: Color(0xFFFEF3C7),
    dayOpText: Color(0xFF92400E),
    dayAccent: Color(0xFFD97706),
    nightCanvas: Color(0xFF120F0B),
    nightChassis: Color(0xFF1B1611),
    nightDisplay: Color(0xFF231C15),
    nightOpBg: Color(0xFF3D2B12),
    nightOpText: Color(0xFFFCD34D),
    nightAccent: Color(0xFFF59E0B),
  ),
  TonePalette(
    id: 'emerald',
    nameEn: 'Emerald',
    nameTa: 'மரகதம்',
    swatch: Color(0xFF059669),
    dayCanvas: Color(0xFFF1F8F4),
    dayChassis: Color(0xFFFFFFFF),
    dayDisplay: Color(0xFFE6F3EC),
    dayOpBg: Color(0xFFD1FAE5),
    dayOpText: Color(0xFF065F46),
    dayAccent: Color(0xFF059669),
    nightCanvas: Color(0xFF0A1310),
    nightChassis: Color(0xFF111D18),
    nightDisplay: Color(0xFF162620),
    nightOpBg: Color(0xFF133C2C),
    nightOpText: Color(0xFF6EE7B7),
    nightAccent: Color(0xFF10B981),
  ),
  TonePalette(
    id: 'cobalt',
    nameEn: 'Cobalt',
    nameTa: 'கடல் நீலம்',
    swatch: Color(0xFF2563EB),
    dayCanvas: Color(0xFFF2F6FC),
    dayChassis: Color(0xFFFFFFFF),
    dayDisplay: Color(0xFFE8EFFA),
    dayOpBg: Color(0xFFDBEAFE),
    dayOpText: Color(0xFF1E40AF),
    dayAccent: Color(0xFF2563EB),
    nightCanvas: Color(0xFF0A0F1A),
    nightChassis: Color(0xFF111827),
    nightDisplay: Color(0xFF162033),
    nightOpBg: Color(0xFF172E59),
    nightOpText: Color(0xFF93C5FD),
    nightAccent: Color(0xFF3B82F6),
  ),
  TonePalette(
    id: 'coral',
    nameEn: 'Coral',
    nameTa: 'பவளம்',
    swatch: Color(0xFFE11D48),
    dayCanvas: Color(0xFFFCF4F6),
    dayChassis: Color(0xFFFFFFFF),
    dayDisplay: Color(0xFFF9EAEF),
    dayOpBg: Color(0xFFFFE4E6),
    dayOpText: Color(0xFF9F1239),
    dayAccent: Color(0xFFE11D48),
    nightCanvas: Color(0xFF150C10),
    nightChassis: Color(0xFF201318),
    nightDisplay: Color(0xFF291720),
    nightOpBg: Color(0xFF4C182A),
    nightOpText: Color(0xFFFDA4AF),
    nightAccent: Color(0xFFF43F5E),
  ),
  TonePalette(
    id: 'graphite',
    nameEn: 'Graphite',
    nameTa: 'கருங்கல்',
    swatch: Color(0xFF27272A),
    dayCanvas: Color(0xFFF4F4F5),
    dayChassis: Color(0xFFFFFFFF),
    dayDisplay: Color(0xFFECECEF),
    dayOpBg: Color(0xFFE4E4E7),
    dayOpText: Color(0xFF18181B),
    dayAccent: Color(0xFF18181B),
    nightCanvas: Color(0xFF09090B),
    nightChassis: Color(0xFF141417),
    nightDisplay: Color(0xFF1C1C21),
    nightOpBg: Color(0xFF2E2E38),
    nightOpText: Color(0xFFFAFAFA),
    nightAccent: Color(0xFFFAFAFA),
  ),
];

class HistoryEntry {
  final String expression;
  final String result;
  const HistoryEntry({required this.expression, required this.result});
}

class KaniCalculatorApp extends StatelessWidget {
  const KaniCalculatorApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Kani Calculator',
      home: CalculatorHomePage(),
    );
  }
}

class CalculatorHomePage extends StatefulWidget {
  const CalculatorHomePage({super.key});

  @override
  State<CalculatorHomePage> createState() => _CalculatorHomePageState();
}

class _CalculatorHomePageState extends State<CalculatorHomePage> {
  CalcMode _mode = CalcMode.basic;
  AppLang _lang = AppLang.en;
  bool _isNight = false;
  LayoutMode _layoutMode = LayoutMode.desktop;
  AngleUnit _angleUnit = AngleUnit.deg;
  bool _isSecond = false;
  int _toneIndex = 0;

  String _expression = '';
  String _displayValue = '0';
  String? _errorText;
  double _memory = 0;
  bool _justEvaluated = false;
  final List<HistoryEntry> _history = [];

  TonePalette get _tone => kColorTones[_toneIndex];
  bool get _isTa => _lang == AppLang.ta;

  String _tr(String en, String ta) => _isTa ? ta : en;

  void _onKeyTap(String key) {
    HapticFeedback.lightImpact();
    setState(() {
      _errorText = null;

      if (key == 'AC') {
        _expression = '';
        _displayValue = '0';
        _justEvaluated = false;
        return;
      }

      if (key == 'DEL') {
        if (_justEvaluated) {
          _expression = '';
          _displayValue = '0';
          _justEvaluated = false;
          return;
        }
        if (_expression.isNotEmpty) {
          _expression = _expression.substring(0, _expression.length - 1);
          _displayValue = _expression.isEmpty ? '0' : _expression;
        }
        return;
      }

      if (key == '=') {
        _evaluate();
        return;
      }

      if (key == '±') {
        if (_expression.isEmpty) {
          _expression = '-';
        } else if (_expression.startsWith('-')) {
          _expression = _expression.substring(1);
        } else {
          _expression = '-($_expression)';
        }
        _displayValue = _expression.isEmpty ? '0' : _expression;
        _justEvaluated = false;
        return;
      }

      const operators = {'+', '-', '×', '÷', '^', '%', '!'};
      if (_justEvaluated) {
        if (operators.contains(key)) {
          _expression = _displayValue.replaceAll(',', '') + key;
        } else {
          _expression = key;
        }
        _justEvaluated = false;
      } else {
        _expression += key;
      }
      _displayValue = _expression;
    });
  }

  void _evaluate() {
    if (_expression.trim().isEmpty) return;
    try {
      final closed = OfflineMathEngine.autoCloseParens(_expression);
      final value = OfflineMathEngine.evaluate(closed, _angleUnit);
      final formatted = OfflineMathEngine.formatDisplay(value);
      _history.insert(0, HistoryEntry(expression: closed, result: formatted));
      if (_history.length > 30) _history.removeLast();
      _displayValue = formatted;
      _expression = closed;
      _justEvaluated = true;
    } on MathEvalException catch (e) {
      switch (e.code) {
        case 'DIV_ZERO':
          _errorText = _tr('Cannot divide by zero', 'பூஜ்ஜியத்தால் வகுக்க முடியாது');
          break;
        case 'DOMAIN':
          _errorText = _tr('Math domain error', 'கணித வரம்புப் பிழை');
          break;
        case 'OVERFLOW':
          _errorText = _tr('Number too large', 'மிகப் பெரிய எண்');
          break;
        default:
          _errorText = _tr('Check expression', 'சமன்பாட்டைச் சரிபார்க்கவும்');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final bgCanvas = _isNight ? _tone.nightCanvas : _tone.dayCanvas;
    final chassisBg = _isNight ? _tone.nightChassis : _tone.dayChassis;
    final displayBg = _isNight ? _tone.nightDisplay : _tone.dayDisplay;
    final opBg = _isNight ? _tone.nightOpBg : _tone.dayOpBg;
    final opText = _isNight ? _tone.nightOpText : _tone.dayOpText;
    final accent = _isNight ? _tone.nightAccent : _tone.dayAccent;
    final textPrimary = _isNight ? const Color(0xFFFAFAFA) : const Color(0xFF18181B);
    final textSecondary = _isNight ? const Color(0xFFA1A1AA) : const Color(0xFF52525B);
    final borderColor = _isNight
        ? Colors.white.withValues(alpha: 0.08)
        : Colors.black.withValues(alpha: 0.07);
    final accentText = (_tone.id == 'graphite' && _isNight)
        ? const Color(0xFF09090B)
        : Colors.white;

    return Scaffold(
      backgroundColor: bgCanvas,
      appBar: AppBar(
        backgroundColor: chassisBg,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
        titleSpacing: 16,
        title: Text(
          _tr('Kani', 'கணி'),
          style: TextStyle(
            color: textPrimary,
            fontWeight: FontWeight.w700,
            fontSize: 20,
          ),
        ),
        actions: [
          // 1. Basic / Scientific Mode Switch Icon
          IconButton(
            tooltip: _mode == CalcMode.basic
                ? _tr('Switch to Scientific', 'அறிவியல் முறைக்கு மாறு')
                : _tr('Switch to Basic', 'அடிப்படை முறைக்கு மாறு'),
            icon: Icon(
              _mode == CalcMode.scientific
                  ? Icons.science_rounded
                  : Icons.calculate_rounded,
              color: accent,
            ),
            onPressed: () => setState(() {
              _mode = _mode == CalcMode.basic
                  ? CalcMode.scientific
                  : CalcMode.basic;
            }),
          ),
          // 2. Tamil / English Language Switch Icon
          TextButton.icon(
            onPressed: () => setState(() {
              _lang = _isTa ? AppLang.en : AppLang.ta;
            }),
            icon: Icon(Icons.translate_rounded, size: 18, color: textPrimary),
            label: Text(
              _isTa ? 'EN' : 'தமிழ்',
              style: TextStyle(
                color: textPrimary,
                fontWeight: FontWeight.w600,
                fontSize: 13,
              ),
            ),
          ),
          // 3. Day / Night Theme Switch Icon
          IconButton(
            tooltip: _isNight
                ? _tr('Day Mode', 'பகல் முறை')
                : _tr('Night Mode', 'இரவு முறை'),
            icon: Icon(
              _isNight ? Icons.light_mode_rounded : Icons.dark_mode_rounded,
              color: textPrimary,
            ),
            onPressed: () => setState(() => _isNight = !_isNight),
          ),
          // 4. Mobile / Desktop Layout Switch Icon
          IconButton(
            tooltip: _layoutMode == LayoutMode.mobile
                ? _tr('Desktop Layout', 'கணினி வடிவமைப்பு')
                : _tr('Mobile Layout', 'கைபேசி வடிவமைப்பு'),
            icon: Icon(
              _layoutMode == LayoutMode.mobile
                  ? Icons.desktop_windows_rounded
                  : Icons.smartphone_rounded,
              color: textPrimary,
            ),
            onPressed: () => setState(() {
              _layoutMode = _layoutMode == LayoutMode.mobile
                  ? LayoutMode.desktop
                  : LayoutMode.mobile;
            }),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: SafeArea(
        child: Center(
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 220),
            curve: Curves.easeOutCubic,
            constraints: BoxConstraints(
              maxWidth: _layoutMode == LayoutMode.mobile ? 410 : 1040,
            ),
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                // Color Tone Switcher Strip
                _buildToneStrip(chassisBg, borderColor, textPrimary, textSecondary),
                const SizedBox(height: 14),
                Expanded(
                  child: _layoutMode == LayoutMode.desktop &&
                          MediaQuery.of(context).size.width > 760
                      ? Row(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Expanded(
                              flex: 6,
                              child: _buildCalculatorCard(
                                chassisBg: chassisBg,
                                displayBg: displayBg,
                                borderColor: borderColor,
                                opBg: opBg,
                                opText: opText,
                                accent: accent,
                                accentText: accentText,
                                textPrimary: textPrimary,
                                textSecondary: textSecondary,
                              ),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              flex: 4,
                              child: _buildHistoryPanel(
                                chassisBg: chassisBg,
                                borderColor: borderColor,
                                textPrimary: textPrimary,
                                textSecondary: textSecondary,
                                accent: accent,
                              ),
                            ),
                          ],
                        )
                      : _buildCalculatorCard(
                          chassisBg: chassisBg,
                          displayBg: displayBg,
                          borderColor: borderColor,
                          opBg: opBg,
                          opText: opText,
                          accent: accent,
                          accentText: accentText,
                          textPrimary: textPrimary,
                          textSecondary: textSecondary,
                        ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildToneStrip(
    Color chassisBg,
    Color borderColor,
    Color textPrimary,
    Color textSecondary,
  ) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: chassisBg,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: borderColor),
      ),
      child: Row(
        children: [
          Text(
            _tr('Color Tone', 'வண்ணத் தொனி'),
            style: TextStyle(
              color: textSecondary,
              fontSize: 13,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: List.generate(kColorTones.length, (i) {
                  final t = kColorTones[i];
                  final selected = i == _toneIndex;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(12),
                      onTap: () => setState(() => _toneIndex = i),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 160),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 6,
                        ),
                        decoration: BoxDecoration(
                          color: selected
                              ? t.swatch.withValues(alpha: 0.14)
                              : Colors.transparent,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: selected ? t.swatch : borderColor,
                            width: selected ? 1.5 : 1,
                          ),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Container(
                              width: 12,
                              height: 12,
                              decoration: BoxDecoration(
                                color: t.swatch,
                                shape: BoxShape.circle,
                              ),
                            ),
                            const SizedBox(width: 6),
                            Text(
                              _isTa ? t.nameTa : t.nameEn,
                              style: TextStyle(
                                color: textPrimary,
                                fontSize: 12,
                                fontWeight: selected
                                    ? FontWeight.w700
                                    : FontWeight.w500,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                }),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCalculatorCard({
    required Color chassisBg,
    required Color displayBg,
    required Color borderColor,
    required Color opBg,
    required Color opText,
    required Color accent,
    required Color accentText,
    required Color textPrimary,
    required Color textSecondary,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: chassisBg,
        borderRadius: BorderRadius.circular(28),
        border: Border.all(color: borderColor),
      ),
      child: Column(
        children: [
          // Display Panel
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: displayBg,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: borderColor),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        if (_mode == CalcMode.scientific)
                          InkWell(
                            onTap: () => setState(() {
                              _angleUnit = _angleUnit == AngleUnit.deg
                                  ? AngleUnit.rad
                                  : AngleUnit.deg;
                            }),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 4,
                              ),
                              child: Text(
                                _angleUnit == AngleUnit.deg
                                    ? _tr('DEG', 'பாகை')
                                    : _tr('RAD', 'ரேடி'),
                                style: TextStyle(
                                  color: accent,
                                  fontWeight: FontWeight.w700,
                                  fontSize: 12,
                                ),
                              ),
                            ),
                          ),
                        if (_memory != 0)
                          Text(
                            'M: \${OfflineMathEngine.formatDisplay(_memory)}',
                            style: TextStyle(
                              color: textSecondary,
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                      ],
                    ),
                    Text(
                      _mode == CalcMode.scientific
                          ? _tr('Scientific', 'அறிவியல்')
                          : _tr('Basic', 'அடிப்படை'),
                      style: TextStyle(
                        color: textSecondary,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  reverse: true,
                  child: Text(
                    _expression.isEmpty ? ' ' : _expression,
                    style: TextStyle(
                      color: textSecondary,
                      fontSize: 16,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ),
                const SizedBox(height: 6),
                FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: Alignment.centerRight,
                  child: Text(
                    _errorText ?? _displayValue,
                    maxLines: 1,
                    style: TextStyle(
                      color: _errorText != null
                          ? const Color(0xFFEF4444)
                          : textPrimary,
                      fontSize: _errorText != null ? 22 : 42,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          // Scientific strip when active
          if (_mode == CalcMode.scientific) ...[
            _buildScientificRow(opBg, opText, textPrimary, borderColor),
            const SizedBox(height: 10),
          ],
          // Main 4x5 Keypad
          Expanded(
            child: _buildBasicGrid(
              chassisBg: chassisBg,
              borderColor: borderColor,
              opBg: opBg,
              opText: opText,
              accent: accent,
              accentText: accentText,
              textPrimary: textPrimary,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildScientificRow(
    Color opBg,
    Color opText,
    Color textPrimary,
    Color borderColor,
  ) {
    final keys = [
      _isSecond ? 'asin(' : 'sin(',
      _isSecond ? 'acos(' : 'cos(',
      _isSecond ? 'atan(' : 'tan(',
      _isSecond ? '10^' : 'log(',
      _isSecond ? 'exp(' : 'ln(',
      '√(',
      '^',
      'π',
      'e',
      '!',
      '(',
      ')',
    ];
    return Column(
      children: [
        Row(
          children: [
            _sciButton('2nd', _isSecond ? opBg : Colors.transparent,
                _isSecond ? opText : textPrimary, borderColor, () {
              setState(() => _isSecond = !_isSecond);
            }),
            for (final k in keys.take(5))
              _sciButton(k.replaceAll('(', ''), Colors.transparent, textPrimary,
                  borderColor, () => _onKeyTap(k)),
          ],
        ),
        const SizedBox(height: 6),
        Row(
          children: [
            for (final k in keys.skip(5).take(6))
              _sciButton(k.replaceAll('(', ''), Colors.transparent, textPrimary,
                  borderColor, () => _onKeyTap(k)),
          ],
        ),
      ],
    );
  }

  Widget _sciButton(
    String label,
    Color bg,
    Color fg,
    Color border,
    VoidCallback onTap,
  ) {
    return Expanded(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 3),
        child: Material(
          color: bg,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
            side: BorderSide(color: border),
          ),
          child: InkWell(
            borderRadius: BorderRadius.circular(12),
            onTap: onTap,
            child: Container(
              height: 38,
              alignment: Alignment.center,
              child: Text(
                label,
                style: TextStyle(
                  color: fg,
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildBasicGrid({
    required Color chassisBg,
    required Color borderColor,
    required Color opBg,
    required Color opText,
    required Color accent,
    required Color accentText,
    required Color textPrimary,
  }) {
    final rows = [
      ['AC', 'DEL', '%', '÷'],
      ['7', '8', '9', '×'],
      ['4', '5', '6', '-'],
      ['1', '2', '3', '+'],
      ['±', '0', '.', '='],
    ];

    final numBg = _isNight ? const Color(0xFF232329) : const Color(0xFFF9FAFB);
    final fnBg = _isNight ? const Color(0xFF2D2D35) : const Color(0xFFF1F5F9);

    return Column(
      children: rows.map((row) {
        return Expanded(
          child: Row(
            children: row.map((label) {
              final isEqual = label == '=';
              final isOp = const {'÷', '×', '-', '+'}.contains(label);
              final isFn = const {'AC', 'DEL', '%', '±'}.contains(label);
              final bg = isEqual
                  ? accent
                  : isOp
                      ? opBg
                      : isFn
                          ? fnBg
                          : numBg;
              final fg = isEqual
                  ? accentText
                  : isOp
                      ? opText
                      : textPrimary;

              return Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(4),
                  child: Material(
                    color: bg,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(18),
                      side: isEqual
                          ? BorderSide.none
                          : BorderSide(color: borderColor),
                    ),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(18),
                      onTap: () => _onKeyTap(label),
                      child: Center(
                        child: Text(
                          label == 'DEL' ? '⌫' : label,
                          style: TextStyle(
                            color: fg,
                            fontSize: isOp || isEqual ? 24 : 20,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildHistoryPanel({
    required Color chassisBg,
    required Color borderColor,
    required Color textPrimary,
    required Color textSecondary,
    required Color accent,
  }) {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: chassisBg,
        borderRadius: BorderRadius.circular(28),
        border: Border.all(color: borderColor),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                _tr('Calculation Tape', 'கணக்கீட்டுப் பதிவு'),
                style: TextStyle(
                  color: textPrimary,
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                ),
              ),
              if (_history.isNotEmpty)
                TextButton(
                  onPressed: () => setState(() => _history.clear()),
                  child: Text(
                    _tr('Clear', 'அழி'),
                    style: TextStyle(color: accent, fontWeight: FontWeight.w600),
                  ),
                ),
            ],
          ),
          const Divider(height: 16),
          Expanded(
            child: _history.isEmpty
                ? Center(
                    child: Text(
                      _tr('No calculations yet', 'கணக்கீடுகள் இல்லை'),
                      style: TextStyle(color: textSecondary, fontSize: 14),
                    ),
                  )
                : ListView.separated(
                    itemCount: _history.length,
                    separatorBuilder: (_, __) => Divider(color: borderColor),
                    itemBuilder: (context, index) {
                      final item = _history[index];
                      return InkWell(
                        borderRadius: BorderRadius.circular(12),
                        onTap: () => setState(() {
                          _expression = item.expression;
                          _displayValue = item.result;
                          _justEvaluated = true;
                        }),
                        child: Padding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 10,
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Text(
                                item.expression,
                                style: TextStyle(
                                  color: textSecondary,
                                  fontSize: 13,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                '= \${item.result}',
                                style: TextStyle(
                                  color: textPrimary,
                                  fontSize: 18,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}

class MathEvalException implements Exception {
  final String code;
  const MathEvalException(this.code);
}

class OfflineMathEngine {
  static String autoCloseParens(String expr) {
    int open = 0;
    int close = 0;
    for (int i = 0; i < expr.length; i++) {
      if (expr[i] == '(') open++;
      if (expr[i] == ')') close++;
    }
    return open > close ? expr + ')' * (open - close) : expr;
  }

  static double evaluate(String input, AngleUnit unit) {
    final normalized = input
        .replaceAll('×', '*')
        .replaceAll('÷', '/')
        .replaceAll('−', '-')
        .replaceAll('√', 'sqrt')
        .replaceAll(',', '')
        .trim();
    if (normalized.isEmpty) throw const MathEvalException('SYNTAX');
    final tokens = _tokenize(normalized);
    final parser = _Parser(tokens, unit);
    final val = parser.parse();
    if (!val.isFinite) throw const MathEvalException('OVERFLOW');
    return val.abs() < 1e-15 ? 0 : double.parse(val.toStringAsPrecision(12));
  }

  static String formatDisplay(double value) {
    if (value == 0) return '0';
    final cleaned = double.parse(value.toStringAsPrecision(12));
    final str = cleaned == cleaned.truncateToDouble() && cleaned.abs() < 1e12
        ? cleaned.toInt().toString()
        : cleaned.toString();
    return str;
  }

  static List<String> _tokenize(String s) {
    final raw = <String>[];
    int i = 0;
    while (i < s.length) {
      final c = s[i];
      if (c == ' ') {
        i++;
        continue;
      }
      if ((c.codeUnitAt(0) >= 48 && c.codeUnitAt(0) <= 57) || c == '.') {
        final buf = StringBuffer();
        while (i < s.length &&
            ((s[i].codeUnitAt(0) >= 48 && s[i].codeUnitAt(0) <= 57) ||
                s[i] == '.')) {
          buf.write(s[i]);
          i++;
        }
        raw.add(buf.toString());
        continue;
      }
      if (c == 'π') {
        raw.add('π');
        i++;
        continue;
      }
      if ((c.codeUnitAt(0) >= 65 && c.codeUnitAt(0) <= 90) ||
          (c.codeUnitAt(0) >= 97 && c.codeUnitAt(0) <= 122)) {
        final buf = StringBuffer();
        while (i < s.length &&
            ((s[i].codeUnitAt(0) >= 65 && s[i].codeUnitAt(0) <= 90) ||
                (s[i].codeUnitAt(0) >= 97 && s[i].codeUnitAt(0) <= 122))) {
          buf.write(s[i].toLowerCase());
          i++;
        }
        raw.add(buf.toString());
        continue;
      }
      raw.add(c);
      i++;
    }

    // Insert implicit multiplication
    final out = <String>[];
    bool isEnd(String t) =>
        double.tryParse(t) != null || t == 'π' || t == 'e' || t == ')' || t == '!' || t == '%';
    bool isStart(String t) =>
        double.tryParse(t) != null ||
        t == 'π' ||
        t == 'e' ||
        t == '(' ||
        _Parser.funcs.contains(t);

    for (int j = 0; j < raw.length; j++) {
      if (j > 0 && isEnd(raw[j - 1]) && isStart(raw[j])) {
        out.add('*');
      }
      out.add(raw[j]);
    }
    return out;
  }
}

class _Parser {
  static const funcs = {
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'sqrt', 'exp'
  };
  final List<String> tokens;
  final AngleUnit unit;
  int pos = 0;

  _Parser(this.tokens, this.unit);

  double parse() {
    final v = _addSub();
    if (pos < tokens.length) throw const MathEvalException('SYNTAX');
    return v;
  }

  String? get _peek => pos < tokens.length ? tokens[pos] : null;
  String _next() => tokens[pos++];

  double _addSub() {
    var left = _mulDiv();
    while (_peek == '+' || _peek == '-') {
      final op = _next();
      final right = _mulDiv();
      left = op == '+' ? left + right : left - right;
    }
    return left;
  }

  double _mulDiv() {
    var left = _unary();
    while (_peek == '*' || _peek == '/') {
      final op = _next();
      final right = _unary();
      if (op == '/') {
        if (right == 0) throw const MathEvalException('DIV_ZERO');
        left /= right;
      } else {
        left *= right;
      }
    }
    return left;
  }

  double _unary() {
    if (_peek == '+' || _peek == '-') {
      final op = _next();
      final v = _unary();
      return op == '-' ? -v : v;
    }
    return _power();
  }

  double _power() {
    final base = _postfix();
    if (_peek == '^') {
      _next();
      final exp = _unary();
      final res = math.pow(base, exp).toDouble();
      if (res.isNaN) throw const MathEvalException('DOMAIN');
      return res;
    }
    return base;
  }

  double _postfix() {
    var v = _primary();
    while (_peek == '%' || _peek == '!') {
      final op = _next();
      if (op == '%') {
        v /= 100.0;
      } else {
        if (v < 0 || v != v.truncateToDouble()) {
          throw const MathEvalException('DOMAIN');
        }
        if (v > 170) throw const MathEvalException('OVERFLOW');
        double f = 1;
        for (int i = 2; i <= v.toInt(); i++) {
          f *= i;
        }
        v = f;
      }
    }
    return v;
  }

  double _primary() {
    final t = _peek;
    if (t == null) throw const MathEvalException('SYNTAX');

    final numVal = double.tryParse(t);
    if (numVal != null) {
      _next();
      return numVal;
    }
    if (t == 'π') {
      _next();
      return math.pi;
    }
    if (t == 'e') {
      _next();
      return math.e;
    }
    if (t == '(') {
      _next();
      final v = _addSub();
      if (_peek != ')') throw const MathEvalException('SYNTAX');
      _next();
      return v;
    }
    if (funcs.contains(t)) {
      _next();
      double arg;
      if (_peek == '(') {
        _next();
        arg = _addSub();
        if (_peek != ')') throw const MathEvalException('SYNTAX');
        _next();
      } else {
        arg = _unary();
      }
      return _applyFunc(t, arg);
    }
    throw const MathEvalException('SYNTAX');
  }

  double _applyFunc(String fn, double arg) {
    final rad = unit == AngleUnit.deg ? arg * math.pi / 180.0 : arg;
    switch (fn) {
      case 'sin':
        final v = math.sin(rad);
        return v.abs() < 1e-13 ? 0 : v;
      case 'cos':
        final v = math.cos(rad);
        return v.abs() < 1e-13 ? 0 : v;
      case 'tan':
        final c = math.cos(rad);
        if (c.abs() < 1e-13) throw const MathEvalException('DOMAIN');
        return math.tan(rad);
      case 'asin':
        if (arg < -1 || arg > 1) throw const MathEvalException('DOMAIN');
        final r = math.asin(arg);
        return unit == AngleUnit.deg ? r * 180.0 / math.pi : r;
      case 'acos':
        if (arg < -1 || arg > 1) throw const MathEvalException('DOMAIN');
        final r = math.acos(arg);
        return unit == AngleUnit.deg ? r * 180.0 / math.pi : r;
      case 'atan':
        final r = math.atan(arg);
        return unit == AngleUnit.deg ? r * 180.0 / math.pi : r;
      case 'log':
        if (arg <= 0) throw const MathEvalException('DOMAIN');
        return math.log(arg) / math.ln10;
      case 'ln':
        if (arg <= 0) throw const MathEvalException('DOMAIN');
        return math.log(arg);
      case 'sqrt':
        if (arg < 0) throw const MathEvalException('DOMAIN');
        return math.sqrt(arg);
      case 'exp':
        return math.exp(arg);
      default:
        throw const MathEvalException('SYNTAX');
    }
  }
}
`;
