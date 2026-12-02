import React from 'react';
import { useApp } from '../context/AppContext';
import { AuthView } from './AuthView';

export const LoginModal: React.FC = () => {
  const { showLoginModal, setShowLoginModal } = useApp();

  if (!showLoginModal) return null;

  return <AuthView isModal onCloseModal={() => setShowLoginModal(false)} />;
};
