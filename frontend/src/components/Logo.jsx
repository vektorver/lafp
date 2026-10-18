import { ShieldCheck } from 'lucide-react';

export default function Logo() {
  return (
    <div className="logo">
      <span className="logo__mark">
        <ShieldCheck size={16} strokeWidth={2.25} />
      </span>
      <span className="logo__text">LAFP</span>
    </div>
  );
}
