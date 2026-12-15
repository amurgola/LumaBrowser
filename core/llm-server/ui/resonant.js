(() => {
    const PROXY_FLAG = Symbol('resonantProxy');
    const OBJECT_KEY = new WeakMap();
    const _RES_EVENTS = [
        'click', 'dblclick', 'auxclick', 'contextmenu', 'mousedown', 'mouseup',
        'mouseenter', 'mouseleave', 'mouseover', 'mouseout', 'mousemove',
        'input', 'change', 'submit', 'paste', 'keydown', 'keyup', 'keypress', 'blur', 'focus',
        'pointerdown', 'pointerup', 'pointermove', 'pointerenter', 'pointerleave', 'pointercancel',
        'dragstart', 'dragend', 'dragenter', 'dragover', 'dragleave', 'drop',
        'wheel', 'scroll', 'load', 'error', 'toggle', 'animationend', 'transitionend'
    ];
    const _RES_EVENT_SELECTOR = _RES_EVENTS.map(ev => '[res-on' + ev + ']').join(',');
    const PLACE = Symbol('resonantPlace');
    function placeIn(parent) {
        return { parent, id: null, list: false };
    }
    function idOf(value) {
        const place = isObject(value) ? value[PLACE] : null;
        return place ? place.id : null;
    }
    const MAX_FLUSH_PASSES = 50;
    const NO_CHANGES = Object.freeze({ touched: new Set(), reshaped: new Set(), everything: false });
    const EVERYTHING = Object.freeze({ touched: new Set(), reshaped: new Set(), everything: true });
    const NO_NAMES = Object.freeze([]);
    const FOUND_BY = ['res', 'res-display', 'res-style', 'res-attr', 'res-options', 'res-rendered', 'res-scope'];
    const TABLE_PART = /^<(tr|td|th|tbody|thead|tfoot|colgroup|col|caption)[\s>]/i;
    const ROOT_WATCHES = new WeakMap();
    const EXPRESSION_ATTRS = ['res-display', 'res-style', 'res-attr'];
    const NO_ELEMENTS = Object.freeze([]);
    const SEARCHES_BEFORE_READING = 12;
    const TEMPLATE_ROOTS = new Map();

    function changesMarkup(record) {
        if (!record || record.type !== 'childList') return true;
        return holdsElement(record.addedNodes) || holdsElement(record.removedNodes);
    }
    function holdsElement(nodes) {
        if (!nodes) return true;
        for (let i = 0; i < nodes.length; i++) if (nodes[i].nodeType === 1) return true;
        return false;
    }
    function rootNameOf(path) {
        const dot = path.indexOf('.');
        return dot === -1 ? path : path.slice(0, dot);
    }
    const PROPERTY_ATTRS = ['indeterminate', 'checked', 'selected', 'value'];

    const COMPILED_EXPRESSIONS = new Map();
    function compileExpression(params, source) {
        const key = params.join(',') + '\u0000' + source;
        let fn = COMPILED_EXPRESSIONS.get(key);
        if (!fn) {
            if (COMPILED_EXPRESSIONS.size >= 5000) COMPILED_EXPRESSIONS.clear();
            fn = stringsCompile() ? new Function(...params, `return (${source});`) : ExpressionReader.bound(params, source);
            COMPILED_EXPRESSIONS.set(key, fn);
        }
        return fn;
    }

    let STRINGS_COMPILE = null;
    function stringsCompile() {
        if (STRINGS_COMPILE === null) STRINGS_COMPILE = !metaPolicyRefusesEval() && functionConstructorWorks();
        return STRINGS_COMPILE;
    }
    function functionConstructorWorks() {
        try { new Function('return 1'); return true; } catch (_) { return false; }
    }
    function metaPolicyRefusesEval() {
        let metas = [];
        try { metas = Array.from(document.querySelectorAll('meta[http-equiv]')); } catch (_) {}
        return metas.some(meta => (meta.getAttribute('http-equiv') || '').toLowerCase() === 'content-security-policy'
            && policyRefusesEval(meta.getAttribute('content') || ''));
    }
    function policyRefusesEval(policy) {
        const directives = policy.split(';').map(directive => directive.trim().split(/\s+/));
        const governing = directives.find(words => words[0].toLowerCase() === 'script-src')
            || directives.find(words => words[0].toLowerCase() === 'default-src');
        return !!governing && !governing.includes("'unsafe-eval'");
    }

    class ExpressionReader {
        static LEVELS = {
            '??': 1, '||': 2, '&&': 3,
            '==': 4, '!=': 4, '===': 4, '!==': 4,
            '<': 5, '>': 5, '<=': 5, '>=': 5, 'in': 5, 'instanceof': 5,
            '+': 6, '-': 6, '*': 7, '/': 7, '%': 7
        };
        static APPLY = {
            '==': (a, b) => a == b, '!=': (a, b) => a != b, '===': (a, b) => a === b, '!==': (a, b) => a !== b,
            '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b,
            'in': (a, b) => a in b, 'instanceof': (a, b) => a instanceof b,
            '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '%': (a, b) => a % b
        };
        static CONSTANTS = { 'true': true, 'false': false, 'null': null, 'undefined': undefined };
        static UNSUPPORTED_WORDS = ['new', 'function', 'this', 'delete', 'void', 'await', 'yield', 'class'];
        static PUNCTUATORS = ['===', '!==', '...', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.'];
        static ESCAPES = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', '0': '\0' };
        static NUMBER = /(?:0[xX][0-9a-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/y;
        static NAME = /[A-Za-z_$][\w$]*/y;
        static READ = new Map();

        static bound(params, source) {
            const evaluate = ExpressionReader.read(source);
            return (...args) => {
                const scope = Object.create(null);
                params.forEach((param, index) => { scope[param] = args[index]; });
                return evaluate(scope);
            };
        }

        static read(source) {
            let evaluate = ExpressionReader.READ.get(source);
            if (!evaluate) {
                if (ExpressionReader.READ.size >= 5000) ExpressionReader.READ.clear();
                evaluate = new ExpressionReader(source).whole();
                ExpressionReader.READ.set(source, evaluate);
            }
            return evaluate;
        }

        constructor(source) {
            this.source = String(source);
            this.at = 0;
            this.token = null;
            this._advance();
        }

        whole() {
            const evaluate = this._expression();
            if (this.token.type !== 'end') this._fail();
            return evaluate;
        }

        _fail() {
            const found = this.token.type === 'end' ? 'the end' : `"${this.token.value}"`;
            throw new SyntaxError(`Resonant cannot read the expression "${this.source}" without eval: unexpected ${found}`);
        }

        _advance() {
            const source = this.source;
            while (this.at < source.length && /\s/.test(source[this.at])) this.at += 1;
            if (this.at >= source.length) { this.token = { type: 'end', value: '' }; return; }
            const char = source[this.at];
            if (/[0-9]/.test(char) || (char === '.' && /[0-9]/.test(source[this.at + 1] || ''))) {
                this.token = { type: 'number', value: Number(this._match(ExpressionReader.NUMBER)) };
            } else if (/[A-Za-z_$]/.test(char)) {
                this.token = { type: 'name', value: this._match(ExpressionReader.NAME) };
            } else if (char === '"' || char === "'") {
                this.at += 1;
                this.token = { type: 'string', value: this._textUntil(char) };
            } else {
                const long = ExpressionReader.PUNCTUATORS.find(candidate => source.startsWith(candidate, this.at)
                    && !(candidate === '?.' && /[0-9]/.test(source[this.at + 2] || '')));
                this.token = { type: 'punctuator', value: long || char };
                this.at += this.token.value.length;
            }
        }

        _match(pattern) {
            pattern.lastIndex = this.at;
            const found = pattern.exec(this.source);
            this.at = pattern.lastIndex;
            return found[0];
        }

        _textUntil(mark) {
            const source = this.source;
            let text = '';
            for (;;) {
                if (this.at >= source.length) { this.token = { type: 'end', value: '' }; this._fail(); }
                const char = source[this.at];
                if (char === mark) { this.at += 1; this.stoppedAt = mark; return text; }
                if (mark === '`' && char === '$' && source[this.at + 1] === '{') { this.at += 2; this.stoppedAt = '${'; return text; }
                if (char === '\\') { text += this._escape(); continue; }
                text += char;
                this.at += 1;
            }
        }

        _escape() {
            const source = this.source;
            const char = source[this.at + 1];
            const digits = char === 'u' ? 4 : char === 'x' ? 2 : 0;
            if (digits) {
                const code = source.slice(this.at + 2, this.at + 2 + digits);
                this.at += 2 + digits;
                return String.fromCharCode(parseInt(code, 16));
            }
            this.at += 2;
            return Object.prototype.hasOwnProperty.call(ExpressionReader.ESCAPES, char) ? ExpressionReader.ESCAPES[char] : (char || '');
        }

        _is(value) {
            return this.token.type === 'punctuator' && this.token.value === value;
        }

        _take(value) {
            if (!this._is(value)) return false;
            this._advance();
            return true;
        }

        _expect(value) {
            if (!this._take(value)) this._fail();
        }

        _takeName() {
            if (this.token.type !== 'name') this._fail();
            const name = this.token.value;
            this._advance();
            return name;
        }

        _expression() {
            const params = this._arrowParams();
            if (params) {
                const body = this._expression();
                return (scope) => (...args) => {
                    const inner = Object.create(scope);
                    params.forEach((param, index) => { inner[param] = args[index]; });
                    return body(inner);
                };
            }
            const test = this._binary(1);
            if (!this._take('?')) return test;
            const whenTrue = this._expression();
            this._expect(':');
            const whenFalse = this._expression();
            return (scope) => (test(scope) ? whenTrue(scope) : whenFalse(scope));
        }

        _arrowParams() {
            const start = { at: this.at, token: this.token };
            const params = this._paramList();
            if (params && this._take('=>')) return params;
            this.at = start.at;
            this.token = start.token;
            return null;
        }

        _paramList() {
            if (this.token.type === 'name') return [this._takeName()];
            if (!this._take('(')) return null;
            const params = [];
            while (!this._take(')')) {
                if (this.token.type !== 'name') return null;
                params.push(this._takeName());
                if (!this._is(')') && !this._take(',')) return null;
            }
            return params;
        }

        _binary(minLevel) {
            let left = this._unary();
            for (;;) {
                const operator = (this.token.type === 'punctuator' || this.token.type === 'name') ? this.token.value : null;
                const level = operator && Object.prototype.hasOwnProperty.call(ExpressionReader.LEVELS, operator)
                    ? ExpressionReader.LEVELS[operator] : 0;
                if (!level || level < minLevel) return left;
                this._advance();
                left = ExpressionReader._joined(operator, left, this._binary(level + 1));
            }
        }

        static _joined(operator, left, right) {
            if (operator === '&&') return (scope) => left(scope) && right(scope);
            if (operator === '||') return (scope) => left(scope) || right(scope);
            if (operator === '??') return (scope) => left(scope) ?? right(scope);
            const apply = ExpressionReader.APPLY[operator];
            return (scope) => apply(left(scope), right(scope));
        }

        _unary() {
            if (this._take('!')) { const operand = this._unary(); return (scope) => !operand(scope); }
            if (this._take('-')) { const operand = this._unary(); return (scope) => -operand(scope); }
            if (this._take('+')) { const operand = this._unary(); return (scope) => +operand(scope); }
            if (this.token.type === 'name' && this.token.value === 'typeof') {
                this._advance();
                const operand = this._unary();
                return (scope) => {
                    let value;
                    try { value = operand(scope); } catch (e) { if (e instanceof ReferenceError) return 'undefined'; throw e; }
                    return typeof value;
                };
            }
            return this._chain();
        }

        _chain() {
            const base = this._primary();
            const steps = [];
            for (;;) {
                const optional = this._take('?.');
                if (this._take('[')) {
                    const index = this._expression();
                    this._expect(']');
                    steps.push({ optional, member: index });
                } else if (this._take('(')) {
                    steps.push({ optional, args: this._list(')') });
                } else if (optional || this._take('.')) {
                    const name = this._takeName();
                    steps.push({ optional, member: () => name });
                } else {
                    break;
                }
            }
            if (!steps.length) return base;
            return (scope) => {
                let owner;
                let value = base(scope);
                for (const step of steps) {
                    if (step.optional && (value === null || value === undefined)) return undefined;
                    if (step.args) {
                        value = value.apply(owner, step.args.map(arg => arg(scope)));
                        owner = undefined;
                    } else {
                        owner = value;
                        value = value[step.member(scope)];
                    }
                }
                return value;
            };
        }

        _list(closing) {
            const items = [];
            while (!this._take(closing)) {
                items.push(this._expression());
                if (!this._is(closing)) this._expect(',');
            }
            return items;
        }

        _primary() {
            const token = this.token;
            if (token.type === 'number' || token.type === 'string') {
                this._advance();
                return () => token.value;
            }
            if (token.type === 'name') return this._name();
            if (this._is('`')) return this._template();
            if (this._take('(')) {
                const inner = this._expression();
                this._expect(')');
                return inner;
            }
            if (this._take('[')) {
                const items = this._list(']');
                return (scope) => items.map(item => item(scope));
            }
            if (this._take('{')) return this._object();
            return this._fail();
        }

        _name() {
            const name = this._takeName();
            if (Object.prototype.hasOwnProperty.call(ExpressionReader.CONSTANTS, name)) {
                const constant = ExpressionReader.CONSTANTS[name];
                return () => constant;
            }
            if (ExpressionReader.UNSUPPORTED_WORDS.includes(name)) {
                throw new SyntaxError(`Resonant cannot read the expression "${this.source}" without eval: "${name}" is not supported`);
            }
            return (scope) => {
                if (name in scope) return scope[name];
                if (name in window) return window[name];
                throw new ReferenceError(`${name} is not defined`);
            };
        }

        _template() {
            const parts = [];
            for (;;) {
                const text = this._textUntil('`');
                parts.push(() => text);
                if (this.stoppedAt === '`') break;
                this._advance();
                parts.push(this._expression());
                if (!this._is('}')) this._fail();
            }
            this._advance();
            return (scope) => parts.map(part => part(scope)).join('');
        }

        _object() {
            const entries = [];
            while (!this._take('}')) {
                entries.push(this._entry());
                if (!this._is('}')) this._expect(',');
            }
            return (scope) => {
                const object = {};
                entries.forEach(entry => { object[entry.key(scope)] = entry.value(scope); });
                return object;
            };
        }

        _entry() {
            const token = this.token;
            if (this._take('[')) {
                const key = this._expression();
                this._expect(']');
                this._expect(':');
                return { key, value: this._expression() };
            }
            if (token.type !== 'name' && token.type !== 'string' && token.type !== 'number') this._fail();
            if (token.type === 'name' && !this._followedByColon()) return { key: () => token.value, value: this._name() };
            this._advance();
            this._expect(':');
            return { key: () => token.value, value: this._expression() };
        }

        _followedByColon() {
            const start = { at: this.at, token: this.token };
            this._advance();
            const colon = this._is(':');
            this.at = start.at;
            this.token = start.token;
            return colon;
        }
    }

    const EXPRESSION_TOKENS = new Map();
    function tokensOf(source) {
        let tokens = EXPRESSION_TOKENS.get(source);
        if (!tokens) {
            tokens = source.match(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g) || [];
            EXPRESSION_TOKENS.set(source, tokens);
        }
        return tokens;
    }

    function isObject(val) {
        return val !== null && typeof val === 'object';
    }
    function isNumericProp(prop) {
        if (typeof prop === 'number') return true;
        if (typeof prop !== 'string') return false;
        const n = Number(prop);
        return Number.isInteger(n) && String(n) === prop;
    }

    class ObservableArray {
        constructor(variableName, resonantInstance, ...args) {
            const base = Array.from(args);
            const proxy = ObservableArray._createArrayProxy(base, variableName, resonantInstance, '', placeIn(null));
            return proxy;
        }

        static _ensureKey(target, resonant) {
            if (!isObject(target)) return;
            if (!OBJECT_KEY.has(target)) {
                const id = `${resonant._nextKeyId++}`;
                OBJECT_KEY.set(target, id);
            }
            if (!Object.prototype.hasOwnProperty.call(target, 'key')) {
                try {
                    Object.defineProperty(target, 'key', {
                        get() { return OBJECT_KEY.get(target); },
                        enumerable: false,
                        configurable: false
                    });
                } catch (_) {}
            }
        }

        static _ensureKeysRecursive(value, resonant, _seen) {
            if (!isObject(value)) return value;
            if (!_seen) _seen = new Set();
            if (_seen.has(value)) return value;
            _seen.add(value);
            if (Array.isArray(value)) {
                value.forEach(v => ObservableArray._ensureKeysRecursive(v, resonant, _seen));
                return value;
            }
            ObservableArray._ensureKey(value, resonant);
            Object.keys(value).forEach(k => {
                ObservableArray._ensureKeysRecursive(value[k], resonant, _seen);
            });
            return value;
        }

        static _wrapAny(value, rootName, resonant, path, place) {
            if (!isObject(value)) return value;
            if (value[PROXY_FLAG]) return value;

            if (Array.isArray(value)) {
                return ObservableArray._createArrayProxy(value.slice(), rootName, resonant, path, place);
            }
            return resonant._createObject(rootName, value, path, place);
        }

        static _createArrayProxy(target, rootName, resonant, path, place = placeIn(null)) {
            try {
                Object.defineProperty(target, PROXY_FLAG, { value: true, enumerable: false });
            } catch (_) {}
            place.id = `list-${resonant._nextKeyId++}`;
            place.list = true;

            const wrapAt = (item, index) => {
                const wrapped = ObservableArray._wrapAny(item, rootName, resonant, path ? `${path}.${index}` : `${index}`, placeIn(place));
                ObservableArray._ensureKeysRecursive(wrapped, resonant);
                return wrapped;
            };

            for (let i = 0; i < target.length; i++) {
                const item = target[i];
                if (isObject(item)) {
                    ObservableArray._ensureKeysRecursive(item, resonant);
                }
                target[i] = ObservableArray._wrapAny(item, rootName, resonant, path ? `${path}.${i}` : `${i}`, placeIn(place));
            }

            const isNestedArray = !!(path && String(path).length);
            const notifyAdded = (item, index) => {
                const action = isNestedArray ? 'modified' : 'added';
                resonant._queueUpdate(rootName, action, item, null, undefined, index, path, place);
            };
            const notifyRemoved = (item, index) => {
                const action = isNestedArray ? 'modified' : 'removed';
                resonant._queueUpdate(rootName, action, item, null, undefined, index, path, place);
            };
            const notifyModified = (item, index, oldValue, property = null) => {
                resonant._queueUpdate(rootName, 'modified', item, property, oldValue, index, path, place);
            };
            const notifyUpdated = (payloadItem = null) => {

                const action = isNestedArray ? 'modified' : 'updated';
                const itemForCallback = payloadItem !== null ? payloadItem : target;
                resonant._queueUpdate(rootName, action, itemForCallback, null, undefined, null, path, place);
            };

            const handler = {
                get(t, prop, receiver) {
                    if (prop === PROXY_FLAG) return true;
                    if (prop === PLACE) return place;
                    if (prop === 'bindByCssSelector') {
                        return (cssSelector) => resonant.bindByCssSelector(rootName, cssSelector);
                    }
                    if (prop === 'length') return Reflect.get(t, prop, receiver);

                    if (prop === 'set') {
                        return (index, value) => {
                            const idx = Number(index);
                            const oldValue = t[idx];
                            t[idx] = wrapAt(value, idx);
                            notifyModified(t[idx], idx, oldValue);
                            return true;
                        };
                    }

                    if (prop === 'delete') {
                        return (index) => {
                            const idx = Number(index);
                            if (!Object.prototype.hasOwnProperty.call(t, idx)) return true;
                            const old = t[idx];
                            Array.prototype.splice.call(t, idx, 1);
                            notifyRemoved(old, idx);
                            return true;
                        };
                    }

                    if (prop === 'update') {
                        return (array) => {
                            const newArr = Array.isArray(array) ? array : [];
                            for (let i = t.length - 1; i >= 0; i--) {
                                const old = t[i];
                                t.splice(i, 1);
                                notifyRemoved(old, i);
                            }
                            const wrappedItems = newArr.map((it, i) => wrapAt(it, i));
                            Array.prototype.push.apply(t, wrappedItems);
                            wrappedItems.forEach((it, i) => notifyAdded(it, i));
                            notifyUpdated(array);
                        };
                    }

                    if (prop === 'filterInPlace') {
                        return (predicate) => {
                            const filtered = t.filter(predicate);
                            for (let i = t.length - 1; i >= 0; i--) {
                                const old = t[i];
                                t.splice(i, 1);
                                notifyRemoved(old, i);
                            }
                            const wrapped = filtered.map((it, i) => wrapAt(it, i));
                            Array.prototype.push.apply(t, wrapped);
                            wrapped.forEach((it, i) => notifyAdded(it, i));
                            notifyUpdated();
                            return filtered;
                        };
                    }

                    if (prop === 'forceUpdate') {
                        return () => {
                            ObservableArray._ensureKeysRecursive(t, resonant);
                            resonant._changesFor(rootName).everything = true;
                            notifyUpdated();
                        };
                    }

                    const arrMethods = {
                        push: (...args) => {
                            const startLen = t.length;
                            const wrapped = args.map((it, i) => wrapAt(it, startLen + i));
                            const result = Array.prototype.push.apply(t, wrapped);
                            wrapped.forEach((item, i) => notifyAdded(item, startLen + i));
                            return result;
                        },
                        pop: () => {
                            if (!t.length) return undefined;
                            const idx = t.length - 1;
                            const old = Array.prototype.pop.call(t);
                            notifyRemoved(old, idx);
                            return old;
                        },
                        unshift: (...args) => {
                            const wrapped = args.map((it, i) => wrapAt(it, i));
                            const result = Array.prototype.unshift.apply(t, wrapped);
                            wrapped.forEach((item, i) => notifyAdded(item, i));
                            return result;
                        },
                        shift: () => {
                            if (!t.length) return undefined;
                            const old = Array.prototype.shift.call(t);
                            notifyRemoved(old, 0);
                            return old;
                        },
                        splice: (start, deleteCount, ...items) => {
                            const s = Number(start) || 0;
                            const dc = deleteCount === undefined ? (t.length - s) : Number(deleteCount);
                            const removed = t.slice(s, s + dc);
                            const wrapped = items.map((it, i) => wrapAt(it, s + i));
                            const res = Array.prototype.splice.call(t, s, dc, ...wrapped);
                            removed.forEach((item, i) => notifyRemoved(item, s + i));
                            wrapped.forEach((item, i) => notifyAdded(item, s + i));
                            return res;
                        },
                        sort: (cmp) => {
                            Array.prototype.sort.call(t, cmp);
                            notifyUpdated();
                            return receiver;
                        },
                        reverse: () => {
                            Array.prototype.reverse.call(t);
                            notifyUpdated();
                            return receiver;
                        },
                        filter: (fn, actuallyFilter = true) => {
                            const result = Array.prototype.filter.call(t, fn);
                            if (actuallyFilter && !resonant._drawing) {
                                resonant._queueUpdate(rootName, 'filtered', undefined, null, undefined, null, path, place);
                            }
                            return result;
                        }
                    };

                    if (prop in arrMethods) {
                        return arrMethods[prop];
                    }

                    if (typeof prop === 'symbol' && prop === Symbol.iterator) {
                        return t[Symbol.iterator].bind(t);
                    }

                    if (isNumericProp(prop)) {
                        return Reflect.get(t, prop, receiver);
                    }

                    const val = Reflect.get(t, prop, receiver);
                    if (typeof val === 'function') {
                        return val.bind(t);
                    }
                    return val;
                },

                set(t, prop, value, receiver) {
                    if (prop === 'length') {
                        const newLen = Number(value);
                        if (!Number.isInteger(newLen) || newLen < 0) return false;
                        if (newLen < t.length) {
                            const removed = t.slice(newLen);
                            Reflect.set(t, prop, value, receiver);
                            removed.forEach((item, i) => notifyRemoved(item, newLen + i));
                            return true;
                        }
                        return Reflect.set(t, prop, value, receiver);
                    }

                    if (isNumericProp(prop)) {
                        const idx = Number(prop);
                        const oldValue = t[idx];
                        const ok = Reflect.set(t, prop, wrapAt(value, idx), receiver);
                        notifyModified(t[idx], idx, oldValue);
                        return ok;
                    }

                    return Reflect.set(t, prop, value, receiver);
                },

                deleteProperty(t, prop) {
                    if (isNumericProp(prop) && Object.prototype.hasOwnProperty.call(t, prop)) {
                        const idx = Number(prop);
                        const old = t[idx];
                        const ok = Reflect.deleteProperty(t, prop);
                        notifyRemoved(old, idx);
                        return ok;
                    }
                    return Reflect.deleteProperty(t, prop);
                }
            };

            return new Proxy(target, handler);
        }
    }

    class Resonant {
        constructor(options = {}) {
            this.config = {
                bindToWindow: options.bindToWindow !== false,
                rootElement: options.rootElement || document
            };
            if (options.rootElement && typeof options.rootElement.setAttribute === 'function') {
                options.rootElement.setAttribute('res-scope', '');
            }
            this.data = {};
            this._persisted = new Set();
            this.callbacks = {};
            this.pendingUpdates = new Map();
            this.arrayDataChangeDetection = {};
            this.computedProperties = {};
            this.computedDependencies = {};
            this._currentComputed = null;
            this._nextKeyId = 1;
            this._changes = {};
            this._flushScheduled = false;
            this._flushing = false;
            this._settledWaiters = [];
            this.cssSelectorBindings = {};
            this._rootAndPathCache = new Map();
            this._formatters = {};
            this._streams = {};
            this._templates = {};
            this._handlers = {};
            this._transforms = {};
        }

        _splitPath(path) {
            if (typeof path !== 'string') return [];
            return path.split('.').filter(Boolean);
        }
        _getRootAndPath(variableName) {
            let entry = this._rootAndPathCache.get(variableName);
            if (!entry) {
                const parts = this._splitPath(variableName);
                const root = parts.shift() || variableName;
                entry = { root, path: parts.join('.') };
                if (this._rootAndPathCache.size >= 2000) this._rootAndPathCache.clear();
                this._rootAndPathCache.set(variableName, entry);
            }
            return entry;
        }
        _getByPath(variableName) {
            const { root, path } = this._getRootAndPath(variableName);
            let cur = this.data[root];
            if (!path) return cur;
            const parts = this._splitPath(path);
            for (const p of parts) {
                if (!isObject(cur)) return undefined;
                cur = cur[p];
            }
            return cur;
        }
        _setByPath(variableName, value) {
            const { root, path } = this._getRootAndPath(variableName);
            if (!path) {
                const target = this.config.bindToWindow ? window : this;
                target[root] = value;
                return;
            }
            let cur = this.data[root];
            const parts = this._splitPath(path);
            for (let i = 0; i < parts.length - 1; i++) {
                const p = parts[i];
                if (!isObject(cur[p])) {
                    cur[p] = {};
                }
                cur = cur[p];
            }
            cur[parts[parts.length - 1]] = value;
        }

        _listen(element, event, role, listener) {
            const slots = element.__res_on || (element.__res_on = {});
            const slot = slots[event] || (slots[event] = {});
            slot[role] = listener;
            element['on' + event] = (domEvent) => {
                if (slot.write) slot.write(domEvent);
                if (slot.handle) slot.handle(domEvent);
            };
        }

        _handleInputElement(element, value, onChangeCallback) {
            const tag = element.tagName;
            const type = (element.type || '').toLowerCase();
            if (type === 'file') return;
            if (type === 'checkbox') {
                const b = !!value;
                if (element.checked !== b) element.checked = b;
                if (!element.hasAttribute('data-resonant-bound')) {
                    this._listen(element, 'change', 'write', () => onChangeCallback(!!element.checked));
                    element.setAttribute('data-resonant-bound', 'true');
                }
            } else if (type === 'radio') {
                element.checked = (element.value === String(value));
                if (!element.hasAttribute('data-resonant-bound')) {
                    this._listen(element, 'change', 'write', () => {
                        if (element.checked) onChangeCallback(element.value);
                    });
                    element.setAttribute('data-resonant-bound', 'true');
                }
            } else if (tag === 'SELECT') {
                const v = value ?? '';
                if (element.value !== String(v)) element.value = v;
                if (!element.hasAttribute('data-resonant-bound')) {
                    this._listen(element, 'change', 'write', () => onChangeCallback(element.value));
                    element.setAttribute('data-resonant-bound', 'true');
                }
            } else if (type === 'number' || type === 'range') {
                const v = value ?? '';
                if (element.value !== String(v)) element.value = v;
                if (!element.hasAttribute('data-resonant-bound')) {
                    this._listenToTyping(element, () => {
                        const raw = element.value;
                        const num = raw === '' ? null : Number(raw);
                        onChangeCallback(Number.isNaN(num) ? null : num);
                    });
                    element.setAttribute('data-resonant-bound', 'true');
                }
            } else {
                const v = value ?? '';
                if (element.value !== String(v)) element.value = v;
                if (!element.hasAttribute('data-resonant-bound')) {
                    this._listenToTyping(element, () => onChangeCallback(element.value));
                    element.setAttribute('data-resonant-bound', 'true');
                }
            }
        }

        _listenToTyping(element, write) {
            this._listen(element, 'input', 'write', write);
            this._listen(element, 'change', 'write', write);
        }

        persist(variableName, value, persist) {
            if (!persist) return value;
            this._persisted.add(variableName);
            try {
                const found = localStorage.getItem('res_' + variableName);
                if (found !== null && found !== undefined) {
                    return JSON.parse(found);
                } else {
                    localStorage.setItem('res_' + variableName, JSON.stringify(value));
                    return value;
                }
            } catch (e) {
                console.warn('Resonant: persistence error for', variableName, e);
                return value;
            }
        }

        updatePersistantData(variableName) {
            if (!this._persisted.has(variableName)) return;
            try {
                if (localStorage.getItem('res_' + variableName)) {
                    localStorage.setItem('res_' + variableName, JSON.stringify(this.data[variableName]));
                }
            } catch (e) {
                console.warn('Resonant: persistence update error for', variableName, e);
            }
        }

        add(variableName, value, persist) {
            if (arguments.length === 1 || (arguments.length === 2 && typeof value === 'boolean' && variableName in window)) {
                if (arguments.length === 2 && typeof value === 'boolean') {
                    persist = value;
                }
                if (variableName in window) {
                    value = structuredClone(window[variableName]);
                    if (this.config.bindToWindow) delete window[variableName];
                } else {
                    console.warn(`Resonant: "${variableName}" not found on window.`);
                    return;
                }
            }

            value = this.persist(variableName, value, persist);

            if (value != null && value.constructor.name === 'Response') {
                value.json().then(resolvedValue => {
                    this.add(variableName, resolvedValue, persist);
                }).catch(err => {
                    console.error(`Resonant: Error resolving fetch response for variable "${variableName}":`, err);
                });
                return;
            }

            if (value instanceof Promise) {
                value.then(resolvedValue => {
                    this.add(variableName, resolvedValue, persist);
                }).catch(err => {
                    console.error(`Resonant: Error resolving promise for variable "${variableName}":`, err);
                });
                return;
            }

            if (Array.isArray(value)) {
                this.data[variableName] = new ObservableArray(variableName, this, ...value);
                this.arrayDataChangeDetection[variableName] = Array.prototype.slice.call(this.data[variableName]);
            } else if (isObject(value)) {
                this.data[variableName] = this._createObject(variableName, value, '');
            } else {
                this.data[variableName] = value;
            }

            this._defineProperty(variableName);
            if (this._addedTogether) {
                this._addedTogether.push(variableName);
                return;
            }
            this.updateElement(variableName);
            this._processIncludes();
        }

        addAll(config) {
            const added = this._addedTogether = [];
            try {
                Object.entries(config).forEach(([variableName, value]) => {
                    this.add(variableName, value, false);
                });
            } finally {
                this._addedTogether = null;
            }
            added.forEach(variableName => this.updateElement(variableName));
            this._processIncludes();
        }

        bind(variableName, persist) {
            if (typeof variableName !== 'string') {
                console.error('Resonant.bind: variableName must be a string');
                return;
            }

            if (!(variableName in window)) {
                console.warn(`Resonant.bind: variable "${variableName}" not found in window scope`);
                return;
            }

            const currentValue = window[variableName];

            this.add(variableName, currentValue, persist);
        }

        computed(computedName, computeFunction) {
            this.computedProperties[computedName] = computeFunction;
            this.computedDependencies[computedName] = new Set();

            this.computedDependencies[computedName].clear();
            this._currentComputed = computedName;
            try {
                const result = computeFunction();
                this.data[computedName] = result;
                this._defineProperty(computedName);
                this.updateElement(computedName);
            } finally {
                this._currentComputed = null;
            }
        }

        _captureAccess(token) {
            if (this._currentComputed) {
                this.computedDependencies[this._currentComputed].add(token);
            }
        }

        _recomputeProperty(computedName) {
            if (!this.computedProperties[computedName]) return;
            const computeFunction = this.computedProperties[computedName];
            const oldValue = this.data[computedName];
            this.computedDependencies[computedName].clear();
            this._currentComputed = computedName;
            try {
                const newValue = computeFunction();
                if (oldValue !== newValue) {
                    this.data[computedName] = newValue;
                    this._queueUpdate(computedName, 'modified', newValue, null, oldValue);
                }
            } finally {
                this._currentComputed = null;
            }
        }

        _resolveValue(instance, key, override = null) {
            return override ?? instance[key];
        }

        _createObject(rootVarName, obj, basePath = '', basePlace = placeIn(null)) {
            const self = this;

            const wrap = (o, path, place) => {
                if (!isObject(o)) return o;
                if (o[PROXY_FLAG]) return o;

                if (Array.isArray(o)) {
                    return ObservableArray._createArrayProxy(o.slice(), rootVarName, self, path, place);
                }

                ObservableArray._ensureKeysRecursive(o, self);
                place.id = OBJECT_KEY.get(o) || `object-${self._nextKeyId++}`;

                const handler = {
                    get(target, property, receiver) {
                        if (property === PROXY_FLAG) return true;
                        if (property === PLACE) return place;
                        if (property === 'bindByCssSelector') {
                            return (cssSelector) => self.bindByCssSelector(rootVarName, cssSelector);
                        }
                        if (self._currentComputed && typeof property !== 'symbol') {
                            const token = path ? `${rootVarName}.${path}.${String(property)}` : `${rootVarName}.${String(property)}`;
                            self._captureAccess(rootVarName);
                            self._captureAccess(token);
                        }
                        const value = Reflect.get(target, property, receiver);
                        if (isObject(value)) {
                            const childPath = path ? `${path}.${String(property)}` : String(property);
                            let wrapped;
                            if (value[PROXY_FLAG]) {
                                return value;
                            }
                            if (Array.isArray(value)) {
                                wrapped = ObservableArray._createArrayProxy(value, rootVarName, self, childPath, placeIn(place));
                            } else {
                                wrapped = wrap(value, childPath, placeIn(place));
                            }

                            target[property] = wrapped;
                            return wrapped;
                        }
                        return value;
                    },
                    set(target, property, value, receiver) {
                        const oldValue = target[property];
                        if (oldValue === value) return true;
                        const childPath = path ? `${path}.${String(property)}` : String(property);
                        const wrapped = wrap(value, childPath, placeIn(place));
                        ObservableArray._ensureKeysRecursive(wrapped, self);
                        const ok = Reflect.set(target, property, wrapped, receiver);
                        self._queueUpdate(rootVarName, 'modified', target, String(property), oldValue, null, childPath, place);
                        return ok;
                    },
                    deleteProperty(target, property) {
                        const oldValue = target[property];
                        const ok = Reflect.deleteProperty(target, property);
                        if (ok) {
                            self._queueUpdate(rootVarName, 'removed', null, String(property), oldValue, null, path ? `${path}.${String(property)}` : String(property), place);
                        }
                        return ok;
                    }
                };

                try {
                    Object.defineProperty(o, PROXY_FLAG, { value: true, enumerable: false });
                } catch (_) {}
                return new Proxy(o, handler);
            };

            return wrap(obj, basePath, basePlace);
        }

        _evaluateDisplayCondition(element, instance, condition, variableName) {
            try {
                const show = !!this._valueFor(condition || '', instance, this._aliasOf(variableName));

                const display = show ? '' : 'none';
                if (element.style.display !== display) element.style.display = display;
            } catch (e) {
                console.error(`Error evaluating display condition: ${condition}`, e);
            }
        }

        _search(selector) {
            const root = this.config.rootElement;
            let below = root.querySelectorAll(selector);
            if (below.length && root.querySelectorAll('[res-scope]').length) {
                below = Array.prototype.filter.call(below, element => !this._inAnotherScope(root, element));
            }
            const rootIsOwn = typeof root.matches === 'function' && !root.hasAttribute('res-rendered');
            return (rootIsOwn && root.matches(selector)) ? [root, ...below] : below;
        }

        _bindings() {
            const watch = this._watched();
            if (!watch) return null;
            watch.lookups += 1;
            if (watch.bindings) return watch.bindings;
            if (watch.lookups <= SEARCHES_BEFORE_READING && watch.lookupsLastTime <= SEARCHES_BEFORE_READING) return null;
            watch.bindings = this._readBindings();
            return watch.bindings;
        }

        _readBindings() {
            const bindings = { bound: new Map(), options: new Map(), using: {} };
            EXPRESSION_ATTRS.forEach(attribute => { bindings.using[attribute] = { all: [], byName: new Map() }; });
            const file = (lists, name, element) => {
                const list = lists.get(name);
                if (!list) lists.set(name, [element]);
                else if (list[list.length - 1] !== element) list.push(element);
            };
            this._search('[res], [res-options], [res-display], [res-style], [res-attr]').forEach(element => {
                const bound = element.getAttribute('res');
                if (bound) file(bindings.bound, rootNameOf(bound), element);
                const options = element.getAttribute('res-options');
                if (options) file(bindings.options, rootNameOf(options), element);
                EXPRESSION_ATTRS.forEach(attribute => {
                    const source = element.getAttribute(attribute);
                    if (source === null || source === undefined) return;
                    bindings.using[attribute].all.push(element);
                    tokensOf(source).forEach(name => file(bindings.using[attribute].byName, name, element));
                });
            });
            return bindings;
        }

        _boundTo(name) {
            const bindings = this._bindings();
            if (!bindings) return this._search(`[res="${name}"], [res^="${name}."]`);
            const bound = bindings.bound.get(rootNameOf(name)) || NO_ELEMENTS;
            if (name.indexOf('.') === -1) return bound;
            return bound.filter(element => {
                const path = element.getAttribute('res');
                return path === name || path.indexOf(name + '.') === 0;
            });
        }

        _boundAs(name) {
            const bindings = this._bindings();
            if (!bindings) return this._search(`[res="${name}"]`);
            const bound = bindings.bound.get(rootNameOf(name)) || NO_ELEMENTS;
            return bound.filter(element => element.getAttribute('res') === name);
        }

        _mentioning(attribute, variableName) {
            const bindings = this._bindings();
            if (!bindings) {
                const holding = this._search(`[${attribute}*="${variableName}"]`);
                return Array.prototype.filter.call(holding, element => this._mentions(element.getAttribute(attribute), variableName));
            }
            const using = bindings.using[attribute];
            if (variableName.indexOf('.') === -1) return using.byName.get(variableName) || NO_ELEMENTS;
            return using.all.filter(element => element.getAttribute(attribute).indexOf(variableName) !== -1);
        }

        _optionsFrom(variableName) {
            const bindings = this._bindings();
            if (!bindings) return this._search(`[res-options="${variableName}"], [res-options^="${variableName}."]`);
            return bindings.options.get(variableName) || NO_ELEMENTS;
        }

        _watched() {
            if (this._rootWatch === undefined) this._rootWatch = this._watchRoot();
            const watch = this._rootWatch;
            if (watch && watch.observer.takeRecords().some(changesMarkup)) this._forgetBindings(watch);
            return watch;
        }

        _forgetBindings(watch) {
            watch.bindings = null;
            watch.lookupsLastTime = watch.lookups;
            watch.lookups = 0;
        }

        _watchRoot() {
            if (typeof MutationObserver !== 'function') return null;
            const root = this.config.rootElement;
            try {
                if (ROOT_WATCHES.has(root)) return ROOT_WATCHES.get(root);
                const watch = { observer: null, bindings: null, lookups: 0, lookupsLastTime: 0 };
                watch.observer = new MutationObserver(records => {
                    if (!records || records.some(changesMarkup)) this._forgetBindings(watch);
                });
                watch.observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: FOUND_BY });
                ROOT_WATCHES.set(root, watch);
                return watch;
            } catch (_) {
                return null;
            }
        }

        _inAnotherScope(root, element) {
            for (let node = element.parentElement; node && node !== root; node = node.parentElement) {
                if (node.hasAttribute('res-scope')) return true;
            }
            return false;
        }

        _owns(root, element) {
            for (let node = element; node && node !== root; node = node.parentElement) {
                if (node.hasAttribute('res-rendered')) return false;
                if (node !== element && node.hasAttribute('res-scope')) return false;
            }
            if (element !== root && root !== this.config.rootElement && root.hasAttribute('res-scope')) return false;
            return true;
        }

        _ownDescendants(root, selector) {
            const found = root.querySelectorAll(selector);
            if (!found.length) return found;
            return Array.prototype.filter.call(found, element => this._owns(root, element));
        }

        _ownDescendant(root, selector) {
            const first = root.querySelector(selector);
            if (!first || this._owns(root, first)) return first;
            return this._ownDescendants(root, selector)[0] || null;
        }

        _ownElements(root, selector) {
            const below = this._ownDescendants(root, selector);
            const self = typeof root.matches === 'function' && root.matches(selector);
            return self ? [root, ...below] : below;
        }

        _handleDisplayElements(parentElement, instance, variableName) {
            const displayElements = this._ownElements(parentElement, '[res-display]');
            displayElements.forEach(displayEl => {
                const condition = displayEl.getAttribute('res-display') || '';
                this._evaluateDisplayCondition(displayEl, instance, condition, variableName);
            });
        }

        _evaluateStyleCondition(styleElement, instance, condition, variableName) {
            try {
                this._applyStyleClasses(styleElement, this._valueFor(condition, instance));
            } catch (e) {
                console.error(`Error evaluating style for ${variableName}: ${condition}`, e);
            }
        }

        _valueFor(expression, instance, rootName) {
            try {
                const keys = (instance && isObject(instance))
                    ? Object.keys(instance).filter(k => /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k))
                    : [];
                const values = keys.map(k => instance[k]);
                if (rootName && rootName !== 'item' && rootName !== 'state' && !keys.includes(rootName)) {
                    keys.push(rootName);
                    values.push(instance);
                }
                if (!keys.includes('item')) { keys.push('item'); values.push(instance); }
                if (!keys.includes('state')) { keys.push('state'); values.push(this._stateFor()); }
                return this._run(expression, keys, values);
            } catch (e) {
                return this._run(expression, NO_NAMES, NO_NAMES);
            }
        }

        _stateFor() {
            return Object.prototype.hasOwnProperty.call(this.data, 'state') ? this.data.state : this.data;
        }

        _aliasOf(path) {
            if (!path || path.indexOf('.') !== -1) return null;
            return path;
        }

        _run(expression, names, values) {
            const own = this._ownNames(expression, names);
            if (!own.length) return compileExpression(names, expression)(...values);
            return compileExpression([...names, ...own], expression)(...values, ...own.map(name => this.data[name]));
        }

        _ownNames(expression, taken) {
            if (this.config.bindToWindow) return NO_NAMES;
            const own = [];
            tokensOf(expression).forEach(name => {
                if (name === 'item' || name === 'state' || taken.includes(name) || own.includes(name)) return;
                if (Object.prototype.hasOwnProperty.call(this.data, name)) own.push(name);
            });
            return own;
        }

        _applyStyleClasses(styleElement, styleClass) {
            const next = typeof styleClass === 'string' ? styleClass.trim() : '';
            const wanted = next ? next.split(/\s+/) : [];
            const prev = styleElement.getAttribute('res-styles') || '';
            if (prev === next && wanted.every(cls => styleElement.classList.contains(cls))) return;
            prev.split(/\s+/).filter(Boolean).forEach(cls => styleElement.classList.remove(cls));
            wanted.forEach(cls => styleElement.classList.add(cls));
            if (next) styleElement.setAttribute('res-styles', next);
            else if (prev) styleElement.removeAttribute('res-styles');
        }

        _handleStyleElements(parentElement, instance, variableName) {
            const styleElements = this._ownElements(parentElement, '[res-style]');
            styleElements.forEach(styleEl => {
                this._evaluateStyleCondition(styleEl, instance, styleEl.getAttribute('res-style') || '', variableName);
            });
        }

        _handleAttrElements(parentElement, instance) {
            this._ownElements(parentElement, '[res-attr]').forEach(attrEl => {
                const expression = attrEl.getAttribute('res-attr') || '';
                try {
                    this._applyAttrs(attrEl, this._valueFor(expression, instance));
                } catch (e) {
                    console.error(`Error evaluating attr: ${expression}`, e);
                }
            });
        }

        _applyAttrs(el, wanted) {
            const next = isObject(wanted) && !Array.isArray(wanted) ? wanted : {};
            const names = Object.keys(next).filter(name => {
                if (!/^on/i.test(name)) return true;
                console.warn('Resonant: res-attr does not set event handler attributes:', name);
                return false;
            });
            (el.__res_attrs || []).forEach(name => {
                if (names.includes(name)) return;
                if (name === 'style') this._writeStyle(el, null);
                else if (el.hasAttribute(name)) el.removeAttribute(name);
            });
            names.forEach(name => {
                const value = next[name];
                if (value === null || value === undefined || value === false) {
                    if (name === 'style') { this._writeStyle(el, null); return; }
                    if (el.hasAttribute(name)) el.removeAttribute(name);
                    if (PROPERTY_ATTRS.includes(name) && name in el && name !== 'value' && el[name] !== false) el[name] = false;
                    return;
                }
                if (PROPERTY_ATTRS.includes(name) && name in el) {
                    const live = name === 'value' ? String(value) : value === true || value === '' || value === name;
                    if (el[name] !== live) el[name] = live;
                    if (name === 'indeterminate') return;
                }
                const text = value === true ? '' : String(value);
                if (name === 'style') {
                    this._writeStyle(el, text);
                    return;
                }
                if (!el.hasAttribute(name) || el.getAttribute(name) !== text) el.setAttribute(name, text);
            });
            el.__res_attrs = names;
        }

        _writeStyle(el, text) {
            if (el.__res_style === text) return;
            const display = el.hasAttribute('res-display') && el.style ? el.style.display : null;
            if (text === null) {
                if (el.hasAttribute('style')) el.removeAttribute('style');
            } else if (el.style && 'cssText' in el.style) {
                el.style.cssText = text;
            } else {
                el.setAttribute('style', text);
            }
            el.__res_style = text;
            if (display !== null && el.style.display !== display) el.style.display = display;
        }

        _optionsOf(select, item) {
            const name = select.getAttribute('res-options');
            if (isObject(item) && !Array.isArray(item) && name in item) return item[name];
            return this._getByPath(name);
        }

        _fillOptions(select, options) {
            const entries = (Array.isArray(options) ? options : []).map(option => this._optionEntry(option));
            const signature = JSON.stringify(entries);
            if (select.__res_options === signature) return;
            select.__res_options = signature;
            Array.from(select.querySelectorAll('[res-option]')).forEach(option => option.remove());
            entries.forEach(entry => select.appendChild(this._optionElement(entry)));
        }

        _optionEntry(option) {
            const entry = isObject(option) ? option : { value: option };
            if (Array.isArray(entry.options)) {
                return { label: String(entry.label ?? ''), options: entry.options.map(inner => this._optionEntry(inner)) };
            }
            const drawn = { value: String(entry.value ?? ''), label: String(entry.label ?? entry.value ?? '') };
            if (entry.disabled) drawn.disabled = true;
            if (entry.title) drawn.title = String(entry.title);
            return drawn;
        }

        _optionElement(entry) {
            const element = document.createElement(entry.options ? 'optgroup' : 'option');
            element.setAttribute('res-option', 'true');
            if (entry.options) {
                element.setAttribute('label', entry.label);
                entry.options.forEach(inner => element.appendChild(this._optionElement(inner)));
            } else {
                element.setAttribute('value', entry.value);
                if (entry.disabled) element.setAttribute('disabled', '');
                if (entry.title) element.setAttribute('title', entry.title);
                element.textContent = entry.label;
            }
            return element;
        }

        _fillOptionsIn(parentElement, instance) {
            this._ownElements(parentElement, '[res-options]').forEach(select => {
                this._fillOptions(select, this._optionsOf(select, instance));
            });
        }

        _updateOptionsFor(variableName) {
            const selects = this._optionsFrom(variableName);
            selects.forEach(select => {
                const { item } = this._contextOf(select);
                this._fillOptions(select, this._optionsOf(select, item));
                const prop = select.getAttribute('res-prop');
                const own = select.getAttribute('res');
                let value;
                if (prop && isObject(item)) value = item[prop];
                else if (own) value = this._getByPath(own);
                else return;
                if (isObject(value)) return;
                const text = String(value ?? '');
                if (select.value !== text) select.value = text;
            });
        }

        _contextOf(element) {
            let nestedRow = null;
            const root = this.config.rootElement;
            const rootIsOwn = !(root && root.hasAttribute && root.hasAttribute('res-rendered'));
            for (let node = element; node; node = node === root ? null : node.parentElement) {
                if (node === root && !rootIsOwn) break;
                const path = node.getAttribute && node.getAttribute('res');
                if (!path) {
                    if (!nestedRow && node.__res_nested_row) nestedRow = node;
                    continue;
                }
                if (nestedRow) return { path, item: nestedRow.__res_item };
                const bound = this._getByPath(path);
                const index = node.getAttribute('res-index');
                const inRow = Array.isArray(bound) && index !== null && index !== undefined;
                const hidden = Array.isArray(bound) && !inRow && !this._holdsItsRows(node);
                if (!isObject(bound) && bound !== undefined && path.indexOf('.') !== -1) {
                    const holder = path.slice(0, path.lastIndexOf('.'));
                    return { path: holder, item: this._getByPath(holder) };
                }
                return { path, item: inRow ? bound[Number(index)] : bound, template: bound === undefined || hidden };
            }
            return { path: null, item: null };
        }

        _bindEvents(parentElement, instance, arrayValue, overrides) {
            const bind = (elx, aName, name) => {
                if (aName.slice(0, 6) !== 'res-on') return;
                const ev = aName.slice(6);
                if (!_RES_EVENTS.includes(ev)) return;
                this._listen(elx, ev, 'handle', (event) => {
                    const fn = this._resolveHandler(name, overrides);
                    if (typeof fn === 'function') {
                        try { fn(instance, event); }
                        catch (e) { console.error('Resonant: ' + ev + ' handler error for', name, e); }
                    } else {
                        console.warn('Resonant: ' + ev + ' handler not found:', name);
                    }
                });
            };
            this._ownElements(parentElement, _RES_EVENT_SELECTOR).forEach(elx => {
                const at = elx.attributes;
                if (at && typeof at.length === 'number') {
                    for (let i = 0; i < at.length; i++) bind(elx, at[i].name, at[i].value);
                } else if (at) {
                    for (const aName of Object.keys(at)) bind(elx, aName, at[aName]);
                }
            });
            this._ownDescendants(parentElement, '[res-onclick-remove]').forEach(elx => {
                const removeKey = elx.getAttribute('res-onclick-remove');
                elx.onclick = () => {
                    if (Array.isArray(arrayValue)) {
                        const i = arrayValue.findIndex(t => isObject(t) && t[removeKey] === instance[removeKey]);
                        if (i !== -1) arrayValue.splice(i, 1);
                    }
                };
            });
        }

        bindEvents(rootEl, instance) {
            this._bindEvents(rootEl || this.config.rootElement, instance ?? null, null, null);
            return this;
        }

        _defineProperty(variableName) {
            const target = this.config.bindToWindow ? window : this;
            Object.defineProperty(target, variableName, {
                configurable: true,
                get: () => {
                    this._captureAccess(variableName);
                    return this.data[variableName];
                },
                set: (newValue) => {
                    if (this.computedProperties[variableName]) {
                        console.warn(`Cannot set computed property "${variableName}"`);
                        return;
                    }

                    if (Array.isArray(newValue)) {
                        this.data[variableName] = new ObservableArray(variableName, this, ...newValue);
                        this.arrayDataChangeDetection[variableName] = Array.prototype.slice.call(this.data[variableName]);
                    } else if (isObject(newValue)) {
                        this.data[variableName] = this._createObject(variableName, newValue, '');
                    } else {
                        this.data[variableName] = newValue;
                        this._queueUpdate(variableName, 'modified', this.data[variableName]);
                        return;
                    }
                    this.updateElement(variableName);
                    this._recomputeDependents(variableName, [{ path: null }]);
                }
            });
        }

        _queueUpdate(variableName, action, item, property = null, oldValue = undefined, index = null, path = null, place = null) {
            if (!this.pendingUpdates.has(variableName)) {
                this.pendingUpdates.set(variableName, []);
            }
            this.pendingUpdates.get(variableName).push({ action, item, property, oldValue, index, path, id: place ? place.id : null });
            this._markTouched(variableName, place);
            this._scheduleFlush();
        }

        _reportUnlessQueued(root, write, report) {
            const waiting = () => (this.pendingUpdates.get(root) || []).length;
            const before = waiting();
            write();
            if (waiting() === before) report();
        }

        _changesFor(variableName) {
            if (!this._changes[variableName]) {
                this._changes[variableName] = { touched: new Set(), reshaped: new Set(), everything: false };
            }
            return this._changes[variableName];
        }

        _markTouched(variableName, place) {
            if (!place) return;
            const changes = this._changesFor(variableName);
            if (place.list) changes.reshaped.add(place.id);
            for (let at = place; at; at = at.parent) changes.touched.add(at.id);
        }

        _scheduleFlush() {
            if (this._flushScheduled || this._flushing) return;
            this._flushScheduled = true;
            this._flushTimer = setTimeout(() => { this._flushScheduled = false; this.flush(); }, 0);
        }

        flush() {
            if (this._flushing) return this;
            if (this._flushScheduled) {
                clearTimeout(this._flushTimer);
                this._flushScheduled = false;
            }
            this._flushing = true;
            try {
                this._drainPendingUpdates();
            } finally {
                this._flushing = false;
            }
            if (this.pendingUpdates.size) this._scheduleFlush();
            else this._resolveSettled();
            return this;
        }

        settled() {
            if (!this.pendingUpdates.size && !this._flushing) return Promise.resolve();
            return new Promise((resolve) => this._settledWaiters.push(resolve));
        }

        _resolveSettled() {
            if (!this._settledWaiters.length) return;
            const waiters = this._settledWaiters;
            this._settledWaiters = [];
            waiters.forEach((resolve) => resolve());
        }

        _drainPendingUpdates() {
            for (let pass = 0; pass < MAX_FLUSH_PASSES && this.pendingUpdates.size; pass++) {
                for (const variableName of Array.from(this.pendingUpdates.keys())) {
                    try {
                        this._flushVariable(variableName);
                    } catch (e) {
                        console.error('Resonant: error while updating', variableName, e);
                    }
                }
            }
        }

        _flushVariable(variableName) {
            const updates = this._takeUpdates(variableName);
            this.updatePersistantData(variableName);
            updates.forEach(u => this._triggerCallbacks(variableName, u));
            this._recomputeDependents(variableName, updates);
            const changes = this._changes[variableName] || NO_CHANGES;
            delete this._changes[variableName];
            this.updateElement(variableName, changes);
        }

        _takeUpdates(variableName) {
            const updates = this.pendingUpdates.get(variableName) || [];
            this.pendingUpdates.delete(variableName);
            if (updates.length < 2) return updates;
            const seen = new Map();
            const keyOf = (u) => `${u.action}|${u.property ?? ''}|${u.index ?? ''}|${u.path ?? ''}|${u.id ?? ''}`;
            updates.forEach(u => seen.set(keyOf(u), u));
            return Array.from(seen.values());
        }

        _recomputeDependents(variableName, updates) {
            const changedTokens = new Set();
            updates.forEach(u => {
                changedTokens.add(variableName);
                if (u.path) changedTokens.add(`${variableName}.${u.path}`);
            });
            let recomputedAny = true;
            while (recomputedAny) {
                recomputedAny = false;
                Object.keys(this.computedDependencies).forEach(computedName => {
                    const deps = this.computedDependencies[computedName];
                    for (const tok of changedTokens) {
                        if (deps.has(tok) || deps.has(variableName)) {
                            const oldVal = this.data[computedName];
                            this._recomputeProperty(computedName);
                            if (this.data[computedName] !== oldVal) {
                                changedTokens.add(computedName);
                                recomputedAny = true;
                            }
                            break;
                        }
                    }
                });
            }
        }

        _triggerCallbacks(variableName, callbackData) {
            if (this.callbacks[variableName]) {
                this.callbacks[variableName].forEach(callback => {
                    const item = callbackData.item || callbackData.oldValue;
                    try {
                        const t = this.config.bindToWindow ? window : this;
                        const currentValue = (typeof t !== 'undefined' && t[variableName] !== undefined)
                            ? t[variableName]
                            : this.data[variableName];
                        callback(currentValue, item, callbackData.action);
                    } catch (e) {
                        console.error('Resonant: callback error for', variableName, e);
                    }
                });
            }
        }

        updateElement(variableName, changes) {
            this._drawing = (this._drawing || 0) + 1;
            try {
                this._drawElement(variableName, changes);
            } finally {
                this._drawing -= 1;
            }
        }

        _drawElement(variableName, changes) {
            const { root } = this._getRootAndPath(variableName);
            const elements = this._boundTo(root);
            let lastAttr = null;
            let boundValue;
            elements.forEach(element => {
                const resAttr = element.getAttribute('res');
                if (resAttr !== lastAttr) {
                    lastAttr = resAttr;
                    boundValue = this._getByPath(resAttr);
                }

                if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.tagName === 'SELECT') {
                    if (element.hasAttribute('res-options')) this._fillOptions(element, this._optionsOf(element, null));
                    this._handleInputElement(element, boundValue, (newValue) => {
                        const { root: root2, path } = this._getRootAndPath(resAttr);
                        this._reportUnlessQueued(root2, () => this._setByPath(resAttr, newValue), () => {
                            this._queueUpdate(root2, 'modified', this._getByPath(resAttr), path ? path.split('.').pop() : null, null, null, path || null);
                        });
                    });
                }
                else if (Array.isArray(boundValue)) {
                    if (element.getAttribute('res-rendered') === 'true') return;
                    this._renderArray(resAttr, element, changes);
                }
                else if (isObject(boundValue)) {
                    this._renderOwnProperties(element, boundValue, resAttr, changes);
                }
                else {
                    this._writeValue(element, boundValue, resAttr);
                }
            });

            this.updateDisplayConditionalsFor(variableName, changes);
            this.updateStylesFor(variableName);
            this.updateAttrsFor(variableName);
            this._updateOptionsFor(root);
            this._updateCssSelectorBindings(variableName);
        }

        _renderOwnProperties(root, owner, variablePath, changes) {
            this._ownDescendants(root, '[res-prop]').forEach(subEl => {
                const key = subEl.getAttribute('res-prop');
                if (key && key in owner) this._renderObjectProperty(subEl, owner, key, variablePath, changes);
            });
        }

        _renderObjectProperty(subEl, owner, key, variablePath, changes) {
            const propValue = owner[key];
            const tag = subEl.tagName;
            if ((tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') &&
                !Array.isArray(propValue) &&
                !isObject(propValue)) {
                if (subEl.hasAttribute('res-options')) this._fillOptions(subEl, this._optionsOf(subEl, owner));
                subEl.__res_owner = owner;
                this._handleInputElement(subEl, propValue, (newValue) => { subEl.__res_owner[key] = newValue; });
            }
            else if (Array.isArray(propValue)) {
                this._renderNestedArray(subEl, propValue, variablePath, changes);
            }
            else if (isObject(propValue)) {
                this._renderOwnProperties(subEl, propValue, variablePath, changes);
            }
            else {
                this._writeValue(subEl, propValue, null, this._getByPath(variablePath));
            }
        }

        _renderArray(variablePath, el, changes) {
            const arrayValue = this._getByPath(variablePath);
            const inside = this._holdsItsRows(el);
            const container = inside ? el : (el.hasAttribute('res') && el.parentElement ? el.parentElement : el);
            const list = { variablePath, arrayValue, changes, overrides: this._mountOverrides(el), templates: this._rowTemplates(el) };
            if (!inside && !el.hasAttribute('res-template')) {
                el.style.display = 'none';
                el.setAttribute('res-template', 'true');
            }

            const laidOut = this._drawRows(el, container, list,
                () => Array.prototype.filter.call(
                    container.querySelectorAll(`[res="${variablePath}"][res-rendered="true"]`),
                    row => row.parentElement === container || !this._inAnotherScope(container, row)));
            if (laidOut) this._showEmptyState(el, container, variablePath, arrayValue);
        }

        _drawRows(mount, container, list, existingRows) {
            if (this._patchTouchedRows(mount, container, list)) return false;
            const existing = existingRows();
            const rendered = this._rowsInOrder(existing, list);
            mount.__res_rows = this._rowsById(rendered, list.arrayValue);
            const kept = new Set(rendered);
            existing.forEach(row => { if (!kept.has(row)) row.remove(); });
            this._layOutRows(container, rendered);
            return true;
        }

        _mountOverrides(el) {
            const overrides = {};
            for (const [aName, aVal] of this._attrEntries(el)) {
                if (aName.slice(0, 7) === 'res-on:') overrides[aName.slice(7)] = aVal;
            }
            return overrides;
        }

        _holdsItsRows(el) {
            return el.hasAttribute('res-container') && el.hasAttribute('res-use');
        }

        _rowTemplates(el) {
            const useName = el.getAttribute('res-use');
            if (!el.__res_template) {
                el.__res_template = (useName && this._templates[useName])
                    ? this._expanded(this._templates[useName]).cloneNode(true)
                    : this._expanded(el.cloneNode(true));
                el.__res_template.querySelectorAll('[data-resonant-bound]').forEach(input => input.removeAttribute('data-resonant-bound'));
            }
            return {
                usual: el.__res_template, by: el.getAttribute('res-use-by') || null, prefix: useName ? `${useName}:` : '',
                registered: !!(useName && this._templates[useName])
            };
        }

        _templateOf(templates, instance) {
            if (!templates.by || !isObject(instance)) return templates.usual;
            const value = instance[templates.by];
            if (value === undefined || value === null || value === '') return templates.usual;
            const name = templates.prefix + value;
            return Object.prototype.hasOwnProperty.call(this._templates, name) ? this._expanded(this._templates[name]) : templates.usual;
        }

        _expanded(template, within = []) {
            if (template.__res_expanded || !template.querySelectorAll) return template;
            template.__res_expanded = true;
            Array.from(template.querySelectorAll('[res-include]')).forEach(placeholder => {
                const name = placeholder.getAttribute('res-include');
                const included = this._templates[name];
                if (!included || included === template || within.includes(included)) {
                    console.warn(included ? 'Resonant: res-include of a template inside itself:' : 'Resonant: res-include template not found:', name);
                    return;
                }
                placeholder.replaceWith(this._expanded(included, [...within, template]).cloneNode(true));
            });
            return template;
        }

        _patchTouchedRows(el, container, list) {
            const { arrayValue, changes, templates } = list;
            const rows = el.__res_rows;
            const listId = idOf(arrayValue);
            if (!rows || !changes || changes.everything || !listId) return false;
            if (rows.array !== arrayValue || rows.length !== arrayValue.length || changes.reshaped.has(listId)) return false;
            for (const id of changes.touched) {
                const row = rows.byId.get(id);
                if (!row) continue;
                if (row.parentElement !== container) return false;
                if (templates.by && row.__res_from !== this._templateOf(templates, row.__res_item)) return false;
                this._fillRow(row, row.__res_item, Number(row.getAttribute('res-index')), list);
            }
            return true;
        }

        _rowsInOrder(existingRows, list) {
            const { variablePath, arrayValue, changes, templates } = list;
            const existingByKey = new Map();
            existingRows.forEach(row => {
                const key = row.getAttribute('res-key');
                if (key) existingByKey.set(key, row);
            });
            const used = new Set();
            const rendered = [];
            arrayValue.forEach((instance, index) => {
                let elementKey = null;
                try { elementKey = instance && instance.key; } catch (_) {}
                elementKey = String(elementKey === undefined || elementKey === null || elementKey === '' ? index : elementKey);

                let row = existingByKey.get(elementKey);
                if (row && used.has(row)) row = undefined;
                const template = this._templateOf(templates, instance);
                if (row && templates.by && row.__res_from !== template) row = undefined;
                const kept = !!row;
                if (kept) {
                    used.add(row);
                } else {
                    row = template.cloneNode(true);
                    row.__res_from = template;
                    row.__res_root_place = template !== templates.usual || templates.registered;
                    row.removeAttribute('res-template');
                    if (!row.__res_root_place || row.style.display === 'none') row.style.display = '';
                    row.setAttribute("res-rendered", "true");
                    row.setAttribute("res-key", elementKey);
                    if (list.nested) row.__res_nested_row = true;
                    else row.setAttribute("res", variablePath);
                }
                if (row.getAttribute("res-index") !== String(index)) {
                    row.setAttribute("res-index", index);
                }

                if (!kept || this._rowChanged(row, instance, changes)) this._fillRow(row, instance, index, list);
                else if (!changes && isObject(instance)) this._fillRowNested(row, instance, index, list);
                rendered.push(row);
            });
            return rendered;
        }

        _rowChanged(row, instance, changes) {
            if (row.__res_item !== instance) return true;
            if (!changes || !isObject(instance)) return false;
            if (changes.everything) return true;
            const id = idOf(instance);
            return id === null || changes.touched.has(id);
        }

        _fillRow(row, instance, index, list) {
            const { variablePath, arrayValue, overrides } = list;
            row.__res_item = instance;
            if (!isObject(instance)) {
                const anyPlace = this._ownDescendant(row, '[res-prop=""]');
                this._writeValue(anyPlace || row, String(instance), null, instance);
            } else {
                this._fillRowNested(row, instance, index, list);
                this._fillOptionsIn(row, instance);
                this._fillRowValues(row, instance, index, variablePath);
            }
            this._handleDisplayElements(row, instance, variablePath);
            this._handleStyleElements(row, instance, variablePath);
            this._handleAttrElements(row, instance);
            this._bindEvents(row, instance, arrayValue, overrides);
        }

        _fillRowValues(row, instance, index, variablePath) {
            Object.keys(instance).forEach(key => {
                let overrideInstanceValue = null;
                let subEl = (row.__res_root_place && row.getAttribute('res-prop') === key) ? row : this._ownDescendant(row, `[res-prop="${key}"]`);
                if (!subEl) {
                    subEl = this._ownDescendant(row, '[res-prop=""]');
                    overrideInstanceValue = instance;
                }
                if (!subEl) return;
                const value = this._resolveValue(instance, key, overrideInstanceValue);
                if (Array.isArray(value) || isObject(value)) return;
                const tag = subEl.tagName;
                if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
                    const prev = value;
                    this._handleInputElement(subEl, value, (newValue) => {
                        const item = isObject(row.__res_item) ? row.__res_item : instance;
                        const root = this._getRootAndPath(variablePath).root;
                        this._reportUnlessQueued(root, () => { item[key] = newValue; }, () => {
                            this._queueUpdate(root, 'modified', item, key, prev, index, `${index}.${key}`);
                        });
                    });
                } else {
                    this._writeValue(subEl, value, null, instance);
                }
            });
        }

        _fillRowNested(row, instance, index, list) {
            const { variablePath, changes } = list;
            Object.keys(instance).forEach(key => {
                const value = instance[key];
                if (!Array.isArray(value) && !isObject(value)) return;
                const subEl = (row.__res_root_place && row.getAttribute('res-prop') === key) ? row : this._ownDescendant(row, `[res-prop="${key}"]`);
                if (subEl) this._renderObjectProperty(subEl, instance, key, variablePath, changes);
            });
        }

        _rowsById(rendered, arrayValue) {
            const byId = new Map();
            for (const row of rendered) {
                const id = idOf(row.__res_item);
                if (id === null || byId.has(id)) return null;
                byId.set(id, row);
            }
            return { array: arrayValue, length: arrayValue.length, byId };
        }

        _layOutRows(container, rendered) {
            let next = null;
            for (let i = rendered.length - 1; i >= 0; i--) {
                const node = rendered[i];
                if (node.parentElement !== container || node.nextSibling !== next) {
                    container.insertBefore(node, next);
                }
                next = node;
            }
        }

        _showEmptyState(el, container, variablePath, arrayValue) {
            const emptyName = el.getAttribute('res-empty');
            if (!emptyName) return;
            const existingEmpty = Array.from(container.children || [])
                .find(child => child.getAttribute('res-empty-for') === variablePath);
            if (arrayValue.length === 0) {
                if (!existingEmpty && this._templates[emptyName]) {
                    const node = this._expanded(this._templates[emptyName]).cloneNode(true);
                    node.setAttribute('res-empty-for', variablePath);
                    container.appendChild(node);
                }
            } else if (existingEmpty) {
                existingEmpty.remove();
            }
        }

        _renderNestedArray(subEl, arrayValue, variablePath, changes) {
            const firstDraw = !subEl.__res_template;
            const templates = this._rowTemplates(subEl);
            if (firstDraw) {
                subEl.innerHTML = '';
                while (subEl.children && subEl.children.length) subEl.children[0].remove();
            }
            const listId = idOf(arrayValue);
            const unchanged = changes && !changes.everything && listId !== null
                && subEl.__res_nested === arrayValue && !changes.touched.has(listId);
            if (unchanged) return;
            subEl.__res_nested = arrayValue;

            const list = {
                variablePath, arrayValue, changes: changes || EVERYTHING,
                overrides: this._mountOverrides(subEl), templates, nested: true
            };
            const laidOut = this._drawRows(subEl, subEl, list,
                () => Array.from(subEl.children).filter(child => child.getAttribute('res-rendered') === 'true'));
            if (laidOut) this._showEmptyState(subEl, subEl, variablePath, arrayValue);
        }

        _mentions(expression, variableName) {
            if (variableName.indexOf('.') !== -1) return true;
            return tokensOf(expression || '').includes(variableName);
        }

        updateDisplayConditionalsFor(variableName, changes) {
            this._mentioning('res-display', variableName).forEach(conditionalElement => {
                const condition = conditionalElement.getAttribute('res-display');

                const { path, item, template } = this._contextOf(conditionalElement);
                if (template) return;
                const inContext = item !== null && item !== undefined;
                this._evaluateDisplayCondition(conditionalElement, inContext ? item : this.data[variableName], condition, inContext ? path : variableName);
            });

            const bound = this.data[variableName];
            if (Array.isArray(bound)) {
                if (changes) return;
                this._boundAs(variableName).forEach(renderedItem => {
                    if (renderedItem.getAttribute('res-rendered') !== 'true') return;
                    const idx = renderedItem.getAttribute('res-index');
                    const instance = idx !== null && idx !== undefined ? bound[Number(idx)] : bound;
                    this._ownDescendants(renderedItem, '[res-display]').forEach(conditionalElement => {
                        this._evaluateDisplayCondition(conditionalElement, instance, conditionalElement.getAttribute('res-display'), variableName);
                    });
                });
            } else {
                this._boundAs(variableName).forEach(contextElement => {
                    this._ownDescendants(contextElement, '[res-display]').forEach(conditionalElement => {
                        this._evaluateDisplayCondition(conditionalElement, bound, conditionalElement.getAttribute('res-display'), variableName);
                    });
                });
            }
        }

        updateStylesFor(variableName) {
            this._mentionValues('res-style', variableName, (element, value) => this._applyStyleClasses(element, value));
        }

        updateAttrsFor(variableName) {
            this._mentionValues('res-attr', variableName, (element, value) => this._applyAttrs(element, value));
        }

        _mentionValues(attribute, variableName, apply) {
            this._mentioning(attribute, variableName).forEach(element => {
                const source = element.getAttribute(attribute);
                try {
                    const { path, item, template } = this._contextOf(element);
                    if (template) return;
                    apply(element, this._valueFor(source, item, this._aliasOf(path)));
                } catch (e) {
                    console.error(`Error evaluating ${attribute.slice(4)} for ${variableName}: ${source}`, e);
                }
            });
            this._objectMarkup(variableName, attribute).forEach(({ element, owner, path }) => {
                const source = element.getAttribute(attribute);
                if (this._mentions(source, variableName)) return;
                try {
                    apply(element, this._valueFor(source, owner, this._aliasOf(path)));
                } catch (e) {
                    console.error(`Error evaluating ${attribute.slice(4)} for ${variableName}: ${source}`, e);
                }
            });
        }

        _objectMarkup(variableName, attribute) {
            const inside = [];
            if (!isObject(this.data[variableName]) || Array.isArray(this.data[variableName])) return inside;
            this._boundTo(variableName).forEach(contextElement => {
                if (contextElement.hasAttribute('res-rendered')) return;
                const path = contextElement.getAttribute('res');
                const owner = this._getByPath(path);
                if (!isObject(owner) || Array.isArray(owner)) return;
                if (contextElement.hasAttribute(attribute)) inside.push({ element: contextElement, owner, path });
                this._ownDescendants(contextElement, `[${attribute}]`).forEach(element => inside.push({ element, owner, path }));
            });
            return inside;
        }

        addCallback(variableName, method, options) {
            if (!this.callbacks[variableName]) {
                this.callbacks[variableName] = [];
            }
            const debounceMs = options ? Number(options.debounce) : 0;
            const listener = debounceMs > 0 ? this._debounced(method, debounceMs) : method;
            this.callbacks[variableName].push(listener);
            return () => {
                if (listener.cancel) listener.cancel();
                const list = this.callbacks[variableName];
                const at = list ? list.indexOf(listener) : -1;
                if (at >= 0) list.splice(at, 1);
            };
        }
        _debounced(method, delayMs) {
            let timer = null;
            const listener = (value, item, action) => {
                if (timer) clearTimeout(timer);
                timer = setTimeout(() => {
                    timer = null;
                    try { method(value, item, action); }
                    catch (e) { console.error('Resonant: debounced callback error', e); }
                }, delayMs);
            };
            listener.cancel = () => {
                if (timer) clearTimeout(timer);
                timer = null;
            };
            return listener;
        }

        registerTemplate(name, source) {
            if (source && typeof source === 'object' && (source.tagName || source.nodeType)) {
                this._keepTemplate(name, source);
                return this;
            }
            const shared = this._sharedRoot(String(source).trim());
            if (!shared) { console.warn('Resonant: registerTemplate("' + name + '") has no root element'); return this; }
            Object.defineProperty(this._templates, name, {
                configurable: true,
                enumerable: true,
                get: () => this._keepTemplate(name, shared.cloneNode(true)),
            });
            return this;
        }

        _keepTemplate(name, root) {
            Object.defineProperty(this._templates, name, { configurable: true, enumerable: true, writable: true, value: root });
            return root;
        }

        _sharedRoot(html) {
            if (TEMPLATE_ROOTS.has(html)) return TEMPLATE_ROOTS.get(html);
            if (TEMPLATE_ROOTS.size >= 5000) TEMPLATE_ROOTS.clear();
            const root = this._parsedRoot(html);
            TEMPLATE_ROOTS.set(html, root);
            return root;
        }

        _parsedRoot(html) {
            if (TABLE_PART.test(html)) {
                const kept = document.createElement('template');
                kept.innerHTML = html;
                const root = kept.content && kept.content.firstElementChild;
                if (root) return root;
            }
            const holder = document.createElement('div');
            holder.innerHTML = html;
            return holder.firstElementChild || (holder.children && holder.children[0]) || null;
        }

        _attrEntries(el) {
            const at = el && el.attributes;
            if (!at) return [];
            if (typeof at.length === 'number') return Array.from(at).map(a => [a.name, a.value]);
            return Object.keys(at).map(k => [k, at[k]]);
        }

        handler(name, fn) {
            if (typeof fn === 'function') this._handlers[name] = fn;
            return this;
        }

        transform(name, fn) {
            if (typeof fn === 'function') this._transforms[name] = fn;
            return this;
        }
        _resolveFormat(name) {
            if (typeof this._transforms[name] === 'function') return this._transforms[name];
            return (typeof window[name] === 'function') ? window[name] : null;
        }

        _writeValue(el, value, variableName, item, meta) {
            const fmtName = el.getAttribute && el.getAttribute('res-format');
            const fmt = fmtName ? this._resolveFormat(fmtName) : null;
            if (fmt) { this._setContent(el, String(fmt(value, item) ?? ''), true); return; }
            const named = variableName ? this._formatters[variableName] : null;
            if (named) {
                const html = named(value ?? '', meta || { done: true });
                if (meta && typeof meta.patch === 'function') { meta.patch(el, html); this._rememberHtml(el, html); }
                else this._setContent(el, html, true);
                return;
            }
            this._setContent(el, value ?? '', el.hasAttribute('res-html'));
        }

        _setContent(el, content, asHtml) {
            if (asHtml) {
                if (this._holdsHtml(el, content)) return;
                el.innerHTML = content;
                this._rememberHtml(el, content);
            } else {
                this._setText(el, String(content));
            }
        }

        _setText(el, text) {
            const first = el.firstChild;
            if (first === undefined) {
                if (el.textContent !== text) el.textContent = text;
            } else if (first && first === el.lastChild && first.nodeType === 3 && text !== '') {
                if (first.nodeValue !== text) first.nodeValue = text;
            } else if (first || text !== '') {
                el.textContent = text;
            }
        }

        _rememberHtml(el, html) {
            el.__res_html = html;
            el.__res_first = el.firstChild;
            el.__res_last = el.lastChild;
        }
        _holdsHtml(el, html) {
            return el.__res_html === html && el.firstChild === el.__res_first && el.lastChild === el.__res_last;
        }

        _resolveHandler(attrValue, overrides) {
            if (attrValue.slice(0, 4) === 'res.') {
                const key = attrValue.slice(4);
                if (overrides && overrides[key] && typeof window[overrides[key]] === 'function') return window[overrides[key]];
                if (typeof this._handlers[key] === 'function') return this._handlers[key];
                return null;
            }
            return (typeof window[attrValue] === 'function') ? window[attrValue] : null;
        }

        processIncludes(rootEl) { this._processIncludes(rootEl); return this; }
        _processIncludes(rootEl) {
            const host = rootEl || this.config.rootElement;
            if (!host || !host.querySelectorAll) return;
            Array.from(host.querySelectorAll('[res-include]')).forEach((el) => {
                const name = el.getAttribute('res-include');
                const tpl = this._templates[name];
                if (!tpl) { console.warn('Resonant: res-include template not found:', name); return; }
                const node = tpl.cloneNode(true);
                const overrides = {};
                for (const [aName, aVal] of this._attrEntries(el)) {
                    if (aName.slice(0, 7) === 'res-on:') overrides[aName.slice(7)] = aVal;
                }
                let instance = null, ctxPath = null;
                const ctxEl = el.parentElement && el.parentElement.closest('[res]');
                if (ctxEl) { ctxPath = ctxEl.getAttribute('res'); try { instance = this._getByPath(ctxPath); } catch (_) {} }
                el.replaceWith(node);
                this._handleDisplayElements(node, instance, ctxPath);
                this._bindEvents(node, instance, null, overrides);
                if (instance && isObject(instance)) this._renderOwnProperties(node, instance, ctxPath);
            });
        }

        format(variableName, fn) {
            if (typeof fn !== 'function') {
                console.warn('Resonant: format() expects a function for', variableName);
                return this;
            }
            this._formatters[variableName] = fn;
            this.updateElement(variableName);
            return this;
        }

        stream(variableName, opts = {}) {
            if (variableName.indexOf('.') !== -1) {
                console.warn('Resonant: stream() targets a top-level scalar; got', variableName);
            }
            const throttle = Number(opts.throttle) || 0;
            const preserveSelection = opts.preserveSelection !== false;
            const patch = typeof opts.patch === 'function' ? opts.patch : null;
            const st = this._streams[variableName] = {
                raw: String(this.data[variableName] ?? ''),
                throttle, preserveSelection, patch, timer: null,
            };
            const schedule = () => {
                if (st.timer) return;
                st.timer = setTimeout(() => { st.timer = null; this._flushStream(variableName); }, throttle);
            };
            const commit = (raw) => { st.raw = raw; this.data[variableName] = raw; };
            return {
                write: (chunk) => { commit(st.raw + String(chunk ?? '')); schedule(); return this; },
                rewind: (n) => { commit(st.raw.slice(0, -Math.max(0, n | 0) || st.raw.length)); schedule(); return this; },
                end: () => { this._endStream(variableName, true); return this; },
                fail: (err) => { this._endStream(variableName, false, err); return this; },
            };
        }

        _flushStream(variableName, final = false) {
            const st = this._streams[variableName];
            const raw = (st ? st.raw : this.data[variableName]) ?? '';
            const elements = this._boundAs(variableName);
            if (!final && st && st.preserveSelection && typeof window !== 'undefined' && window.getSelection) {
                const sel = window.getSelection();
                if (sel && !sel.isCollapsed && sel.anchorNode) {
                    for (const el of elements) {
                        if (el.contains(sel.anchorNode)) {
                            if (!st.timer) st.timer = setTimeout(() => { st.timer = null; this._flushStream(variableName); }, st.throttle || 16);
                            return;
                        }
                    }
                }
            }
            elements.forEach(el => {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') { el.value = raw; return; }
                this._writeValue(el, raw, variableName, null, { done: final, patch: st ? st.patch : null });
            });
        }

        _endStream(variableName, ok, err) {
            const st = this._streams[variableName];
            if (st && st.timer) { clearTimeout(st.timer); st.timer = null; }
            if (st) this.data[variableName] = st.raw;
            this._flushStream(variableName, true);
            delete this._streams[variableName];
            if (err) console.error('Resonant: stream failed for', variableName, err);
            this._queueUpdate(variableName, ok ? 'modified' : 'error', this.data[variableName]);
        }

        bindByCssSelector(variableName, cssSelector) {
            if (!this.cssSelectorBindings[variableName]) {
                this.cssSelectorBindings[variableName] = new Set();
            }
            this.cssSelectorBindings[variableName].add(cssSelector);
            this._updateCssSelectorBindings(variableName);
        }

        _updateCssSelectorBindings(variableName) {
            const selectors = this.cssSelectorBindings[variableName];
            if (!selectors || selectors.size === 0) return;
            const value = this.data[variableName];
            const displayValue = (value === null || value === undefined)
                ? ''
                : (isObject(value) || Array.isArray(value))
                    ? JSON.stringify(value)
                    : String(value);
            selectors.forEach(selector => {
                try {
                    const elements = this.config.rootElement.querySelectorAll(selector);
                    elements.forEach(el => {
                        const tag = el.tagName;
                        if (tag === 'INPUT' || tag === 'TEXTAREA') {
                            el.value = displayValue;
                        } else {
                            this._writeValue(el, displayValue, null);
                        }
                    });
                } catch (_) {}
            });
        }
    }

    window.Resonant = Resonant;
    window.ObservableArray = ObservableArray;
})();