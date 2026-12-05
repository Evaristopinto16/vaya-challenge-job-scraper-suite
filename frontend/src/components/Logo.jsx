export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ borderRadius: '22%', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>
      <rect width="100" height="100" rx="20" fill="#1A1C20" />
      {/* Letra Z (Coral) */}
      <path d="M25 30H55L35 70H65" stroke="#E86A61" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/>
      {/* Letra C (Cinza) */}
      <path d="M80 35C70 30 55 30 50 45C45 60 55 70 65 70C75 70 80 65 80 65" stroke="#E5E7EB" strokeWidth="10" strokeLinecap="round"/>
    </svg>
  );
}