import createElement from '../helpers/domHelper';

function createStatRow(label, value, position) {
    const playerModifier =
        position === 'right'
            ? 'fighter-preview___stat-row--player-two'
            : 'fighter-preview___stat-row--player-one';

    const statRowElement = createElement({
        tagName: 'div',
        className: `fighter-preview___stat-row ${playerModifier}`
    });
    const labelElement = createElement({ tagName: 'strong' });
    const valueElement = createElement({ tagName: 'span', className: 'fighter-preview___stat-value' });

    labelElement.innerText = `${label}: `;
    valueElement.innerText = value;
    statRowElement.append(labelElement, valueElement);

    return statRowElement;
}

export function createFighterPreview(fighter, position) {
    const positionClassName = position === 'right' ? 'fighter-preview___right' : 'fighter-preview___left';
    const fighterElement = createElement({
        tagName: 'div',
        className: `fighter-preview___root ${positionClassName}`
    });

    if (!fighter) {
        return fighterElement;
    }

    const fighterNameElement = createElement({ tagName: 'div', className: 'fighter-preview___name' });
    fighterNameElement.innerText = fighter.name;

    const fighterStatsElement = createElement({ tagName: 'div', className: 'fighter-preview___stats' });
    const healthStatElement = createStatRow('Health', fighter.health, position);
    const attackStatElement = createStatRow('Attack', fighter.attack, position);
    const defenseStatElement = createStatRow('Defense', fighter.defense, position);

    fighterStatsElement.append(healthStatElement, attackStatElement, defenseStatElement);
    fighterElement.append(fighterNameElement, createFighterImage(fighter), fighterStatsElement);

    return fighterElement;
}

export function createFighterImage(fighter) {
    const { source, name } = fighter;
    const attributes = {
        src: source,
        title: name,
        alt: name
    };
    const imgElement = createElement({
        tagName: 'img',
        className: 'fighter-preview___img',
        attributes
    });

    return imgElement;
}
