import { CARD_CLASS } from "@/constants/assignment/sign";
import { Signer } from "@/types/assignments";
import { SignerCard } from "./signatureCard";

interface SignersListProps {
  signers: Signer[];
  canUserActOnSigner: (signer: Signer) => boolean;
  onOpenSignatureModal: (signer: Signer) => void;
  onMarkSigned: (signerId: string) => void;
}

export const SignersList: React.FC<SignersListProps> = ({
  signers,
  canUserActOnSigner,
  onOpenSignatureModal,
  onMarkSigned,
}) => {
  return (
    <div className={`${CARD_CLASS} p-0`}>
      <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-600">
          <path
            d="M12 12a5 5 0 100-10 5 5 0 000 10zM20 21a8 8 0 10-16 0"
            stroke="currentColor"
            strokeWidth="1.6"
            fill="none"
          />
        </svg>
        <span className="text-[14px] font-medium text-gray-900">Signers</span>
      </div>

      <div className="p-3 space-y-3">
        {signers.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-[14px]">
            No signers found for this assignment.
          </div>
        ) : (
          signers.map((s) => (
            <SignerCard
              key={s.id}
              signer={s}
              isCurrentUser={canUserActOnSigner(s)}
              onOpenSignatureModal={onOpenSignatureModal}
              onMarkSigned={onMarkSigned}
            />
          ))
        )}
      </div>
    </div>
  );
};