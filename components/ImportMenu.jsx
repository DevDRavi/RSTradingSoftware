'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';

export default function ImportMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  return (
    <div className='import-menu' ref={menuRef}>
      <button
        className='import-menu-trigger'
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup='menu'
      >
        Import
      </button>

      {isOpen && (
        <div className='import-submenu' role='menu'>
          <Link
            href='/admin/countries'
            className='import-submenu-item'
            onClick={() => setIsOpen(false)}
            role='menuitem'
          >
            Country Import
          </Link>
        </div>
      )}
    </div>
  );
}
