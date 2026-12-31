const ease = [0.22, 1, 0.36, 1]

export const page = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
}
export const stagger = { show: { transition: { staggerChildren: 0.09 } } }
export const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
}
