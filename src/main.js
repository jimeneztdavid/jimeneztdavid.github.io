import Alpine from 'alpinejs';
import './styles.css';

window.Alpine = Alpine;

Alpine.data('portfolioNav', () => ({
  open: false,
  close() {
    this.open = false;
  },
}));

Alpine.data('parallax', () => ({
  y: 0,
  init() {
    const update = () => {
      this.y = window.scrollY * 0.08;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
  },
}));

Alpine.start();
