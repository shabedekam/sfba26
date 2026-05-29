import App from '../../app';
import createElement from '../../helpers/domHelper';
import { createFighterImage } from '../fighterPreview';
import showModal from './modal';

export default function showWinnerModal(fighter) {
    const bodyElement = createElement({ tagName: 'div', className: 'modal-body' });
    const nameElement = createElement({ tagName: 'div' });
    const restartButton = createElement({
        tagName: 'button',
        className: 'modal___restart-btn'
    });

    nameElement.innerText = fighter.name;
    restartButton.innerText = 'Restart';
    restartButton.addEventListener('click', () => App.restart());
    bodyElement.append(nameElement, createFighterImage(fighter), restartButton);

    showModal({ title: 'Winner', bodyElement });
}
