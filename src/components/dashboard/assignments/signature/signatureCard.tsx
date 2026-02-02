import { PILL_STYLES } from "@/constants/assignment/sign";
import { Signer } from "@/types/assignments";

interface SignerCardProps {
  signer: Signer;
  isCurrentUser: boolean;
  onOpenSignatureModal: (signer: Signer) => void;
  onMarkSigned: (signerId: string) => void;
}

export const SignerCard: React.FC<SignerCardProps> = ({
  signer,
  isCurrentUser,
  onOpenSignatureModal,
  onMarkSigned,
}) => {
  const isSigned = signer.status === "signed" || signer.signed === true;
  const isPending = (signer.status === "Pending" || signer.status === "pending") && !isSigned;
  const isSent = signer.status === "sent" && !isSigned;

  return (
    <div
      className={`flex items-center justify-between px-3 py-3 rounded-lg border ${
        isCurrentUser ? "bg-blue-50 border-blue-200" : "bg-gray-50 border-gray-200"
      }`}
    >
      <div>
        <div className="flex items-center gap-2">
          <div className="text-[14px] font-semibold text-gray-900">{signer.name || "—"}</div>
          {isCurrentUser && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
              You
            </span>
          )}
        </div>
        <div className="text-[13px] text-gray-600">{signer.email || "—"}</div>
        <div className="text-[12px] text-gray-500">Role: {signer.role}</div>
      </div>

      <div className="flex items-center gap-2">
        {isSigned && (
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${PILL_STYLES.signed}`}>
            Signed
          </span>
        )}

        {isPending && isCurrentUser && (
          <>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-medium ${PILL_STYLES.pending}`}
            >
              Pending
            </span>
            <button
              type="button"
              onClick={() => onOpenSignatureModal(signer)}
              className="h-8 px-3 rounded-md bg-blue-600 text-white text-[12px] hover:bg-blue-700 font-medium"
            >
              Sign Now
            </button>
          </>
        )}

        {isPending && !isCurrentUser && (
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${PILL_STYLES.pending}`}>
            Waiting for {signer.name}
          </span>
        )}

        {isSent && isCurrentUser && (
          <>
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${PILL_STYLES.sent}`}>
              Sent
            </span>
            <button
              type="button"
              onClick={() => onMarkSigned(signer.id)}
              className="h-8 px-3 rounded-md border border-gray-300 bg-white text-[12px] hover:bg-gray-50"
            >
              Mark Signed
            </button>
          </>
        )}

        {isSent && !isCurrentUser && (
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${PILL_STYLES.sent}`}>
            Sent to {signer.name}
          </span>
        )}
      </div>
    </div>
  );
  };