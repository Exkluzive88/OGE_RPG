// =========================================================
// MATH-GENERATOR.JS — Бесконечный генератор задач ОГЭ (ФИПИ)
// =========================================================
function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleWithCorrect(correctStr, wrongs) {
  const set = new Set([correctStr]);
  for (const w of wrongs) {
    if (set.size < 4) set.add(String(w));
  }
  while (set.size < 4) set.add(String(rand(1, 30)));
  const arr = Array.from(set).sort(() => Math.random() - 0.5);
  return { options: arr, correctIndex: arr.indexOf(correctStr) };
}

export function generateMathTask() {
  const type = rand(1, 4);

  // Тип 1: Задание №8 — Степени
  if (type === 1) {
    const base = rand(2, 5);
    const a = rand(2, 4);
    const b = rand(2, 4);
    const diff = rand(1, 3);
    const c = a * b - diff;
    const ans = Math.pow(base, diff);
    const { options, correctIndex } = shuffleWithCorrect(String(ans), [
      base * diff,
      Math.pow(base, diff + 1),
      Math.pow(base, Math.max(1, diff - 1))
    ]);
    return {
      id: `gen_pow_${Date.now()}`,
      subject: 'math',
      ogeNumber: 8,
      xp: 110,
      question: 'Найди значение выражения со степенями (генератор ФИПИ):',
      expression: `(${base}^${a})^${b} ÷ ${base}^${c}`,
      options,
      correctIndex,
      hint: 'Сначала перемножь показатели за скобкой, затем вычти степень делителя.',
      explanation: `(${base}^${a})^${b} = ${base}^${a * b}. При делении вычитаем: ${a * b} − ${c} = ${diff}. Получаем ${base}^${diff} = ${ans}.`,
      trap: 'Не складывай степени за скобкой — их нужно именно перемножать!'
    };
  }

  // Тип 2: Задание №9 — Линейное уравнение
  if (type === 2) {
    const x = rand(-6, 9);
    const k = rand(2, 6);
    const b = rand(1, 15);
    const right = k * x + b;
    const { options, correctIndex } = shuffleWithCorrect(String(x), [x + 1, x - 1, -x]);
    return {
      id: `gen_eq_${Date.now()}`,
      subject: 'math',
      ogeNumber: 9,
      xp: 100,
      question: 'Реши уравнение (генератор ФИПИ):',
      expression: `${k}x + ${b} = ${right}`,
      options,
      correctIndex,
      hint: `Перенеси ${b} в правую часть с противоположным знаком и раздели на ${k}.`,
      explanation: `${k}x = ${right} − ${b} = ${right - b}. Делим на ${k}: x = ${x}.`,
      trap: 'При переносе числа через знак «=» не забудь поменять его знак на противоположный.'
    };
  }

  // Тип 3: Задание №10 — Вероятность
  if (type === 3) {
    const total = [10, 20, 25, 40, 50][rand(0, 4)];
    const good = rand(1, total - 1);
    const prob = (good / total).toFixed(2).replace(/0$/, '').replace('.', ',');
    const bad1 = ((total - good) / total).toFixed(2).replace(/0$/, '').replace('.', ',');
    const { options, correctIndex } = shuffleWithCorrect(prob, [bad1, '0,5', '0,25']);
    return {
      id: `gen_prob_${Date.now()}`,
      subject: 'math',
      ogeNumber: 10,
      xp: 100,
      question: `На экзамене всего ${total} билетов, ученик выучил ${good}. Найди вероятность, что попадётся выученный билет.`,
      expression: `P = ${good} / ${total}`,
      options,
      correctIndex,
      hint: 'Раздели число благоприятных исходов на общее число билетов.',
      explanation: `Делим ${good} на ${total} и переводим в десятичную дробь: ${prob}.`,
      trap: 'Внимательно читай условие: спрашивают про выученные или НЕвыученные билеты.'
    };
  }

  // Тип 4: Задание №17 — Площадь треугольника
  const a = rand(4, 16) * 2;
  const h = rand(3, 12);
  const s = (a * h) / 2;
  const { options, correctIndex } = shuffleWithCorrect(String(s), [a * h, a + h, s + a]);
  return {
    id: `gen_geo_${Date.now()}`,
    subject: 'math',
    ogeNumber: 17,
    xp: 110,
    question: `Сторона треугольника равна ${a}, а проведённая к ней высота равна ${h}. Найди площадь треугольника.`,
    expression: `S = ½ · a · h`,
    options,
    correctIndex,
    hint: 'Умножь сторону на высоту и обязательно раздели результат на 2.',
    explanation: `S = 0,5 × ${a} × ${h} = ${s}.`,
    trap: 'Самая частая ошибка — забыть разделить произведение на 2 (это площадь параллелограмма, а не треугольника).'
  };
}
