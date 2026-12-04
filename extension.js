'use strict';

const vscode = require('vscode');

const XP_KEY = 'battlePass.totalXp';

const THEMES = {
    'Coffee Light': {
        text: '$(coffee)',
        tooltip: 'Coffee Light theme is active',
        name: 'Coffee Light cup'
    },
    'Battle Pass': {
        text: '$(trophy)',
        tooltip: 'Battle Pass theme is active',
        name: 'Battle Pass trophy'
    }
};

// Unlimited quadratic tiers: reaching level L requires 100 * (L-1) * L / 2
// total XP. Level 1 starts at 0 XP; each level costs 100 more than the last.
function xpForLevel(level) {
    if (!Number.isSafeInteger(level) || level < 1) {
        throw new Error('level must be a positive integer');
    }
    return 50 * level * (level - 1);
}

function levelForXp(xp) {
    if (!Number.isFinite(xp) || xp < 0) {
        return 1;
    }
    let low = 1;
    let high = 2;
    while (xpForLevel(high) <= xp) {
        low = high;
        high *= 2;
    }
    while (low + 1 < high) {
        const mid = Math.floor((low + high) / 2);
        if (xpForLevel(mid) <= xp) {
            low = mid;
        } else {
            high = mid;
        }
    }
    return low;
}

function progressForXp(xp) {
    const level = levelForXp(xp);
    const current = xpForLevel(level);
    const next = xpForLevel(level + 1);
    const gained = xp - current;
    const needed = next - current;
    return {
        level,
        current,
        next,
        gained,
        needed,
        ratio: needed > 0 ? gained / needed : 0
    };
}

function percent(ratio) {
    return Math.max(0, Math.min(100, Math.floor(ratio * 100)));
}

function activate(context) {
    let totalXp = Number(context.globalState.get(XP_KEY, 0));
    if (!Number.isFinite(totalXp) || totalXp < 0) {
        totalXp = 0;
    }

    const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, -1);
    const settings = () => vscode.workspace.getConfiguration('battlePass');

    function refresh() {
        const active = vscode.workspace.getConfiguration('workbench').get('colorTheme');
        const theme = THEMES[active];
        if (!theme) {
            item.hide();
            return;
        }
        const progress = progressForXp(totalXp);
        item.name = theme.name;
        item.text = `${theme.text} Lv ${progress.level} · ${percent(progress.ratio)}%`;
        item.tooltip = `${theme.tooltip.replace(' theme is active', '')} · Level ${progress.level} · ${progress.gained}/${progress.needed} XP to next level`;
        item.show();
    }

    async function setXp(value) {
        totalXp = Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, value));
        await context.globalState.update(XP_KEY, totalXp);
        refresh();
    }

    async function addPoints() {
        const raw = await vscode.window.showInputBox({
            prompt: 'Points to add to Battle Pass progress',
            placeHolder: '100',
            validateInput: (value) => {
                const n = Number(value);
                return Number.isSafeInteger(n) && n > 0 ? null : 'Enter a positive whole number';
            }
        });
        if (raw === undefined) {
            return;
        }
        const value = Number(raw);
        if (!Number.isSafeInteger(value) || value <= 0) {
            vscode.window.showErrorMessage('Battle Pass: enter a positive whole number.');
            return;
        }
        await setXp(totalXp + value);
        const progress = progressForXp(totalXp);
        vscode.window.showInformationMessage(
            `Battle Pass: +${value} XP · Level ${progress.level} · ${progress.gained}/${progress.needed} XP to next level`
        );
    }

    async function showProgress() {
        const progress = progressForXp(totalXp);
        vscode.window.showInformationMessage(
            `Battle Pass: ${totalXp} total XP · Level ${progress.level} · ${progress.gained}/${progress.needed} XP to next level`
        );
    }

    async function resetProgress() {
        const answer = await vscode.window.showWarningMessage(
            'Reset Battle Pass progress to level 1?',
            { modal: true },
            'Reset'
        );
        if (answer !== 'Reset') {
            return;
        }
        await setXp(0);
        vscode.window.showInformationMessage('Battle Pass: progress reset to level 1.');
    }

    function onSave(document) {
        if (!settings().get('enabled', true)) {
            return;
        }
        if (document && document.uri && document.uri.scheme !== 'file') {
            return;
        }
        const award = Number(settings().get('pointsPerSave', 5));
        if (!Number.isFinite(award) || award <= 0) {
            return;
        }
        setXp(totalXp + award);
    }

    refresh();
    context.subscriptions.push(
        item,
        vscode.commands.registerCommand('coffeeLightTheme.addPoints', addPoints),
        vscode.commands.registerCommand('coffeeLightTheme.showProgress', showProgress),
        vscode.commands.registerCommand('coffeeLightTheme.resetProgress', resetProgress),
        vscode.workspace.onDidChangeConfiguration((event) => {
            if (event.affectsConfiguration('workbench.colorTheme') ||
                event.affectsConfiguration('battlePass')) {
                refresh();
            }
        }),
        vscode.workspace.onDidSaveTextDocument(onSave)
    );
}

function deactivate() {}

module.exports = {
    activate,
    deactivate,
    levelMath: { xpForLevel, levelForXp, progressForXp }
};
