import { ResistancePanel } from "../components/ResistancePanel";
import { Timer } from "../components/Timer";

export const Tools = () => {
    return (
        <div className="space-y-8">
            <Timer />
            <ResistancePanel />
        </div>
    );
};
