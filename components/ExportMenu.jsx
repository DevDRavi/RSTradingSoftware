'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ExportMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const router = useRouter();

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
    <div className='export-menu' ref={menuRef}>
      <button
        className='export-menu-trigger'
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup='menu'
      >
        Export
      </button>

      {isOpen && (
        <div className='export-submenu' role='menu'>
          <button
            className='export-submenu-item'
            onClick={() => {
              setIsOpen(false);
              router.push('/admin/export');
            }}
            role='menuitem'
          >
            Country Export
          </button>
        </div>
      )}
    </div>
  );
}
