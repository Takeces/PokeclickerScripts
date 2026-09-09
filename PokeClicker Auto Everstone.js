// ==UserScript==
// @name         PokeClicker - Auto Everstone
// @namespace    http://tampermonkey.net/
// @version      2026-09-08
// @description  Automatically gives everstone to hold when new catch
// @author       Takeces
// @match        https://www.pokeclicker.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=pokeclicker.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    function init() {
        if(App === undefined || App === null) {
            setTimeout(init, 50);
            return;
        }
        if(App.game === undefined || App.game === null) {
            setTimeout(init, 50);
            return;
        }
        if(App.game.party === undefined || App.game.party === null) {
            setTimeout(init, 50);
            return;
        }

        const party = App.game.party;

        if (party._autoEverstoneOriginalGainPokemonById) {
            console.log('[Auto-Everstone] Already active.');
            return;
        }

        party._autoEverstoneOriginalGainPokemonById = party.gainPokemonById;

        party.gainPokemonById = function (...args) {
            const id = args[0];

            // check catch status BEFORE adding
            const isNewCatch = !this.alreadyCaughtPokemon(id);

            // use original optain function
            const result = this._autoEverstoneOriginalGainPokemonById.apply(this, args);

            // if it wasn't new -> just return here, nothing more to do
            if (!isNewCatch) {
                return result;
            }

            const pokemon = this.getPokemon(id);
            const everstone = ItemList.Everstone;

            if (!pokemon) {
                console.warn('[Auto-Everstone] Pokémon not found:', id);
                return result;
            }

            if (!everstone.canUse(pokemon)) {
                console.log(
                    `[Auto-Everstone] ${pokemon.displayName}: Everstone not needed.`
                );
                return result;
            }

            if (player.amountOfItem(everstone.name) < 1) {
                console.warn(
                    `[Auto-Everstone] ${pokemon.displayName}: No Everstone available.`
                );
                return result;
            }

            /*
             * Important:
             * Do not use pokemon.giveHeldItem().
             *
             * This could open a confirm dialog if there's already a held item.
             *
             * We want to priotize the Everstone at all costs.
             */

            const previousItem = pokemon.heldItem();

            player.loseItem(everstone.name, 1);
            pokemon.heldItem(everstone);

            console.log(
                `[Auto-Everstone] ${pokemon.displayName}: Everstone equipped.` +
                (previousItem
                 ? ` Previous item: ${previousItem.displayName}`
                 : '')
            );

            return result;
        };

        console.log('[Auto-Everstone] Activated.');
    }

	/** Basic initialization call */

    if(document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(init, 1);
    } else {
        document.addEventListener('DOMContentLoaded', init);
    }
})();
