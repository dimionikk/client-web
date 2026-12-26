export function createLatestRequest() {
    let controller = null;
    return () => {
        controller?.abort();
        controller = new AbortController();
        return controller.signal;
    };
}
export function withTimeout(signal, ms) {
    const timeout = AbortSignal.timeout(ms);
    return signal === undefined ? timeout : AbortSignal.any([signal, timeout]);
}
//# sourceMappingURL=latest-request.js.map