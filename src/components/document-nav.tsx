'use client';
import { useEffect, useRef, useState } from 'react';
export function DocumentNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0].id);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const header =
          document.querySelector('.product-header')?.getBoundingClientRect().height || 0;
        const offset =
          header +
          (window.innerWidth <= 900 ? nav.current?.getBoundingClientRect().height || 0 : 0) +
          28;
        let current = sections[0].id;
        for (const section of sections) {
          const target = document.getElementById(section.id);
          if (target && target.getBoundingClientRect().top <= offset) current = section.id;
        }
        if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4)
          current = sections[sections.length - 1].id;
        setActive(current);
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', update);
    };
  }, [sections]);
  function move(id: string, focusHeading = true) {
    setActive(id);
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      block: 'start',
      behavior: 'auto',
    });
    const heading = target.querySelector<HTMLElement>('h2');
    if (heading && focusHeading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  return (
    <nav ref={nav} className="document-nav" aria-label="On this page">
      <div className="document-nav-links">
        {sections.map((section) => (
          <a
            href={`#${section.id}`}
            key={section.id}
            aria-current={active === section.id ? 'location' : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              history.pushState(null, '', `#${section.id}`);
              move(section.id);
            }}
          >
            {section.label}
          </a>
        ))}
      </div>
      <select
        className="document-nav-select"
        aria-label="Jump to section"
        value={active}
        onChange={(e) => {
          history.pushState(null, '', `#${e.target.value}`);
          move(e.target.value, false);
        }}
      >
        {sections.map((section) => (
          <option key={section.id} value={section.id}>
            {section.label}
          </option>
        ))}
      </select>
    </nav>
  );
}
