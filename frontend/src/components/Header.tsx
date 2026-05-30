import { Link, NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium ${isActive ? 'text-red' : 'text-[#4a463f] hover:text-ink'}`;

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="font-serif text-2xl font-bold">Slush</Link>
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" className={navClass}>Pools</NavLink>
          <NavLink to="/me/submissions" className={navClass}>My submissions</NavLink>
          <NavLink to="/me/pools" className={navClass}>Reviewer desk</NavLink>
        </nav>
        <Link to="/create" className="focus-ring inline-flex items-center gap-2 rounded border border-red bg-red px-4 py-2 text-sm font-bold text-white">
          <Plus size={16} aria-hidden />
          Create pool
        </Link>
      </div>
    </header>
  );
}
