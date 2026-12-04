export interface StudyPresencePayload {
    count: number;
}
export interface StudyActivityPayload {
    text: string;
}
export interface StudyFinishPayload {
    accuracy: number;
    collectionTitle: string;
}
export interface ServerToClientEvents {
    "study:presence": (payload: StudyPresencePayload) => void;
    "study:activity": (payload: StudyActivityPayload) => void;
}
export interface ClientToServerEvents {
    "study:finish": (payload: StudyFinishPayload) => void;
}
//# sourceMappingURL=types.d.ts.map