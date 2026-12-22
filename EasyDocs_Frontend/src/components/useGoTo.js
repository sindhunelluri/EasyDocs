import { useLocation, useNavigate } from 'react-router-dom'
// Smooth-scrolls to a section id; if not on the home page, navigates home first.
export default function useGoTo() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  return (id) => {
    if (pathname !== '/') nav('/', { state: { scrollTo: id } })
    else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }
}
