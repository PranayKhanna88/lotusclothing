'use client';

import Image from 'next/image';
import { useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import SectionHead from '@/components/layout/SectionHead';
import Reveal from '@/components/fx/Reveal';
import { Arrow } from '@/components/ui/Icons';
import { infrastructure } from '@/lib/content';

/** below this the list and the photograph stack, so the photo opens under its row instead */
const STACKED = '(max-width:1100px)';

/**
 * Capability list on the left, a panel on the right that swaps with the
 * selected row: each stage has its own photograph of its own floor.
 *
 * Where the two stack (tablets and phones) a panel beside the list would
 * sit below every row, out of sight of the row that changed it, so there
 * the list is an accordion: the open row's photograph and caption sit
 * directly under it.
 */
export default function Capabilities() {
  const [active, setActive] = useState(0);
  /** stacked only: the open row tapped again folds away, leaving every row shut */
  const [shut, setShut] = useState(false);
  const cur = infrastructure[active];

  const pick = (i: number, e: MouseEvent<HTMLButtonElement>) => {
    if (!window.matchMedia(STACKED).matches) {
      setActive(i);
      return;
    }
    if (i === active) {
      setShut((v) => !v);
      return;
    }
    // closing the open row above this one would pull the page up under the
    // finger, so keep the tapped row where it was on screen
    const row = e.currentTarget;
    const before = row.getBoundingClientRect().top;
    flushSync(() => {
      setActive(i);
      setShut(false);
    });
    window.scrollBy({ top: row.getBoundingClientRect().top - before, behavior: 'instant' });
  };

  const more = (
    <a className="btn" href="#process">
      See the process
      <Arrow />
    </a>
  );

  return (
    <section className="sec caps-sec" id="capabilities">
      <div className="wrap">
        <SectionHead title="A dedicated floor for every stage." action={more} />

        <div className="caps">
          <Reveal className="caplist" variant="left" role="tablist" aria-label="Capabilities">
            {infrastructure.map((c, i) => (
              <div key={c.title} style={{ display: 'contents' }}>
                <button
                  role="tab"
                  aria-selected={i === active && !shut}
                  aria-expanded={i === active && !shut}
                  onClick={(e) => pick(i, e)}
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover:hover)').matches && !window.matchMedia(STACKED).matches) setActive(i);
                  }}
                >
                  {c.title}
                  <span className="caplist__chev" aria-hidden="true" />
                </button>
                {i === active && !shut ? (
                  <div className="cappanel cappanel--inline" role="tabpanel" aria-label={c.title}>
                    <div className="cappanel__tex">
                      <Image src={c.img} alt={c.alt} data-on fill sizes="100vw" style={{ objectFit: 'cover' }} />
                    </div>
                    <div className="cappanel__card">
                      <p>{c.desc}</p>
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </Reveal>

          <Reveal className="cappanel cappanel--side" variant="right">
            {/* one photograph per stage, all loaded up front and crossfaded, so
                moving down the list never waits on a download */}
            <div className="cappanel__tex">
              {infrastructure.map((c, i) => (
                <Image
                  key={c.img}
                  src={c.img}
                  alt={i === active ? c.alt : ''}
                  aria-hidden={i !== active}
                  data-on={i === active || undefined}
                  fill
                  sizes="55vw"
                  style={{ objectFit: 'cover' }}
                />
              ))}
            </div>
            {/* the selected row is already highlighted in the list beside
                this, so the card carries the detail only, not the name again */}
            <div className="cappanel__card">
              <p>{cur.desc}</p>
            </div>
          </Reveal>
        </div>

        {/* stacked, the button follows the list it leads on from */}
        <div className="caps__more">{more}</div>
      </div>
    </section>
  );
}
