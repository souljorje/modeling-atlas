import { diagrams } from './data.ts';
import { child, children, element, instance } from './dom.ts';
import { listen, number, txt, width } from './examples.ts';

interface Answer {
    selected: number | null;
    checked: boolean;
    revealed: boolean;
}
interface Progress {
    version: number;
    passed: string[];
    done: string[];
    answers: Record<string, Answer>;
}
const isObject = (value: unknown): value is Record<string, unknown> =>
    !!value && typeof value === 'object';

const guideQuiz: Record<string, { correct: number; explain: string }> = {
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
const guideWrongAnswers: Record<string, Record<number, string>> = {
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
let guideResetSnapshot: unknown = null;
const emptyGuideProgress = (): Progress => ({ version: 2, passed: [], done: [], answers: {} });
const quizOptions = (root: Element) => children(root, '.quiz-option input', HTMLInputElement);
function normalizeGuideProgress(raw: unknown) {
    const next = emptyGuideProgress();
    if (!isObject(raw)) return next;
    const ids = (value: unknown) =>
        Array.isArray(value)
            ? [
                  ...new Set(
                      value.flatMap((id: unknown) =>
                          typeof id === 'string' && guideIds.includes(id) ? [id] : [],
                      ),
                  ),
              ]
            : [];
    next.passed = ids(raw.passed);
    // Completion is self-assessed. It is deliberately independent of a quiz.
    next.done = ids(raw.done);
    const answers = isObject(raw.answers) ? raw.answers : {};
    for (const id of guideIds) {
        const answer = answers[id];
        const options = quizOptions(element(id, HTMLElement));
        if (isObject(answer)) {
            const selected =
                typeof answer.selected === 'number' &&
                Number.isInteger(answer.selected) &&
                options.some((option) => Number(option.value) === answer.selected)
                    ? answer.selected
                    : null;
            next.answers[id] = {
                selected,
                checked: selected !== null && answer.checked === true,
                revealed: answer.revealed === true,
            };
        } else if (next.passed.includes(id)) {
            // Migrate the previous edition's successful checks to visible answers.
            const selected = guideQuiz[id]?.correct ?? null;
            next.answers[id] = { selected, checked: true, revealed: false };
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
    const note = document.getElementById('guide-storage-note');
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
function quizFor(id: string) {
    const quiz = guideQuiz[id];
    if (!quiz) throw Error('No knowledge check for ' + id);
    return quiz;
}
function renderQuiz(id: string) {
    const quiz = child(element(id, HTMLElement), '.knowledge-check', HTMLElement);
    const answer = progress.answers[id] || { selected: null, checked: false, revealed: false };
    const feedback = child(quiz, '.quiz-feedback', HTMLElement);
    const explanation = child(quiz, '.quiz-explanation', HTMLElement);
    const correct = answer.checked && answer.selected === quizFor(id).correct;
    for (const input of quizOptions(quiz)) {
        input.checked = Number(input.value) === answer.selected;
        instance(input.closest('label'), HTMLLabelElement, 'label').classList.toggle(
            'correct',
            (correct || answer.revealed) && Number(input.value) === quizFor(id).correct,
        );
    }
    const check = child(quiz, '.check-answer', HTMLButtonElement);
    check.disabled = answer.selected === null || answer.checked || answer.revealed;
    check.textContent = answer.checked ? 'Answer checked' : 'Check answer';
    child(quiz, '.quiz-retry', HTMLElement).hidden = !answer.checked && !answer.revealed;
    child(quiz, '.quiz-reveal', HTMLElement).hidden = correct || answer.revealed;
    feedback.textContent = '';
    feedback.classList.toggle('success', correct);
    explanation.hidden = true;
    quiz.dataset.feedback = '';
    if (answer.revealed) {
        const option = child(quiz, `input[value="${quizFor(id).correct}"]`, HTMLInputElement);
        const right = child(
            instance(option.closest('label'), HTMLLabelElement, 'label'),
            'span',
            HTMLSpanElement,
        );
        feedback.textContent = 'Worked answer';
        explanation.textContent = `${right.textContent.trim()} ${quizFor(id).explain}`;
        explanation.hidden = false;
        quiz.dataset.feedback = 'revealed';
    } else if (answer.checked) {
        feedback.textContent = correct ? 'That’s right.' : 'Here’s the distinction.';
        const hint =
            answer.selected === null ? undefined : guideWrongAnswers[id]?.[answer.selected];
        explanation.textContent = correct ? quizFor(id).explain : hint || quizFor(id).explain;
        explanation.hidden = false;
        quiz.dataset.feedback = correct ? 'correct' : 'hint';
    }
}
function renderProgress() {
    const done = new Set(progress.done),
        count = done.size;
    txt('progress-count', `${count} of ${guideIds.length} chapters complete`);
    width('guide-progress', (count / guideIds.length) * 100);
    if (document.getElementById('header-progress-bar'))
        width('header-progress-bar', (count / guideIds.length) * 100);
    const next = guideIds.find((id) => !done.has(id));
    const resume = element('resume-guide', HTMLAnchorElement);
    resume.href = `#${next || guideIds[0]}`;
    instance(resume.firstElementChild, Element, '#resume-guide > *').textContent =
        count === guideIds.length
            ? 'Revisit the guide'
            : count
              ? 'Continue learning'
              : 'Start learning';
    for (const id of guideIds) {
        const article = element(id, HTMLElement),
            complete = child(article, '.complete-chapter', HTMLButtonElement);
        const finished = done.has(id);
        complete.disabled = false;
        complete.hidden = finished;
        complete.dataset.done = String(finished);
        complete.textContent = 'Mark chapter complete';
        child(article, '.chapter-done-status', HTMLElement).hidden = !finished;
        child(article, '.undo-complete', HTMLElement).hidden = !finished;
        const link = document.querySelector(`[data-chapter-link="${id}"]`);
        if (link instanceof HTMLElement) {
            link.dataset.done = String(finished);
            child(link, '.index-state', Element).textContent = finished ? '✓' : '↗';
            link.setAttribute(
                'aria-label',
                `${child(link, '.index-title', Element).textContent}${finished ? ', completed' : ''}`,
            );
        }
    }
    element('reset-progress', HTMLButtonElement).disabled = !hasGuideProgress();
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
    const article = element(id, HTMLElement),
        quiz = child(article, '.knowledge-check', HTMLElement);
    for (const input of quizOptions(quiz)) {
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
    child(quiz, '.check-answer', HTMLElement).addEventListener('click', () => {
        const selected = quiz.querySelector('input:checked');
        if (!(selected instanceof HTMLInputElement)) return;
        const value = Number(selected.value);
        progress.answers[id] = { selected: value, checked: true, revealed: false };
        if (value === quizFor(id).correct && !progress.passed.includes(id))
            progress.passed.push(id);
        persistGuide();
        renderQuiz(id);
        renderProgress();
    });
    child(quiz, '.quiz-reveal', HTMLElement).addEventListener('click', () => {
        const selected = quiz.querySelector('input:checked');
        progress.answers[id] = {
            selected: selected instanceof HTMLInputElement ? Number(selected.value) : null,
            checked: false,
            revealed: true,
        };
        persistGuide();
        renderQuiz(id);
        renderProgress();
    });
    child(quiz, '.quiz-retry', HTMLElement).addEventListener('click', () => {
        progress.answers[id] = { selected: null, checked: false, revealed: false };
        persistGuide();
        renderQuiz(id);
        renderProgress();
        child(quiz, 'input', HTMLInputElement).focus({ preventScroll: true });
    });
    child(article, '.complete-chapter', HTMLElement).addEventListener('click', () => {
        if (!progress.done.includes(id)) progress.done.push(id);
        persistGuide();
        renderProgress();
        // Keep keyboard focus in context when the completed action is replaced.
        child(article, '.undo-complete', HTMLElement).focus({ preventScroll: true });
    });
    child(article, '.undo-complete', HTMLElement).addEventListener('click', () => {
        progress.done = progress.done.filter((value) => value !== id);
        persistGuide();
        renderProgress();
        child(article, '.complete-chapter', HTMLElement).focus({ preventScroll: true });
    });
}
element('reset-progress', HTMLElement).addEventListener('click', () => {
    if (!hasGuideProgress()) return;
    guideResetSnapshot = JSON.parse(JSON.stringify(progress));
    progress = emptyGuideProgress();
    persistGuide();
    renderGuideState();
    element('reset-progress-notice', HTMLElement).hidden = false;
    element('reset-progress-message', HTMLElement).textContent = 'Your progress has been reset.';
    element('undo-progress-reset', HTMLElement).hidden = false;
    element('undo-progress-reset', HTMLElement).focus({ preventScroll: true });
});
element('undo-progress-reset', HTMLElement).addEventListener('click', () => {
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
    element('reset-progress-message', HTMLElement).textContent =
        'Your previous progress is restored.';
    element('undo-progress-reset', HTMLElement).hidden = true;
    element('reset-progress', HTMLElement).focus({ preventScroll: true });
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
const views: Record<string, { result: string; note: string }> = {
    flow: {
        result: 'Follow orders from preparation to service.',
        note: 'Include routing, waiting times and bottlenecks. Omit details that do not affect the flow.',
    },
    capacity: {
        result: 'Quality checks limit this simplified steady-state flow to 45 drinks/hour.',
        note: 'Assumes a serial process, equal yields, no downtime and no alternative route. The slowest stage limits this simplified model.',
    },
    authority: {
        result: 'The model emphasizes responsibilities and permissions.',
        note: 'Machine geometry and material routing are less relevant when the question is who may approve a batch.',
    },
};
function updateViewpoint() {
    const viewpoint = element('viewpoint', HTMLSelectElement).value;
    const v = views[viewpoint];
    if (!v) throw Error('Unknown viewpoint ' + viewpoint);
    element('view-diagram', HTMLElement).innerHTML = String(diagrams[viewpoint]);
    txt('view-result', v.result);
    txt('view-note', v.note);
}
element('viewpoint', HTMLElement).addEventListener('change', updateViewpoint);
updateViewpoint();
const kindExplanations: Record<string, string> = {
    goal: 'It states a desired outcome.',
    capability: 'It describes an ability, independent of its performer.',
    entity: 'It identifies a particular thing.',
    property: 'It describes a characteristic of a thing.',
    relation: 'It connects two identifiable things.',
    requirement: 'It restricts what acceptable outcomes must satisfy.',
};
element('kind-statement', HTMLElement).addEventListener('change', () => {
    for (const b of element('kind-choices', HTMLElement).querySelectorAll('button'))
        b.setAttribute('aria-pressed', 'false');
    txt('kind-result', 'Choose the category that best describes the statement.');
});
element('kind-choices', HTMLElement).addEventListener('click', (ev) => {
    if (!(ev.target instanceof Element)) return;
    const b = ev.target.closest('button[data-kind]');
    if (!b) return;
    for (const x of element('kind-choices', HTMLElement).querySelectorAll('button'))
        x.setAttribute('aria-pressed', String(x === b));
    const k = element('kind-statement', HTMLSelectElement).value;
    txt(
        'kind-result',
        b.getAttribute('data-kind') === k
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
        known = element('rc-known', HTMLInputElement).checked,
        capable = element('rc-capable', HTMLInputElement).checked;
    const valid = d !== null && o !== null;
    width('rc-desired-bar', d ?? 0);
    width('rc-observed-bar', known ? (o ?? 0) : 0);
    element('rc-apply', HTMLButtonElement).disabled = !valid || !known || !capable || d === o;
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
element('rc-apply', HTMLElement).addEventListener('click', () => {
    if (element('rc-apply', HTMLButtonElement).disabled) return;
    element('rc-observed', HTMLInputElement).value = element('rc-desired', HTMLInputElement).value;
    reconcile();
});
element('rc-reset', HTMLElement).addEventListener('click', () => {
    element('rc-desired', HTMLInputElement).value = '40';
    element('rc-observed', HTMLInputElement).value = '25';
    element('rc-known', HTMLInputElement).checked = true;
    element('rc-capable', HTMLInputElement).checked = true;
    reconcile();
});
reconcile();
