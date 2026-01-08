// FILE: components/dashboard/estoppels/draft/CommentSection.tsx

import React from "react";

interface CommentSectionProps {
    estoppelId: string;
    onAddComment: (text: string) => void;
    adding?: boolean;
}

const CommentSection: React.FC<CommentSectionProps> = ({ estoppelId, onAddComment, adding }) => {
    const [comment, setComment] = React.useState("");

    const handleSubmit = () => {
        if (comment.trim()) {
            onAddComment(comment);
            setComment("");
        }
    };

    return (
        <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
            <div className="text-sm font-semibold mb-3">Add Comment</div>
            <textarea
                className="w-full min-h-[100px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="this is comment"
            />
            <button
                onClick={handleSubmit}
                disabled={adding || !comment.trim()}
                className="mt-3 h-9 px-6 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
                {adding ? "Adding..." : "Add Comment"}
            </button>
        </div>
    );
};

export default CommentSection;