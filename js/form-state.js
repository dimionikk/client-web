import { describeError } from './load-state.js';
export function setPending(form, isPending) {
    form.setAttribute('aria-busy', String(isPending));
    for (const button of form.querySelectorAll('button')) {
        button.disabled = isPending;
    }
}
export async function runOperation({ form, saveStatus }, pendingText, operation) {
    setPending(form, true);
    saveStatus.textContent = pendingText;
    try {
        saveStatus.textContent = await operation();
    }
    catch (error) {
        saveStatus.textContent = describeError(error).message;
        console.error(error);
    }
    finally {
        setPending(form, false);
    }
}
//# sourceMappingURL=form-state.js.map