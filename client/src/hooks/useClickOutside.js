import { useEffect } from 'react';

export function useClickOutside(ref, onClickOutside) {
  useEffect(function startListening() {

    function checkClick(event) {
      const element = ref.current;

      if (!element) {
        return;
      }// lw msh maftoh asln 

      const clickedInside = element.contains(event.target);

      if (!clickedInside) {
        onClickOutside();
      }
    }

    document.addEventListener('mousedown', checkClick); 

    function stopListening() {
      document.removeEventListener('mousedown', checkClick);
    }

    return stopListening;

  }, [ref, onClickOutside]);
}