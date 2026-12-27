import { motion } from 'framer-motion';
import {
  FaBriefcase,
  FaChartBar,
  FaDesktop,
  FaEnvelope,
  FaHome,
  FaUser,
  FaSuitcase,
} from 'react-icons/fa';
import { NavLink } from 'react-router-dom';

const dockItems = [
  { label: 'Home', to: '/', icon: FaHome },
  { label: 'About', to: '/about', icon: FaUser },
  { label: 'Skills', to: '/skills', icon: FaChartBar },
  { label: 'Experience', to: '/experience', icon: FaSuitcase },
  { label: 'Projects', to: '/projects', icon: FaDesktop },
  { label: 'Freelance', to: '/freelance', icon: FaBriefcase },
  { label: 'Contact', to: '/contact', icon: FaEnvelope },
];

const DockNav = () => {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 px-4"
    >
      <div className="flex max-w-[min(100vw-2rem,42rem)]  items-center justify-center gap-2 rounded-2xl border border-cyan-700/25 dark:border-cyan-300/30 bg-white/90 dark:bg-[#214d65]/80 p-2 shadow-xl shadow-slate-400/30 dark:shadow-black/25 backdrop-blur-xl sm:gap-3 sm:p-3">
        {dockItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            aria-label={item.label}
            className="group relative"
          >
            {({ isActive }) => (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-full left-1/2 mb-5 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg border border-cyan-700/25 dark:border-cyan-300/30 bg-white dark:bg-[#071923] px-3 py-1.5 text-xs font-bold text-cyan-800 dark:text-cyan-100 opacity-0 shadow-lg shadow-slate-400/30 dark:shadow-black/30 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                >
                  {item.label}
                </span>
                <motion.span
                  whileHover={{ y: -4, scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  className={`grid h-8 w-8 place-items-center rounded-xl text-xl transition sm:h-12 sm:w-12 ${isActive
                    ? 'bg-cyan-700 dark:bg-cyan-200 text-white dark:text-[#071923] shadow-md shadow-cyan-950/30'
                    : 'text-cyan-800 dark:text-cyan-100 hover:bg-cyan-700 dark:hover:bg-cyan-200 hover:text-white dark:hover:text-[#071923]'
                    }`}
                >
                  <item.icon />
                </motion.span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default DockNav;
