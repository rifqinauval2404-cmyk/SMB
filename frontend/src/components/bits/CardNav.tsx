import React, { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { GoArrowUpRight } from 'react-icons/go';
import { Link } from 'react-router-dom';

type CardNavLink = {
  label: string;
  to: string; // Menggunakan 'to' untuk React Router
  ariaLabel: string;
};

export type CardNavItem = {
  label: string;
  bgColor: string;
  textColor: string;
  links: CardNavLink[];
};

export interface CardNavProps {
  logo: React.ReactNode; // Diubah agar bisa menerima komponen logo gabungan
  items: CardNavItem[];
  className?: string;
  ease?: string;
  baseColor?: string;
  menuColor?: string;
  buttonBgColor?: string;
  buttonTextColor?: string;
  ctaLabel?: string;
}

const CardNav: React.FC<CardNavProps> = ({
  logo,
  items,
  className = '',
  ease = 'power3.out',
  baseColor = '#fff',
  menuColor = '#000',
  buttonBgColor = '#111',
  buttonTextColor = '#fff',
  ctaLabel = 'Get Started'
}) => {
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const calculateHeight = () => {
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    if (isMobile) {
        return 60 + (items.length * 100); // Tinggi dinamis mobile
    }
    return 260; // Tinggi desktop sesuai contoh React Bits
  };

  const createTimeline = () => {
    const navEl = navRef.current;
    if (!navEl) return null;

    gsap.set(navEl, { height: 60, overflow: 'hidden' });
    gsap.set(cardsRef.current, { y: 50, opacity: 0 });

    const tl = gsap.timeline({ paused: true });
    tl.to(navEl, {
      height: calculateHeight(),
      duration: 0.4,
      ease
    });
    tl.to(cardsRef.current, { y: 0, opacity: 1, duration: 0.4, ease, stagger: 0.08 }, '-=0.1');

    return tl;
  };

  useLayoutEffect(() => {
    const tl = createTimeline();
    tlRef.current = tl;
    return () => { tl?.kill(); };
  }, [items]);

  const toggleMenu = () => {
    const tl = tlRef.current;
    if (!tl) return;
    if (!isExpanded) {
      setIsHamburgerOpen(true);
      setIsExpanded(true);
      tl.play(0);
    } else {
      setIsHamburgerOpen(false);
      tl.eventCallback('onReverseComplete', () => setIsExpanded(false));
      tl.reverse();
    }
  };

  return (
    <div className={`card-nav-container absolute left-1/2 -translate-x-1/2 w-[95%] max-w-[900px] z-[99] top-[1.2em] md:top-[1.5em] ${className}`}>
      <nav
        ref={navRef}
        className="card-nav block h-[60px] p-0 rounded-2xl shadow-2xl relative overflow-hidden will-change-[height]"
        style={{ backgroundColor: baseColor }}
      >
        {/* Top Bar */}
        <div className="card-nav-top absolute inset-x-0 top-0 h-[60px] flex items-center justify-between p-2 px-4 z-[10]">
          <div
            className={`hamburger-menu ${isHamburgerOpen ? 'open' : ''} group flex flex-col items-center justify-center cursor-pointer gap-[6px]`}
            onClick={toggleMenu}
          >
            <div className={`w-[25px] h-[2px] transition-all duration-300 ${isHamburgerOpen ? 'translate-y-[8px] rotate-45' : ''}`} style={{backgroundColor: menuColor}} />
            <div className={`w-[25px] h-[2px] transition-all duration-300 ${isHamburgerOpen ? 'opacity-0' : ''}`} style={{backgroundColor: menuColor}} />
            <div className={`w-[25px] h-[2px] transition-all duration-300 ${isHamburgerOpen ? '-translate-y-[8px] -rotate-45' : ''}`} style={{backgroundColor: menuColor}} />
          </div>

          <div className="logo-container absolute left-1/2 -translate-x-1/2 flex items-center">
            {logo}
          </div>

          <button
            className="hidden md:flex px-5 py-2 rounded-xl font-bold text-sm transition-transform active:scale-95"
            style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
          >
            {ctaLabel}
          </button>
        </div>

        {/* Expanded Content */}
        <div className={`card-nav-content absolute left-0 right-0 top-[60px] p-3 flex flex-col md:flex-row gap-3 ${isExpanded ? 'visible' : 'invisible'}`}>
          {items.map((item, idx) => (
            <div
              key={idx}
              ref={(el) => { if (el) cardsRef.current[idx] = el; }}
              className="nav-card flex flex-col justify-between p-5 rounded-xl flex-1 min-h-[150px]"
              style={{ backgroundColor: item.bgColor, color: item.textColor }}
            >
              <div className="text-xl font-bold">{item.label}</div>
              <div className="flex flex-col gap-2 mt-4">
                {item.links.map((link, i) => (
                  <Link 
                    key={i} 
                    to={link.to} 
                    className="flex items-center gap-2 text-sm hover:opacity-70 transition-opacity"
                  >
                    <GoArrowUpRight /> {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default CardNav;