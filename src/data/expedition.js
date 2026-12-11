// Локації та бали за прибуття
// Локації, бали за прибуття та координати на карті
export const locations = [
  { id: 'A', typeId: 'start', name: 'Старт', reward: 0, x: 10, y: 50 },
  { id: 'B', typeId: 'forest', name: 'Ліс', reward: 4, x: 28, y: 25 },
  { id: 'C', typeId: 'cave', name: 'Печера', reward: 7, x: 28, y: 75 },
  { id: 'D', typeId: 'camp', name: 'Табір', reward: 0, x: 48, y: 50 },
  { id: 'E', typeId: 'viewpoint', name: 'Оглядовий майданчик', reward: 6, x: 70, y: 25 },
  { id: 'F', typeId: 'finish', name: 'Фініш', reward: 0, x: 90, y: 50 },
]

// Переходи та витрати енергії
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

