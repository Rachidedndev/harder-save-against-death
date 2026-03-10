/**
 * Harder Death Saves
 * Changes Death Saves to a Constitution Saving Throw
 * Sets the DC to 10 + Proficiency Bonus
 */

Hooks.once('init', () => {
    console.log("Harder Death Saves | Initializing module...");
});

Hooks.on('dnd5e.preRollDeathSave', (...args) => {
    try {
        const config = args[0];
        const actor = config?.subject;

        if (!actor) {
            console.error("Harder Death Saves | Could not find Actor in config.subject.");
            return;
        }

        // 1. Calculate the new DC: 10 + Proficiency Bonus
        const profBonus = actor.system?.attributes?.prof ?? 0;
        config.target = 10 + profBonus;

        // 2. Calculate Constitution Saving Throw mathematically
        const conMod = actor.system?.abilities?.con?.mod ?? 0;
        // proficient is usually 0 (no), 1 (proficient), or 2 (expertise)
        const conProfMultiplier = actor.system?.abilities?.con?.proficient ?? 0; 
        const conSaveBonus = conMod + (conProfMultiplier * profBonus);

        // 3. Inject the bonus into the roll
        if (config.rolls && config.rolls[0]) {
            config.rolls[0].parts = config.rolls[0].parts || [];
            
            // Only add the bonus if it's greater or less than 0 to keep the formula clean
            if (conSaveBonus !== 0) {
                config.rolls[0].parts.push(`${conSaveBonus}`);
            }
            
            // Optional: Update flavor text
            const messageData = args[2]?.data;
            if (messageData) {
                messageData.flavor = "Death Saving Throw (Constitution)";
            }
        }

        console.log(`Harder Death Saves | Success! ${actor.name} rolls with +${conSaveBonus} against DC ${config.target}`);
    } catch (err) {
        console.error("Harder Death Saves | Critical Error:", err);
    }
});