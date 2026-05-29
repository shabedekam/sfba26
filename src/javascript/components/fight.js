import controls from '../../constants/controls';

const CRITICAL_HIT_COOLDOWN_MS = 10_000;

function getChanceMultiplier() {
    return Math.random() + 1;
}

function createFighterState(fighter) {
    return {
        ...fighter,
        currentHealth: fighter.health,
        maxHealth: fighter.health
    };
}

function updateHealthIndicator(position, fighterState) {
    const healthBar = document.getElementById(`${position}-fighter-indicator`);
    const healthPercentage = (fighterState.currentHealth / fighterState.maxHealth) * 100;

    healthBar.style.width = `${healthPercentage}%`;
}

function isKeyCombinationActive(pressedKeys, combination) {
    return combination.every(keyCode => pressedKeys.has(keyCode));
}

function canUseCriticalHit(lastUsedAt) {
    return Date.now() - lastUsedAt >= CRITICAL_HIT_COOLDOWN_MS;
}

export function getDamage(attacker, defender, isDefenderBlocking) {
    const hitPower = getHitPower(attacker);
    const blockPower = isDefenderBlocking ? getBlockPower(defender) : 0;
    const damage = hitPower - blockPower;

    return Math.max(damage, 0);
}

export function getHitPower(fighter) {
    const attackValue = fighter.attack;
    const criticalHitChance = getChanceMultiplier();

    return attackValue * criticalHitChance;
}

export function getBlockPower(fighter) {
    const defenseValue = fighter.defense;
    const dodgeChance = getChanceMultiplier();

    return defenseValue * dodgeChance;
}

export function getCriticalHitPower(fighter) {
    return 2 * fighter.attack;
}

export async function fight(firstFighter, secondFighter) {
    return new Promise(resolve => {
        const firstFighterState = createFighterState(firstFighter);
        const secondFighterState = createFighterState(secondFighter);
        const playerOnePressedKeys = new Set();
        const playerTwoPressedKeys = new Set();
        let isPlayerOneBlocking = false;
        let isPlayerTwoBlocking = false;
        let lastPlayerOneCriticalAt = 0;
        let lastPlayerTwoCriticalAt = 0;
        let isFightOver = false;

        function cleanup() {
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('keyup', onKeyUp);
        }

        function finishFight(winner) {
            if (isFightOver) {
                return;
            }

            isFightOver = true;
            cleanup();
            resolve(winner);
        }

        function applyDamage(
            attacker,
            attackerState,
            defenderState,
            defenderPosition,
            { isDefenderBlocking = false, isCriticalHit = false } = {}
        ) {
            const damage = isCriticalHit
                ? getCriticalHitPower(attackerState)
                : getDamage(attackerState, defenderState, isDefenderBlocking);

            defenderState.currentHealth -= damage;
            updateHealthIndicator(defenderPosition, defenderState);

            if (defenderState.currentHealth <= 0) {
                finishFight(attacker);
            }
        }

        function tryCriticalHit(
            attacker,
            attackerState,
            defenderState,
            defenderPosition,
            pressedKeys,
            combination,
            lastCriticalAt,
            isAttackerBlocking
        ) {
            if (isAttackerBlocking) {
                return lastCriticalAt;
            }

            if (!isKeyCombinationActive(pressedKeys, combination) || !canUseCriticalHit(lastCriticalAt)) {
                return lastCriticalAt;
            }

            applyDamage(attacker, attackerState, defenderState, defenderPosition, { isCriticalHit: true });

            return Date.now();
        }

        function onKeyDown(event) {
            if (isFightOver || event.repeat) {
                return;
            }

            const { code } = event;

            if (code === controls.PlayerOneBlock) {
                isPlayerOneBlocking = true;
                return;
            }

            if (code === controls.PlayerTwoBlock) {
                isPlayerTwoBlocking = true;
                return;
            }

            if (controls.PlayerOneCriticalHitCombination.includes(code)) {
                playerOnePressedKeys.add(code);
                lastPlayerOneCriticalAt = tryCriticalHit(
                    firstFighter,
                    firstFighterState,
                    secondFighterState,
                    'right',
                    playerOnePressedKeys,
                    controls.PlayerOneCriticalHitCombination,
                    lastPlayerOneCriticalAt,
                    isPlayerOneBlocking
                );
            }

            if (controls.PlayerTwoCriticalHitCombination.includes(code)) {
                playerTwoPressedKeys.add(code);
                lastPlayerTwoCriticalAt = tryCriticalHit(
                    secondFighter,
                    secondFighterState,
                    firstFighterState,
                    'left',
                    playerTwoPressedKeys,
                    controls.PlayerTwoCriticalHitCombination,
                    lastPlayerTwoCriticalAt,
                    isPlayerTwoBlocking
                );
            }

            if (code === controls.PlayerOneAttack && !isPlayerOneBlocking) {
                applyDamage(firstFighter, firstFighterState, secondFighterState, 'right', {
                    isDefenderBlocking: isPlayerTwoBlocking
                });
                return;
            }

            if (code === controls.PlayerTwoAttack && !isPlayerTwoBlocking) {
                applyDamage(secondFighter, secondFighterState, firstFighterState, 'left', {
                    isDefenderBlocking: isPlayerOneBlocking
                });
            }
        }

        function onKeyUp(event) {
            const { code } = event;

            playerOnePressedKeys.delete(code);
            playerTwoPressedKeys.delete(code);

            if (code === controls.PlayerOneBlock) {
                isPlayerOneBlocking = false;
            }

            if (code === controls.PlayerTwoBlock) {
                isPlayerTwoBlocking = false;
            }
        }

        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('keyup', onKeyUp);
    });
}
