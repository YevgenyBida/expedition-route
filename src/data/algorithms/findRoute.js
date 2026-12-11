// Групує переходи за локацією, з якої вони починаються.
export function groupOutgoingTransitions(locations, transitions) {
  const outgoing = new Map()

  for (const location of locations) {
    outgoing.set(location.id, [])
  }

  for (const transition of transitions) {
    outgoing.get(transition.from).push(transition)
  }

  return outgoing
}

// Підраховує, скільки переходів веде до кожної локації.
export function countIncomingTransitions(locations, transitions) {
  const incomingCount = new Map()

  for (const location of locations) {
    incomingCount.set(location.id, 0)
  }

  for (const transition of transitions) {
    const destinationId = transition.to
    const currentCount = incomingCount.get(destinationId)
    incomingCount.set(destinationId, currentCount + 1)
  }

  return incomingCount
}

// Упорядковує локації так, щоб переходи вели від раніших точок
// до пізніших. Якщо на карті є цикл, повідомляє про помилку.
export function getTopologicalOrder(
  locations,
  transitions,
  outgoing = groupOutgoingTransitions(locations, transitions),
) {
  const incomingCount = countIncomingTransitions(locations, transitions)
  const ready = []

  for (const location of locations) {
    if (incomingCount.get(location.id) === 0) {
      ready.push(location.id)
    }
  }

  const order = []

  while (ready.length > 0) {
    const locationId = ready.shift()
    order.push(locationId)

    for (const transition of outgoing.get(locationId)) {
      const destinationId = transition.to
      const remaining = incomingCount.get(destinationId) - 1
      incomingCount.set(destinationId, remaining)

      if (remaining === 0) {
        ready.push(destinationId)
      }
    }
  }

  if (order.length !== locations.length) {
    throw new Error('На карті є цикл.')
  }

  return order
}

// Створює таблицю балів для всіх локацій і залишків енергії.
// Рядок фінішу заповнює нулями, решту клітинок — значенням −∞.
export function createScoreTable(locations, finishId, initialEnergy) {
  const scores = new Map()

  for (const location of locations) {
    const row = new Array(initialEnergy + 1).fill(-Infinity)
    scores.set(location.id, row)
  }

  const finishRow = scores.get(finishId)
  finishRow.fill(0)

  return scores
}

// Обчислює найбільшу додаткову винагороду для одного стану
// та повертає перехід, який дає цю винагороду.
export function calculateState(energy, outgoingTransitions, scores, rewards) {
  let bestScore = -Infinity
  let nextTransition = null

  for (const transition of outgoingTransitions) {
    const remainingEnergy = energy - transition.cost

    if (remainingEnergy < 0) {
      continue
    }

    const destinationId = transition.to
    const futureScore = scores.get(destinationId)[remainingEnergy]
    const totalScore = rewards.get(destinationId) + futureScore

    if (totalScore > bestScore) {
      bestScore = totalScore
      nextTransition = transition
    }
  }

  return { bestScore, nextTransition }
}

// Заповнює таблиці балів і наступних переходів
// у зворотному топологічному порядку.
export function buildRouteTables(locations, transitions, finishId, initialEnergy) {
  const outgoing = groupOutgoingTransitions(locations, transitions)
  const order = getTopologicalOrder(locations, transitions, outgoing).reverse()
  const scores = createScoreTable(locations, finishId, initialEnergy)
  const rewards = new Map()
  const next = new Map()

  for (const location of locations) {
    rewards.set(location.id, location.reward)
    next.set(location.id, new Array(initialEnergy + 1).fill(null))
  }

  for (const locationId of order) {
    if (locationId === finishId) {
      continue
    }

    const scoreRow = scores.get(locationId)
    const nextRow = next.get(locationId)
    const trails = outgoing.get(locationId)

    for (let energy = 0; energy <= initialEnergy; energy += 1) {
      const result = calculateState(energy, trails, scores, rewards)
      scoreRow[energy] = result.bestScore
      nextRow[energy] = result.nextTransition
    }
  }

  return { scores, next }
}

// Знаходить найбільшу суму балів і відновлює маршрут
// від старту до фінішу за збереженими переходами.
export function findRoute(locations, transitions, startId, finishId, initialEnergy) {
  const { scores, next } = buildRouteTables(locations, transitions, finishId, initialEnergy)

  const totalScore = scores.get(startId)[initialEnergy]

  if (totalScore === -Infinity) {
    return { route: [], totalScore, scores, next }
  }

  const route = [startId]
  let locationId = startId
  let energy = initialEnergy

  while (locationId !== finishId) {
    const transition = next.get(locationId)[energy]

    energy -= transition.cost
    locationId = transition.to
    route.push(locationId)
  }

  return { route, totalScore, scores, next }
}
