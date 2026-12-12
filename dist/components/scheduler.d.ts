export type CancelScheduled = () => void;
export declare function schedule(callback: () => void, ms: number): CancelScheduled;
