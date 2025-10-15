import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary text-white text-center py-3">
      <p>Copyright© {currentYear} By : Younes HAJIRI</p>
    </footer>
  );
};

export default Footer;
