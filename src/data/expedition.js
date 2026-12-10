// Локації та бали за прибуття
export const locations = [
  { id: 'A', name: 'Старт', reward: 0 },
  { id: 'B', typeId: 'forest', name: 'Ліс', reward: 4 },
  { id: 'C', typeId: 'cave', name: 'Печера', reward: 7 },
  { id: 'D', typeId: 'camp', name: 'Табір', reward: 0 },
  { id: 'E', typeId: 'viewpoint', name: 'Оглядовий майданчик', reward: 6 },
  { id: 'F', name: 'Фініш', reward: 0 },
]

// Дозволені переходи та витрати енергії
export const transitions = [
  { from: 'A', to: 'B', cost: 1 },
  { from: 'A', to: 'C', cost: 3 },
  { from: 'B', to: 'D', cost: 1 },
  { from: 'C', to: 'D', cost: 1 },
  { from: 'D', to: 'E', cost: 2 },
  { from: 'D', to: 'F', cost: 1 },
  { from: 'E', to: 'F', cost: 1 },
]

export const startId = 'A'
export const finishId = 'F'
