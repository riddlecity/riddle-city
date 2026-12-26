// £5.99 covers the first two players, then £5.99 for each extra one
export const PRICE_PENCE = 599;
export const paidPlayers = (players: number) => Math.max(1, players - 1);
export const totalPrice = (players: number) => ((paidPlayers(players) * PRICE_PENCE) / 100).toFixed(2);
