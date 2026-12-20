const guideQuiz = {
    'see-the-system': {
        correct: 0,
        explain:
            'The model should include the distinctions relevant to the question. More detail is not necessarily more fidelity for a particular purpose.',
    },
    'describe-the-system': {
        correct: 1,
        explain:
            'A capability and its contract can be independent of their realization, provided the replacement fulfills the same obligations.',
    },
    'define-the-language': {
        correct: 2,
        explain:
            'The metamodel defines the available constructs. Adding a relation kind at this level is different from recording a new relation between two instances.',
    },
    'model-change': {
        correct: 0,
        explain:
            'A postcondition is a guarantee about the state after successful completion. Enough source stock is a precondition; “Transfer 10 cartons” is a command.',
    },
    'know-the-system': {
        correct: 2,
        explain:
            'The absence of a statement is not evidence of its negation under open-world semantics.',
    },
    'operate-on-models': {
        correct: 2,
        explain:
            'The invariant restricts released batches. An action’s precondition can be unsatisfied while the current state remains valid.',
    },
    'define-once': {
        correct: 1,
        explain:
            'Different targets have different expressive power. A valid structural projection can omit behavior or constraints.',
    },
    'realize-the-model': {
        correct: 1,
        explain:
            'Reconciliation is a feedback mechanism. It depends on observations and available corrective actions rather than a one-time transformation.',
    },
    'evolve-the-model': {
        correct: 2,
        explain:
            'Validity and authorization are independent. A valid proposal is not necessarily an authorized change.',
    },
    'bring-it-together': {
        correct: 0,
        explain:
            'An incremental vertical slice reveals how purpose, structure, behavior, evidence and realization connect without requiring an exhaustive organization model.',
    },
};

const guideIds = Object.keys(guideQuiz);
const progressKey = 'modeling-atlas-learning-v1';
const guideWrongAnswers = {
    'see-the-system': {
        1: 'Branding does not explain where orders wait. Follow orders, capacities and queues to investigate delays.',
        2: 'A list of machine screws adds detail without identifying what slows down orders. Choose the distinctions relevant to the bottleneck question.',
    },
    'describe-the-system': {
        0: 'The performer changes. The ability to prepare a drink and the recipe contract can remain the same.',
        2: 'The new machine is a different performer. Shared capability does not require shared identity; it requires fulfilling the same contract.',
    },
    'define-the-language': {
        0: 'Moving a label changes notation. Adding a new available kind of relationship changes what the modeling language can express.',
        1: 'A new relationship between two machines changes model data. A new kind of relationship available to all domain models changes the metamodel.',
    },
    'model-change': {
        1: '“Transfer 10 cartons” is a command: a request to act. A postcondition states what must hold after successful execution.',
        2: 'Enough source stock is a precondition, checked before execution. A postcondition describes a guarantee about the resulting state.',
    },
    'know-the-system': {
        0: 'No result does not establish a failed inspection. Under an open-world assumption, missing information leaves the result unknown unless other evidence resolves it.',
        1: 'No result does not establish a passed inspection either. Missing evidence is not a positive result.',
    },
    'operate-on-models': {
        0: 'A proposed release can be blocked while the pending state remains valid. Simulation of an action and validation of the current state answer different questions.',
        1: 'The rule applies to released batches. It permits a pending batch to collect approvals before release becomes available.',
    },
    'define-once': {
        0: 'The schema can still check property types. Its limitation is that it cannot establish the omitted release invariant on its own.',
        2: 'Matching names do not guarantee matching meaning. If the invariant is absent, structural information is preserved but some semantics are lost.',
    },
    'realize-the-model': {
        0: 'Generating an executable is compilation. Reconciliation uses observations and corrective actions in an ongoing feedback loop.',
        2: 'Observed state says what is measured; desired state says what should hold. Reconciliation needs that distinction to detect drift.',
    },
    'evolve-the-model': {
        0: "The notation does not confer authority. The actor and the organization's change policy determine who can adopt a new rule.",
        1: 'Consistency establishes that the proposal can make sense under its assumptions. It does not establish permission to change the governing policy.',
    },
    'bring-it-together': {
        1: 'A database view omits intent, behavior, evidence and authority. A vertical slice connects those perspectives around one meaningful capability.',
        2: 'An exhaustive model can grow faster than understanding. A useful capability gives the initial model a purpose and a manageable boundary.',
    },
};
let guideStorageAvailable = true;
let guideResetSnapshot = null;
const emptyGuideProgress = () => ({ version: 2, passed: [], done: [], answers: {} });
function normalizeGuideProgress(raw) {
    const next = emptyGuideProgress();
    if (!raw || typeof raw !== 'object') return next;
    const ids = (value) =>
        Array.isArray(value) ? [...new Set(value.filter((id) => guideIds.includes(id)))] : [];
    next.passed = ids(raw.passed);
    // Completion is self-assessed. It is deliberately independent of a quiz.
    next.done = ids(raw.done);
    const answers = raw.answers && typeof raw.answers === 'object' ? raw.answers : {};
    for (const id of guideIds) {
        const answer = answers[id];
        const options = $(id).querySelectorAll('.quiz-option input');
        if (answer && typeof answer === 'object') {
            const selected =
                Number.isInteger(answer.selected) &&
                [...options].some((option) => Number(option.value) === answer.selected)
                    ? answer.selected
                    : null;
            next.answers[id] = {
                selected,
                checked: selected !== null && answer.checked === true,
                revealed: answer.revealed === true,
            };
        } else if (next.passed.includes(id)) {
            // Migrate the previous edition's successful checks to visible answers.
            next.answers[id] = { selected: guideQuiz[id].correct, checked: true, revealed: false };
        }
    }
    return next;
}
let progress = emptyGuideProgress();
try {
    progress = normalizeGuideProgress(JSON.parse(localStorage.getItem(progressKey) || 'null'));
} catch {
    // Broken persisted JSON is recoverable; a denied storage API is session-only.
    try {
        localStorage.getItem(progressKey);
    } catch {
        guideStorageAvailable = false;
    }
}
function guideStorageMessage() {
    const note = $('guide-storage-note');
    if (note)
        note.textContent = guideStorageAvailable
            ? 'Mark chapters complete at your own pace. Knowledge checks are optional. Progress is saved in this browser.'
            : 'Mark chapters complete at your own pace. Knowledge checks are optional. Progress lasts for this visit only.';
}
function persistGuide() {
    try {
        localStorage.setItem(progressKey, JSON.stringify(progress));
        guideStorageAvailable = true;
    } catch {
        guideStorageAvailable = false;
    }
    guideStorageMessage();
}
function hasGuideProgress() {
    return (
        progress.done.length ||
        progress.passed.length ||
        Object.values(progress.answers).some((a) => a.selected !== null || a.revealed)
    );
}
function renderQuiz(id) {
    const quiz = $(id).querySelector('.knowledge-check');
    const answer = progress.answers[id] || { selected: null, checked: false, revealed: false };
    const feedback = quiz.querySelector('.quiz-feedback');
    const explanation = quiz.querySelector('.quiz-explanation');
    const correct = answer.checked && answer.selected === guideQuiz[id].correct;
    for (const input of quiz.querySelectorAll('.quiz-option input')) {
        input.checked = Number(input.value) === answer.selected;
        input
            .closest('label')
            .classList.toggle(
                'correct',
                (correct || answer.revealed) && Number(input.value) === guideQuiz[id].correct,
            );
    }
    const check = quiz.querySelector('.check-answer');
    check.disabled = answer.selected === null || answer.checked || answer.revealed;
    check.textContent = answer.checked ? 'Answer checked' : 'Check answer';
    quiz.querySelector('.quiz-retry').hidden = !answer.checked && !answer.revealed;
    quiz.querySelector('.quiz-reveal').hidden = correct || answer.revealed;
    feedback.textContent = '';
    feedback.classList.toggle('success', correct);
    explanation.hidden = true;
    quiz.dataset.feedback = '';
    if (answer.revealed) {
        const right = quiz
            .querySelector(`input[value="${guideQuiz[id].correct}"]`)
            .closest('label')
            .querySelector('span');
        feedback.textContent = 'Worked answer';
        explanation.textContent = `${right.textContent.trim()} ${guideQuiz[id].explain}`;
        explanation.hidden = false;
        quiz.dataset.feedback = 'revealed';
    } else if (answer.checked) {
        feedback.textContent = correct ? 'That’s right.' : 'Here’s the distinction.';
        explanation.textContent = correct
            ? guideQuiz[id].explain
            : guideWrongAnswers[id]?.[answer.selected] || guideQuiz[id].explain;
        explanation.hidden = false;
        quiz.dataset.feedback = correct ? 'correct' : 'hint';
    }
}
function renderProgress() {
    const done = new Set(progress.done),
        count = done.size;
    txt('progress-count', `${count} of ${guideIds.length} chapters complete`);
    width('guide-progress', (count / guideIds.length) * 100);
    if ($('header-progress-bar')) width('header-progress-bar', (count / guideIds.length) * 100);
    const next = guideIds.find((id) => !done.has(id));
    $('resume-guide').href = `#${next || guideIds[0]}`;
    $('resume-guide').textContent =
        count === guideIds.length
            ? 'Revisit the guide'
            : count
              ? 'Continue learning'
              : 'Start learning';
    for (const id of guideIds) {
        const article = $(id),
            complete = article.querySelector('.complete-chapter');
        const finished = done.has(id);
        complete.disabled = false;
        complete.hidden = finished;
        complete.dataset.done = String(finished);
        complete.textContent = 'Mark chapter complete';
        article.querySelector('.chapter-done-status').hidden = !finished;
        article.querySelector('.undo-complete').hidden = !finished;
        const link = document.querySelector(`[data-chapter-link="${id}"]`);
        if (link) {
            link.dataset.done = String(finished);
            link.querySelector('.index-state').textContent = finished ? '✓' : '↗';
            link.setAttribute(
                'aria-label',
                `${link.querySelector('.index-title').textContent}${finished ? ', completed' : ''}`,
            );
        }
    }
    $('reset-progress').disabled = !hasGuideProgress();
    guideStorageMessage();
    document.dispatchEvent(
        new CustomEvent('guide-progress-change', {
            detail: { completed: count, total: guideIds.length },
        }),
    );
}
function renderGuideState() {
    guideIds.forEach(renderQuiz);
    renderProgress();
}
for (const id of guideIds) {
    const article = $(id),
        quiz = article.querySelector('.knowledge-check');
    for (const input of quiz.querySelectorAll('.quiz-option input')) {
        input.addEventListener('change', () => {
            progress.answers[id] = {
                selected: Number(input.value),
                checked: false,
                revealed: false,
            };
            persistGuide();
            renderQuiz(id);
            renderProgress();
        });
    }
    quiz.querySelector('.check-answer').addEventListener('click', () => {
        const selected = quiz.querySelector('input:checked');
        if (!selected) return;
        const value = Number(selected.value);
        progress.answers[id] = { selected: value, checked: true, revealed: false };
        if (value === guideQuiz[id].correct && !progress.passed.includes(id))
            progress.passed.push(id);
        persistGuide();
        renderQuiz(id);
        renderProgress();
    });
    quiz.querySelector('.quiz-reveal').addEventListener('click', () => {
        const selected = quiz.querySelector('input:checked');
        progress.answers[id] = {
            selected: selected ? Number(selected.value) : null,
            checked: false,
            revealed: true,
        };
        persistGuide();
        renderQuiz(id);
        renderProgress();
    });
    quiz.querySelector('.quiz-retry').addEventListener('click', () => {
        progress.answers[id] = { selected: null, checked: false, revealed: false };
        persistGuide();
        renderQuiz(id);
        renderProgress();
        quiz.querySelector('input').focus({ preventScroll: true });
    });
    article.querySelector('.complete-chapter').addEventListener('click', () => {
        if (!progress.done.includes(id)) progress.done.push(id);
        persistGuide();
        renderProgress();
        // Keep keyboard focus in context when the completed action is replaced.
        article.querySelector('.undo-complete').focus({ preventScroll: true });
    });
    article.querySelector('.undo-complete').addEventListener('click', () => {
        progress.done = progress.done.filter((value) => value !== id);
        persistGuide();
        renderProgress();
        article.querySelector('.complete-chapter').focus({ preventScroll: true });
    });
}
$('reset-progress').addEventListener('click', () => {
    if (!hasGuideProgress()) return;
    guideResetSnapshot = JSON.parse(JSON.stringify(progress));
    progress = emptyGuideProgress();
    persistGuide();
    renderGuideState();
    $('reset-progress-notice').hidden = false;
    $('reset-progress-message').textContent = 'Your progress has been reset.';
    $('undo-progress-reset').hidden = false;
    $('undo-progress-reset').focus({ preventScroll: true });
});
$('undo-progress-reset').addEventListener('click', () => {
    if (!guideResetSnapshot) return;
    const restored = normalizeGuideProgress(guideResetSnapshot);
    // Preserve work done since the reset instead of silently overwriting it.
    restored.done = [...new Set([...restored.done, ...progress.done])];
    restored.passed = [...new Set([...restored.passed, ...progress.passed])];
    for (const [id, answer] of Object.entries(progress.answers)) {
        if (answer.selected !== null || answer.revealed) restored.answers[id] = answer;
    }
    progress = restored;
    guideResetSnapshot = null;
    persistGuide();
    renderGuideState();
    $('reset-progress-message').textContent = 'Your previous progress is restored.';
    $('undo-progress-reset').hidden = true;
    $('reset-progress').focus({ preventScroll: true });
});
window.addEventListener('storage', (event) => {
    if (event.key !== progressKey) return;
    try {
        progress = normalizeGuideProgress(JSON.parse(event.newValue || 'null'));
        renderGuideState();
    } catch {
        /* Ignore invalid writes from another window. */
    }
});
persistGuide();
renderGuideState();
const views = {
    flow: {
        nodes: [
            ['Ingredients', 'Input'],
            ['Preparation', 'Make'],
            ['Quality check', 'Check'],
            ['Serving', 'Output'],
        ],
        result: 'Follow orders from preparation to service.',
        note: 'Include routing, waiting times and bottlenecks. Omit details that do not affect the flow.',
    },
    capacity: {
        nodes: [
            ['Espresso machine', '60 drinks / hour'],
            ['Quality check', '45 drinks / hour'],
            ['Serving', '80 drinks / hour'],
        ],
        result: 'Quality checks limit this simplified steady-state flow to 45 drinks/hour.',
        note: 'Assumes a serial process, equal yields, no downtime and no alternative route. The slowest stage limits this simplified model.',
    },
    authority: {
        nodes: [
            ['Manager', 'Policy owner'],
            ['Inspector', 'Records approval'],
            ['Release officer', 'Authorizes release'],
        ],
        result: 'The model emphasizes responsibilities and permissions.',
        note: 'Machine geometry and material routing are less relevant when the question is who may approve a batch.',
    },
};
function updateViewpoint() {
    const v = views[$('viewpoint').value];
    $('view-diagram').replaceChildren();
    v.nodes.forEach((n, i) => {
        if (i) {
            const arrow = document.createElement('span');
            arrow.className = 'v-arrow';
            arrow.textContent = '→';
            $('view-diagram').append(arrow);
        }
        const div = document.createElement('div');
        div.className = 'v-node';
        const b = document.createElement('b');
        b.textContent = n[0];
        const small = document.createElement('small');
        small.textContent = n[1];
        div.append(b, small);
        $('view-diagram').append(div);
    });
    txt('view-result', v.result);
    txt('view-note', v.note);
}
$('viewpoint').addEventListener('change', updateViewpoint);
updateViewpoint();
const kindExplanations = {
    goal: 'It states a desired outcome.',
    capability: 'It describes an ability, independent of its performer.',
    entity: 'It identifies a particular thing.',
    property: 'It describes a characteristic of a thing.',
    relation: 'It connects two identifiable things.',
    requirement: 'It restricts what acceptable outcomes must satisfy.',
};
$('kind-statement').addEventListener('change', () => {
    for (const b of $('kind-choices').querySelectorAll('button'))
        b.setAttribute('aria-pressed', 'false');
    txt('kind-result', 'Choose the category that best describes the statement.');
});
$('kind-choices').addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-kind]');
    if (!b) return;
    for (const x of $('kind-choices').querySelectorAll('button'))
        x.setAttribute('aria-pressed', String(x === b));
    const k = $('kind-statement').value;
    txt(
        'kind-result',
        b.dataset.kind === k
            ? `Correct. ${kindExplanations[k]}`
            : 'Not quite. Think about whether the statement describes a thing, a connection, a characteristic, an ability, an outcome or a restriction.',
    );
});
function updateLevels() {
    const a = number('level-actual'),
        m = number('level-max');
    txt(
        'level-result',
        a === null || m === null
            ? 'Choose the two approval counts.'
            : a <= m
              ? `Conforms: ${a} ≤ ${m}.`
              : `Does not conform: ${a} exceeds ${m}.`,
    );
}
listen(['level-actual', 'level-max'], updateLevels);
updateLevels();
function reconcile() {
    const d = number('rc-desired'),
        o = number('rc-observed'),
        known = $('rc-known').checked,
        capable = $('rc-capable').checked;
    const valid = d !== null && o !== null;
    width('rc-desired-bar', d ?? 0);
    width('rc-observed-bar', known ? (o ?? 0) : 0);
    $('rc-apply').disabled = !valid || !known || !capable || d === o;
    txt(
        'rc-result',
        !valid
            ? 'Choose the target and observed stock.'
            : !known
              ? 'State unknown. Obtain a fresh observation before correcting.'
              : d === o
                ? 'Observed state matches the desired state.'
                : !capable
                  ? `Gap of ${Math.abs(d - o)} cartons. Correction is not available or authorized.`
                  : `${d > o ? 'Add' : 'Remove'} ${Math.abs(d - o)} cartons, then observe again.`,
    );
}
listen(['rc-desired', 'rc-observed', 'rc-known', 'rc-capable'], reconcile);
$('rc-apply').addEventListener('click', () => {
    if ($('rc-apply').disabled) return;
    $('rc-observed').value = $('rc-desired').value;
    reconcile();
});
$('rc-reset').addEventListener('click', () => {
    $('rc-desired').value = 40;
    $('rc-observed').value = 25;
    $('rc-known').checked = true;
    $('rc-capable').checked = true;
    reconcile();
});
reconcile();
