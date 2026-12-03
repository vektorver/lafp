export default function Avatar({ user, size }) {
  const className = `avatar${size ? ` avatar--${size}` : ''}`;
  if (user?.avatar_url) return <img className={className} src={user.avatar_url} alt="" />;
  return <span className={className}>{user?.name?.trim().charAt(0).toUpperCase()}</span>;
}
