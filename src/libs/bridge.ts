export const isWebView = (): boolean => {
    return typeof window !== 'undefined' && (window as any).ReactNativeWebView;
};

export type BridgeMessage =
    | { type: 'ACTIVITY_COMPLETE'; data: { score: number; timeSpent: number } }
    | { type: 'UPDATE_XP'; data: { amount: number } }
    | { type: 'LOG_DEBUG'; data: { message: string } };

export const sendToNative = (message: BridgeMessage): void => {
    if (isWebView()) {
        (window as any).ReactNativeWebView.postMessage(JSON.stringify(message));
    } else {
        console.log('🔌 [Bridge Mock] Sent to Native:', message);
    }
};
