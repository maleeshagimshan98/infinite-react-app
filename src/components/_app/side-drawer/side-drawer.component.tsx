/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { ReactNode } from 'react';
import type React from 'react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import cn from 'classnames';
import { useMediaQuery } from '@uidotdev/usehooks';
import { sideDrawerPushQuery } from '@/components/_app/side-drawer/side-drawer.utils';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { setSideDrawerClose } from '@/store/app/app-data.slice';

export type SideDrawerProps = {
  children?: ReactNode;
};

/** Elements that take focus from the keyboard: where focus goes when the overlay opens. */
const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export const SideDrawer: React.FC<SideDrawerProps> = ({ children }) => {
  const isOpen = useAppSelector((state) => state.appData.sideDrawer.isOpen);
  const isPushing = useMediaQuery(sideDrawerPushQuery);
  const isOverlayOpen = isOpen && !isPushing;
  const dispatch = useAppDispatch();
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const handleClose = (): void => {
    dispatch(setSideDrawerClose());
  };

  // Escape closes the overlay only. A pushed drawer stays open, so Escape inside the page doesn't close the nav.
  useEffect((): (() => void) => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (isOverlayOpen && event.key === 'Escape') {
        dispatch(setSideDrawerClose());
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return (): void => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOverlayOpen, dispatch]);

  // When the overlay opens, remember what had focus (usually the app bar's toggle) and move focus to the drawer's
  // first focusable element, or to the panel when it has none. A layout effect, so it reads the focus before the
  // browser drops it from the page, which DefaultLayout has just made inert. preventScroll stops the browser
  // scrolling the panel sideways to show the element while the panel's width is still growing.
  useLayoutEffect((): void => {
    if (!isOverlayOpen) {
      return;
    }

    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    const target = panel?.querySelector<HTMLElement>(focusableSelector) ?? panel;
    target?.focus({ preventScroll: true });
  }, [isOverlayOpen]);

  // When the overlay closes, give focus back. A passive effect, so the page is no longer inert by the time it runs.
  useEffect((): (() => void) | undefined => {
    if (!isOverlayOpen) {
      return undefined;
    }

    return (): void => {
      returnFocusRef.current?.focus({ preventScroll: true });
      returnFocusRef.current = null;
    };
  }, [isOverlayOpen]);

  // While the overlay is open the page behind it doesn't scroll. Padding takes the scrollbar's place, so the page
  // doesn't shift sideways when the scrollbar goes.
  useEffect((): (() => void) | undefined => {
    if (!isOverlayOpen) {
      return undefined;
    }

    const { body, documentElement } = document;
    const { overflow, paddingRight } = body.style;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return (): void => {
      body.style.overflow = overflow;
      body.style.paddingRight = paddingRight;
    };
  }, [isOverlayOpen]);

  // Below lg the drawer is fixed over the page, with a backdrop that closes it. From lg up it sits in the page flow
  // and the page shrinks beside it. It stays mounted while closed so its width can transition; closed, it's inert
  // (no focus or clicks) and aria-hidden. The inner panel keeps its full width so the content doesn't reflow.
  return (
    <>
      <div
        data-testid="side-drawer-backdrop"
        aria-hidden="true"
        onClick={handleClose}
        className={cn('fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 lg:hidden', {
          'pointer-events-none opacity-0': !isOpen,
        })}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        inert={!isOpen}
        aria-hidden={!isOpen}
        className={cn(
          'fixed top-0 left-0 z-50 h-dvh shrink-0 overflow-x-hidden overflow-y-auto bg-white transition-all duration-300 lg:sticky',
          {
            'w-75 shadow-lg': isOpen,
            'w-0': !isOpen,
          },
        )}
      >
        <div className="w-75 p-4">{children}</div>
      </div>
    </>
  );
};
