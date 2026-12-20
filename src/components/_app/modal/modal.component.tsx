/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import type { ReactNode } from 'react';
import type React from 'react';

type ModalProps = {
  isOpen: boolean;
  close?: () => void;
  children: ReactNode;
};

const Modal: React.FC<ModalProps> = ({ isOpen, children }: ModalProps) => {
  //... set overlayStatus

  if (!isOpen) {
    return null;
  }
  return <div className="inf-modal">{children}</div>;
};

export { Modal };
