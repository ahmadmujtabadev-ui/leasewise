export interface AnalystCardProps {
  photoSrc: string;
  logoSrc: string;
  logoAlt: string;
  title: string;
  description?: string;
  showButton?: boolean;
  isActive?: boolean;
  isDimmed?: boolean;
  onEnter?: () => void;
}

export type View = 'list' | 'detail' | 'ai-detection' | 'signature' | 'final-signature';
