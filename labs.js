/* Become PM — small learning engines for the data analytics course.
   BPM_SQL: a teaching subset of SQL (SELECT … FROM … JOIN … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT).
   BPM_SHEET: spreadsheet formulas like in Excel / Google Sheets (SUM, AVERAGE, COUNTIF, SUMIF, VLOOKUP, IF …).
   Both run fully in the browser, with no server and no downloads. */
(function () {
  'use strict';
  /* ================= SQL ================= */
  const KW = new Set(['select', 'distinct', 'from', 'where', 'group', 'by', 'having', 'order', 'asc', 'desc', 'limit', 'join', 'inner', 'left', 'outer', 'on', 'as', 'and', 'or', 'not', 'in', 'like', 'between', 'is', 'null', 'case', 'when', 'then', 'else', 'end', 'true', 'false', 'with', 'over', 'partition']);
  const AGG = new Set(['count', 'sum', 'avg', 'min', 'max']);
  /* English versions of the error messages (the page language decides) */
  const EN_ERR = [
    [/^Функция (\S+) не бывает оконной\. Можно: (.*)$/, '$1 can’t be a window function. You can use: $2'],
    [/^После (\S+) нужно OVER \(…\), например (.*)$/, '$1 needs OVER (…) after it, for example $2'],
    [/^В скобках после FROM ожидался подзапрос SELECT$/, 'A SELECT subquery was expected in brackets after FROM'],
    [/^У подзапроса в FROM должно быть имя, например (.*)$/, 'A subquery in FROM needs a name, for example $1'],
    [/^Подзапрос внутри выражения должен возвращать один столбец$/, 'A subquery inside an expression must return one column'],
    [/^Подзапрос вернул больше одной строки, а здесь нужно одно значение$/, 'The subquery returned more than one row, but one value is needed here'],
    [/^Подзапрос после IN должен возвращать один столбец$/, 'A subquery after IN must return one column'],
    [/^Оконные функции \(… OVER\) нельзя писать в WHERE\. Посчитай их в подзапросе или в WITH, а фильтруй снаружи$/, 'Window functions (… OVER) can’t be used in WHERE. Calculate them in a subquery or WITH and filter outside'],
    [/^Не закрыта кавычка ' в тексте$/, "A ' quote in the text isn't closed"],
    [/^Не закрыта кавычка "$/, 'A " quote isn\'t closed'],
    [/^Непонятный символ в формуле: (.*)$/, 'Unknown character in the formula: $1'],
    [/^Непонятный символ: (.*)$/, 'Unknown character: $1'],
    [/^Ожидалось слово (\S+) перед «(.*)»$/, 'Expected the word $1 before “$2”'],
    [/^Ожидалось слово (\S+) в конце запроса$/, 'Expected the word $1 at the end of the query'],
    [/^Ожидался символ «(.*?)» перед «(.*)»$/, 'Expected “$1” before “$2”'],
    [/^Ожидался символ «(.*?)» в конце запроса$/, 'Expected “$1” at the end of the query'],
    [/^Ожидалось имя таблицы или столбца вместо «(.*)»$/, 'Expected a table or column name instead of “$1”'],
    [/^Ожидалось имя таблицы или столбца$/, 'Expected a table or column name'],
    [/^Запрос оборвался — чего-то не хватает в конце$/, 'The query stops too early — something is missing at the end'],
    [/^Непонятное место в запросе: «(.*)»$/, 'Unclear part of the query: “$1”'],
    [/^Запрос пустой\. Начни с SELECT$/, 'The query is empty. Start with SELECT'],
    [/^После AS нужно имя столбца$/, 'AS must be followed by a column name'],
    [/^После LIMIT нужно число$/, 'LIMIT must be followed by a number'],
    [/^Лишнее в конце запроса: «(.*)»\. Проверь порядок: (.*)$/, 'Something extra at the end of the query: “$1”. Check the order: $2'],
    [/^Нет таблицы «(.*?)»\. Есть: (.*)$/, 'There is no table “$1”. Available: $2'],
    [/^Нет таблицы или псевдонима «(.*)» в запросе$/, 'There is no table or alias “$1” in the query'],
    [/^В таблице «(.*?)» нет столбца «(.*?)»\. Есть: (.*)$/, 'Table “$1” has no column “$2”. Available: $3'],
    [/^Нет столбца «(.*?)»\. Есть: (.*)$/, 'There is no column “$1”. Available: $2'],
    [/^Столбец «(.*?)» есть в нескольких таблицах — напиши, из какой: (.*)$/, m => m],
    [/^Нельзя считать «(.*)» с текстом$/, 'You can’t use “$1” with text'],
    [/^Звёздочку \* можно писать только в SELECT \* или COUNT\(\*\)$/, 'The * can only be used in SELECT * or COUNT(*)'],
    [/^(\w+)\(\) — это агрегатная функция: её нельзя писать в WHERE\. Для условий на итоги используй HAVING$/, '$1() is an aggregate function: it can’t be used in WHERE. For conditions on totals use HAVING'],
    [/^(\w+)\(\) принимает один столбец$/, '$1() takes one column'],
    [/^Функция (\S+) здесь не поддерживается\. Можно: (.*)$/, 'The function $1 isn’t supported here. You can use: $2'],
    [/^Не получилось выполнить часть запроса$/, 'Part of the query couldn’t be run'],
    [/^В WHERE нельзя использовать COUNT, SUM, AVG и другие итоги\. Для условий на итоги используй HAVING после GROUP BY$/, 'WHERE can’t use COUNT, SUM, AVG or other totals. For conditions on totals use HAVING after GROUP BY'],
    [/^Нет таблицы «(.*)»$/, 'There is no table “$1”'],
    [/^GROUP BY (\d+): в SELECT нет столбца с таким номером$/, 'GROUP BY $1: SELECT has no column with that number'],
    [/^Напиши формулу, например =SUM\(B2:B6\)$/, 'Write a formula, for example =SUM(B2:B6)'],
    [/^Ячейка вне таблицы$/, 'The cell is outside the table'],
    [/^«(.*)» — это текст, с ним нельзя считать$/, '“$1” is text, you can’t calculate with it'],
    [/^Не хватает закрывающей скобки \)$/, 'A closing bracket ) is missing'],
    [/^Нет чисел для среднего$/, 'There are no numbers to average'],
    [/^Нет чисел$/, 'There are no numbers'],
    [/^(\w+): первым укажи диапазон условия, например A2:A10$/, '$1: give the condition range first, for example A2:A10'],
    [/^COUNTIF: первым укажи диапазон, например A2:A10$/, 'COUNTIF: give the range first, for example A2:A10'],
    [/^Третьим укажи диапазон, который нужно сложить$/, 'Third, give the range to add up'],
    [/^Диапазоны условия и суммы должны быть одинаковой длины$/, 'The condition and sum ranges must be the same length'],
    [/^Нет подходящих строк$/, 'There are no matching rows'],
    [/^VLOOKUP: вторым укажи таблицу, например A2:C10$/, 'VLOOKUP: give the table second, for example A2:C10'],
    [/^VLOOKUP: номер столбца вне таблицы$/, 'VLOOKUP: the column number is outside the table'],
    [/^VLOOKUP: значение «(.*)» не найдено в первом столбце$/, 'VLOOKUP: the value “$1” wasn’t found in the first column'],
    [/^Формула оборвалась$/, 'The formula stops too early'],
    [/^Диапазон вроде A1:A5 можно использовать только внутри функции, например SUM\(A1:A5\)$/, 'A range like A1:A5 can only be used inside a function, for example SUM(A1:A5)'],
    [/^Непонятное место в формуле$/, 'Unclear part of the formula'],
    [/^Непонятное слово: (.*)$/, 'Unknown word: $1'],
    [/^Деление на ноль$/, 'Division by zero'],
    [/^Лишнее в конце формулы$/, 'Something extra at the end of the formula']
  ];
  const loc = m => { try { if (document.documentElement.lang !== 'en') return m; } catch (e) { return m; } for (const [re, to] of EN_ERR) if (re.test(m)) return typeof to === 'string' ? m.replace(re, to) : m.replace(re, (x, a, b) => `Column “${a}” is in several tables — write which one: ${b.replace(/ или /g, ' or ')}`); return m; };
  class SqlError extends Error {}
  const err = m => { throw new SqlError(loc(m)); };

  function lex(src) {
    const t = []; let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '-' && src[i + 1] === '-') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === "'") { let j = i + 1, s = ''; for (;;) { if (j >= src.length) err('Не закрыта кавычка \' в тексте'); if (src[j] === "'") { if (src[j + 1] === "'") { s += "'"; j += 2; continue; } break; } s += src[j++]; } t.push({ k: 'str', v: s, p: i }); i = j + 1; continue; }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1]))) { let j = i; while (j < src.length && /[0-9.]/.test(src[j])) j++; t.push({ k: 'num', v: parseFloat(src.slice(i, j)), p: i }); i = j; continue; }
      if (/[A-Za-z_"]/.test(c)) {
        let j = i, name;
        if (c === '"') { j = src.indexOf('"', i + 1); if (j < 0) err('Не закрыта кавычка "'); name = src.slice(i + 1, j); j++; }
        else { while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++; name = src.slice(i, j); }
        const low = name.toLowerCase();
        t.push(c !== '"' && KW.has(low) ? { k: 'kw', v: low, p: i } : { k: 'id', v: low, p: i, raw: name }); i = j; continue;
      }
      const two = src.slice(i, i + 2);
      if (['<=', '>=', '<>', '!=', '||'].includes(two)) { t.push({ k: 'op', v: two, p: i }); i += 2; continue; }
      if ('=<>+-*/(),.;%'.includes(c)) { t.push({ k: 'op', v: c, p: i }); i++; continue; }
      err('Непонятный символ: ' + c);
    }
    return t;
  }

  function parse(src) {
    const T = lex(src); let i = 0;
    while (T.length && T[T.length - 1].v === ';') T.pop();
    const peek = (o = 0) => T[i + o], isKw = (v, o = 0) => peek(o) && peek(o).k === 'kw' && peek(o).v === v, isOp = (v, o = 0) => peek(o) && peek(o).k === 'op' && peek(o).v === v;
    const eatKw = v => { if (!isKw(v)) err(`Ожидалось слово ${v.toUpperCase()}` + (peek() ? ` перед «${src.slice(peek().p, peek().p + 15)}»` : ' в конце запроса')); i++; };
    const eatOp = v => { if (!isOp(v)) err(`Ожидался символ «${v}»` + (peek() ? ` перед «${src.slice(peek().p, peek().p + 15)}»` : ' в конце запроса')); i++; };
    const ident = () => { const t = peek(); if (!t || t.k !== 'id') err('Ожидалось имя таблицы или столбца' + (t ? ` вместо «${src.slice(t.p, t.p + 12)}»` : '')); i++; return t.v; };
    function primary() {
      const t = peek(); if (!t) err('Запрос оборвался — чего-то не хватает в конце');
      const start = t.p;
      if (t.k === 'num') { i++; return { t: 'lit', v: t.v }; }
      if (t.k === 'str') { i++; return { t: 'lit', v: t.v }; }
      if (isKw('null')) { i++; return { t: 'lit', v: null }; }
      if (isKw('true')) { i++; return { t: 'lit', v: 1 }; }
      if (isKw('false')) { i++; return { t: 'lit', v: 0 }; }
      if (isKw('case')) {
        i++; const whens = []; let base = null, other = null;
        if (!isKw('when')) base = expr();
        while (isKw('when')) { i++; const c = expr(); eatKw('then'); whens.push([c, expr()]); }
        if (isKw('else')) { i++; other = expr(); }
        eatKw('end'); return { t: 'case', base, whens, other };
      }
      if (isOp('(') && isKw('select', 1)) { i++; const sq = selectQ(); eatOp(')'); return { t: 'sub', q: sq }; }
      if (isOp('(')) { i++; const e = expr(); eatOp(')'); return e; }
      if (t.k === 'kw' && t.v === 'left' && isOp('(', 1)) { t.k = 'id'; }
      if (t.k === 'id') {
        i++;
        if (isOp('(')) {
          i++; const fn = t.v; const node = { t: 'fn', fn, args: [], distinct: false, star: false };
          if (isOp('*')) { i++; node.star = true; }
          else if (!isOp(')')) { if (isKw('distinct')) { i++; node.distinct = true; } node.args.push(expr()); while (isOp(',')) { i++; node.args.push(expr()); } }
          eatOp(')'); node.src = src.slice(start, T[i - 1].p + 1);
          if (isKw('over')) {
            i++; eatOp('('); const part = [], order = [];
            if (isKw('partition')) { i++; eatKw('by'); part.push(expr()); while (isOp(',')) { i++; part.push(expr()); } }
            if (isKw('order')) { i++; eatKw('by'); do { if (order.length) eatOp(','); const e = expr(); let desc = false; if (isKw('asc')) i++; else if (isKw('desc')) { i++; desc = true; } order.push({ e, desc }); } while (isOp(',')); }
            eatOp(')'); if (!WIN.has(fn)) err(`Функция ${fn.toUpperCase()}() не бывает оконной. Можно: ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, SUM, AVG, COUNT, MIN, MAX`);
            return { t: 'win', fn: node, part, order };
          }
          if (['row_number', 'rank', 'dense_rank', 'lag', 'lead'].includes(fn)) err(`После ${fn.toUpperCase()}() нужно OVER (…), например OVER (ORDER BY amount DESC)`);
          return node;
        }
        if (isOp('.')) { i++; if (isOp('*')) { i++; return { t: 'star', table: t.v }; } const c = ident(); return { t: 'col', table: t.v, name: c }; }
        return { t: 'col', name: t.v };
      }
      err(`Непонятное место в запросе: «${src.slice(t.p, t.p + 15)}»`);
    }
    function unary() { if (isOp('-')) { i++; return { t: 'neg', e: unary() }; } return primary(); }
    function mul() { let l = unary(); while (isOp('*') || isOp('/') || isOp('%')) { const o = T[i++].v; l = { t: 'bin', o, l, r: unary() }; } return l; }
    function add() { let l = mul(); while (isOp('+') || isOp('-') || isOp('||')) { const o = T[i++].v; l = { t: 'bin', o, l, r: mul() }; } return l; }
    function cmp() {
      const l = add();
      if (peek() && peek().k === 'op' && ['=', '<', '>', '<=', '>=', '<>', '!='].includes(peek().v)) { const o = T[i++].v; return { t: 'bin', o, l, r: add() }; }
      let neg = false; if (isKw('not') && (isKw('in', 1) || isKw('like', 1) || isKw('between', 1))) { i++; neg = true; }
      if (isKw('in') && isOp('(', 1) && isKw('select', 2)) { i += 2; const sq = selectQ(); eatOp(')'); return { t: 'insub', e: l, q: sq, neg }; }
      if (isKw('in')) { i++; eatOp('('); const list = [expr()]; while (isOp(',')) { i++; list.push(expr()); } eatOp(')'); return { t: 'in', e: l, list, neg }; }
      if (isKw('like')) { i++; return { t: 'like', e: l, pat: add(), neg }; }
      if (isKw('between')) { i++; const a = add(); eatKw('and'); return { t: 'between', e: l, a, b: add(), neg }; }
      if (isKw('is')) { i++; let n = false; if (isKw('not')) { i++; n = true; } eatKw('null'); return { t: 'isnull', e: l, neg: n }; }
      return l;
    }
    function not() { if (isKw('not')) { i++; return { t: 'not', e: not() }; } return cmp(); }
    function and() { let l = not(); while (isKw('and')) { i++; l = { t: 'and', l, r: not() }; } return l; }
    function expr() { let l = and(); while (isKw('or')) { i++; l = { t: 'or', l, r: and() }; } return l; }
    let nsub = 0;
    function tableRef() {
      if (isOp('(')) { i++; if (!isKw('select')) err('В скобках после FROM ожидался подзапрос SELECT'); const sq = selectQ(); eatOp(')'); if (isKw('as')) i++; const t = peek(); if (!t || t.k !== 'id') err('У подзапроса в FROM должно быть имя, например (SELECT …) AS t'); i++; return { name: '__sub' + (++nsub), alias: t.v, sub: sq }; }
      const name = ident(); let alias = name; if (isKw('as')) { i++; alias = ident(); } else if (peek() && peek().k === 'id') alias = ident(); return { name, alias }; }

    if (!T.length) err('Запрос пустой. Начни с SELECT');
    function selectQ() {
    eatKw('select');
    const q = { distinct: false, sel: [], joins: [], where: null, group: [], having: null, order: [], limit: null };
    if (isKw('distinct')) { i++; q.distinct = true; }
    do {
      if (q.sel.length) eatOp(',');
      const st = peek() ? peek().p : src.length;
      if (isOp('*')) { i++; q.sel.push({ e: { t: 'star' } }); continue; }
      const e = expr(); let alias = null;
      if (isKw('as')) { i++; const t = peek(); if (t && (t.k === 'id' || t.k === 'str')) { i++; alias = t.k === 'id' ? t.raw : t.v; } else err('После AS нужно имя столбца'); }
      else if (peek() && peek().k === 'id') { alias = peek().raw; i++; }
      q.sel.push({ e, alias, text: src.slice(st, T[i] ? T[i].p : src.length).trim() });
    } while (isOp(','));
    eatKw('from'); q.from = tableRef();
    while (isKw('join') || isKw('inner') || isKw('left')) {
      let left = false;
      if (isKw('left')) { i++; left = true; if (isKw('outer')) i++; } else if (isKw('inner')) i++;
      eatKw('join'); const tr = tableRef(); eatKw('on'); q.joins.push({ ...tr, left, on: expr() });
    }
    if (isKw('where')) { i++; q.where = expr(); }
    if (isKw('group')) { i++; eatKw('by'); q.group.push(expr()); while (isOp(',')) { i++; q.group.push(expr()); } }
    if (isKw('having')) { i++; q.having = expr(); }
    if (isKw('order')) { i++; eatKw('by'); do { if (q.order.length) eatOp(','); const e = expr(); let desc = false; if (isKw('asc')) i++; else if (isKw('desc')) { i++; desc = true; } q.order.push({ e, desc }); } while (isOp(',')); }
    if (isKw('limit')) { i++; const t = peek(); if (!t || t.k !== 'num') err('После LIMIT нужно число'); i++; q.limit = t.v; }
    return q;
    }
    const ctes = [];
    if (isKw('with')) { i++; do { if (ctes.length) eatOp(','); const name = ident(); eatKw('as'); eatOp('('); const cq = selectQ(); eatOp(')'); ctes.push({ name, q: cq }); } while (isOp(',')); }
    const q = selectQ(); q.ctes = ctes;
    if (i < T.length) err(`Лишнее в конце запроса: «${src.slice(T[i].p, T[i].p + 20)}». Проверь порядок: SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT`);
    return q;
  }

  const WIN = new Set(['row_number', 'rank', 'dense_rank', 'lag', 'lead', 'sum', 'avg', 'count', 'min', 'max']);
  const hasWin = e => !!e && typeof e === 'object' && (e.t === 'sub' ? false : e.t === 'insub' ? hasWin(e.e) : e.t === 'win' || Object.values(e).some(v => Array.isArray(v) ? v.some(x => Array.isArray(x) ? x.some(hasWin) : hasWin(x)) : hasWin(v)));
  const winNodes = (e, acc = []) => { if (!e || typeof e !== 'object') return acc; if (e.t === 'win') { acc.push(e); return acc; } if (e.t === 'sub') return acc; if (e.t === 'insub') return winNodes(e.e, acc); Object.values(e).forEach(v => Array.isArray(v) ? v.forEach(x => Array.isArray(x) ? x.forEach(y => winNodes(y, acc)) : winNodes(x, acc)) : winNodes(v, acc)); return acc; };
  const hasAgg = e => !!e && typeof e === 'object' && (e.t === 'win' ? e.fn.args.some(hasAgg) || e.part.some(hasAgg) || e.order.some(o => hasAgg(o.e)) : e.t === 'sub' || e.t === 'insub' ? hasAgg(e.e) : e.t === 'fn' && AGG.has(e.fn) || Object.values(e).some(v => Array.isArray(v) ? v.some(x => Array.isArray(x) ? x.some(hasAgg) : hasAgg(x)) : hasAgg(v)));
  const num = v => (v === null || v === undefined || v === '') ? null : (typeof v === 'number' ? v : (isNaN(+v) ? v : +v));
  function compare(a, b) { if (a === null || b === null) return null; if (typeof a === 'number' && typeof b === 'number') return a - b; return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0; }

  const asTable = r => ({ cols: r.cols.map(c => String(c).toLowerCase()), rows: r.rows });
  function run(src, DB) { return exec(parse(src), DB); }
  function exec(q, DB0) {
    const DB = { ...DB0 };
    (q.ctes || []).forEach(c => { DB[c.name] = asTable(exec(c.q, DB)); });
    const tables = [q.from, ...q.joins];
    tables.forEach(t => { if (t.sub) DB[t.name] = asTable(exec(t.sub, DB)); });
    tables.forEach(t => { if (!DB[t.name]) err(`Нет таблицы «${t.name}». Есть: ${Object.keys(DB).join(', ')}`); });
    const cols = t => DB[t.name].cols.map(c => c.toLowerCase());
    // rows are objects: { alias: { col: value } }
    let rows = DB[q.from.name].rows.map(r => ({ [q.from.alias]: Object.fromEntries(cols(q.from).map((c, k) => [c, r[k]])) }));
    function lookup(env, table, name) {
      if (table) { if (!env.__tab[table]) err(`Нет таблицы или псевдонима «${table}» в запросе`); const tc = env.__cols[table]; if (!tc.includes(name)) err(`В таблице «${table}» нет столбца «${name}». Есть: ${tc.join(', ')}`); return env.__tab[table][name]; }
      if (env.__alias && name in env.__alias) return env.__alias[name];
      const hit = Object.keys(env.__cols).filter(a => env.__cols[a].includes(name));
      if (!hit.length) err(`Нет столбца «${name}». Есть: ${[...new Set(Object.values(env.__cols).flat())].join(', ')}`);
      if (hit.length > 1) err(`Столбец «${name}» есть в нескольких таблицах — напиши, из какой: ${hit.map(h => h + '.' + name).join(' или ')}`);
      return env.__tab[hit[0]] ? env.__tab[hit[0]][name] : null;
    }
    const colMap = Object.fromEntries(tables.map(t => [t.alias, cols(t)]));
    const envOf = (r, group, alias) => ({ __tab: r, __cols: colMap, __group: group, __alias: alias });
    function ev(e, env) {
      switch (e.t) {
        case 'lit': return e.v;
        case 'col': return lookup(env, e.table, e.name);
        case 'neg': { const v = num(ev(e.e, env)); return v === null ? null : -v; }
        case 'bin': {
          const a = ev(e.l, env), b = ev(e.r, env);
          if (e.o === '||') return a === null || b === null ? null : String(a) + String(b);
          if (['+', '-', '*', '/', '%'].includes(e.o)) { const x = num(a), y = num(b); if (x === null || y === null) return null; if (typeof x !== 'number' || typeof y !== 'number') err(`Нельзя считать «${e.o}» с текстом`); if ((e.o === '/' || e.o === '%') && y === 0) return null; return e.o === '+' ? x + y : e.o === '-' ? x - y : e.o === '*' ? x * y : e.o === '/' ? x / y : x % y; }
          const c = compare(num(a), num(b)); if (c === null) return null;
          return ({ '=': c === 0, '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0, '<>': c !== 0, '!=': c !== 0 })[e.o] ? 1 : 0;
        }
        case 'and': { const a = ev(e.l, env), b = ev(e.r, env); return (a && b) ? 1 : 0; }
        case 'or': { const a = ev(e.l, env), b = ev(e.r, env); return (a || b) ? 1 : 0; }
        case 'not': return ev(e.e, env) ? 0 : 1;
        case 'in': { const v = num(ev(e.e, env)); if (v === null) return 0; const hit = e.list.some(x => compare(v, num(ev(x, env))) === 0); return hit !== e.neg ? 1 : 0; }
        case 'like': { const v = ev(e.e, env), p = ev(e.pat, env); if (v === null || p === null) return 0; const re = new RegExp('^' + String(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i'); return re.test(String(v)) !== e.neg ? 1 : 0; }
        case 'between': { const v = num(ev(e.e, env)), a = num(ev(e.a, env)), b = num(ev(e.b, env)); if (v === null) return 0; const r = compare(v, a) >= 0 && compare(v, b) <= 0; return r !== e.neg ? 1 : 0; }
        case 'isnull': { const v = ev(e.e, env); return ((v === null || v === undefined) !== e.neg) ? 1 : 0; }
        case 'case': { const base = e.base ? ev(e.base, env) : null; for (const [c, r] of e.whens) { const hit = e.base ? compare(num(base), num(ev(c, env))) === 0 : !!ev(c, env); if (hit) return ev(r, env); } return e.other ? ev(e.other, env) : null; }
        case 'sub': { if (!e.res) e.res = exec(e.q, DB); if (e.res.cols.length !== 1) err('Подзапрос внутри выражения должен возвращать один столбец'); if (e.res.rows.length > 1) err('Подзапрос вернул больше одной строки, а здесь нужно одно значение'); return e.res.rows.length ? e.res.rows[0][0] : null; }
        case 'insub': { if (!e.res) e.res = exec(e.q, DB); if (e.res.cols.length !== 1) err('Подзапрос после IN должен возвращать один столбец'); const v = num(ev(e.e, env)); if (v === null) return 0; const hit = e.res.rows.some(r => compare(v, num(r[0])) === 0); return hit !== e.neg ? 1 : 0; }
        case 'win': return env.__win && env.__win.has(e) ? env.__win.get(e) : null;
        case 'star': err('Звёздочку * можно писать только в SELECT * или COUNT(*)');
        case 'fn': {
          if (AGG.has(e.fn)) {
            if (!env.__group) err(`${e.fn.toUpperCase()}() — это агрегатная функция: её нельзя писать в WHERE. Для условий на итоги используй HAVING`);
            if (e.fn === 'count' && e.star) return env.__group.length;
            if (e.args.length !== 1) err(`${e.fn.toUpperCase()}() принимает один столбец`);
            let vals = env.__group.map(r => num(ev(e.args[0], { ...env, __tab: r, __group: null }))).filter(v => v !== null && v !== undefined);
            if (e.distinct) vals = [...new Set(vals)];
            if (e.fn === 'count') return vals.length;
            if (!vals.length) return null;
            if (e.fn === 'sum') return vals.reduce((a, b) => a + (+b || 0), 0);
            if (e.fn === 'avg') return vals.reduce((a, b) => a + (+b || 0), 0) / vals.length;
            const s = vals.slice().sort((a, b) => compare(a, b)); return e.fn === 'min' ? s[0] : s[s.length - 1];
          }
          const a = e.args.map(x => ev(x, env));
          switch (e.fn) {
            case 'round': { const v = num(a[0]); if (v === null) return null; const d = a[1] == null ? 0 : +a[1]; return Math.round(v * 10 ** d) / 10 ** d; }
            case 'abs': return a[0] === null ? null : Math.abs(num(a[0]));
            case 'lower': return a[0] === null ? null : String(a[0]).toLowerCase();
            case 'upper': return a[0] === null ? null : String(a[0]).toUpperCase();
            case 'length': return a[0] === null ? null : String(a[0]).length;
            case 'nullif': return compare(num(a[0]), num(a[1])) === 0 ? null : a[0];
            case 'left': return a[0] === null ? null : String(a[0]).slice(0, +a[1] || 0);
            case 'coalesce': return a.find(v => v !== null && v !== undefined) ?? null;
            case 'substr': case 'substring': return a[0] === null ? null : String(a[0]).substr((+a[1] || 1) - 1, a[2] == null ? undefined : +a[2]);
            default: err(`Функция ${e.fn.toUpperCase()}() здесь не поддерживается. Можно: COUNT, SUM, AVG, MIN, MAX, ROUND, ABS, LOWER, UPPER, LENGTH, COALESCE, NULLIF, SUBSTR, LEFT`);
          }
        }
      }
      err('Не получилось выполнить часть запроса');
    }
    // joins
    for (const j of q.joins) {
      const jc = cols(j), out = [];
      for (const r of rows) {
        let any = false;
        for (const jr of DB[j.name].rows) { const nr = { ...r, [j.alias]: Object.fromEntries(jc.map((c, k) => [c, jr[k]])) }; if (ev(j.on, envOf(nr))) { out.push(nr); any = true; } }
        if (!any && j.left) out.push({ ...r, [j.alias]: Object.fromEntries(jc.map(c => [c, null])) });
      }
      rows = out;
    }
    const ord = tables.map(t => t.alias);
    rows = rows.map(r => Object.fromEntries(ord.map(a => [a, r[a] || Object.fromEntries(colMap[a].map(c => [c, null]))])));
    if (q.where && hasWin(q.where)) err('Оконные функции (… OVER) нельзя писать в WHERE. Посчитай их в подзапросе или в WITH, а фильтруй снаружи');
    if (q.where) { if (hasAgg(q.where)) err('В WHERE нельзя использовать COUNT, SUM, AVG и другие итоги. Для условий на итоги используй HAVING после GROUP BY'); rows = rows.filter(r => ev(q.where, envOf(r))); }
    // expand select
    const items = [];
    q.sel.forEach(s => {
      if (s.e.t === 'star') { const ts = s.e.table ? [s.e.table] : ord; ts.forEach(a => { if (!colMap[a]) err(`Нет таблицы «${a}»`); colMap[a].forEach(c => items.push({ e: { t: 'col', table: a, name: c }, name: c })); }); }
      else items.push({ e: s.e, name: s.alias || (s.e.t === 'col' ? s.e.name : s.text) });
    });
    const grouped = q.group.length || items.some(x => hasAgg(x.e)) || hasAgg(q.having);
    let out;
    if (grouped) {
      const groups = new Map();
      if (!q.group.length) groups.set('all', rows);
      else {
        const allCols = Object.values(colMap).flat();
        const gx = q.group.map(g => g.t === 'lit' && typeof g.v === 'number' ? (items[g.v - 1] || err('GROUP BY ' + g.v + ': в SELECT нет столбца с таким номером')).e
          : g.t === 'col' && !g.table && !allCols.includes(g.name) ? ((items.find(x => String(x.name).toLowerCase() === g.name) || {}).e || g) : g);
        rows.forEach(r => { const k = JSON.stringify(gx.map(g => ev(g, envOf(r)))); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); });
      }
      out = [];
      for (const g of groups.values()) {
        const first = g[0] || Object.fromEntries(ord.map(a => [a, Object.fromEntries(colMap[a].map(c => [c, null]))]));
        const env = envOf(first, g);
        const vals = items.map(x => ev(x.e, env));
        const alias = Object.fromEntries(items.map((x, k) => [String(x.name).toLowerCase(), vals[k]]));
        const env2 = envOf(first, g, alias);
        if (q.having && !ev(q.having, env2)) continue;
        out.push({ vals, env: env2 });
      }
    } else out = rows.map(r => { const env = envOf(r); const vals = items.map(x => ev(x.e, env)); return { vals, env: envOf(r, null, Object.fromEntries(items.map((x, k) => [String(x.name).toLowerCase(), vals[k]]))) }; });
    const wins = items.flatMap(x => winNodes(x.e));
    if (wins.length) {
      out.forEach(o => { o.env = { ...o.env, __win: new Map() }; });
      for (const w of wins) {
        const parts = new Map();
        out.forEach((o, k) => { const key = JSON.stringify(w.part.map(pe => ev(pe, o.env))); if (!parts.has(key)) parts.set(key, []); parts.get(key).push(k); });
        for (const ids of parts.values()) {
          const ok = ids.map(k => w.order.map(ob => num(ev(ob.e, out[k].env))));
          const pos = ids.map((_, j) => j).sort((x, y) => { for (let m = 0; m < w.order.length; m++) { const a = ok[x][m], b = ok[y][m]; let c = a === null && b === null ? 0 : a === null ? -1 : b === null ? 1 : compare(a, b); if (w.order[m].desc) c = -c; if (c) return c; } return x - y; });
          const sorted = pos.map(j => ids[j]), keys = pos.map(j => JSON.stringify(ok[j]));
          const f = w.fn, argv = k => f.star ? 1 : f.args.length ? num(ev(f.args[0], out[k].env)) : null;
          let rank = 0, dense = 0;
          sorted.forEach((k, p) => {
            if (p === 0 || keys[p] !== keys[p - 1]) { rank = p + 1; dense++; }
            let v;
            if (f.fn === 'row_number') v = p + 1;
            else if (f.fn === 'rank') v = rank;
            else if (f.fn === 'dense_rank') v = dense;
            else if (f.fn === 'lag' || f.fn === 'lead') { const n = f.args[1] ? num(ev(f.args[1], out[k].env)) : 1, q2 = f.fn === 'lag' ? p - n : p + n; v = q2 >= 0 && q2 < sorted.length ? argv(sorted[q2]) : (f.args[2] ? ev(f.args[2], out[k].env) : null); }
            else {
              let last = sorted.length - 1; if (w.order.length) { last = p; while (last + 1 < sorted.length && keys[last + 1] === keys[p]) last++; }
              const vals = sorted.slice(0, last + 1).map(argv).filter(x => x !== null && x !== undefined);
              v = f.fn === 'count' ? vals.length : !vals.length ? null : f.fn === 'sum' ? vals.reduce((a, b) => a + b, 0) : f.fn === 'avg' ? vals.reduce((a, b) => a + b, 0) / vals.length : f.fn === 'min' ? Math.min(...vals) : Math.max(...vals);
            }
            out[k].env.__win.set(w, v);
          });
        }
      }
      out.forEach(o => { o.vals = items.map(x => ev(x.e, o.env)); o.env.__alias = Object.fromEntries(items.map((x, k) => [String(x.name).toLowerCase(), o.vals[k]])); });
      const w0 = wins.find(w => w.order.length || w.part.length);
      if (w0 && !q.order.length) {
        const ks = out.map(o => [...w0.part.map(pe => num(ev(pe, o.env))), ...w0.order.map(ob => num(ev(ob.e, o.env)))]), dirs = [...w0.part.map(() => false), ...w0.order.map(ob => ob.desc)];
        const idx = out.map((_, k) => k).sort((x, y) => { for (let m = 0; m < dirs.length; m++) { const a = ks[x][m], b = ks[y][m]; let c = a === null && b === null ? 0 : a === null ? -1 : b === null ? 1 : compare(a, b); if (dirs[m]) c = -c; if (c) return c; } return x - y; });
        out = idx.map(k => out[k]);
      }
    }
    if (q.distinct) { const seen = new Set(); out = out.filter(o => { const k = JSON.stringify(o.vals); if (seen.has(k)) return false; seen.add(k); return true; }); }
    if (q.order.length) {
      const keys = out.map(o => q.order.map(ob => ob.e.t === 'lit' && typeof ob.e.v === 'number' ? o.vals[ob.e.v - 1] : ev(ob.e, o.env)));
      const idx = out.map((_, k) => k).sort((x, y) => { for (let k = 0; k < q.order.length; k++) { const a = num(keys[x][k]), b = num(keys[y][k]); let c = a === null && b === null ? 0 : a === null ? -1 : b === null ? 1 : compare(a, b); if (q.order[k].desc) c = -c; if (c) return c; } return x - y; });
      out = idx.map(k => out[k]);
    }
    if (q.limit != null) out = out.slice(0, q.limit);
    return { cols: items.map(x => x.name), rows: out.map(o => o.vals), ordered: q.order.length > 0 };
  }
  const norm = v => v === null || v === undefined ? null : typeof v === 'number' ? Math.round(v * 100) / 100 : (isNaN(+v) || v === '' ? String(v).trim().toLowerCase() : Math.round(+v * 100) / 100);
  function same(a, b, ordered) {
    if (a.rows.length !== b.rows.length) return { ok: false, why: 'rows', got: a.rows.length, need: b.rows.length };
    if (a.cols.length !== b.cols.length) return { ok: false, why: 'cols', got: a.cols.length, need: b.cols.length };
    const ka = a.rows.map(r => JSON.stringify(r.map(norm))), kb = b.rows.map(r => JSON.stringify(r.map(norm)));
    if (ordered) return { ok: ka.every((k, i) => k === kb[i]), why: 'values' };
    const sa = ka.slice().sort(), sb = kb.slice().sort();
    return { ok: sa.every((k, i) => k === sb[i]), why: 'values' };
  }
  window.BPM_SQL = { run, same, SqlError };

  /* ================= Spreadsheet ================= */
  const RU = { 'СУММ':'SUM', 'СРЗНАЧ':'AVERAGE', 'СЧЁТ':'COUNT', 'СЧЕТ':'COUNT', 'СЧЁТЗ':'COUNTA', 'СЧЕТЗ':'COUNTA', 'СЧЁТЕСЛИ':'COUNTIF', 'СЧЕТЕСЛИ':'COUNTIF', 'СУММЕСЛИ':'SUMIF', 'СРЗНАЧЕСЛИ':'AVERAGEIF', 'МАКС':'MAX', 'МИН':'MIN', 'ОКРУГЛ':'ROUND', 'ЕСЛИ':'IF', 'ВПР':'VLOOKUP', 'МЕДИАНА':'MEDIAN', 'ABS':'ABS', 'И':'AND', 'ИЛИ':'OR' };
  class SheetError extends Error {}
  const serr = m => { throw new SheetError(loc(m)); };
  const colN = s => s.split('').reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1;
  function evalFormula(src, grid) {
    let f = String(src || '').trim(); if (!f) serr('Напиши формулу, например =SUM(B2:B6)');
    if (f[0] === '=') f = f.slice(1);
    const T = []; let i = 0;
    while (i < f.length) {
      const c = f[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '"') { const j = f.indexOf('"', i + 1); if (j < 0) serr('Не закрыта кавычка "'); T.push({ k: 'str', v: f.slice(i + 1, j) }); i = j + 1; continue; }
      if (/[0-9.]/.test(c)) { let j = i; while (j < f.length && /[0-9.]/.test(f[j])) j++; T.push({ k: 'num', v: parseFloat(f.slice(i, j)) }); i = j; continue; }
      const m = f.slice(i).match(/^\$?([A-Za-z]{1,2})\$?(\d+)(?::\$?([A-Za-z]{1,2})\$?(\d+))?(?![A-Za-zА-Яа-яЁё(])/);
      if (m) { T.push({ k: 'ref', a: [colN(m[1].toUpperCase()), +m[2] - 1], b: m[3] ? [colN(m[3].toUpperCase()), +m[4] - 1] : null }); i += m[0].length; continue; }
      const w = f.slice(i).match(/^[A-Za-zА-Яа-яЁё_.]+/);
      if (w) { let n = w[0].toUpperCase(); n = RU[n] || n; T.push({ k: 'id', v: n }); i += w[0].length; continue; }
      const two = f.slice(i, i + 2);
      if (['<=', '>=', '<>'].includes(two)) { T.push({ k: 'op', v: two }); i += 2; continue; }
      if ('+-*/^&=<>(),;%'.includes(c)) { T.push({ k: 'op', v: c === ';' ? ',' : c }); i++; continue; }
      serr('Непонятный символ в формуле: ' + c);
    }
    let p = 0;
    const isOp = v => T[p] && T[p].k === 'op' && T[p].v === v;
    const cell = ([c, r]) => { if (r < 0 || r >= grid.length || c < 0 || c >= (grid[0] || []).length) serr('Ячейка вне таблицы'); const v = grid[r][c]; return v === '' || v === undefined ? null : v; };
    const range = (a, b) => { const out = []; for (let r = Math.min(a[1], b[1]); r <= Math.max(a[1], b[1]); r++) for (let c = Math.min(a[0], b[0]); c <= Math.max(a[0], b[0]); c++) out.push(cell([c, r])); return out; };
    const rows2d = (a, b) => { const out = []; for (let r = Math.min(a[1], b[1]); r <= Math.max(a[1], b[1]); r++) { const row = []; for (let c = Math.min(a[0], b[0]); c <= Math.max(a[0], b[0]); c++) row.push(cell([c, r])); out.push(row); } return out; };
    const n = v => typeof v === 'number' ? v : v === null ? 0 : (isNaN(+v) ? serr(`«${v}» — это текст, с ним нельзя считать`) : +v);
    const crit = (cr) => { const s = String(cr); const m = s.match(/^(<=|>=|<>|<|>|=)?(.*)$/); const op = m[1] || '=', val = m[2]; const vn = val !== '' && !isNaN(+val) ? +val : val.toLowerCase();
      return v => { if (v === null) return op === '<>' ? true : false; const x = typeof vn === 'number' ? (isNaN(+v) ? null : +v) : String(v).toLowerCase(); if (x === null) return op === '<>'; return op === '=' ? x === vn : op === '<>' ? x !== vn : op === '<' ? x < vn : op === '>' ? x > vn : op === '<=' ? x <= vn : x >= vn; }; };
    function arg() { const t = T[p]; if (t && t.k === 'ref' && t.b && (!T[p + 1] || T[p + 1].v === ',' || T[p + 1].v === ')')) { p++; return { range: [t.a, t.b] }; } return { v: expr() }; }
    const flat = as => as.flatMap(a => a.range ? range(...a.range) : [a.v]);
    function call(name) {
      p++; const as = []; if (!isOp(')')) { as.push(arg()); while (isOp(',')) { p++; as.push(arg()); } } if (!isOp(')')) serr('Не хватает закрывающей скобки )'); p++;
      const nums = () => flat(as).filter(v => v !== null && v !== '' && !isNaN(+v)).map(Number);
      switch (name) {
        case 'SUM': return nums().reduce((a, b) => a + b, 0);
        case 'AVERAGE': { const v = nums(); if (!v.length) serr('Нет чисел для среднего'); return v.reduce((a, b) => a + b, 0) / v.length; }
        case 'MEDIAN': { const v = nums().sort((a, b) => a - b); if (!v.length) serr('Нет чисел'); const m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; }
        case 'COUNT': return nums().length;
        case 'COUNTA': return flat(as).filter(v => v !== null && v !== '').length;
        case 'MAX': return Math.max(...nums());
        case 'MIN': return Math.min(...nums());
        case 'ABS': return Math.abs(n(as[0].v));
        case 'ROUND': { const v = n(as[0].v), d = as[1] ? n(as[1].v) : 0; return Math.round(v * 10 ** d) / 10 ** d; }
        case 'IF': return (as[0].v ? (as[1] ? as[1].v : 1) : (as[2] ? as[2].v : 0));
        case 'AND': return flat(as).every(Boolean) ? 1 : 0;
        case 'OR': return flat(as).some(Boolean) ? 1 : 0;
        case 'COUNTIF': { if (!as[0] || !as[0].range) serr('COUNTIF: первым укажи диапазон, например A2:A10'); const t = crit(as[1].v); return range(...as[0].range).filter(t).length; }
        case 'SUMIF': case 'AVERAGEIF': {
          if (!as[0] || !as[0].range) serr(name + ': первым укажи диапазон условия, например A2:A10');
          const cond = range(...as[0].range), t = crit(as[1].v), vals = as[2] ? (as[2].range ? range(...as[2].range) : serr('Третьим укажи диапазон, который нужно сложить')) : cond;
          if (vals.length !== cond.length) serr('Диапазоны условия и суммы должны быть одинаковой длины');
          const pick = vals.filter((_, k) => t(cond[k])).map(n);
          if (name === 'SUMIF') return pick.reduce((a, b) => a + b, 0);
          if (!pick.length) serr('Нет подходящих строк'); return pick.reduce((a, b) => a + b, 0) / pick.length;
        }
        case 'VLOOKUP': {
          if (!as[1] || !as[1].range) serr('VLOOKUP: вторым укажи таблицу, например A2:C10');
          const tab = rows2d(...as[1].range), k = n(as[2].v), key = as[0].v;
          if (k < 1 || k > tab[0].length) serr('VLOOKUP: номер столбца вне таблицы');
          const row = tab.find(r => r[0] !== null && String(r[0]).toLowerCase() === String(key).toLowerCase());
          if (!row) serr(`VLOOKUP: значение «${key}» не найдено в первом столбце`); return row[k - 1];
        }
        default: serr(`Функция ${name} здесь не поддерживается. Можно: SUM, AVERAGE, MEDIAN, COUNT, COUNTA, COUNTIF, SUMIF, AVERAGEIF, MAX, MIN, ROUND, IF, VLOOKUP`);
      }
    }
    function prim() {
      const t = T[p]; if (!t) serr('Формула оборвалась');
      if (t.k === 'num') { p++; if (isOp('%')) { p++; return t.v / 100; } return t.v; }
      if (t.k === 'str') { p++; return t.v; }
      if (t.k === 'ref') { p++; if (t.b) serr('Диапазон вроде A1:A5 можно использовать только внутри функции, например SUM(A1:A5)'); return cell(t.a); }
      if (t.k === 'id') { if (T[p + 1] && T[p + 1].v === '(') { p++; return call(t.v); } if (t.v === 'TRUE' || t.v === 'ИСТИНА') { p++; return 1; } if (t.v === 'FALSE' || t.v === 'ЛОЖЬ') { p++; return 0; } serr(`Непонятное слово: ${t.v}`); }
      if (isOp('(')) { p++; const v = expr(); if (!isOp(')')) serr('Не хватает закрывающей скобки )'); p++; return v; }
      if (isOp('-')) { p++; return -n(prim()); }
      serr('Непонятное место в формуле');
    }
    function pow() { let v = prim(); while (isOp('^')) { p++; v = n(v) ** n(prim()); } return v; }
    function mul() { let v = pow(); while (isOp('*') || isOp('/')) { const o = T[p++].v, r = pow(); if (o === '/' && n(r) === 0) serr('Деление на ноль'); v = o === '*' ? n(v) * n(r) : n(v) / n(r); } return v; }
    function add() { let v = mul(); while (isOp('+') || isOp('-') || isOp('&')) { const o = T[p++].v, r = mul(); v = o === '&' ? String(v ?? '') + String(r ?? '') : o === '+' ? n(v) + n(r) : n(v) - n(r); } return v; }
    function expr() { const l = add(); if (T[p] && T[p].k === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(T[p].v)) { const o = T[p++].v, r = add(); const a = typeof l === 'number' || !isNaN(+l) ? +l : String(l).toLowerCase(), b = typeof r === 'number' || !isNaN(+r) ? +r : String(r).toLowerCase(); return ({ '=': a === b, '<>': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b })[o] ? 1 : 0; } return l; }
    const v = expr(); if (p < T.length) serr('Лишнее в конце формулы'); return v;
  }
  window.BPM_SHEET = { evalFormula, SheetError, colName: k => String.fromCharCode(65 + k) };
})();
/* practice databases: a small shop for lessons and the “Lavka” shop for interview tasks and the portfolio project */
window.BPM_DB = {"shop":{"users":{"cols":["id","name","city","channel"],"rows":[[1,"Ani","Yerevan","search"],[2,"Davit","Gyumri","blog"],[3,"Mane","Yerevan","search"],[4,"Aram","Vanadzor","video"],[5,"Lilit","Yerevan","blog"],[6,"Narek","Gyumri","search"],[7,"Sona","Yerevan","video"],[8,"Hayk","Vanadzor","search"]]},"orders":{"cols":["id","user_id","amount","status","created"],"rows":[[101,1,40,"paid","2026-11-02"],[102,1,65,"paid","2026-11-09"],[103,2,20,"refund","2026-11-10"],[104,3,120,"paid","2026-11-11"],[105,3,35,"paid","2026-11-20"],[106,3,55,"paid","2026-11-28"],[107,4,80,"cancelled","2026-11-12"],[108,5,45,"paid","2026-11-15"],[109,6,90,"paid","2026-11-18"],[110,6,15,"refund","2026-11-21"],[111,8,70,"paid","2026-11-25"]]}},"kz":{"users":{"cols":["id","name","city","channel","signup_date"],"rows":[[1,"Ani","Gyumri","search","2026-10-21"],[2,"Davit","Yerevan","email","2026-11-14"],[3,"Mane","Yerevan","blog","2026-09-13"],[4,"Aram","Yerevan","search","2026-11-29"],[5,"Lilit","Yerevan","video","2026-10-24"],[6,"Narek","Gyumri","email","2026-11-03"],[7,"Sona","Vanadzor","blog","2026-12-01"],[8,"Hayk","Yerevan","video","2026-09-08"],[9,"Anna","Gyumri","search","2026-09-20"],[10,"Tigran","Yerevan","search","2026-11-24"],[11,"Gohar","Yerevan","video","2026-11-27"],[12,"Armen","Yerevan","blog","2026-11-16"],[13,"Mariam","Yerevan","email","2026-09-20"],[14,"Levon","Yerevan","search","2026-11-18"],[15,"Nare","Yerevan","search","2026-12-05"],[16,"Vahe","Gyumri","search","2026-11-28"],[17,"Lusine","Vanadzor","video","2026-11-04"],[18,"Karen","Gyumri","search","2026-09-26"],[19,"Siran","Yerevan","blog","2026-10-31"],[20,"Gor","Gyumri","blog","2026-09-11"],[21,"Elen","Yerevan","video","2026-11-23"],[22,"Ashot","Gyumri","video","2026-10-22"],[23,"Nune","Vanadzor","blog","2026-09-20"],[24,"Samvel","Yerevan","video","2026-12-05"],[25,"Ruzanna","Vanadzor","search","2026-11-15"],[26,"Arsen","Gyumri","video","2026-09-17"],[27,"Meri","Yerevan","search","2026-09-23"],[28,"Hovhannes","Yerevan","search","2026-11-04"],[29,"Liana","Vanadzor","video","2026-10-02"],[30,"Vardan","Vanadzor","blog","2026-09-10"],[31,"Seda","Yerevan","blog","2026-09-19"],[32,"Ararat","Yerevan","search","2026-09-21"],[33,"Tatev","Yerevan","blog","2026-10-13"],[34,"Erik","Yerevan","search","2026-09-14"],[35,"Hasmik","Yerevan","search","2026-09-24"],[36,"Arman","Yerevan","blog","2026-09-03"],[37,"Inga","Yerevan","email","2026-09-17"],[38,"Sargis","Yerevan","search","2026-09-21"],[39,"Lia","Yerevan","video","2026-10-31"],[40,"Edgar","Gyumri","video","2026-10-10"],[41,"Milena","Yerevan","blog","2026-10-15"],[42,"Robert","Yerevan","blog","2026-09-21"],[43,"Anahit","Gyumri","video","2026-11-25"],[44,"Grigor","Gyumri","search","2026-09-05"],[45,"Zara","Yerevan","blog","2026-11-20"],[46,"Areg","Gyumri","blog","2026-12-02"],[47,"Kristine","Gyumri","video","2026-09-18"],[48,"Artur","Gyumri","video","2026-11-11"],[49,"Shushan","Yerevan","video","2026-11-27"],[50,"Raffi","Vanadzor","blog","2026-09-10"],[51,"Diana","Vanadzor","video","2026-10-19"],[52,"Garik","Yerevan","search","2026-11-18"],[53,"Astghik","Yerevan","search","2026-11-28"],[54,"Mher","Yerevan","video","2026-09-26"],[55,"Yeva","Yerevan","search","2026-12-05"],[56,"Hrant","Yerevan","search","2026-11-30"],[57,"Ruben","Gyumri","blog","2026-09-16"],[58,"Lika","Yerevan","search","2026-12-04"],[59,"Vigen","Gyumri","blog","2026-09-07"],[60,"Alina","Yerevan","blog","2026-10-26"],[61,"Smbat","Gyumri","video","2026-11-10"],[62,"Nelli","Vanadzor","search","2026-09-22"],[63,"Rafayel","Yerevan","search","2026-11-22"],[64,"Marine","Gyumri","search","2026-11-10"],[65,"Aleksan","Yerevan","blog","2026-10-05"],[66,"Karine","Vanadzor","video","2026-11-20"],[67,"Petros","Yerevan","blog","2026-10-22"],[68,"Gayane","Gyumri","blog","2026-09-03"],[69,"Movses","Vanadzor","video","2026-10-28"],[70,"Ofelya","Vanadzor","search","2026-11-10"],[71,"Andranik","Gyumri","search","2026-09-13"],[72,"Nairi","Vanadzor","email","2026-09-25"],[73,"Tamara","Yerevan","video","2026-10-02"],[74,"Suren","Gyumri","blog","2026-11-27"],[75,"Varduhi","Yerevan","blog","2026-09-25"],[76,"Gevorg","Vanadzor","email","2026-09-24"],[77,"Marat","Gyumri","search","2026-09-11"],[78,"Lusik","Yerevan","search","2026-09-11"],[79,"Hakob","Yerevan","blog","2026-10-16"],[80,"Ani","Vanadzor","search","2026-11-20"]]},"orders":{"cols":["id","user_id","amount","status","created"],"rows":[[1001,44,46,"paid","2026-09-05"],[1002,36,29,"paid","2026-09-09"],[1003,44,34,"paid","2026-09-09"],[1004,68,39,"paid","2026-09-09"],[1005,8,44,"paid","2026-09-10"],[1006,50,29,"paid","2026-09-11"],[1007,20,19,"paid","2026-09-12"],[1008,59,34,"paid","2026-09-12"],[1009,3,15,"paid","2026-09-13"],[1010,30,46,"paid","2026-09-13"],[1011,77,54,"paid","2026-09-13"],[1012,78,26,"paid","2026-09-13"],[1013,36,46,"paid","2026-09-19"],[1014,31,38,"paid","2026-09-20"],[1015,23,51,"paid","2026-09-21"],[1016,26,14,"paid","2026-09-21"],[1017,57,29,"paid","2026-09-22"],[1018,32,11,"paid","2026-09-24"],[1019,47,27,"paid","2026-09-24"],[1020,62,46,"paid","2026-09-24"],[1021,76,44,"paid","2026-09-24"],[1022,72,58,"paid","2026-09-25"],[1023,38,56,"paid","2026-09-26"],[1024,54,40,"paid","2026-09-26"],[1025,8,45,"cancelled","2026-09-27"],[1026,27,46,"paid","2026-09-27"],[1027,44,50,"paid","2026-09-27"],[1028,75,38,"paid","2026-09-27"],[1029,35,54,"paid","2026-09-29"],[1030,68,25,"paid","2026-09-29"],[1031,77,64,"refund","2026-09-29"],[1032,76,56,"refund","2026-09-30"],[1033,44,48,"paid","2026-10-01"],[1034,3,23,"paid","2026-10-02"],[1035,73,40,"refund","2026-10-02"],[1036,29,15,"paid","2026-10-04"],[1037,31,28,"paid","2026-10-04"],[1038,38,44,"paid","2026-10-04"],[1039,44,53,"paid","2026-10-04"],[1040,36,68,"paid","2026-10-05"],[1041,32,58,"paid","2026-10-06"],[1042,65,34,"paid","2026-10-07"],[1043,35,36,"paid","2026-10-09"],[1044,72,50,"paid","2026-10-11"],[1045,29,41,"refund","2026-10-12"],[1046,8,30,"paid","2026-10-13"],[1047,77,66,"paid","2026-10-13"],[1048,3,8,"paid","2026-10-14"],[1049,47,44,"paid","2026-10-14"],[1050,54,37,"paid","2026-10-14"],[1051,27,33,"paid","2026-10-15"],[1052,40,8,"paid","2026-10-16"],[1053,62,57,"refund","2026-10-16"],[1054,38,62,"paid","2026-10-17"],[1055,79,36,"refund","2026-10-18"],[1056,73,51,"cancelled","2026-10-19"],[1057,72,62,"paid","2026-10-20"],[1058,76,50,"refund","2026-10-21"],[1059,22,37,"paid","2026-10-22"],[1060,32,54,"paid","2026-10-22"],[1061,1,44,"paid","2026-10-23"],[1062,76,50,"paid","2026-10-24"],[1063,35,56,"paid","2026-10-26"],[1064,5,47,"refund","2026-10-27"],[1065,38,50,"paid","2026-10-27"],[1066,8,44,"paid","2026-10-28"],[1067,22,31,"paid","2026-10-28"],[1068,69,39,"paid","2026-10-28"],[1069,73,27,"paid","2026-10-28"],[1070,60,29,"paid","2026-10-29"],[1071,35,44,"paid","2026-10-30"],[1072,54,50,"paid","2026-10-30"],[1073,5,39,"paid","2026-10-31"],[1074,27,49,"paid","2026-11-01"],[1075,69,45,"paid","2026-11-02"],[1076,39,55,"paid","2026-11-03"],[1077,28,49,"paid","2026-11-04"],[1078,79,19,"paid","2026-11-04"],[1079,6,46,"paid","2026-11-05"],[1080,17,22,"paid","2026-11-05"],[1081,19,21,"paid","2026-11-05"],[1082,47,20,"paid","2026-11-05"],[1083,8,28,"paid","2026-11-07"],[1084,47,54,"paid","2026-11-07"],[1085,54,38,"cancelled","2026-11-07"],[1086,62,49,"paid","2026-11-07"],[1087,6,69,"paid","2026-11-09"],[1088,1,49,"paid","2026-11-10"],[1089,27,42,"paid","2026-11-10"],[1090,64,53,"paid","2026-11-10"],[1091,73,38,"paid","2026-11-10"],[1092,5,22,"paid","2026-11-12"],[1093,17,24,"paid","2026-11-13"],[1094,22,40,"paid","2026-11-13"],[1095,61,43,"paid","2026-11-13"],[1096,70,47,"paid","2026-11-14"],[1097,2,75,"paid","2026-11-15"],[1098,25,61,"paid","2026-11-15"],[1099,1,53,"cancelled","2026-11-19"],[1100,61,32,"refund","2026-11-19"],[1101,39,52,"paid","2026-11-20"],[1102,52,42,"paid","2026-11-20"],[1103,2,59,"paid","2026-11-21"],[1104,14,48,"paid","2026-11-23"],[1105,63,26,"paid","2026-11-23"],[1106,64,47,"paid","2026-11-23"],[1107,79,37,"paid","2026-11-23"],[1108,28,64,"paid","2026-11-25"],[1109,43,35,"paid","2026-11-25"],[1110,10,62,"paid","2026-11-26"],[1111,45,46,"paid","2026-11-26"],[1112,80,39,"paid","2026-11-26"],[1113,11,27,"paid","2026-11-27"],[1114,49,47,"paid","2026-11-27"],[1115,74,36,"paid","2026-11-27"],[1116,14,59,"paid","2026-11-28"],[1117,21,53,"paid","2026-11-28"],[1118,25,62,"paid","2026-11-28"],[1119,4,35,"paid","2026-11-29"],[1120,52,43,"paid","2026-12-01"],[1121,53,44,"paid","2026-12-01"],[1122,10,38,"paid","2026-12-02"],[1123,43,38,"paid","2026-12-02"],[1124,16,47,"paid","2026-12-03"],[1125,56,59,"refund","2026-12-03"],[1126,1,62,"paid","2026-12-04"],[1127,28,45,"paid","2026-12-05"],[1128,56,65,"paid","2026-12-05"],[1129,74,11,"paid","2026-12-05"],[1130,7,14,"paid","2026-12-06"],[1131,21,47,"paid","2026-12-06"],[1132,70,41,"paid","2026-12-06"],[1133,15,30,"paid","2026-12-07"],[1134,46,29,"paid","2026-12-07"],[1135,10,54,"paid","2026-12-08"],[1136,24,46,"paid","2026-12-08"],[1137,64,64,"paid","2026-12-08"],[1138,63,48,"paid","2026-12-09"],[1139,24,37,"paid","2026-12-10"],[1140,58,59,"paid","2026-12-10"],[1141,2,44,"paid","2026-12-11"],[1142,11,42,"paid","2026-12-11"],[1143,55,44,"paid","2026-12-11"],[1144,56,42,"paid","2026-12-11"],[1145,80,39,"refund","2026-12-12"],[1146,16,22,"paid","2026-12-13"],[1147,21,22,"cancelled","2026-12-13"],[1148,43,39,"paid","2026-12-14"],[1149,4,41,"paid","2026-12-15"],[1150,14,61,"paid","2026-12-15"],[1151,15,50,"paid","2026-12-15"],[1152,49,42,"paid","2026-12-15"],[1153,80,47,"paid","2026-12-15"]]}}};
