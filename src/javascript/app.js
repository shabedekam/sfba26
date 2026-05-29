import createFighters from './components/fightersView';
import fighterService from './services/fightersService';

class App {
    static rootElement = document.getElementById('root');

    static loadingElement = document.getElementById('loading-backdrop');

    static fighters = [];

    static async startApplication() {
        try {
            App.loadingElement.style.visibility = 'visible';

            const fighters = await fighterService.getFighters();
            App.fighters = fighters;
            const fightersElement = createFighters(fighters);

            App.rootElement.appendChild(fightersElement);
        } catch (error) {
            console.warn(error);
            App.rootElement.innerText = 'Failed to load data';
        } finally {
            App.loadingElement.style.visibility = 'hidden';
        }
    }

    static restart() {
        document.querySelector('.modal-layer')?.remove();
        App.rootElement.innerHTML = '';
        App.rootElement.appendChild(createFighters(App.fighters));
    }
}

export default App;
