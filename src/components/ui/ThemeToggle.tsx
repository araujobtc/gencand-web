import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'
import { Icon } from './Icon'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={nextTheme === 'dark' ? 'Ativar tema escuro' : 'Ativar tema claro'}
      title={nextTheme === 'dark' ? 'Ativar tema escuro' : 'Ativar tema claro'}
    >
      <Icon icon={theme === 'dark' ? Sun : Moon} size={18} />
      <span>{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span>
    </button>
  )
}
