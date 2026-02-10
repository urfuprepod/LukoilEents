export interface IModalProps {
    title?: string;
    description?: string;
    showed: boolean;
    closeShowed: () => void;
    closedOnAway?: boolean
}
