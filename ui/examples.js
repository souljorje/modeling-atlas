'use strict';
const $ = (id) => document.getElementById(id);
const txt = (id, value) => {
    $(id).textContent = value;
};
const width = (id, percent) => {
    $(id).style.width = `${Math.max(0, Math.min(100, percent))}%`;
};
const number = (id) => {
    const el = $(id),
        n = el.tagName === 'SELECT' ? Number(el.value) : el.valueAsNumber;
    return Number.isInteger(n) && el.checkValidity() ? n : null;
};
function listen(ids, fn) {
    for (const id of ids) $(id).addEventListener('input', fn);
}
function log(id, message) {
    const node = document.createElement('div');
    node.textContent = message;
    $(id).prepend(node);
}
function clearLog(id) {
    $(id).replaceChildren();
}
function selectChoice(id, callback) {
    $(id).addEventListener('click', (ev) => {
        const button = ev.target.closest('button[data-value]');
        if (!button) return;
        for (const b of $(id).querySelectorAll('button'))
            b.setAttribute('aria-pressed', String(b === button));
        callback(button.dataset.value);
    });
}
// Theme is stored locally when the browser allows it; no application data is transmitted.
let theme = 'system';
try {
    const saved = localStorage.getItem('modeling-atlas-theme');
    if (['light', 'dark', 'system'].includes(saved)) theme = saved;
} catch {}
document.documentElement.dataset.theme = theme;
$('theme').value = theme;
$('theme').addEventListener('change', () => {
    theme = $('theme').value;
    document.documentElement.dataset.theme = theme;
    try {
        localStorage.setItem('modeling-atlas-theme', theme);
    } catch {}
});
// Search and navigation are initialized by the shared interface script.
// Warehouse transfer: one deterministic action, atomic update of two stock levels.
const fridgeCapacity = Number($('fridge-capacity').textContent);
let stockA = 30,
    stockB = 20;
function warehouse() {
    const q = number('wh-qty'),
        goal = number('wh-goal');
    const valid = Cafe.transferAllowed(stockA, stockB, q, fridgeCapacity);
    txt('wh-a', stockA);
    txt('wh-b', stockB);
    width('wh-a-bar', stockA);
    width('wh-b-bar', (stockB / fridgeCapacity) * 100);
    txt('wh-query', `${stockA} in A · ${stockB} in B · ${stockA + stockB} total.`);
    txt(
        'wh-validation',
        q === null
            ? 'Choose a transfer quantity.'
            : q > stockA
              ? 'Not permitted: insufficient source inventory.'
              : stockB + q > fridgeCapacity
                ? 'Not permitted: destination capacity exceeded.'
                : 'Permitted: both stock and capacity conditions hold.',
    );
    txt(
        'wh-simulation',
        valid
            ? `A would hold ${stockA - q}; B would hold ${stockB + q}.`
            : 'No valid resulting state for this proposed transfer.',
    );
    const delta = goal === null ? null : stockA - goal;
    txt(
        'wh-planning',
        delta === null
            ? 'Choose a stock goal.'
            : delta === 0
              ? 'Goal is already achieved.'
              : delta < 0
                ? 'The goal requires adding stock to A; this model only supports transfers from A to B.'
                : stockB + delta > fridgeCapacity
                  ? 'No feasible plan using this action: B cannot hold the required quantity.'
                  : `Transfer ${delta} from A to B to meet the goal.`,
    );
    txt(
        'wh-post',
        valid
            ? `Total remains ${stockA + stockB}; both capacity bounds are preserved.`
            : 'Postconditions are not evaluated for a blocked action.',
    );
    $('wh-execute').disabled = !valid;
}
listen(['wh-qty', 'wh-goal'], warehouse);
$('wh-execute').addEventListener('click', () => {
    const q = number('wh-qty');
    if (!Cafe.transferAllowed(stockA, stockB, q, fridgeCapacity)) return;
    stockA -= q;
    stockB += q;
    log('wh-events', `ProductTransferred · ${q} cartons · A=${stockA}, B=${stockB}`);
    warehouse();
});
$('wh-reset').addEventListener('click', () => {
    stockA = 30;
    stockB = 20;
    $('wh-qty').value = 10;
    $('wh-goal').value = 5;
    clearLog('wh-events');
    warehouse();
});
// Batch model, shared policy across several demonstrations.
let batchState = 'Pending';
let projection = 'canonical';
function batch() {
    const r = number('batch-required'),
        a = number('batch-approvals'),
        ok = r !== null && a !== null,
        eligible = ok && a >= r,
        invalid = ok && batchState === 'Released' && !eligible;
    txt('batch-state', batchState);
    txt(
        'batch-query',
        ok
            ? `Approvals recorded · ${a} of ${r} required.`
            : 'Choose the required and recorded approval counts.',
    );
    txt(
        'batch-infer',
        ok
            ? eligible
                ? 'Eligible for release under this policy.'
                : 'Not eligible for release under this policy.'
            : 'Unknown until values are valid.',
    );
    txt(
        'batch-validate',
        !ok
            ? 'Cannot evaluate the invariant with invalid inputs.'
            : invalid
              ? 'Violation: the released state fails the current policy.'
              : batchState === 'Released'
                ? 'Valid: the released batch meets the approval requirement.'
                : `Valid: a ${batchState.toLowerCase()} batch need not yet satisfy the release condition.`,
    );
    txt(
        'batch-simulate',
        !ok
            ? 'Cannot simulate invalid inputs.'
            : batchState === 'Released'
              ? 'Already released; no new release transition.'
              : eligible
                ? 'A release would produce a valid released state.'
                : 'Release would violate the invariant; transition blocked.',
    );
    txt(
        'batch-plan',
        !ok
            ? 'Cannot plan with invalid inputs.'
            : eligible
              ? batchState === 'Released'
                  ? 'Release goal already satisfied.'
                  : 'Release is available, subject to authorization.'
              : invalid
                ? `Obtain ${r - a} additional independent approval${r - a === 1 ? '' : 's'}, or place batch on hold.`
                : `Obtain ${r - a} additional independent approval${r - a === 1 ? '' : 's'} before release.`,
    );
    txt(
        'batch-reconcile',
        !ok
            ? 'Await valid observations and policy.'
            : invalid
              ? 'Drift detected. Place on hold pending resolution.'
              : 'No correction required by this rule.',
    );
    $('batch-release').disabled = !eligible || batchState === 'Released';
    $('batch-hold').disabled = batchState !== 'Released';
    updateChecker();
    updateProjection();
    updateDiff();
}
listen(['batch-required', 'batch-approvals'], batch);
$('batch-release').addEventListener('click', () => {
    const r = number('batch-required'),
        a = number('batch-approvals');
    if (r === null || a === null || a < r || batchState === 'Released') return;
    batchState = 'Released';
    log('batch-events', `BatchReleased · ${a} distinct approvals · policy requires ${r}`);
    batch();
});
$('batch-hold').addEventListener('click', () => {
    if (batchState !== 'Released') return;
    batchState = 'Held';
    log('batch-events', 'BatchPlacedOnHold · corrective action');
    batch();
});
$('batch-reset').addEventListener('click', () => {
    batchState = 'Pending';
    $('batch-required').value = 2;
    $('batch-approvals').value = 1;
    clearLog('batch-events');
    batch();
});
function updateChecker() {
    const r = number('batch-required');
    txt('checker-required', r ?? '—');
    $('checker-states').replaceChildren();
    if (r === null) {
        txt('checker-result', 'Enter a valid policy threshold.');
        txt('checker-detail', '');
        return;
    }
    const guard = $('checker-guard').checked;
    const start = { status: 'Pending', a: 0, path: ['Pending (0)'] };
    const queue = [start],
        seen = new Set(),
        states = [];
    let counter = null;
    while (queue.length) {
        const s = queue.shift(),
            key = `${s.status}/${s.a}`;
        if (seen.has(key)) continue;
        seen.add(key);
        states.push(s);
        if (s.status === 'Released' && s.a < r && !counter) counter = s.path;
        if (s.status === 'Pending') {
            if (s.a < r)
                queue.push({
                    status: 'Pending',
                    a: s.a + 1,
                    path: [...s.path, `Pending (${s.a + 1})`],
                });
            if (!guard || s.a >= r)
                queue.push({ status: 'Released', a: s.a, path: [...s.path, `Released (${s.a})`] });
        }
    }
    for (const s of states) {
        const n = document.createElement('span');
        n.textContent = `${s.status} · ${s.a}`;
        if (s.status === 'Released' && s.a < r) {
            n.className = 'bad';
            n.setAttribute('aria-label', `${n.textContent}, unsafe`);
            n.textContent += ' !';
        }
        $('checker-states').append(n);
    }
    txt(
        'checker-result',
        counter ? 'Counterexample found.' : 'Safety property holds in this finite model.',
    );
    txt(
        'checker-detail',
        counter
            ? counter.join(' → ') + ` · ${states.length} reachable states.`
            : `Explored all ${states.length} reachable states. None has a released batch below the threshold.`,
    );
}
$('checker-guard').addEventListener('input', updateChecker);
function updateProjection() {
    const r = number('batch-required');
    txt('project-required', r ?? '—');
    if (r === null) {
        txt('projection-output', 'Enter a valid policy threshold in the batch model.');
        return;
    }
    const views = {
        canonical: `Batch:\n  identity: batchId\n  properties:\n    state: Pending | Released | Held\n    distinctApprovals: integer >= 0\n  constraints:\n    Released implies distinctApprovals >= ${r}\n  actions: Release, Hold`,
        schema: JSON.stringify(
            {
                type: 'object',
                required: ['batchId', 'state', 'distinctApprovals'],
                properties: {
                    batchId: { type: 'string' },
                    state: { enum: ['Pending', 'Released', 'Held'] },
                    distinctApprovals: { type: 'integer', minimum: 0 },
                },
            },
            null,
            2,
        ),
        policy: `For every batch b:\n  b.state = Released\n    implies b.distinctApprovals >= ${r}\n\nEligibility(b) := b.distinctApprovals >= ${r}`,
        action: `Action: Release(batch)\n  pre: state in {Pending, Held}\n  pre: distinctApprovals >= ${r}\n  pre: caller authorized\n  effect: state := Released\n  post: distinctApprovals unchanged\n  post: release invariant holds\n  emits: BatchReleased`,
    };
    txt('projection-output', views[projection]);
}
selectChoice('projection-choices', (v) => {
    projection = v;
    updateProjection();
});
function updateDiff() {
    const r = number('batch-required');
    txt('diff-required', r ?? '—');
    $('diff-rows').replaceChildren();
    if (r === null) {
        txt('diff-summary', 'Enter a valid policy threshold.');
        return;
    }
    let changed = 0;
    for (let a = 0; a <= 5; a++) {
        const old = a >= 2,
            now = a >= r;
        changed += Number(old !== now);
        const tr = document.createElement('tr');
        for (const t of [
            a,
            old ? 'Eligible' : 'Not eligible',
            now ? 'Eligible' : 'Not eligible',
            old === now ? '—' : now ? 'Newly eligible' : 'Newly ineligible',
        ]) {
            const td = document.createElement('td');
            td.textContent = t;
            tr.append(td);
        }
        $('diff-rows').append(tr);
    }
    txt(
        'diff-summary',
        changed
            ? `${changed} of the six illustrated approval counts change eligibility.`
            : 'No semantic difference for the illustrated counts.',
    );
}
// Temporal knowledge: valid time and recorded-by time are independently selectable.
function timeExample() {
    const valid = Number($('valid-time').value),
        record = Number($('record-time').value);
    $('valid-marker').style.left = `${(valid / 120) * 100}%`;
    $('record-marker').style.left = `${(record / 120) * 100}%`;
    if (valid < 55) {
        txt(
            'time-result',
            'The earlier operational observation is the latest available evidence for that time.',
        );
    } else if (record >= 67) {
        txt('time-result', 'The recorded fault was valid at the requested time.');
    } else {
        txt('time-result', 'The fault was not yet known. Actual operating state is uncertain.');
    }
}
listen(['valid-time', 'record-time'], timeExample);
function inference() {
    const evidence = $('infer-evidence').value,
        world = $('infer-world').value;
    if (evidence === 'press') {
        txt('infer-result', 'M-12 is equipment.');
        txt(
            'infer-explanation',
            'By specialization, Espresso machine implies Machine, and Machine implies Equipment. Both reasoning policies derive this conclusion.',
        );
    } else if (world === 'open') {
        txt('infer-result', 'Unknown whether M-12 is equipment.');
        txt(
            'infer-explanation',
            'No relevant assertion establishes or refutes the conclusion. Missing information is not falsity.',
        );
    } else {
        txt('infer-result', 'Not treated as equipment in this closed-world scope.');
        txt(
            'infer-explanation',
            'The chosen policy treats the unestablished proposition as false within this scope, not necessarily in physical reality.',
        );
    }
}
listen(['infer-evidence', 'infer-world'], inference);
function schedule() {
    const rate = number('sched-rate'),
        hours = number('sched-hours'),
        goal = number('sched-goal');
    if ([rate, hours, goal].includes(null)) {
        txt('sched-capacity', '—');
        txt('sched-demand', '—');
        width('sched-capacity-bar', 0);
        width('sched-demand-bar', 0);
        txt('sched-result', 'Choose the capacity and demand values.');
        txt('sched-plan', '');
        return;
    }
    const capacity = rate * hours,
        max = Math.max(capacity, goal);
    txt('sched-capacity', capacity);
    txt('sched-demand', goal);
    width('sched-capacity-bar', (capacity / max) * 100);
    width('sched-demand-bar', (goal / max) * 100);
    txt(
        'sched-result',
        capacity >= goal
            ? `Feasible under these assumptions · ${capacity - goal} spare capacity.`
            : `Shortfall of ${goal - capacity} drinks.`,
    );
    const need = goal / rate;
    txt(
        'sched-plan',
        capacity >= goal
            ? `Earliest completion in approximately ${need.toFixed(2)} operating hours at the specified rate.`
            : `At this rate, approximately ${need.toFixed(2)} hours are needed. Add about ${(need - hours).toFixed(2)} hours or change the staff or equipment.`,
    );
}
listen(['sched-rate', 'sched-hours', 'sched-goal'], schedule);
const coordNode = (x, y, w, label) =>
    `<rect x="${x}" y="${y}" width="${w}" height="48" rx="3" class="svg-node"/><text x="${x + w / 2}" y="${y + 29}" class="svg-text" text-anchor="middle">${label}</text>`;
function coordination() {
    const mode = $('coord-mode').value;
    let content, description;
    if (mode === 'orchestration') {
        content =
            coordNode(275, 4, 230, 'Coordinator') +
            coordNode(10, 118, 210, 'Preparation') +
            coordNode(285, 118, 210, 'Quality check') +
            coordNode(560, 118, 210, 'Serving') +
            '<path class="svg-line" d="M390 52 V80 H115 V118 M390 80 V118 M390 80 H665 V118"/><text class="svg-small" x="390" y="72" text-anchor="middle">Assign and observe work</text>';
        description =
            'A designated coordinator advances the process when the required results arrive. It may exchange commands, events or both.';
    } else {
        content =
            coordNode(10, 72, 200, 'Preparation') +
            coordNode(290, 72, 200, 'Quality check') +
            coordNode(570, 72, 200, 'Serving') +
            '<path class="svg-line" d="M210 96 H290 M280 90 L290 96 L280 102 M490 96 H570 M560 90 L570 96 L560 102"/><text class="svg-small" x="250" y="61" text-anchor="middle">Prepared</text><text class="svg-small" x="530" y="61" text-anchor="middle">Released</text>';
        description =
            'Each participant reacts to agreed interactions. The checker responds to preparation; counter staff act after release. No single workflow controller directs the entire process.';
    }
    $('coord-diagram').innerHTML =
        `<svg viewBox="0 0 780 180" role="img" aria-label="${mode} diagram">${content}</svg>`;
    txt('coord-text', description);
}
$('coord-mode').addEventListener('input', coordination);
warehouse();
batch();
timeExample();
inference();
schedule();
coordination();

(() => {
    'use strict';
    const get = (id) => document.getElementById(id);
    const controls = [...document.querySelectorAll('.inline-num')];
    const setText = (id, value) => {
        const el = get(id);
        if (el && el.textContent !== value) el.textContent = value;
    };
    function inputFeedback(input) {
        const valid = input.value !== '' && input.checkValidity();
        input.setAttribute('aria-invalid', String(!valid));
        return valid;
    }
    function refreshHints(action) {
        for (const input of controls) inputFeedback(input);
        const q = number('wh-qty'),
            goal = number('wh-goal');
        const blocked = get('wh-execute').disabled;
        get('wh-hint').dataset.state = blocked ? 'blocked' : 'ok';
        let transfer;
        if (q === null) transfer = 'Choose a transfer quantity.';
        else if (q > stockA)
            transfer = `Pantry A has ${stockA} cartons. Choose a smaller transfer or reset the example.`;
        else if (stockB + q > fridgeCapacity)
            transfer = 'That transfer exceeds B’s capacity. Reduce the quantity.';
        else transfer = `The next transfer would leave ${stockA - q} in A and ${stockB + q} in B.`;
        if (action === 'wh-execute')
            transfer = `Transferred. A now holds ${stockA}; B holds ${stockB}. ${transfer}`;
        if (action === 'wh-reset') transfer = `Reset to 30 in A and 20 in B. ${transfer}`;
        setText('wh-hint', transfer);
        setText(
            'wh-note',
            goal === null
                ? 'Choose a stock goal.'
                : goal === stockA
                  ? 'Your goal is met. The two storage areas still hold 50 cartons in total.'
                  : get('wh-planning').textContent + ' Total stock stays at 50.',
        );
        const required = number('batch-required'),
            approvals = number('batch-approvals');
        const valid = required !== null && approvals !== null;
        const needed = valid ? required - approvals : null;
        const drift = valid && needed > 0 && batchState === 'Released';
        get('batch-hint').dataset.state = !valid || needed > 0 ? 'blocked' : 'ok';
        let result;
        if (!valid) result = 'Choose the required and recorded approval counts.';
        else if (drift)
            result = `Policy drift: this released batch needs ${needed} more approval${needed === 1 ? '' : 's'}. Place it on hold or record the missing approvals.`;
        else if (needed > 0)
            result = `${needed} more independent approval${needed === 1 ? ' is' : 's are'} needed before release.`;
        else if (batchState === 'Released')
            result = 'Released. The batch satisfies the current approval rule.';
        else result = 'Ready to release. All required approvals are recorded.';
        if (action === 'batch-hold') result = 'Placed on hold. ' + result;
        setText('batch-hint', result);
        setText(
            'batch-note',
            !valid
                ? 'A result appears when both counts are valid.'
                : drift
                  ? 'The state is still Released until you take a corrective action.'
                  : batchState === 'Held'
                    ? 'The batch is held while the release conditions are reviewed.'
                    : batchState === 'Pending'
                      ? 'Pending is a valid state, even before release is available.'
                      : 'Changing the rule updates validation, verification and projections throughout this page.',
        );
    }
    for (const input of controls) {
        input.addEventListener('input', () => inputFeedback(input));
    }
    for (const id of ['warehouse-demo', 'batch-demo']) {
        const lab = get(id);
        lab.addEventListener('input', () => refreshHints());
        lab.addEventListener('click', (event) => {
            const button = event.target.closest('button');
            if (button && !button.hasAttribute('data-scenario')) refreshHints(button.id);
        });
    }
    // Scenario controls update the same model used by the examples on the page.
    document.querySelectorAll('[data-scenario]').forEach((button) =>
        button.addEventListener('click', () => {
            const scenario = button.dataset.scenario;
            if (scenario.startsWith('wh-')) {
                get('wh-reset').click();
                if (scenario === 'wh-blocked') get('wh-qty').value = '40';
                if (scenario === 'wh-full') get('wh-qty').value = '28';
                if (scenario === 'wh-ready') get('wh-qty').value = '25';
                warehouse();
            } else {
                get('batch-reset').click();
                if (scenario === 'batch-ready') get('batch-approvals').value = '2';
                if (scenario === 'batch-drift') {
                    get('batch-approvals').value = '2';
                    batch();
                    get('batch-release').click();
                    get('batch-required').value = '3';
                }
                batch();
            }
            refreshHints();
        }),
    );
    // Result phrases carry status; color alone is never required.
    for (const node of document.querySelectorAll('.results-summary')) {
        node.setAttribute('role', 'status');
        node.setAttribute('aria-atomic', 'true');
    }
    refreshHints();
})();

// Native selects, ranges and switches: no typing is required in model exercises.
(() => {
    const refresh = () =>
        document.querySelectorAll('output[data-range-for]').forEach((out) => {
            const el = document.getElementById(out.dataset.rangeFor);
            if (!el) return;
            out.value = el.value;
            out.textContent = el.value;
        });
    document.addEventListener('input', refresh);
    document.addEventListener('change', refresh);
    document.addEventListener('click', refresh);
    window.addEventListener('pageshow', refresh);
    refresh();
})();
