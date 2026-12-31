import { Link } from 'react-router'

const styles = {
  primary: 'bg-gold text-bg hover:bg-ink',
  secondary: 'border border-line text-ink hover:border-gold',
  quiet: 'text-muted hover:text-ink',
}

export default function Button({ to, variant = 'primary', className = '', ...props }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-sm px-5 py-3 text-sm font-medium transition-colors disabled:opacity-40 ${styles[variant]} ${className}`
  return to
    ? <Link to={to} className={cls} {...props} />
    : <button type="button" className={cls} {...props} />
}
